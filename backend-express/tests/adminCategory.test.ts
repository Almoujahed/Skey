/**
 * Admin category creation/update integration tests.
 *
 * Runs the real AdminCategoryService against a real in-memory SQLite
 * database. Env is set before any source module is required because the
 * entities evaluate DB_TYPE at import time.
 *
 * Covers the reported failure mode ("CategoryId must be valid" blocking
 * category creation) and the mandated acceptance matrix:
 *  - root category without parentId succeeds
 *  - sub-category with a valid root parent succeeds
 *  - unknown / malformed / non-root parents are rejected clearly
 *  - empty names are rejected
 *  - sequential creations get distinct ids and slugs
 *  - updates work, including parent reassignment rules
 */

process.env.DB_TYPE = 'sqlite';
process.env.DB_FILE = ':memory:';
process.env.JWT_SECRET = 'admin-category-test-secret';

const { AppDataSource } = require('../src/config/database');
const { adminCategoryService } = require('../src/services/business/adminCategoryService');
const { categoryService } = require('../src/services/business/categoryService');

const EXPECT_400 = { statusCode: 400, code: 'VALIDATION_ERROR' };
const EXPECT_404 = { statusCode: 404, code: 'NOT_FOUND' };
const EXPECT_409 = { statusCode: 409, code: 'CONFLICT' };

beforeAll(async () => {
  await AppDataSource.initialize();
});

afterAll(async () => {
  await AppDataSource.destroy();
});

describe('adminCategoryService.createCategory', () => {
  test('creates a root category without parentId', async () => {
    const category = await adminCategoryService.createCategory({
      name: 'Beverages',
      description: 'Drinks and juices',
    });

    expect(category.id).toMatch(/^[0-9a-f-]{36}$/i);
    expect(category.parentId).toBeNull();
    expect(category.slug).toBe('beverages');
    expect(category.isActive).toBe(true);
  });

  test('creates a sub-category linked to an existing root parent', async () => {
    const parent = await adminCategoryService.createCategory({ name: 'Groceries Root' });
    const child = await adminCategoryService.createCategory({
      name: 'Rice Grains',
      parentId: parent.id,
    });

    expect(child.parentId).toBe(parent.id);
    expect(child.slug).toBe('rice-grains');
  });

  test('rejects a parentId that does not exist', async () => {
    await expect(
      adminCategoryService.createCategory({
        name: 'Orphan Category',
        parentId: '00000000-0000-4000-8000-000000000000',
      })
    ).rejects.toMatchObject(EXPECT_400);
  });

  test('rejects a malformed parentId (wrong type)', async () => {
    await expect(
      adminCategoryService.createCategory({ name: 'Bad Parent', parentId: 'not-a-uuid' } as never)
    ).rejects.toMatchObject(EXPECT_400);
    await expect(
      adminCategoryService.createCategory({ name: 'Numeric Parent', parentId: 123 } as never)
    ).rejects.toMatchObject(EXPECT_400);
  });

  test('rejects a sub-category as parent (catalog is two levels deep)', async () => {
    const parent = await adminCategoryService.createCategory({ name: 'Two Level Root' });
    const child = await adminCategoryService.createCategory({ name: 'Two Level Child', parentId: parent.id });

    await expect(
      adminCategoryService.createCategory({ name: 'Third Level', parentId: child.id })
    ).rejects.toMatchObject(EXPECT_400);
  });

  test('rejects an empty name', async () => {
    await expect(adminCategoryService.createCategory({ name: '   ' })).rejects.toMatchObject(EXPECT_400);
    await expect(adminCategoryService.createCategory({} as never)).rejects.toMatchObject(EXPECT_400);
  });

  test('sequential creations produce distinct ids and unique slugs', async () => {
    const first = await adminCategoryService.createCategory({ name: 'Snacks' });
    const second = await adminCategoryService.createCategory({ name: 'Snacks' });

    expect(first.id).not.toBe(second.id);
    expect(first.slug).toBe('snacks');
    expect(second.slug).toBe('snacks-2');
  });

  test('explicit slug collision is a clear 409 conflict', async () => {
    await adminCategoryService.createCategory({ name: 'Unique One', slug: 'unique-slug' });

    await expect(
      adminCategoryService.createCategory({ name: 'Unique Two', slug: 'unique-slug' })
    ).rejects.toMatchObject(EXPECT_409);
  });
});

