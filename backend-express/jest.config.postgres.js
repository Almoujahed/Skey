const base = require('./package.json').jest;

module.exports = {
  ...base,
  globalSetup: '<rootDir>/tests/pg-global-setup.js',
  globalTeardown: '<rootDir>/tests/pg-global-teardown.js',
  setupFiles: ['<rootDir>/tests/pg-env.js'],
  testPathIgnorePatterns: ['/node_modules/'],
  testMatch: [
    '<rootDir>/tests/migration-m2.postgres.test.ts',
    '<rootDir>/tests/paymentSystem.postgres.test.ts',
    '<rootDir>/tests/selfheal-guard-off.postgres.test.ts',
    '<rootDir>/tests/selfheal-guard-on.postgres.test.ts',
    '<rootDir>/tests/inventoryLifecycle.postgres.test.ts',
  ],
};
