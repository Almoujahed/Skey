/**
 * Central ID acceptance & insert compatibility integration tests.
 *
 * Runs the real CentralSyncService against a real in-memory SQLite database.
 * Central ids deliberately use NON-UUID values (integers-as-strings, ERP
 * codes) to prove the local UUID primary keys are not abused and the central
 * identifier is preserved verbatim — never converted, never regenerated.
 */

process.env.DB_TYPE = 'sqlite';
process.env.DB_FILE = ':memory:';
process.env.JWT_SECRET = 'central-sync-test-secret';

const { AppDataSource } = require('../src/config/database');
const { centralSyncService } = require('../src/services/business/centralSyncService');
const { Category } = require('../src/models/Category');
const { Product } = require('../src/models/Product');

const EXPECT_400 = { statusCode: 400, code: 'VALIDATION_ERROR' };
const EXPECT_409 = { statusCode: 409, code: 'CONFLICT' };

beforeAll(async () => {
  await AppDataSource.initialize();
});

afterAll(async () => {
  await AppDataSource.destroy();
});

describe('central id acceptance', () => {
  test('INSERT category keeps a non-UUID central id verbatim and is retrievable by it', async () => {
    const { category, action } = await centralSyncService.upsertCategory({
      id: 'ERP-CAT-100456',
      name: 'Central Beverages',
    });

    expect(action).toBe('created');
    expect(category.externalId).toBe('ERP-CAT-100456');
    expect(category.id).toMatch(/^[0-9a-f-]{36}$/i); // local PK untouched, still UUID

    const found = await centralSyncService.lookup('category', 'ERP-CAT-100456');
    expect(found.id).toBe(category.id);
    expect(found.name).toBe('Central Beverages');
  });

  test('re-syncing the same central id updates the same row (idempotent, no duplicate)', async () => {
    const first = await centralSyncService.upsertCategory({ id: 'ERP-CAT-2001', name: 'Sync Me' });
    const second = await centralSyncService.upsertCategory({ id: 'ERP-CAT-2001', name: 'Sync Me Renamed' });

    expect(first.action).toBe('created');
    expect(second.action).toBe('updated');
    expect(second.category.id).toBe(first.category.id);
    expect(second.category.name).toBe('Sync Me Renamed');

    const rows = await AppDataSource.getRepository(Category).find({ where: { externalId: 'ERP-CAT-2001' } });
    expect(rows).toHaveLength(1);
  });

  test('re-linking a row to a different central id is refused (409)', async () => {
    const { category } = await centralSyncService.upsertCategory({ id: 'ERP-CAT-3001', name: 'Linked' });

    await expect(
      centralSyncService.upsertCategory({ id: 'ERP-CAT-3002', slug: category.slug })
    ).rejects.toMatchObject(EXPECT_409);
  });

  test('soft-deleted central row is restored on re-sync instead of duplicate insert', async () => {
    const { category } = await centralSyncService.upsertCategory({ id: 'ERP-CAT-4001', name: 'Ghost' });
    await AppDataSource.getRepository(Category).softDelete(category.id);

    const again = await centralSyncService.upsertCategory({ id: 'ERP-CAT-4001', name: 'Ghost Returns' });

    expect(again.action).toBe('updated');
    expect(again.category.id).toBe(category.id);
    expect(again.category.deletedAt).toBeNull();
    const rows = await AppDataSource.getRepository(Category).find({ where: { externalId: 'ERP-CAT-4001' } });
    expect(rows).toHaveLength(1);
  });

  test('product INSERT keeps central id and links to category via central id', async () => {
    await centralSyncService.upsertCategory({ id: 'ERP-CAT-5001', name: 'Central Grocery' });

    const { product, action } = await centralSyncService.upsertProduct({
      id: 'ERP-PROD-90001',
      sku: 'SKU-CENTRAL-1',
      name: 'Central Milk 1L',
      price: 42.5,
      categoryExternalId: 'ERP-CAT-5001',
    });

    expect(action).toBe('created');
    expect(product.externalId).toBe('ERP-PROD-90001');
    const category = await AppDataSource.getRepository(Category).findOne({ where: { externalId: 'ERP-CAT-5001' } });
    expect(product.categoryId).toBe(category.id);
  });

  test('product relation via snake_case category_id works too', async () => {
    await centralSyncService.upsertCategory({ id: 'ERP-CAT-5002', name: 'Central Dairy' });

    const { product } = await centralSyncService.upsertProduct({
      id: 'ERP-PROD-90002',
      sku: 'SKU-CENTRAL-2',
      name: 'Central Cheese',
      price: 99.9,
      category_id: 'ERP-CAT-5002',
    });

    const category = await AppDataSource.getRepository(Category).findOne({ where: { externalId: 'ERP-CAT-5002' } });
    expect(product.categoryId).toBe(category.id);
  });

  test('product with unknown categoryExternalId is rejected without creating anything', async () => {
    const before = await AppDataSource.getRepository(Product).count();

    await expect(
      centralSyncService.upsertProduct({
        id: 'ERP-PROD-90003',
        sku: 'SKU-CENTRAL-3',
        name: 'Orphan Product',
        price: 10,
        categoryExternalId: 'ERP-CAT-DOES-NOT-EXIST',
      })
    ).rejects.toMatchObject({ statusCode: 422, code: 'CATEGORY_MAPPING_NOT_FOUND' });

    expect(await AppDataSource.getRepository(Product).count()).toBe(before);
  });

  test('brand INSERT keeps central id; product links to brand via central id', async () => {
    const { brand } = await centralSyncService.upsertBrand({ id: 'ERP-BRAND-7001', name: 'Central Farms' });
    expect(brand.externalId).toBe('ERP-BRAND-7001');

    const { product } = await centralSyncService.upsertProduct({
      id: 'ERP-PROD-90004',
      sku: 'SKU-CENTRAL-4',
      name: 'Branded Rice',
      price: 120,
      categoryExternalId: 'ERP-CAT-5001',
      brandExternalId: 'ERP-BRAND-7001',
    });

    expect(product.brandId).toBe(brand.id);
  });

  test('central id of invalid type (object) is rejected clearly', async () => {
    await expect(
      centralSyncService.upsertCategory({ id: { nested: true }, name: 'Bad' } as never)
    ).rejects.toMatchObject(EXPECT_400);
  });

  test('lookup of unknown central id returns null (no crash, no fabrication)', async () => {
    const found = await centralSyncService.lookup('product', 'ERP-NOPE-1');
    expect(found).toBeNull();
  });

  test('lookup validates entity name', async () => {
    await expect(centralSyncService.lookup('warehouse', 'X')).rejects.toMatchObject(EXPECT_400);
  });

  test('product upsert matches existing local product by sku and links central id once', async () => {
    // First: local product without central id (simulating pre-sync state).
    const category = await centralSyncService.upsertCategory({ id: 'ERP-CAT-6001', name: 'Local Match' });
    const repository = AppDataSource.getRepository(Product);
    const local = await repository.save(
      repository.create({
        sku: 'SKU-LOCAL-OLD',
        name: 'Legacy Product',
        slug: 'legacy-product',
        categoryId: category.category.id,
        basePrice: 5,
        unit: 'piece',
        stockQuantity: 3,
      })
    );

    const { product, action } = await centralSyncService.upsertProduct({
      id: 'ERP-PROD-8001',
      sku: 'SKU-LOCAL-OLD',
      name: 'Legacy Product',
      price: 7.5,
    });

    expect(action).toBe('updated');
    expect(product.id).toBe(local.id);
    expect(product.externalId).toBe('ERP-PROD-8001');
    expect(Number(product.basePrice)).toBe(7.5);
  });
});
export {};
