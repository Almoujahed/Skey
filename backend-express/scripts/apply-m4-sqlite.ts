import path from 'path';
import sqlite3 from 'sqlite3';

const dbFile = process.argv[2] || path.join(process.cwd(), 'data', 'blinkit.sqlite');

const run = (db: sqlite3.Database, sql: string, params: unknown[] = []): Promise<void> =>
  new Promise((resolve, reject) => {
    db.run(sql, params, (error) => (error ? reject(error) : resolve()));
  });

const all = <T = Record<string, unknown>>(db: sqlite3.Database, sql: string): Promise<T[]> =>
  new Promise((resolve, reject) => {
    db.all(sql, (error, rows) => (error ? reject(error) : resolve(rows as T[])));
  });

const ensureColumn = async (db: sqlite3.Database, table: string, column: string, definition: string) => {
  const columns = await all<{ name: string }>(db, `PRAGMA table_info("${table}")`);
  if (!columns.some((entry) => entry.name === column)) {
    await run(db, `ALTER TABLE "${table}" ADD COLUMN "${column}" ${definition}`);
    console.log(`Added ${table}.${column}`);
  }
};

const main = async () => {
  const db = new sqlite3.Database(dbFile);
  try {
    await run(db, 'BEGIN IMMEDIATE');
    await run(db, 'PRAGMA foreign_keys = ON');

    await ensureColumn(db, 'coupons', 'threshold_currency', "varchar(8) NOT NULL DEFAULT 'YER'");
    await ensureColumn(db, 'coupons', 'discount_currency', "varchar(8) NOT NULL DEFAULT 'YER'");
    await ensureColumn(db, 'coupons', 'eligible_product_ids', 'text');
    await ensureColumn(db, 'coupons', 'eligible_category_ids', 'text');
    await ensureColumn(db, 'coupons', 'eligible_customer_ids', 'text');
    await ensureColumn(db, 'coupons', 'is_first_order_only', 'boolean NOT NULL DEFAULT 0');
    await ensureColumn(db, 'coupons', 'free_delivery', 'boolean NOT NULL DEFAULT 0');
    await ensureColumn(db, 'coupons', 'is_stackable', 'boolean NOT NULL DEFAULT 0');

    await ensureColumn(db, 'orders', 'currency', "varchar(8) NOT NULL DEFAULT 'YER'");
    await ensureColumn(db, 'orders', 'eligible_subtotal', 'decimal(14,2) NOT NULL DEFAULT 0');
    await ensureColumn(db, 'orders', 'threshold_currency', 'varchar(8)');
    await ensureColumn(db, 'orders', 'exchange_rate', 'decimal(20,8)');
    await ensureColumn(db, 'orders', 'discount_currency', 'varchar(8)');
    await ensureColumn(db, 'orders', 'coupon_snapshot', 'text');

    await run(db, `CREATE TABLE IF NOT EXISTS coupon_redemptions (
      id varchar PRIMARY KEY NOT NULL,
      coupon_id varchar NOT NULL REFERENCES coupons(id),
      order_id varchar NOT NULL REFERENCES orders(id),
      user_id varchar NOT NULL REFERENCES users(id),
      coupon_code varchar(50) NOT NULL,
      discount_amount decimal(14,2) NOT NULL,
      eligible_subtotal decimal(14,2) NOT NULL,
      currency varchar(8) NOT NULL,
      threshold_currency varchar(8) NOT NULL,
      exchange_rate decimal(20,8) NOT NULL,
      created_at datetime NOT NULL DEFAULT (datetime('now'))
    )`);

    await ensureColumn(db, 'coupon_redemptions', 'released_at', 'datetime NULL');
    await ensureColumn(db, 'coupon_redemptions', 'release_reason', 'varchar(50) NULL');

    await run(db, 'CREATE UNIQUE INDEX IF NOT EXISTS uq_coupon_redemptions_order_coupon ON coupon_redemptions(order_id, coupon_id)');
    await run(db, 'CREATE INDEX IF NOT EXISTS idx_coupon_redemptions_coupon ON coupon_redemptions(coupon_id)');
    await run(db, 'CREATE INDEX IF NOT EXISTS idx_coupon_redemptions_user ON coupon_redemptions(user_id)');
    await run(db, 'CREATE INDEX IF NOT EXISTS idx_coupon_redemptions_released_at ON coupon_redemptions(released_at)');

    await run(db, `CREATE TABLE IF NOT EXISTS exchange_rates (
      id varchar PRIMARY KEY NOT NULL,
      base_currency varchar(8) NOT NULL,
      quote_currency varchar(8) NOT NULL,
      rate decimal(20,8) NOT NULL,
      is_active boolean NOT NULL DEFAULT 1,
      created_by varchar,
      created_at datetime NOT NULL DEFAULT (datetime('now')),
      updated_at datetime NOT NULL DEFAULT (datetime('now')),
      CONSTRAINT uq_exchange_rates_pair UNIQUE(base_currency, quote_currency)
    )`);

    const integrity = await all<{ integrity_check: string }>(db, 'PRAGMA integrity_check');
    if (integrity[0]?.integrity_check !== 'ok') throw new Error('SQLite integrity check failed');
    await run(db, 'COMMIT');
    console.log('SQLite M4 + M4b schema is up to date (idempotent, no data deleted).');
  } catch (error) {
    await run(db, 'ROLLBACK').catch(() => undefined);
    throw error;
  } finally {
    db.close();
  }
};

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
