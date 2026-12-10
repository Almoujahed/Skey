-- M3: Integration Ledger + Order ERP Reference + Price Version
-- Additive, backward-compatible, NULL-safe: existing code and data keep
-- working before and after this migration. Zero data backfill, zero changes
-- to existing rows. Local SQLite dev: managed by TypeORM synchronize.
-- Production (PostgreSQL/Neon): run AFTER approval, BEFORE deploying code
-- that uses these fields.

BEGIN;

-- 1) Price version on products (nullable; set by central sync when provided)
ALTER TABLE products ADD COLUMN IF NOT EXISTS price_version varchar(64) NULL;

-- 2) ERP order linkage on orders (nullable; unique among non-null values)
ALTER TABLE orders ADD COLUMN IF NOT EXISTS erp_reference varchar(100) NULL;
CREATE UNIQUE INDEX IF NOT EXISTS uq_orders_erp_reference ON orders ("erp_reference");

-- 3) Durable stock-movement ledger (written in the same DB transaction as
--    atomic stock deductions/restorations)
CREATE TABLE IF NOT EXISTS inventory_movements (
  "id"           uuid PRIMARY KEY NOT NULL DEFAULT gen_random_uuid(),
  "product_id"   uuid NOT NULL REFERENCES products ("id"),
  "kind"         varchar(24) NOT NULL,             -- deduct | restore
  "quantity"     integer NOT NULL,
  "stock_before" integer NOT NULL,
  "stock_after"  integer NOT NULL,
  "source"       varchar(40) NOT NULL,             -- order.create | order.cancel | order.status.* | ...
  "reference_id" uuid NULL,
  "created_at"   timestamp NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_inv_mov_product ON inventory_movements ("product_id");
CREATE INDEX IF NOT EXISTS idx_inv_mov_created ON inventory_movements ("created_at");

COMMIT;

-- ── Verification (expected results noted) ──────────────────────────────────
-- SELECT column_name, udt_name, is_nullable FROM information_schema.columns
--   WHERE (table_name='products' AND column_name='price_version')
--      OR (table_name='orders' AND column_name='erp_reference');       -- 2 rows, varchar, YES
-- SELECT COUNT(*) FROM inventory_movements;                             -- 0
-- SELECT indexname FROM pg_catalog.pg_indexes WHERE tablename='inventory_movements'; -- 3 rows
-- SELECT COUNT(*) FROM orders;       -- UNCHANGED
-- SELECT COUNT(*) FROM products;     -- UNCHANGED

-- ── Rollback (additive objects only — no historical data touched) ──────────
-- BEGIN;
--   DROP TABLE IF EXISTS inventory_movements;
--   DROP INDEX IF EXISTS uq_orders_erp_reference;
--   ALTER TABLE orders DROP COLUMN IF EXISTS erp_reference;
--   ALTER TABLE products DROP COLUMN IF EXISTS price_version;
-- COMMIT;
