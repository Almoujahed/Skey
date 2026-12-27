import crypto from 'crypto';
import { DataSource } from 'typeorm';
import dotenv from 'dotenv';
import path from 'path';

import {
  User, Role, Permission, UserRole, RolePermission,
  UserAddress, UserPaymentMethod, RefreshToken,
  Category, Brand, Product, ProductImage, ProductVariant, ProductReview, ImageAsset,
  ShoppingCart, CartItem, Order, OrderItem, OrderStatusHistory,
  Wallet, WalletTransaction, Notification, Coupon, CouponRedemption, ExchangeRate,
  DeliveryZone, Driver, DriverAssignment, Banner, Payment, PaymentAudit, IdempotencyKey, InventoryMovement,
  MerchantStore
} from '../models';

dotenv.config();

const isSqlite = process.env.DB_TYPE === 'sqlite';
const isServerless = process.env.VERCEL === '1';
const sqliteFile = process.env.DB_FILE || path.join(process.cwd(), 'data', 'blinkit.sqlite');
const databaseUrl = process.env.DATABASE_URL;

const dataSourceOptions: any = {
  type: isSqlite ? 'sqlite' : 'postgres',
  database: isSqlite ? sqliteFile : process.env.DB_NAME || 'blinkit',
  synchronize: !isServerless && process.env.NODE_ENV === 'development',
  logging: process.env.DB_LOGGING === 'true',
  entities: [
    User, Role, Permission, UserRole, RolePermission,
    UserAddress, UserPaymentMethod, RefreshToken,
    Category, Brand, Product, ProductImage, ProductVariant, ProductReview,
    ShoppingCart, CartItem, Order, OrderItem, OrderStatusHistory, ImageAsset,
    Wallet, WalletTransaction, Notification, Coupon, CouponRedemption, ExchangeRate,
    DeliveryZone, Driver, DriverAssignment, Banner, Payment, PaymentAudit, IdempotencyKey, InventoryMovement,
    MerchantStore
  ],
  // NOTE: migrations are not executed at runtime (migrationsRun is not enabled) and the
  // schema is managed via synchronize/one-time bootstrap. The glob must target compiled
  // .js files only: TypeORM loads migration files during initialize(), and requiring
  // .ts sources from a dist/ or serverless build throws "Unexpected strict mode reserved word".
  migrations: isSqlite ? [] : [path.join(__dirname, '../../migrations/**/*.js')],
  subscribers: [path.join(__dirname, '../subscribers/**/*.ts')],
};

if (isSqlite) {
  dataSourceOptions.database = sqliteFile;
  dataSourceOptions.synchronize = true;
} else if (databaseUrl) {
  // External hosting style DATABASE_URL takes precedence
  dataSourceOptions.url = databaseUrl;
  dataSourceOptions.ssl = process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized: false } : undefined;
  // Schema targeting for isolated deployments (the demo preview runs against
  // its own PostgreSQL schema in the same database). Defaults to 'public' —
  // production connections are unchanged.
  dataSourceOptions.schema = process.env.DB_SCHEMA || 'public';
} else {
  dataSourceOptions.host = process.env.DB_HOST || 'localhost';
  dataSourceOptions.port = parseInt(process.env.DB_PORT || '5432', 10);
  dataSourceOptions.username = process.env.DB_USERNAME || 'postgres';
  dataSourceOptions.password = process.env.DB_PASSWORD || 'postgres';
  dataSourceOptions.schema = process.env.DB_SCHEMA || 'public';
  dataSourceOptions.poolSize = parseInt(process.env.DB_POOL_SIZE || '20', 10);
  dataSourceOptions.extra = {
    max: parseInt(process.env.DB_POOL_MAX || '20', 10),
    idleTimeoutMillis: parseInt(process.env.DB_IDLE_TIMEOUT || '30000', 10),
    connectionTimeoutMillis: parseInt(process.env.DB_CONNECTION_TIMEOUT || '2000', 10),
  };
}

// ── Phase 1A: fail-closed Production guard ──────────────────────────────────
// The known Production Neon target is identified by a SHA-256 fingerprint of
// "<host>:<database>" — never by printing or storing the hostname/URL here.
// Local/non-production processes (NODE_ENV !== 'production') are REFUSED:
//   1. unconditionally, when the target fingerprint matches Production;
//   2. for any other PostgreSQL target, unless LOCAL_PG_CONFIRMED equals the
//      exact sha256("<host>:<database>") fingerprint of the intended target.
// There is deliberately NO global ALLOW_PROD_DATABASE-style bypass: unlocking
// a non-production target requires a fingerprint paired to that exact target,
// and the Production fingerprint block cannot be unlocked at all.
export const KNOWN_PRODUCTION_FINGERPRINTS: string[] = [
  'acda2197b3d0262e930f93da701f95bab946673eb3b1416e8bd07bdaf3ec57cf',
  '77924e5f0c3ec85b0aa2cae61ef44034f0abcead47fc7f9d7aef762dc5421296',
];

