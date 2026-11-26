/**
 * One-time data migration: SQLite (data/blinkit.sqlite) -> PostgreSQL (Neon).
 *
 * EXCLUDED BY DESIGN:
 *  - refresh_tokens: JWT refresh tokens must not be portable across deployments;
 *    they remain only in the SQLite backup.
 *  - sqlite_sequence: SQLite internal bookkeeping table (excluded implicitly via
 *    the sqlite_% filter).
 *
 * NOTE: role_permissions is part of the migration (inserted right after
 * permissions) even though it was not listed in the original insert-order spec;
 * the count-mode contract includes it among the 27 migrated tables.
 *
 * Modes:
 *  --count    Read-only dry run: print per-table row counts from the SQLite
 *             source and exit 0. Requires no DATABASE_URL.
 *  (default)  Full migration. Requires DATABASE_URL. NODE_ENV must NOT be
 *             'development' (otherwise synchronize=true would mutate the target
 *             schema). The target schema is expected to already exist, created
 *             beforehand by the app's own mechanism. All inserts run in a single
 *             transaction; on any error the transaction rolls back and the
 *             process exits non-zero. Afterwards, per-table counts are compared
 *             (source vs target) and any non-zero diff exits non-zero.
 *
 * Safety: secrets/env values are never printed — only table names and counts.
 * The SQLite file is opened READONLY and never written to. IDs are preserved
 * exactly as-is; no data is invented.
 */
import 'dotenv/config';
import 'reflect-metadata';
import path from 'path';

import { EntityMetadata, EntityTarget, Repository } from 'typeorm';

import { AppDataSource } from '../config/database';
import {
  Banner, Brand, CartItem, Category, Coupon, DeliveryZone, Driver, DriverAssignment,
  ImageAsset, Notification, Order, OrderItem, OrderStatusHistory, Permission, Product,
  ProductImage, ProductReview, ProductVariant, Role, RolePermission, ShoppingCart, User,
  UserAddress, UserPaymentMethod, UserRole, Wallet, WalletTransaction,
} from '../models';

// ---------------------------------------------------------------------------
// Minimal typing for the `sqlite3` package (it ships no TypeScript
// declarations and no @types/sqlite3 is installed in this project).
// ---------------------------------------------------------------------------
type SqliteScalar = string | number | null;

interface SqliteRow {
  [column: string]: SqliteScalar;
}

interface SqliteDatabase {
  all(sql: string, callback: (err: Error | null, rows: SqliteRow[]) => void): void;
  get(sql: string, callback: (err: Error | null, row: SqliteRow | undefined) => void): void;
  close(callback: (err: Error | null) => void): void;
}

interface Sqlite3Driver {
  OPEN_READONLY: number;
  Database: new (filename: string, mode?: number) => SqliteDatabase;
}

// eslint-disable-next-line @typescript-eslint/no-var-requires
const sqlite3: Sqlite3Driver = require('sqlite3');

// ---------------------------------------------------------------------------
// Configuration
// ---------------------------------------------------------------------------

const SQLITE_FILE =
  process.env.DB_FILE || path.join(__dirname, '..', '..', 'data', 'blinkit.sqlite');
const INSERT_CHUNK_SIZE = 200;

/**
 * Insert order, respecting foreign-key dependencies. Matched to tables via
 * TypeORM metadata (tableName) after the target DataSource is initialized.
 */
const INSERT_ORDER = [
  Role,
  Permission,
  RolePermission,
  User,
  UserRole,
  Category,
  Brand,
  Product,
  ProductVariant,
  ProductImage,
  ProductReview,
  UserAddress,
  UserPaymentMethod,
  Coupon,
  ShoppingCart,
  CartItem,
  Order,
  OrderItem,
  OrderStatusHistory,
  Wallet,
  WalletTransaction,
  Notification,
  DeliveryZone,
  Driver,
  DriverAssignment,
  Banner,
  ImageAsset,
] as const;

// ---------------------------------------------------------------------------
// SQLite helpers (all read-only)
// ---------------------------------------------------------------------------

function openSourceDb(): Promise<SqliteDatabase> {
  return new Promise((resolve, reject) => {
    try {
      resolve(new sqlite3.Database(SQLITE_FILE, sqlite3.OPEN_READONLY));
    } catch (err) {
      reject(err as Error);
    }
  });
}

