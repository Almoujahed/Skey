/**
 * Jest globalTeardown: stops the embedded PostgreSQL started by
 * pg-global-setup.js (same databaseDir/port — pg_ctl stop does not need the
 * original process handle).
 */
const fs = require('fs');
const os = require('os');
const path = require('path');

const CONFIG_PATH = path.join(os.tmpdir(), 'skey-epg.json');

module.exports = async () => {
  if (!fs.existsSync(CONFIG_PATH)) return;
  const config = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8'));
  try {
    const EmbeddedPostgres = require('embedded-postgres').default;
    const pg = new EmbeddedPostgres({
      databaseDir: config.databaseDir,
      port: config.port,
      user: 'postgres',
      password: 'postgres',
      persistent: false,
    });
    await pg.stop();
    console.log('[pg-global-teardown] PostgreSQL stopped');
  } catch (e) {
    console.warn('[pg-global-teardown] stop warning:', e.message);
  } finally {
    fs.unlinkSync(CONFIG_PATH);
  }
};
