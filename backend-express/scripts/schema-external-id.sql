-- Skey Store: central-id columns (categories, products, brands)
-- Additive, idempotent, data-preserving. Safe to re-run.
-- Run against the project's PostgreSQL (Vercel Dashboard → Storage /
-- your Neon console query editor) if the automated build step cannot
-- reach the database.

ALTER TABLE categories ADD COLUMN IF NOT EXISTS external_id VARCHAR(100) NULL;
ALTER TABLE products   ADD COLUMN IF NOT EXISTS external_id VARCHAR(100) NULL;
ALTER TABLE brands     ADD COLUMN IF NOT EXISTS external_id VARCHAR(100) NULL;

CREATE UNIQUE INDEX IF NOT EXISTS uq_categories_external_id ON categories (external_id);
CREATE UNIQUE INDEX IF NOT EXISTS uq_products_external_id   ON products (external_id);
CREATE UNIQUE INDEX IF NOT EXISTS uq_brands_external_id     ON brands (external_id);

-- Verification: each of the six checks below must return 1 row.
SELECT table_name, column_name
  FROM information_schema.columns
 WHERE column_name = 'external_id'
   AND table_name IN ('categories', 'products', 'brands')
 ORDER BY table_name;

SELECT indexname FROM pg_indexes
 WHERE indexname IN (
   'uq_categories_external_id',
   'uq_products_external_id',
   'uq_brands_external_id'
 ) ORDER BY indexname;