const pgTargetFingerprint = (host: string, database: string): string =>
  crypto.createHash('sha256').update(`${host}:${database}`).digest('hex');

export const assertPgConnectionAllowed = (input: {
  nodeEnv: string | undefined;
  type: string;
  host: string;
  database: string;
  confirmedFingerprint?: string | undefined;
  knownProductionFingerprints?: string[];
}): void => {
  if (input.type !== 'postgres') return; // SQLite local development is the default and unaffected
  if (input.nodeEnv === 'production') return; // Vercel production/staging runtime keeps working unchanged
  const known = input.knownProductionFingerprints ?? KNOWN_PRODUCTION_FINGERPRINTS;
  const fp = pgTargetFingerprint(input.host, input.database);
  if (known.includes(fp)) {
    throw new Error(
      'FAIL-CLOSED: refused to open a local/non-production connection to the production database ' +
        '(target fingerprint matched). This block is unconditional and cannot be overridden.'
    );
  }
  if (input.confirmedFingerprint !== fp) {
    throw new Error(
      'FAIL-CLOSED: local PostgreSQL connections require LOCAL_PG_CONFIRMED set to the ' +
        'sha256("<host>:<database>") fingerprint of the intended target. Set it deliberately ' +
        'only after verifying the target is not production.'
    );
  }
};

