/**
 * Tests for the single-product admin CRUD service
 * (ProductAdminService.createProduct / updateProduct / deleteProduct).
 *
 * These tests exercise the validation layer only: every assertion here
 * rejects BEFORE any database access, so no DataSource connection is
 * required and no store data is touched.
 *
 * Assertions use statusCode/code (not class identity) because the service
 * and the errors module are loaded through jest.resetModules().
 *
 * Invariants under test:
 *  - Required fields (sku, name, categoryId, basePrice, unit) are enforced.
 *  - Prices reject >2 decimal places, non-finite values and out-of-range values.
 *  - UUID fields (categoryId, product id) are validated up front.
 *  - stockQuantity rejects negative / non-integer values.
 *  - All rejections are 400 VALIDATION_ERROR.
 */

const originalEnv = process.env;

beforeEach(() => {
  jest.resetModules();
  process.env = { ...originalEnv };
  process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-secret-not-for-production';
});

afterAll(() => {
  process.env = originalEnv;
});

function loadService() {
  jest.resetModules();
  return require('../src/services/business/productAdminService').productAdminService;
}

const EXPECT_400 = { statusCode: 400, code: 'VALIDATION_ERROR' };

describe('ProductAdminService.createProduct validation', () => {
  test('rejects empty input with 400 VALIDATION_ERROR', async () => {
    const service = loadService();
    await expect(service.createProduct({} as never)).rejects.toMatchObject(EXPECT_400);
  });

  test('rejects when required fields are missing', async () => {
    const service = loadService();
    await expect(service.createProduct({ sku: 'SKU-T-001', name: 'Test Product' } as never)).rejects.toMatchObject(EXPECT_400);
  });

  test('rejects non-uuid categoryId before any database lookup', async () => {
    const service = loadService();
    const input = {
      sku: 'SKU-T-002',
      name: 'Test Product',
      categoryId: 'not-a-uuid',
      basePrice: 10,
      unit: 'pc',
    };
    await expect(service.createProduct(input)).rejects.toMatchObject(EXPECT_400);
  });

  test('rejects prices with more than two decimals', async () => {
    const service = loadService();
    const input = {
      sku: 'SKU-T-003',
      name: 'Test Product',
      categoryId: '00000000-0000-4000-8000-000000000001',
      basePrice: 10.999,
      unit: 'pc',
    };
    await expect(service.createProduct(input)).rejects.toMatchObject(EXPECT_400);
  });

  test('rejects zero and negative basePrice', async () => {
    const service = loadService();
    const base = {
      sku: 'SKU-T-004',
      name: 'Test Product',
      categoryId: '00000000-0000-4000-8000-000000000001',
      unit: 'pc',
    };
    await expect(service.createProduct({ ...base, basePrice: 0 })).rejects.toMatchObject(EXPECT_400);
    await expect(service.createProduct({ ...base, basePrice: -5 })).rejects.toMatchObject(EXPECT_400);
  });

  test('rejects negative and non-integer stockQuantity', async () => {
    const service = loadService();
    const base = {
      sku: 'SKU-T-005',
      name: 'Test Product',
      categoryId: '00000000-0000-4000-8000-000000000001',
      basePrice: 10,
      unit: 'pc',
    };
    await expect(service.createProduct({ ...base, stockQuantity: -1 })).rejects.toMatchObject(EXPECT_400);
    await expect(service.createProduct({ ...base, stockQuantity: 1.5 })).rejects.toMatchObject(EXPECT_400);
  });

  test('rejects boolean-typed fields that are not booleans', async () => {
    const service = loadService();
    const input = {
      sku: 'SKU-T-006',
      name: 'Test Product',
      categoryId: '00000000-0000-4000-8000-000000000001',
      basePrice: 10,
      unit: 'pc',
      isActive: 'yes',
    };
    await expect(service.createProduct(input as never)).rejects.toMatchObject(EXPECT_400);
  });

  test('rejects non-uuid brandId before any database lookup', async () => {
    const service = loadService();
    const input = {
      sku: 'SKU-T-007',
      name: 'Test Product',
      categoryId: '00000000-0000-4000-8000-000000000001',
      basePrice: 10,
      unit: 'pc',
      brandId: 'not-a-uuid',
    };
    await expect(service.createProduct(input)).rejects.toMatchObject(EXPECT_400);
  });
});

describe('ProductAdminService.updateProduct validation', () => {
  test('rejects invalid product id (UUID check before database lookup)', async () => {
    const service = loadService();
    await expect(service.updateProduct('not-a-uuid', { name: 'X' })).rejects.toMatchObject(EXPECT_400);
  });

  test('rejects invalid field values in the payload', async () => {
    const service = loadService();
    const id = '00000000-0000-4000-8000-0000000000aa';
    await expect(service.updateProduct(id, { basePrice: 1.005 })).rejects.toMatchObject(EXPECT_400);
    await expect(service.updateProduct(id, { stockQuantity: -3 })).rejects.toMatchObject(EXPECT_400);
    await expect(service.updateProduct(id, { categoryId: 'bad' })).rejects.toMatchObject(EXPECT_400);
    await expect(service.updateProduct(id, { brandId: 'bad' })).rejects.toMatchObject(EXPECT_400);
  });
});

describe('ProductAdminService.deleteProduct validation', () => {
  test('rejects invalid product id before database lookup', async () => {
    const service = loadService();
    await expect(service.deleteProduct('xyz')).rejects.toMatchObject(EXPECT_400);
  });
});
export {};
