/**
 * Product category identifier mapping integration tests.
 *
 * Proves the unified resolver used by createProduct/updateProduct:
 *  - valid local UUID keeps working (React 18 admin contract unchanged)
 *  - categorySlug resolves to the correct local categories.id
 *  - categoryExternalId (central ERP id) resolves to the correct local id
 *  - unknown identifiers are rejected with 422 CATEGORY_MAPPING_NOT_FOUND
 *  - conflicting identifiers pointing at different categories are rejected
 *  - updateProduct leaves the category untouched when the field is absent
 *  - no category row is ever created or duplicated by these operations
 *
 * Runs against a real in-memory SQLite database.
 */

process.env.DB_TYPE = 'sqlite';
process.env.DB_FILE = ':memory:';
process.env.JWT_SECRET = 'product-category-mapping-test-secret';

const { AppDataSource } = require('../src/config/database');
const { productAdminService } = require('../src/services/business/productAdminService');
const { Category } = require('../src/models/Category');
const { Product } = require('../src/models/Product');

const EXPECT_400 = { statusCode: 400, code: 'VALIDATION_ERROR' };
const EXPECT_422 = { statusCode: 422, code: 'CATEGORY_MAPPING_NOT_FOUND' };

let fruitCategory: any;
let dairyCategory: any;

const categoryCount = () => AppDataSource.getRepository(Category).count();
const productBySku = (sku: string) =>
  AppDataSource.getRepository(Product).findOne({ where: { sku } });

const validBase = () => ({
  sku: `SKU-${Math.random().toString(36).slice(2, 10)}`,
  name: `Mapping Test Product ${Math.random().toString(36).slice(2, 8)}`,
  basePrice: 10,
  unit: 'piece',
});

beforeAll(async () => {
  await AppDataSource.initialize();
  const repository = AppDataSource.getRepository(Category);
  fruitCategory = await repository.save(
    repository.create({ name: 'Mapping Fruits', slug: 'mapping-fruits', isActive: true })
  );
  dairyCategory = await repository.save(
    repository.create({
      name: 'Mapping Dairy',
      slug: 'mapping-dairy',
      externalId: 'ERP-CAT-MAP-1',
      isActive: true,
    })
  );
});

afterAll(async () => {
  await AppDataSource.destroy();
});

