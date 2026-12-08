/**
 * Jest globalSetup for the PostgreSQL-backed suites: boots one real
 * PostgreSQL server (embedded-postgres 17) and creates one database per
 * suite. Runs in the main Jest process (plain Node require — ESM packages
 * like embedded-postgres load fine here, unlike inside the test sandbox).
 */
const fs = require('fs');
const os = require('os');
const path = require('path');

const CONFIG_PATH = path.join(os.tmpdir(), 'skey-epg.json');

module.exports = async () => {
  const EmbeddedPostgres = require('embedded-postgres').default;
  const { Client } = require('pg');

  const databaseDir = path.join(os.tmpdir(), `skey-epg-${Date.now()}`);
  const port = 55444;
  const pg = new EmbeddedPostgres({ databaseDir, port, user: 'postgres', password: 'postgres', persistent: false });
  await pg.initialise();
  await pg.start();

  const base = `postgres://postgres:postgres@127.0.0.1:${port}`;
  const client = new Client({ connectionString: `${base}/postgres` });
  await client.connect();
  const dbs = ['pg_migration', 'pg_service', 'pg_guard_off', 'pg_guard_on', 'pg_inventory'];
  for (const db of dbs) {
    await client.query(`DROP DATABASE IF EXISTS ${db}`);
    await client.query(`CREATE DATABASE ${db}`);
    // Test-environment shim: TypeORM synchronize emits DEFAULT
    // uuid_generate_v4() for uuid PKs (uuid-ossp, present on Neon but not in
    // the embedded cluster). Alias it to the built-in gen_random_uuid().
    const per = new Client({ connectionString: `${base}/${db}` });
    await per.connect();
    await per.query(
      `CREATE OR REPLACE FUNCTION uuid_generate_v4() RETURNS uuid AS 'SELECT gen_random_uuid()' LANGUAGE sql VOLATILE`
    );
    await per.end();
  }
  await client.end();

  fs.writeFileSync(
    CONFIG_PATH,
    JSON.stringify({
      port,
      databaseDir,
      dbs: {
        migration: `${base}/pg_migration`,
        service: `${base}/pg_service`,
        guard_off: `${base}/pg_guard_off`,
        guard_on: `${base}/pg_guard_on`,
        inventory: `${base}/pg_inventory`,
      },
    })
  );
  console.log(`[pg-global-setup] PostgreSQL 17 ready on 127.0.0.1:${port} (config: ${CONFIG_PATH})`);
};
