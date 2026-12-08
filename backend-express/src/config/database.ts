import { DataSource } from 'typeorm';
import dotenv from 'dotenv';
import path from 'path';

import {
  User, Role, Permission, UserRole, RolePermission,
  UserAddress, UserPaymentMethod, RefreshToken,
  Category, Brand, Product, ProductImage, ProductVariant, ProductReview, ImageAsset,
  ShoppingCart, CartItem, Order, OrderItem, OrderStatusHistory,
  Wallet, WalletTransaction, Notification, Coupon,
  DeliveryZone, Driver, DriverAssignment, Banner, Payment, PaymentAudit, IdempotencyKey
} from '../models';

dotenv.config();

const isSqlite = process.env.DB_TYPE === 'sqlite';
const sqliteFile = process.env.DB_FILE || path.join(process.cwd(), 'data', 'blinkit.sqlite');
const databaseUrl = process.env.DATABASE_URL;

const dataSourceOptions: any = {
  type: isSqlite ? 'sqlite' : 'postgres',
  database: isSqlite ? sqliteFile : process.env.DB_NAME || 'blinkit',
  synchronize: process.env.NODE_ENV === 'development',
  logging: process.env.DB_LOGGING === 'true',
  entities: [
    User, Role, Permission, UserRole, RolePermission,
    UserAddress, UserPaymentMethod, RefreshToken,
    Category, Brand, Product, ProductImage, ProductVariant, ProductReview,
    ShoppingCart, CartItem, Order, OrderItem, OrderStatusHistory, ImageAsset,
    Wallet, WalletTransaction, Notification, Coupon,
    DeliveryZone, Driver, DriverAssignment, Banner, Payment, PaymentAudit, IdempotencyKey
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
// scripts/migration-m2-payment-system.sql exactly.
const PAYMENT_SYSTEM_DDL = `
CREATE TABLE IF NOT EXISTS payments (
  "id"              varchar PRIMARY KEY NOT NULL,
  "order_id"        varchar NOT NULL REFERENCES orders ("id"),
  "method"          varchar(30)  NOT NULL,
  "status"          varchar(20)  NOT NULL DEFAULT 'pending',
  "amount"          decimal(10,2) NOT NULL,
  "currency"        varchar(8)   NOT NULL DEFAULT 'YER',
  "reference_code"  varchar(40)  NULL,
  "provider"        varchar(30)  NULL,
  "provider_ref"    varchar(120) NULL,
  "idempotency_key" varchar(120) NULL,
  "failure_reason"  text NULL,
  "verified_by"     varchar NULL,
  "verified_at"     timestamp NULL,
  "status_history"  text NULL,
  "metadata"        text NULL,
  "created_at"      timestamp NOT NULL,
  "updated_at"      timestamp NOT NULL,
  "deleted_at"      timestamp NULL
);
CREATE INDEX IF NOT EXISTS idx_payments_order   ON payments ("order_id");
CREATE INDEX IF NOT EXISTS idx_payments_status  ON payments ("status");
CREATE INDEX IF NOT EXISTS idx_payments_method  ON payments ("method");
CREATE UNIQUE INDEX IF NOT EXISTS uq_payments_ref         ON payments ("reference_code");
CREATE UNIQUE INDEX IF NOT EXISTS uq_payments_idempotency ON payments ("idempotency_key");
CREATE TABLE IF NOT EXISTS payment_audit (
  "id"          varchar PRIMARY KEY NOT NULL,
  "payment_id"  varchar NOT NULL REFERENCES payments ("id"),
  "action"      varchar(40) NOT NULL,
  "from_status" varchar(20) NULL,
  "to_status"   varchar(20) NULL,
  "actor_id"    varchar NULL,
  "actor_type"  varchar(20) NOT NULL,
  "amount"      decimal(10,2) NULL,
  "note"        text NULL,
  "created_at"  timestamp NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_payment_audit_payment ON payment_audit ("payment_id");
CREATE INDEX IF NOT EXISTS idx_payment_audit_created ON payment_audit ("created_at");
CREATE TABLE IF NOT EXISTS idempotency_keys (
  "key"          varchar NOT NULL,
  "user_id"      varchar NOT NULL,
  "request_hash" varchar(64) NOT NULL,
  "order_id"     varchar NOT NULL REFERENCES orders ("id"),
  "created_at"   timestamp NOT NULL,
  PRIMARY KEY ("key")
);
CREATE INDEX IF NOT EXISTS idx_idem_user ON idempotency_keys ("user_id");
`;

const applySchemaSelfHeal = async (): Promise<void> => {
  if (dataSourceOptions.type === 'sqlite') {
    return; // dev database is managed by synchronize
  }
  await AppDataSource.query(SCHEMA_SELF_HEAL_DDL);
  await AppDataSource.query(PAYMENT_SYSTEM_DDL);
  console.log('✅ Schema self-heal applied (external_id columns + payment system verified)');
};

export const initializeDatabase = async (): Promise<DataSource> => {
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