describe('product category identifier mapping', () => {
  test('valid local UUID succeeds (React 18 contract unchanged)', async () => {
    const product = await productAdminService.createProduct({
      ...validBase(),
      categoryId: fruitCategory.id,
    } as never);

    expect(product.categoryId).toBe(fruitCategory.id);
  });

  test('nonexistent UUID is rejected with a clear error', async () => {
    await expect(
      productAdminService.createProduct({
        ...validBase(),
        categoryId: '00000000-0000-4000-8000-000000000000',
      } as never)
    ).rejects.toMatchObject(EXPECT_422);
  });

  test('slug inside categoryId is rejected — never treated as UUID', async () => {
    await expect(
      productAdminService.createProduct({ ...validBase(), categoryId: 'mapping-fruits' } as never)
    ).rejects.toMatchObject({ ...EXPECT_400, message: expect.stringContaining('must be a valid UUID') });
  });

  test('existing categorySlug resolves to the correct local UUID', async () => {
    const product = await productAdminService.createProduct({
      ...validBase(),
      categorySlug: 'mapping-dairy',
    } as never);

    expect(product.categoryId).toBe(dairyCategory.id);
  });

  test('unknown categorySlug is rejected', async () => {
    await expect(
      productAdminService.createProduct({ ...validBase(), categorySlug: 'no-such-slug' } as never)
    ).rejects.toMatchObject({ ...EXPECT_422, message: expect.stringContaining('categorySlug') });
  });

  test('existing categoryExternalId resolves to the correct local UUID', async () => {
    const product = await productAdminService.createProduct({
      ...validBase(),
      categoryExternalId: 'ERP-CAT-MAP-1',
    } as never);

    expect(product.categoryId).toBe(dairyCategory.id);
  });

  test('unknown categoryExternalId is rejected', async () => {
    await expect(
      productAdminService.createProduct({ ...validBase(), categoryExternalId: 'ERP-NOPE' } as never)
    ).rejects.toMatchObject({ ...EXPECT_422, message: expect.stringContaining('categoryExternalId') });
  });

  test('matching UUID + slug together succeed (same category)', async () => {
    const product = await productAdminService.createProduct({
      ...validBase(),
      categoryId: fruitCategory.id,
      categorySlug: 'mapping-fruits',
    } as never);

    expect(product.categoryId).toBe(fruitCategory.id);
  });

  test('conflicting UUID + slug pointing at different categories are rejected', async () => {
    await expect(
      productAdminService.createProduct({
        ...validBase(),
        categoryId: fruitCategory.id,
        categorySlug: 'mapping-dairy',
      } as never)
    ).rejects.toMatchObject({ ...EXPECT_400, message: expect.stringContaining('Conflicting') });
  });

  test('updateProduct keeps the current category when no identifier is sent', async () => {
    const before = await categoryCount();
    const product = await productAdminService.createProduct({
      ...validBase(),
      categoryId: fruitCategory.id,
    } as never);

    const updated = await productAdminService.updateProduct(product.id, {
      name: 'Renamed Only',
    } as never);

    expect(updated.name).toBe('Renamed Only');
    expect(updated.categoryId).toBe(fruitCategory.id);
    expect(await categoryCount()).toBe(before);
  });

  test('updateProduct reassigns via slug', async () => {
    const product = await productAdminService.createProduct({
      ...validBase(),
      categoryId: fruitCategory.id,
    } as never);

    const updated = await productAdminService.updateProduct(product.id, {
      categorySlug: 'mapping-dairy',
    } as never);

    expect(updated.categoryId).toBe(dairyCategory.id);
  });

  test('no category is ever created or duplicated by product operations', async () => {
    const before = await categoryCount();
    const product = await productAdminService.createProduct({
      ...validBase(),
      categorySlug: 'mapping-fruits',
    } as never);
    await productAdminService.updateProduct(product.id, { categoryExternalId: 'ERP-CAT-MAP-1' } as never);
    await productAdminService.updateProduct(product.id, { categorySlug: 'mapping-fruits' } as never);

    expect(await categoryCount()).toBe(before);
    const row = await AppDataSource.getRepository(Product).findOne({ where: { id: product.id } });
    expect(row.categoryId).toBe(fruitCategory.id);
  });

  test('failed resolutions create no product row', async () => {
    const before = await AppDataSource.getRepository(Product).count();
    await expect(
      productAdminService.createProduct({ ...validBase(), categorySlug: 'ghost' } as never)
    ).rejects.toMatchObject(EXPECT_422);
    expect(await AppDataSource.getRepository(Product).count()).toBe(before);
  });

  test('Arabic-only product name works (slugify transliterates it)', async () => {
    const base = validBase();
    const product = await productAdminService.createProduct({
      ...base,
      name: 'منتج عربي خالص',
      categorySlug: 'mapping-fruits',
    } as never);

    expect(product.slug.length).toBeGreaterThan(0);
    expect(product.name).toBe('منتج عربي خالص');
  });

  test('unmappable name (symbols only) falls back to a SKU-based slug', async () => {
    const base = validBase();
    const product = await productAdminService.createProduct({
      ...base,
      name: '🎉🎉🎉',
      categorySlug: 'mapping-fruits',
    } as never);

    expect(product.slug).toBe(base.sku.toLowerCase());
  });

  test('products created via mapping are readable by sku', async () => {
    const base = validBase();
    await productAdminService.createProduct({ ...base, categorySlug: 'mapping-fruits' } as never);
    const row = await productBySku(base.sku);
    expect(row).not.toBeNull();
    expect(row.categoryId).toBe(fruitCategory.id);
  });
});

describe('category object & string contract (built storefront shape)', () => {
  test('category as object {id} resolves', async () => {
    const product = await productAdminService.createProduct({
      ...validBase(),
      category: { id: fruitCategory.id },
    } as never);
    expect(product.categoryId).toBe(fruitCategory.id);
  });

  test('category as object {externalId} resolves', async () => {
    const product = await productAdminService.createProduct({
      ...validBase(),
      category: { externalId: 'ERP-CAT-MAP-1' },
    } as never);
    expect(product.categoryId).toBe(dairyCategory.id);
  });

  test('category as string UUID resolves', async () => {
    const product = await productAdminService.createProduct({
      ...validBase(),
      category: fruitCategory.id,
    } as never);
    expect(product.categoryId).toBe(fruitCategory.id);
  });

  test('category as string slug resolves', async () => {
    const product = await productAdminService.createProduct({
      ...validBase(),
      category: 'mapping-dairy',
    } as never);
    expect(product.categoryId).toBe(dairyCategory.id);
  });

  test('inactive category is rejected for new products', async () => {
    const repository = AppDataSource.getRepository(Category);
    const inactive = await repository.save(
      repository.create({ name: 'Inactive Cat', slug: 'inactive-cat', isActive: false })
    );
    await expect(
      productAdminService.createProduct({ ...validBase(), categoryId: inactive.id } as never)
    ).rejects.toMatchObject({ statusCode: 400, message: expect.stringContaining('inactive') });
  });

  test('updateProduct without any category field keeps the current category', async () => {
    const product = await productAdminService.createProduct({
      ...validBase(),
      categorySlug: 'mapping-fruits',
    } as never);
    const updated = await productAdminService.updateProduct(product.id, { basePrice: 55 } as never);
    expect(updated.categoryId).toBe(fruitCategory.id);
    expect(Number(updated.basePrice)).toBe(55);
  });
});
export {};