function allRows(db: SqliteDatabase, sql: string): Promise<SqliteRow[]> {
  return new Promise((resolve, reject) => {
    db.all(sql, (err, rows) => (err ? reject(err) : resolve(rows)));
  });
}

function getRow(db: SqliteDatabase, sql: string): Promise<SqliteRow | undefined> {
  return new Promise((resolve, reject) => {
    db.get(sql, (err, row) => (err ? reject(err) : resolve(row)));
  });
}

function closeSourceDb(db: SqliteDatabase): Promise<void> {
  return new Promise((resolve, reject) => {
    db.close((err) => (err ? reject(err) : resolve()));
  });
}

async function listSourceTables(db: SqliteDatabase): Promise<string[]> {
  const rows = await allRows(
    db,
    "SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' AND name != 'refresh_tokens' ORDER BY name"
  );
  return rows.map((r) => String(r.name));
}

async function countSourceRows(db: SqliteDatabase, table: string): Promise<number> {
  const row = await getRow(db, `SELECT COUNT(*) AS count FROM "${table}"`);
  return Number(row?.count ?? 0);
}

// ---------------------------------------------------------------------------
// Value conversion, driven by TypeORM column metadata
// ---------------------------------------------------------------------------

interface ColumnMapping {
  property: string;
  column: string;
  type: string;
  isArray: boolean;
}

function buildColumnMapping(metadata: EntityMetadata): ColumnMapping[] {
  return metadata.columns.map((c) => ({
    property: c.propertyName,
    column: c.databaseName,
    type: String(c.type).toLowerCase(),
    isArray: c.isArray === true,
  }));
}

// Tracks JSON values in the SQLite source that fail to parse (corrupt data written by
// earlier bugs, e.g. the literal string "[object Object]"). These are migrated as NULL —
// the original data was already unrecoverable at write time — and reported in the summary.
const jsonWarnings = new Map<string, number>();

function safeParseJson(value: string, context: string): unknown {
  try {
    return JSON.parse(value);
  } catch {
    jsonWarnings.set(context, (jsonWarnings.get(context) ?? 0) + 1);
    return null;
  }
}

function convertValue(value: SqliteScalar, mapping: ColumnMapping): unknown {
  if (value === null || value === undefined) {
    return null;
  }
  const type = mapping.type;
  if (type === 'boolean') {
    return !!Number(value);
  }
  if (type === 'simple-json' || type === 'json' || type === 'jsonb') {
    return typeof value === 'string' ? safeParseJson(value, `json:${mapping.column}`) : value;
  }
  if (type === 'simple-array' || type.endsWith('[]') || mapping.isArray) {
    return typeof value === 'string' ? safeParseJson(value, `array:${mapping.column}`) : value;
  }
  if (
    type === 'datetime' ||
    type === 'timestamp' ||
    type === 'timestamptz' ||
    type === 'date'
  ) {
    return value ? new Date(value) : null;
  }
  if (
    type === 'decimal' ||
    type === 'numeric' ||
    type === 'float' ||
    type === 'double' ||
    type === 'int' ||
    type === 'integer' ||
    type === 'bigint' ||
    type === 'smallint' ||
    type === 'real'
  ) {
    return value !== '' ? Number(value) : null;
  }
  // uuid, varchar, char, text, enum / simple-enum, geography, and anything
  // else: string passthrough (enum values are stored as-is).
  return value;
}

function mapRow(row: SqliteRow, mappings: ColumnMapping[]): Record<string, unknown> {
  const mapped: Record<string, unknown> = {};
  for (const m of mappings) {
    mapped[m.property] = convertValue(row[m.column] ?? null, m);
  }
  return mapped;
}

// ---------------------------------------------------------------------------
// Modes
// ---------------------------------------------------------------------------

async function runCountMode(db: SqliteDatabase): Promise<void> {
  const tables = await listSourceTables(db);
  console.log(`Source: ${path.basename(SQLITE_FILE)} (read-only) — ${tables.length} tables (refresh_tokens and sqlite_* excluded)`);
  let total = 0;
  for (const table of tables) {
    const count = await countSourceRows(db, table);
    total += count;
    console.log(`${table.padEnd(24)} ${count}`);
  }
  console.log(`${'TOTAL'.padEnd(24)} ${total}`);
}

