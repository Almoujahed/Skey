process.env.DB_TYPE = 'sqlite';
process.env.DB_FILE = ':memory:';
process.env.JWT_SECRET = 'dbg';
process.env.SKEY_ENABLED = 'false';
(async () => {
  const { AppDataSource } = require('./src/config/database');
  const { merchantService } = require('./src/services/business/merchantService');
  await AppDataSource.initialize();
  // create schema for all entities (sqlite in-memory needs sync)
  await AppDataSource.synchronize();
  try {
    const stores = await merchantService.listStores();
    console.log('LIST_OK:', stores.length);
    const s = await merchantService.createStore({ storeName: 'Debug Store', subdomain: 'debugstore', partnerEmail: 'dbg@test.dev', ownerEmail: 'own@test.dev', ownerFirstName: 'D', ownerLastName: 'B', password: 'Debug1234!' });
    console.log('CREATE_OK:', s.storeName, '| owner:', s.ownerEmail);
    const sf = await merchantService.getPublicStorefront('debugstore');
    console.log('STOREFRONT_OK:', sf.storeName);
  } catch (e: any) {
    console.log('ERROR:', e.constructor.name, '|', e.message);
    console.log((e.stack || '').split('\n').slice(0, 8).join(' | '));
  }
  await AppDataSource.destroy();
  process.exit(0);
})().catch((e: any) => { console.error('FATAL', e.message); process.exit(1); });