const guardCurrentConfig = (): void => {
  if (dataSourceOptions.type !== 'postgres') return;
  let host: string;
  let database: string;
  if (databaseUrl) {
    let parsed: URL;
    try {
      parsed = new URL(databaseUrl);
    } catch {
      throw new Error('FAIL-CLOSED: DATABASE_URL is not parseable; refusing to guess the target.');
    }
    host = parsed.hostname;
    database = parsed.pathname.replace(/^\//, '') || 'postgres';
  } else {
    host = process.env.DB_HOST || 'localhost';
    database = process.env.DB_NAME || 'blinkit';
  }
  assertPgConnectionAllowed({
    nodeEnv: process.env.NODE_ENV,
    type: 'postgres',
    host,
    database,
    confirmedFingerprint: process.env.LOCAL_PG_CONFIRMED,
  });
};

try {
  guardCurrentConfig(); // evaluated at module load, before any connection can be created
} catch (error) {
  // Local processes fail closed immediately at import time. On Vercel, throwing
  // during module evaluation kills the function before Express exists (500
  // FUNCTION_INVOCATION_FAILED on every route); defer to initializeDatabase(),
  // which re-runs guardCurrentConfig() and passes the error to errorHandler.
  if (!isServerless) throw error;
  console.error('🚨 Database configuration refused at startup:', (error as Error).message);
}

export const AppDataSource = new DataSource(dataSourceOptions);

/**
 * Additive, idempotent schema self-heal for PostgreSQL. The Vercel BUILD
 * environment carries a placeholder DATABASE_URL, so ensure-schema.js cannot
 * run there — instead these statements execute at RUNTIME (where the real
 * DATABASE_URL lives), right after connect. Safe to run on every boot:
 * IF NOT EXISTS everywhere, no data is touched.
 */
const SCHEMA_SELF_HEAL_DDL = `
ALTER TABLE categories ADD COLUMN IF NOT EXISTS external_id VARCHAR(100) NULL;
ALTER TABLE products   ADD COLUMN IF NOT EXISTS external_id VARCHAR(100) NULL;
ALTER TABLE brands     ADD COLUMN IF NOT EXISTS external_id VARCHAR(100) NULL;
CREATE UNIQUE INDEX IF NOT EXISTS uq_categories_external_id ON categories (external_id);
CREATE UNIQUE INDEX IF NOT EXISTS uq_products_external_id   ON products (external_id);
CREATE UNIQUE INDEX IF NOT EXISTS uq_brands_external_id     ON brands (external_id);
`;

// M2: payment system (ledger + audit + idempotency). Mirrors
// scripts/migration-m2-payment-system.sql (v2) exactly — uuid PKs with
// gen_random_uuid() defaults, uuid FKs matching orders(id), now() defaults,
// and the idempotency_keys shape the TypeORM entity expects.
const PAYMENT_SYSTEM_DDL = `
CREATE TABLE IF NOT EXISTS payments (
  "id"              uuid PRIMARY KEY NOT NULL DEFAULT gen_random_uuid(),
  "order_id"        uuid NOT NULL REFERENCES orders ("id"),
  "method"          varchar(30)  NOT NULL,
  "status"          varchar(20)  NOT NULL DEFAULT 'pending',
  "amount"          decimal(10,2) NOT NULL,
  "currency"        varchar(8)   NOT NULL DEFAULT 'YER',
  "reference_code"  varchar(40)  NULL,
  "provider"        varchar(30)  NULL,
  "provider_ref"    varchar(120) NULL,
  "idempotency_key" varchar(120) NULL,
  "failure_reason"  text NULL,
  "verified_by"     uuid NULL,
  "verified_at"     timestamptz NULL,
  "status_history"  text NULL,
  "metadata"        text NULL,
  "created_at"      timestamp NOT NULL DEFAULT now(),
  "updated_at"      timestamp NOT NULL DEFAULT now(),
  "deleted_at"      timestamp NULL
);
CREATE INDEX IF NOT EXISTS idx_payments_order   ON payments ("order_id");
CREATE INDEX IF NOT EXISTS idx_payments_status  ON payments ("status");
CREATE INDEX IF NOT EXISTS idx_payments_method  ON payments ("method");
CREATE UNIQUE INDEX IF NOT EXISTS uq_payments_ref         ON payments ("reference_code");
CREATE UNIQUE INDEX IF NOT EXISTS uq_payments_idempotency ON payments ("idempotency_key");
CREATE TABLE IF NOT EXISTS payment_audit (
  "id"          uuid PRIMARY KEY NOT NULL DEFAULT gen_random_uuid(),
  "payment_id"  uuid NOT NULL REFERENCES payments ("id"),
  "action"      varchar(40) NOT NULL,
  "from_status" varchar(20) NULL,
  "to_status"   varchar(20) NULL,
  "actor_id"    uuid NULL,
  "actor_type"  varchar(20) NOT NULL,
  "amount"      decimal(10,2) NULL,
  "note"        text NULL,
  "created_at"  timestamp NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_payment_audit_payment ON payment_audit ("payment_id");
CREATE INDEX IF NOT EXISTS idx_payment_audit_created ON payment_audit ("created_at");
CREATE TABLE IF NOT EXISTS idempotency_keys (
  "id"           uuid PRIMARY KEY NOT NULL DEFAULT gen_random_uuid(),
  "key"          varchar(128) NOT NULL,
  "user_id"      uuid NOT NULL,
  "request_hash" varchar(64) NOT NULL,
  "order_id"     uuid NOT NULL REFERENCES orders ("id"),
  "created_at"   timestamp NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_idem_user_key ON idempotency_keys ("user_id", "key");
CREATE INDEX        IF NOT EXISTS idx_idem_user    ON idempotency_keys ("user_id");
`;

/**
 * Payment DDL self-heal is OPT-IN and defaults OFF. Absent, empty, or any
 * value other than the literal string 'true' keeps it OFF — the protection
 * can never be bypassed by a missing variable. In production the payment
 * schema comes from scripts/migration-m2-payment-system.sql (run manually,
 * after approval), never from automatic DDL at boot.
 */
export const paymentSelfHealEnabled = (): boolean => process.env.PAYMENT_SCHEMA_SELF_HEAL === 'true';

export const applySchemaSelfHeal = async (): Promise<void> => {
  if (dataSourceOptions.type === 'sqlite') {
    return; // dev database is managed by synchronize
  }
  // The DDL below uses UNQUALIFIED table names, so it would target whatever
  // search_path resolves to. It is strictly a public-schema maintenance step
  // and must never run from an isolated-schema (demo) connection.
  const schema = (dataSourceOptions.schema as string | undefined) || 'public';
  if (schema !== 'public') {
    console.log(`⏭️  Schema self-heal skipped (connection targets schema "${schema}", not 'public')`);
    return;
  }
  await AppDataSource.query(SCHEMA_SELF_HEAL_DDL);
  // M2 payment DDL: gated (see paymentSelfHealEnabled). Production default is
  // OFF — no automatic DDL in production; the migration file is the only path.
  if (paymentSelfHealEnabled()) {
    await AppDataSource.query(PAYMENT_SYSTEM_DDL);
    console.log('✅ Payment schema self-heal applied (PAYMENT_SCHEMA_SELF_HEAL=true)');
  } else {
    console.log('⏭️  Payment schema self-heal skipped (PAYMENT_SCHEMA_SELF_HEAL is not "true"; expected to exist via scripts/migration-m2-payment-system.sql)');
  }
};

export const initializeDatabase = async (): Promise<DataSource> => {
  guardCurrentConfig(); // re-check: env may have been mutated after module load
  if (!AppDataSource.isInitialized) {
    await AppDataSource.initialize();
    await applySchemaSelfHeal();
    console.log('✅ Database connected successfully');
  }
  return AppDataSource;
};

export const closeDatabase = async (): Promise<void> => {
  if (AppDataSource.isInitialized) {
    await AppDataSource.destroy();
    console.log('🔌 Database connection closed');
  }
};