async function runMigration(db: SqliteDatabase): Promise<void> {
  if (!process.env.DATABASE_URL) {
    console.error(
      '[migrate] DATABASE_URL environment variable is required for migration mode. ' +
        'Set it to the target PostgreSQL connection string (e.g. the Neon URL) and re-run.'
    );
    process.exitCode = 1;
    return;
  }
  if (process.env.NODE_ENV === 'development') {
    console.error(
      "[migrate] Refusing to run with NODE_ENV=development: the target DataSource would use " +
        "synchronize=true and could alter the target schema. Re-run with NODE_ENV=production " +
        '(the target schema must already exist — create it beforehand with the app\'s own mechanism).'
    );
    process.exitCode = 1;
    return;
  }
  if (process.env.DB_TYPE === 'sqlite') {
    console.error(
      '[migrate] Refusing to run with DB_TYPE=sqlite: the target DataSource would point at the ' +
        'SQLite file with synchronize=true. Unset DB_TYPE (or set it to postgres) so the target is PostgreSQL.'
    );
    process.exitCode = 1;
    return;
  }

  await AppDataSource.initialize();

  // Snapshot source counts up front (also used for post-migration validation).
  const sourceCounts = new Map<string, number>();
  for (const entity of INSERT_ORDER) {
    const table = AppDataSource.getMetadata(entity as EntityTarget<object>).tableName;
    sourceCounts.set(table, await countSourceRows(db, table));
  }

  let currentTable = '';
  try {
    await AppDataSource.transaction(async (em) => {
      for (const entity of INSERT_ORDER) {
        const metadata = AppDataSource.getMetadata(entity as EntityTarget<object>);
        currentTable = metadata.tableName;
        const repo: Repository<object> = em.getRepository(entity as EntityTarget<object>);
        const mappings = buildColumnMapping(metadata);
        const rawRows = await allRows(db, `SELECT * FROM "${currentTable}"`);
        for (let i = 0; i < rawRows.length; i += INSERT_CHUNK_SIZE) {
          const chunk = rawRows
            .slice(i, i + INSERT_CHUNK_SIZE)
            .map((row) => mapRow(row, mappings));
          await repo.save(repo.create(chunk));
        }
        console.log(`[migrate] ${currentTable.padEnd(24)} inserted ${rawRows.length} row(s)`);
      }
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error(
      `[migrate] FAILED while migrating table "${currentTable}": ${message}. ` +
        'The transaction has been rolled back; no changes were committed.'
    );
    process.exitCode = 1;
    return;
  }

  // Post-migration validation: per-table COUNT(*) on the target vs the source.
  console.log('\n[migrate] Validation (source vs target row counts):');
  console.log(
    `${'table'.padEnd(24)} ${'source'.padStart(8)} ${'target'.padStart(8)} ${'diff'.padStart(8)}`
  );
  let hasDiff = false;
  try {
    for (const entity of INSERT_ORDER) {
      const table = AppDataSource.getMetadata(entity as EntityTarget<object>).tableName;
      const source = sourceCounts.get(table) ?? 0;
      const countResult = (await AppDataSource.query(
        `SELECT COUNT(*) AS count FROM "${table}"`
      )) as Array<{ count: string | number }>;
      const target = Number(countResult[0]?.count ?? 0);
      const diff = target - source;
      if (diff !== 0) {
        hasDiff = true;
      }
      console.log(
        `${table.padEnd(24)} ${String(source).padStart(8)} ${String(target).padStart(8)} ${String(diff).padStart(8)}`
      );
    }
  } finally {
    await AppDataSource.destroy();
  }
  if (jsonWarnings.size > 0) {
    console.log('\n[migrate] WARNING: corrupt JSON values found in the SQLite source and migrated as NULL:');
    for (const [context, count] of jsonWarnings) {
      console.log(`  ${context}: ${count} row(s)`);
    }
  }
  if (hasDiff) {
    console.error('[migrate] Validation FAILED: row-count differences detected (see table above).');
    process.exitCode = 1;
  } else {
    console.log('[migrate] Validation OK: all migrated tables match the source.');
  }
}

// ---------------------------------------------------------------------------
// Entry point
// ---------------------------------------------------------------------------

async function main(): Promise<void> {
  const db = await openSourceDb();
  try {
    if (process.argv.includes('--count')) {
      await runCountMode(db);
    } else {
      await runMigration(db);
    }
  } finally {
    await closeSourceDb(db);
  }
}

main()
  .then(() => {
    process.exit(process.exitCode ?? 0);
  })
  .catch((err: unknown) => {
    const message = err instanceof Error ? err.message : String(err);
    console.error(`[migrate] Unexpected error: ${message}`);
    process.exit(1);
  });
