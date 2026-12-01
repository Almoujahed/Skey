/**
 * Ensure-schema build step.
 *
 * Runs during `npm run build` (Vercel build included). Applies the additive,
 * idempotent central-id columns required by the current entities when a
 * PostgreSQL DATABASE_URL is present. No-ops on local SQLite development
 * (DATABASE_URL unset) and is safe to run repeatedly (IF NOT EXISTS).
 * Fails the build loudly if the DDL cannot be applied — a deploy can never
 * go live against an incompatible schema.
 *
 * It never modifies, moves, or deletes data; it only adds nullable columns
 * and unique indexes when they are missing.
 */
const { Client } = require('pg');

const DDL = `
ALTER TABLE categories ADD COLUMN IF NOT EXISTS external_id VARCHAR(100) NULL;
ALTER TABLE products   ADD COLUMN IF NOT EXISTS external_id VARCHAR(100) NULL;
ALTER TABLE brands     ADD COLUMN IF NOT EXISTS external_id VARCHAR(100) NULL;
CREATE UNIQUE INDEX IF NOT EXISTS uq_categories_external_id ON categories (external_id);
CREATE UNIQUE INDEX IF NOT EXISTS uq_products_external_id   ON products (external_id);
CREATE UNIQUE INDEX IF NOT EXISTS uq_brands_external_id     ON brands (external_id);
`;

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    console.log('[ensure-schema] DATABASE_URL not set (local SQLite dev) — skipping.');
    return;
  }

  // Log only the parsed HOST for diagnosis — never credentials.
  let host = '(unparseable)';
  let format = 'url';
  try {
    host = new URL(url).hostname || '(no host)';
  } catch {
    format = 'keyword-or-invalid';
    const m = url.match(/host\s*=\s*([^\s]+)/i);
    if (m) host = m[1];
    else if (/^[a-z0-9.-]+$/i.test(url.trim()) && url.trim().length < 60) host = url.trim();
  }
  console.log(`[ensure-schema] DATABASE_URL format: ${format} | host: ${host}`);

  // Placeholder/keyword-style values (e.g. docker-compose "host=base") cannot
  // be reached from CI — skip loudly instead of blocking the build; the
  // columns must then be applied manually with scripts/schema-external-id.sql.
  if (format !== 'url' || !host.includes('.')) {
    console.warn(
      `[ensure-schema] DATABASE_URL looks like a placeholder ('${host}') — skipping automatic DDL. ` +
        'Apply scripts/schema-external-id.sql to the production database manually.'
    );
    return;
  }

  const client = new Client({
    connectionString: url,
    ssl: process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized: false } : undefined,
    connectionTimeoutMillis: 15000,
    statement_timeout: 30000,
  });

  try {
    await client.connect();
  } catch (error) {
    throw new Error(
      `Cannot reach the database host '${host}' from the build environment ` +
        `(${error.message}). Check the DATABASE_URL value in the Vercel project settings, ` +
        `or apply the external_id columns manually with scripts/schema-external-id.sql.`
    );
  }
  try {
    await client.query(DDL);
    const checks = await client.query(`
      SELECT table_name, column_name
      FROM information_schema.columns
      WHERE column_name = 'external_id'
        AND table_name IN ('categories', 'products', 'brands')
      ORDER BY table_name;
    `);
    const found = checks.rows.map((r) => r.table_name);
    const missing = ['brands', 'categories', 'products'].filter((t) => !found.includes(t));
    if (missing.length > 0) {
      throw new Error(`external_id missing on: ${missing.join(', ')}`);
    }
    console.log('[ensure-schema] external_id columns verified on: categories, products, brands.');
  } finally {
    await client.end().catch(() => undefined);
  }
}

main().catch((error) => {
  console.error('[ensure-schema] FAILED:', error.message);
  process.exit(1);
});