describe('adminCategoryService.updateCategory', () => {
  test('updates an existing category name', async () => {
    const category = await adminCategoryService.createCategory({ name: 'Old Name' });

    const updated = await adminCategoryService.updateCategory(category.id, { name: 'New Name' });

    expect(updated.name).toBe('New Name');
    expect(updated.slug).toBe('old-name');
  });

  test('rejects update of a missing category (404)', async () => {
    await expect(
      adminCategoryService.updateCategory('00000000-0000-4000-8000-000000000000', { name: 'X' })
    ).rejects.toMatchObject(EXPECT_404);
  });

  test('rejects reassignment to a nonexistent parent', async () => {
    const category = await adminCategoryService.createCategory({ name: 'Reassign Me' });

    await expect(
      adminCategoryService.updateCategory(category.id, {
        parentId: '00000000-0000-4000-8000-000000000000',
      })
    ).rejects.toMatchObject(EXPECT_400);
  });

  test('rejects becoming its own parent', async () => {
    const category = await adminCategoryService.createCategory({ name: 'Self Parent' });

    await expect(
      adminCategoryService.updateCategory(category.id, { parentId: category.id })
    ).rejects.toMatchObject(EXPECT_400);
  });

  test('parentId: null promotes a sub-category to a root group', async () => {
    const parent = await adminCategoryService.createCategory({ name: 'Promote Root' });
    const child = await adminCategoryService.createCategory({ name: 'Promote Child', parentId: parent.id });

    const promoted = await adminCategoryService.updateCategory(child.id, { parentId: null });

    expect(promoted.parentId).toBeNull();
  });
});

describe('read path after writes', () => {
  test('created categories are visible through the public read gateway', async () => {
    const created = await adminCategoryService.createCategory({ name: 'Visible Check' });

    const all = await categoryService.getAllCategories();
    const found = all.find((c: any) => c.id === created.id);

    expect(found).toBeDefined();
    expect(found.name).toBe('Visible Check');
  });

  test('admin list returns the newest category first', async () => {
    const first = await adminCategoryService.createCategory({ name: 'Ordering Alpha' });
    await new Promise((r) => setTimeout(r, 50)); // ensure distinct createdAt
    const second = await adminCategoryService.createCategory({ name: 'Ordering Beta' });

    const all = await categoryService.getAllCategories();
    const ids = all.map((c: any) => c.id);

    expect(ids.indexOf(second.id)).toBeLessThan(ids.indexOf(first.id));
    expect(ids[0]).toBe(second.id);
  });

  test('public list puts the newest category first within its sortOrder group', async () => {
    const created = await adminCategoryService.createCategory({ name: 'Newest Public Check' });

    const active = await categoryService.getCategories(true);
    const ids = active.map((c: any) => c.id);

    // sortOrder defaults to 0 for new categories — with createdAt DESC as the
    // tiebreak the newest must lead the group.
    expect(ids[0]).toBe(created.id);
  });

  test('local category writes are refused loudly in production Skey mode', () => {
    process.env.SKEY_ENABLED = 'true';
    process.env.SKEY_MODE = 'skey';
    jest.isolateModules(() => {
      const service = require('../src/services/business/adminCategoryService').adminCategoryService;
      return expect(service.createCategory({ name: 'Phantom' })).rejects.toMatchObject({
        statusCode: 400,
        code: 'VALIDATION_ERROR',
      });
    });
    delete process.env.SKEY_ENABLED;
    delete process.env.SKEY_MODE;
  });
});
export {};
