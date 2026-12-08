/**
 * Tests for the isolated DEMO catalog and the demo branches of the
 * Shipping / Warehouse business services.
 *
 * Invariants under test:
 *  - Without SKEY_DEMO_DATA=true the services return an explicit
 *    `available: false` result with an empty list and NO demo records.
 *  - With SKEY_DEMO_DATA=true (and no real Skey mapping configured) the
 *    services serve clearly marked demo records while `available` stays
 *    false and every response carries the DEMO_DATA_NOTICE.
 *  - Invalid UUIDs are rejected with ValidationError before any lookup.
 *  - Unknown demo IDs raise NotFoundError.
 *  - Demo records are never presented as real Skey data.
 */

const originalEnv = process.env;

beforeEach(() => {
  jest.resetModules();
  process.env = { ...originalEnv };
  process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-secret-not-for-production';
  delete process.env.SKEY_DEMO_DATA;
  delete process.env.SKEY_ENABLED;
  delete process.env.SKEY_SCHEMA_CONFIRMED;
});

afterAll(() => {
  process.env = originalEnv;
});

function loadDemoCatalog() {
  jest.resetModules();
  return require('../src/data/demoCatalog');
}

function loadServices() {
  jest.resetModules();
  return {
    shippingService: require('../src/services/business/shippingService').shippingService,
    warehouseService: require('../src/services/business/warehouseService').warehouseService,
  };
}

describe('demo catalog provider', () => {
  test('contains only clearly coded demo warehouses', () => {
    const { DEMO_WAREHOUSES } = loadDemoCatalog();
    expect(DEMO_WAREHOUSES).toHaveLength(2);
    for (const warehouse of DEMO_WAREHOUSES) {
      expect(warehouse.code).toMatch(/^DEMO-WH-/);
      expect(warehouse.isActive).toBe(true);
    }
  });

  test('contains only clearly coded demo shipping companies', () => {
    const { DEMO_SHIPPING_COMPANIES } = loadDemoCatalog();
    expect(DEMO_SHIPPING_COMPANIES).toHaveLength(3);
    for (const company of DEMO_SHIPPING_COMPANIES) {
      expect(company.code).toMatch(/^DEMO-SH-/);
      expect(company.isActive).toBe(true);
    }
  });

  test('demo data is gated behind SKEY_DEMO_DATA=true', () => {
    const catalog = loadDemoCatalog();
    expect(catalog.isDemoDataEnabled()).toBe(false);
    process.env.SKEY_DEMO_DATA = 'true';
    expect(catalog.isDemoDataEnabled()).toBe(true);
  });

  test('demo stock is keyed per warehouse', () => {
    const { DEMO_WAREHOUSES, getDemoWarehouseStock } = loadDemoCatalog();
    for (const warehouse of DEMO_WAREHOUSES) {
      const items = getDemoWarehouseStock(warehouse.id);
      expect(items.length).toBeGreaterThan(0);
      for (const item of items) {
        expect(item.warehouseId).toBe(warehouse.id);
      }
    }
  });
});

describe('shipping service — demo mode', () => {
  const DEMO_ID = '00000000-0000-4000-8000-0000000000e1';

  test('without demo flag returns explicit unavailable result, no demo data', async () => {
    const { shippingService } = loadServices();
    const result = await shippingService.getCompanies();
    expect(result.available).toBe(false);
    expect(result.demo).toBe(false);
    expect(result.companies).toEqual([]);
    expect(result.reason).toContain('not configured');
  });

  test('with demo flag serves marked demo companies while available stays false', async () => {
    process.env.SKEY_DEMO_DATA = 'true';
    const { shippingService } = loadServices();
    const result = await shippingService.getCompanies();
    expect(result.available).toBe(false);
    expect(result.demo).toBe(true);
    expect(result.companies.length).toBe(3);
    expect(result.reason).toContain('DEMO');
    expect(result.reason).toContain('NOT REAL SKEY DATA');
  });

  test('rejects invalid UUID before lookup', async () => {
    process.env.SKEY_DEMO_DATA = 'true';
    const { shippingService } = loadServices();
    await expect(shippingService.getCompanyById('companies')).rejects.toThrow('valid UUID');
  });

  test('returns demo company by id and NotFound for unknown demo id', async () => {
    process.env.SKEY_DEMO_DATA = 'true';
    const { shippingService } = loadServices();
    const result = await shippingService.getCompanyById(DEMO_ID);
    expect(result.demo).toBe(true);
    expect(result.available).toBe(false);
    expect(result.company.code).toBe('DEMO-SH-001');
    await expect(
      shippingService.getCompanyById('00000000-0000-4000-8000-0000000000e9'),
    ).rejects.toThrow('Shipping company');
  });
});

describe('warehouse service — demo mode', () => {
  const DEMO_ID = '00000000-0000-4000-8000-0000000000d1';

  test('without demo flag returns explicit unavailable result, no demo data', async () => {
    const { warehouseService } = loadServices();
    const result = await warehouseService.getWarehouses();
    expect(result.available).toBe(false);
    expect(result.demo).toBe(false);
    expect(result.warehouses).toEqual([]);
    expect(result.reason).toContain('not configured');
  });

  test('with demo flag serves marked demo warehouses while available stays false', async () => {
    process.env.SKEY_DEMO_DATA = 'true';
    const { warehouseService } = loadServices();
    const result = await warehouseService.getWarehouses();
    expect(result.available).toBe(false);
    expect(result.demo).toBe(true);
    expect(result.multiWarehouse).toBe(true);
    expect(result.warehouses).toHaveLength(2);
    expect(result.reason).toContain('DEMO');
  });

  test('returns demo warehouse by id and rejects invalid UUID', async () => {
    process.env.SKEY_DEMO_DATA = 'true';
    const { warehouseService } = loadServices();
    const result = await warehouseService.getWarehouseById(DEMO_ID);
    expect(result.demo).toBe(true);
    expect(result.warehouse.code).toBe('DEMO-WH-001');
    await expect(warehouseService.getWarehouseById('not-a-uuid')).rejects.toThrow('valid UUID');
    await expect(
      warehouseService.getWarehouseById('00000000-0000-4000-8000-0000000000d9'),
    ).rejects.toThrow('Warehouse');
  });

  test('demo stock is scoped to the requested warehouse', async () => {
    process.env.SKEY_DEMO_DATA = 'true';
    const { warehouseService } = loadServices();
    const result = await warehouseService.getWarehouseStock(DEMO_ID);
    expect(result.demo).toBe(true);
    expect(result.available).toBe(false);
    expect(result.items.length).toBeGreaterThan(0);
    for (const item of result.items) {
      expect(item.warehouseId).toBe(DEMO_ID);
      expect(item.sku).toMatch(/^DEMO-SKU-/);
    }
    await expect(warehouseService.getWarehouseStock('bad-id')).rejects.toThrow('valid UUID');
  });
});
export {};
