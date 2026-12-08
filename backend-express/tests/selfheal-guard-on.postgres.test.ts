/**
 * PAYMENT_SCHEMA_SELF_HEAL = 'true' — opt-in path applies the EXACT DDL the
 * migration ships (uuid PKs/defaults), proving self-heal and the migration
 * can never diverge. Companion to selfheal-guard-off.postgres.test.ts.
 */
import fs from 'fs';
import os from 'os';
import path from 'path';

jest.setTimeout(120000);

process.env.JWT_SECRET = 'pg-guard-test-secret';
const { Client } = require('pg');
const CONFIG = JSON.parse(fs.readFileSync(path.join(os.tmpdir(), 'skey-epg.json'), 'utf8'));

describe('PAYMENT_SCHEMA_SELF_HEAL = "true"', () => {
  test('initializeDatabase creates the payment tables with uuid types', async () => {
    const c = new Client({ connectionString: CONFIG.dbs.guard_on });
    await c.connect();
    const stub = (n: string) =>
      `CREATE TABLE ${n} (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), external_id varchar(100) NULL)`;
    await c.query(`${stub('categories')}; ${stub('products')}; ${stub('brands')}; ${stub('orders')};`);
    await c.end();

    process.env.PAYMENT_SCHEMA_SELF_HEAL = 'true';
    process.env.DB_TYPE = 'postgres';
    process.env.NODE_ENV = 'production';
    process.env.DATABASE_URL = CONFIG.dbs.guard_on;
    const { initializeDatabase } = require('../src/config/database');
    const ds = await initializeDatabase();

    const v = new Client({ connectionString: CONFIG.dbs.guard_on });
    await v.connect();
    const r = await v.query(
      `SELECT to_regclass('public.payments') p, to_regclass('public.idempotency_keys') i, to_regclass('public.payment_audit') a`
    );
    expect(r.rows[0].p).toBe('payments');
    expect(r.rows[0].i).toBe('idempotency_keys');
    expect(r.rows[0].a).toBe('payment_audit');
    const col = await v.query(
      `SELECT table_name, column_name, udt_name, column_default
       FROM information_schema.columns
       WHERE column_name = 'id' AND table_name IN ('payments','payment_audit','idempotency_keys')`
    );
    await v.end();
    for (const row of col.rows) {
      expect(row.udt_name).toBe('uuid');
      expect(String(row.column_default)).toContain('gen_random_uuid()');
    }
    await ds.destroy();
  });
});
