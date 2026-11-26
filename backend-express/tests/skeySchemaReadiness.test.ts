const {
  getSchemaReadinessReport,
  assertSkeySchemaReady,
} = require('../src/repositories/skey/skeySchemaConfig');
const { SkeyUnavailableError } = require('../src/utils/errors');

describe('Skey schema readiness guard', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    jest.resetModules();
    process.env = { ...originalEnv };
    delete process.env.SKEY_SCHEMA_CONFIRMED;
    delete process.env.SKEY_CATEGORY_TABLE;
    delete process.env.SKEY_PRODUCT_TABLE;
    delete process.env.SKEY_CUSTOMER_TABLE;
    delete process.env.SKEY_INVENTORY_TABLE;
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  function reload() {
    jest.resetModules();
    return require('../src/repositories/skey/skeySchemaConfig');
  }

  test('reports unconfirmed when SKEY_SCHEMA_CONFIRMED is missing', () => {
    process.env.SKEY_SCHEMA_CONFIRMED = 'false';
    process.env.SKEY_CATEGORY_TABLE = 'real_categories';
    process.env.SKEY_PRODUCT_TABLE = 'real_products';
    process.env.SKEY_CUSTOMER_TABLE = 'real_customers';
    process.env.SKEY_INVENTORY_TABLE = 'real_inventory';

    const { getSchemaReadinessReport: report } = reload();
    const result = report();
    expect(result.confirmed).toBe(false);
    expect(result.unconfirmedItems).toContain('SKEY_SCHEMA_CONFIRMED=true');
  });

  test('reports missing table mappings', () => {
    process.env.SKEY_SCHEMA_CONFIRMED = 'true';
    process.env.SKEY_CATEGORY_TABLE = 'real_categories';
    // product, customer, inventory table env vars intentionally omitted

    const { getSchemaReadinessReport: report } = reload();
    const result = report();
    expect(result.confirmed).toBe(false);
    expect(result.unconfirmedItems).toContain('SKEY_PRODUCT_TABLE (real products table name)');
    expect(result.unconfirmedItems).toContain('SKEY_CUSTOMER_TABLE (real customers table name)');
    expect(result.unconfirmedItems).toContain('SKEY_INVENTORY_TABLE (real inventory table name)');
    expect(result.unconfirmedItems).not.toContain('SKEY_CATEGORY_TABLE (real categories table name)');
  });

  test('throws SkeyUnavailableError with exact missing schema info', () => {
    process.env.SKEY_SCHEMA_CONFIRMED = 'false';
    delete process.env.SKEY_CATEGORY_TABLE;

    const { assertSkeySchemaReady: assertReady } = reload();
    let caught: any;
    try {
      assertReady();
    } catch (error) {
      caught = error;
    }

    expect(caught).toBeDefined();
    expect(caught.name).toBe('SkeyUnavailableError');
    expect(caught.code).toBe('SKEY_UNAVAILABLE');
    expect(caught.message).toContain('SKEY_SCHEMA_CONFIRMED=true');
    expect(caught.message).toContain('SKEY_CATEGORY_TABLE');
  });

  test('passes when schema is fully confirmed', () => {
    process.env.SKEY_SCHEMA_CONFIRMED = 'true';
    process.env.SKEY_CATEGORY_TABLE = 'real_categories';
    process.env.SKEY_PRODUCT_TABLE = 'real_products';
    process.env.SKEY_CUSTOMER_TABLE = 'real_customers';
    process.env.SKEY_INVENTORY_TABLE = 'real_inventory';
    process.env.SKEY_SHIPPING_COMPANY_TABLE = 'real_shipping_companies';
    process.env.SKEY_WAREHOUSE_TABLE = 'real_warehouses';

    const { getSchemaReadinessReport: report, assertSkeySchemaReady: assertReady } = reload();
    const result = report();
    expect(result.confirmed).toBe(true);
    expect(result.unconfirmedItems).toHaveLength(0);
    expect(() => assertReady()).not.toThrow();
  });
});
