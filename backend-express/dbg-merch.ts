process.env.DB_TYPE = 'postgres';
process.env.DB_SCHEMA = 'demo';
process.env.SKEY_ENABLED = 'false';
process.env.LOCAL_PG_CONFIRMED = 'acda2197b3d0262e930f93da701f95bab946673eb3b1416e8bd07bdaf3ec57cf';
const fs = require('fs');
const bak = fs.readFileSync((process.env.USERPROFILE || '') + '/.skey-phase1a-backups/20261209-095736/env.secure.bak', 'utf8');
process.env.DATABASE_URL = bak.match(/^DATABASE_URL=(.+)$/m)[1].trim();

(async () => {
  const { AppDataSource } = require('./src/config/database');
  const { merchantService } = require('./src/services/business/merchantService');
  await AppDataSource.initialize();
  try {
    const stores = await merchantService.listStores();
    console.log('LIST_OK:', stores.length);
    const s = await merchantService.createStore({ storeName: 'Debug Store', subdomain: 'debug' + Date.now().toString(36), partnerEmail: 'dbg.' + Date.now() + '@t.dev', ownerEmail: 'own.' + Date.now() + '@t.dev', ownerFirstName: 'D', ownerLastName: 'B', password: 'Debug1234!' });
    console.log('CREATE_OK:', s.storeName, s.subdomain);
    const sf = await merchantService.getPublicStorefront(s.subdomain);
    console.log('STOREFRONT_OK:', sf.storeName);
  } catch (e: any) {
    console.log('ERROR:', e.constructor.name, e.message);
    console.log((e.stack || '').split('\n').slice(0, 6).join(' | '));
  }
  await AppDataSource.destroy();
  process.exit(0);
})().catch((e: any) => { console.error('FATAL', e.message); process.exit(1); });
