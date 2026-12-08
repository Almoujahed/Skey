/**
 * PAYMENT_SCHEMA_SELF_HEAL — default OFF (production safety gate C).
 * A dedicated file so the src module graph loads exactly once (fresh jest
 * registry per file); see selfheal-guard-on.postgres.test.ts for the ON case.
 */
import fs from 'fs';
import os from 'os';
import path from 'path';

jest.setTimeout(120000);

process.env.JWT_SECRET = 'pg-guard-test-secret';
const { Client } = require('pg');
const CONFIG = JSON.parse(fs.readFileSync(path.join(os.tmpdir(), 'skey-epg.json'), 'utf8'));

describe('PAYMENT_SCHEMA_SELF_HEAL default OFF', () => {
  test('initializeDatabase creates NO payment tables — no bypass by omission', async () => {
    // Stubs so the pre-existing SCHEMA_SELF_HEAL_DDL (external_id) no-ops.
    const c = new Client({ connectionString: CONFIG.dbs.guard_off });
    await c.connect();
    const stub = (n: string) =>
      `CREATE TABLE ${n} (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), external_id varchar(100) NULL)`;
    await c.query(`${stub('categories')}; ${stub('products')}; ${stub('brands')}; ${stub('orders')};`);
    await c.end();

    delete process.env.PAYMENT_SCHEMA_SELF_HEAL; // absent = OFF
    process.env.DB_TYPE = 'postgres';
    process.env.NODE_ENV = 'production'; // synchronize OFF — production-like
    process.env.DATABASE_URL = CONFIG.dbs.guard_off;
    const { initializeDatabase } = require('../src/config/database');
    const ds = await initializeDatabase();
    expect(ds.isInitialized).toBe(true);

    const v = new Client({ connectionString: CONFIG.dbs.guard_off });
    await v.connect();
    const r = await v.query(
      `SELECT to_regclass('public.payments') p, to_regclass('public.idempotency_keys') i, to_regclass('public.payment_audit') a`
    );
    await v.end();
    expect(r.rows[0].p).toBeNull();
    expect(r.rows[0].i).toBeNull();
    expect(r.rows[0].a).toBeNull();
    await ds.destroy();
  });
});
