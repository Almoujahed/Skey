/**
 * Per-suite environment for the PostgreSQL-backed tests: points
 * TEST_DATABASE_URL at the dedicated inventory database and degrades PostGIS
 * columns (the embedded cluster has no PostGIS extension; Neon production
 * does — these suites never exercise spatial data).
 */
const fs = require('fs');
const os = require('os');
const path = require('path');

const config = JSON.parse(fs.readFileSync(path.join(os.tmpdir(), 'skey-epg.json'), 'utf8'));
process.env.TEST_DATABASE_URL = config.dbs.inventory;
process.env.DB_SPATIAL = 'off';
