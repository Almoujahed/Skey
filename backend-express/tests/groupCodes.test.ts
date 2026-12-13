/**
 * Phase 3C — Stable Group Code (Alias-First) tests.
 * In-memory SQLite only; zero DB schema or production data changes.
 */

process.env.DB_TYPE = 'sqlite';
process.env.DB_FILE = ':memory:';
process.env.JWT_SECRET = 'group-codes-test-secret';

const { AppDataSource } = require('../src/config/database');
const { centralSyncService } = require('../src/services/business/centralSyncService');
const { productAdminService } = require('../src/services/business/productAdminService');
const {
  deriveGroupCode,
  resolveCategoryUuid,
  PRODUCTION_GROUP_CODE_BINDINGS,
  DEVELOPMENT_GROUP_CODE_BINDINGS,
} = require('../src/services/business/categoryIdentityResolver');
const { Category } = require('../src/models/Category');

jest.setTimeout(60000);

let seq = 0;
const uid = (p: string) => `${p}-${Date.now()}-${seq++}`;
const ORIG_ENV_JSON = process.env.GROUP_CODE_BINDINGS_JSON;

const DEV_GROCERIES_ID = '23cb16ed-28b4-474a-a475-5dfa400ce23e';
const DEV_CARE_ID = '2c6b69b7-feed-4f5f-a451-31e9210dcc7f';

const expectAppError = async (promise: Promise<unknown>, statusCode: number, match?: RegExp) => {
  try {
    await promise;
  } catch (e: any) {
    expect(e.statusCode).toBe(statusCode);
    if (match) expect(String(e.message)).toMatch(match);
    return;
  }
  throw new Error(`Expected AppError ${statusCode} but call succeeded`);
};

const seedGroup = async (slug: string, name: string, id?: string) => ({
  category: await AppDataSource.getRepository(Category).save(
    AppDataSource.getRepository(Category).create({
      ...(id ? { id } : {}),
      externalId: uid('ERP-C'),
      name,
      slug,
      isActive: true,
    })
  ),
});

beforeAll(async () => {
  await AppDataSource.initialize();
});
afterEach(() => {
  if (ORIG_ENV_JSON === undefined) delete process.env.GROUP_CODE_BINDINGS_JSON;
  else process.env.GROUP_CODE_BINDINGS_JSON = ORIG_ENV_JSON;
});
afterAll(async () => {
  if (AppDataSource.isInitialized) await AppDataSource.destroy();
});

describe('Canonical group coding (GRP-<SLUG>)', () => {
  test('deriveGroupCode produces deterministic codes', () => {
    expect(deriveGroupCode('groceries')).toBe('GRP-GROCERIES');
    expect(deriveGroupCode('personal-care')).toBe('GRP-PERSONAL_CARE');
  });

  test('sync product accepts pinned groupCode GRP-GROCERIES without manual payload edit', async () => {
    const cat = await seedGroup('groceries', `Groceries ${Date.now()}`, DEV_GROCERIES_ID);
    const prod = await centralSyncService.upsertProduct({
      externalId: uid('ERP-P'), sku: uid('SKU'), name: 'Rice', basePrice: 12,
      groupCode: 'GRP-GROCERIES',
    });
    expect(prod.product.categoryId).toBe(cat.category.id);
  });

  test('admin product accepts shopGroupCode / group_code (case-insensitive)', async () => {
    const cat = await seedGroup('personal-care', `Care ${Date.now()}`, DEV_CARE_ID);
    const p1 = await productAdminService.createProduct({
      sku: uid('SKU'), name: `Soap ${Date.now()}`, basePrice: 4, unit: 'piece',
      shopGroupCode: 'grp-personal_care',
    } as any);
    const p2 = await productAdminService.createProduct({
      sku: uid('SKU'), name: `Shampoo ${Date.now()}`, basePrice: 6, unit: 'piece',
      group_code: 'GRP-PERSONAL_CARE',
    } as any);
    expect(p1.categoryId).toBe(cat.category.id);
    expect(p2.categoryId).toBe(cat.category.id);
  });

  test('non-GRP groupCode resolves as an external category id', async () => {
    const cat = await centralSyncService.upsertCategory({
      externalId: 'ERP-CAT-100456', name: `External Group ${Date.now()}`, slug: `ext-grp-${Date.now()}`, isActive: true,
    });
    const prod = await centralSyncService.upsertProduct({
      externalId: uid('ERP-P'), sku: uid('SKU'), name: 'Burger', basePrice: 44.55,
      groupCode: 'ERP-CAT-100456',
    });
    expect(prod.product.categoryId).toBe(cat.category.id);
  });

  test('unknown group code is rejected (422) — never assigned to a default group', async () => {
    await expectAppError(
      centralSyncService.upsertProduct({
        externalId: uid('ERP-P'), sku: uid('SKU'), name: 'Ghost', basePrice: 1,
        groupCode: 'GRP-DOES_NOT_EXIST',
      }),
      422,
      /categorySlug/
    );
  });

  test('conflicting groupCode vs categoryExternalId pointing at different groups is rejected (400)', async () => {
    const a = await seedGroup(`grp-a-${Date.now()}`, 'A');
    const b = await seedGroup(`grp-b-${Date.now()}`, 'B');
    await expectAppError(
      productAdminService.createProduct({
        sku: uid('SKU'), name: 'Conflict', basePrice: 1, unit: 'piece',
        groupCode: deriveGroupCode(a.category.slug), categoryExternalId: b.category.externalId,
      } as any),
      400,
      /Conflicting category identifiers/
    );
  });
});

describe('Phase 3C — Alias-First stability & validation', () => {
  test('pinned code survives a slug change and keeps resolving to the same category UUID', async () => {
    const repo = AppDataSource.getRepository(Category);
    const cat = await repo.findOne({ where: { id: DEV_GROCERIES_ID } }) ?? (await seedGroup('groceries', 'Groceries', DEV_GROCERIES_ID)).category;
    await repo.update({ id: cat.id }, { slug: `groceries-renamed-${Date.now()}` });

    const viaCode = await resolveCategoryUuid({ groupCode: 'GRP-GROCERIES' });
    const viaShopCode = await productAdminService.createProduct({
      sku: uid('SKU'), name: `After Rename ${Date.now()}`, basePrice: 3, unit: 'piece',
      groupCode: 'GRP-GROCERIES',
    } as any);
    expect(viaCode).toBe(cat.id);
    expect(viaShopCode.categoryId).toBe(cat.id);
  });

  test('unpinned groups still work via GRP-<SLUG> fallback', async () => {
    const cat = await seedGroup(`unpinned-${Date.now()}`, 'Unpinned');
    const code = deriveGroupCode(cat.category.slug);
    expect(await resolveCategoryUuid({ groupCode: code })).toBe(cat.category.id);
  });

  test('pinned binding by externalId works cross-environment (GRP-LIVE_CENTRAL_CATEGORY)', async () => {
    const cat = await centralSyncService.upsertCategory({
      externalId: 'ERP-CAT-100456', name: `Pinned Ext ${Date.now()}`, slug: `pinned-ext-${Date.now()}`, isActive: true,
    });
    expect(await resolveCategoryUuid({ groupCode: 'GRP-LIVE_CENTRAL_CATEGORY' })).toBe(cat.category.id);
  });

  test('production bindings never contain development UUIDs', () => {
    const devUuids = new Set(Object.values(DEVELOPMENT_GROUP_CODE_BINDINGS).map((b: any) => b.categoryId));
    for (const b of Object.values(PRODUCTION_GROUP_CODE_BINDINGS) as any[]) {
      expect(b.categoryId).toBeUndefined();
      if (b.externalId) expect(devUuids.has(b.externalId)).toBe(false);
    }
  });

  test('leading zeros preserved on string groupCode/externalId ("007")', async () => {
    const ext = `007-${Date.now()}`;
    const cat = await centralSyncService.upsertCategory({ externalId: ext, name: 'Zeros', slug: `zeros-${Date.now()}`, isActive: true });
    expect(cat.category.externalId).toBe(ext);
    expect(await resolveCategoryUuid({ groupCode: ext })).toBe(cat.category.id);
  });

  test('conflict between groupCode and a DIFFERENT categoryId is rejected (400)', async () => {
    const cat = await AppDataSource.getRepository(Category).findOne({ where: { id: DEV_GROCERIES_ID } })
      ?? (await seedGroup('groceries', 'Groceries', DEV_GROCERIES_ID)).category;
    const other = await seedGroup(`other-${Date.now()}`, 'Other');
    await expectAppError(
      resolveCategoryUuid({ groupCode: 'GRP-GROCERIES', categoryId: other.category.id }),
      400,
      /Conflicting category identifiers/
    );
    expect(cat.id).not.toBe(other.category.id);
  });

  test('inactive pinned category is rejected (400)', async () => {
    await seedGroup(`inactive-care-${Date.now()}`, 'Inactive Care', DEV_CARE_ID).then((c: any) =>
      AppDataSource.getRepository(Category).update({ id: c.category.id }, { isActive: false })
    );
    await expectAppError(resolveCategoryUuid({ groupCode: 'GRP-PERSONAL_CARE' }), 400, /inactive category/);
  });

  test('soft-deleted pinned category is rejected (422)', async () => {
    const repo = AppDataSource.getRepository(Category);
    const existing = await repo.findOne({ where: { id: DEV_CARE_ID }, withDeleted: true });
    if (existing) await repo.restore({ id: DEV_CARE_ID });
    await seedGroup(`del-care-${Date.now()}`, 'Deleted Care', DEV_CARE_ID);
    await repo.softDelete({ id: DEV_CARE_ID });
    await expectAppError(resolveCategoryUuid({ groupCode: 'GRP-PERSONAL_CARE' }), 422, /No local category matches/);
    await repo.restore({ id: DEV_CARE_ID });
  });

  test('duplicate/conflicting binding between static map and GROUP_CODE_BINDINGS_JSON is rejected (400)', async () => {
    process.env.GROUP_CODE_BINDINGS_JSON = JSON.stringify({
      'GRP-GROCERIES': { categoryId: '00000000-0000-4000-8000-000000000000' },
    });
    await expectAppError(resolveCategoryUuid({ groupCode: 'GRP-GROCERIES' }), 400, /Duplicate or conflicting group code binding/);
  });

  test('missing target in a binding is rejected (422)', async () => {
    process.env.GROUP_CODE_BINDINGS_JSON = JSON.stringify({
      'GRP-MISSING-TARGET': { externalId: 'NO-SUCH-CATEGORY' },
    });
    await expectAppError(resolveCategoryUuid({ groupCode: 'GRP-MISSING-TARGET' }), 422, /No local category matches/);
  });

  test('existing category UUIDs and counts are unchanged by group coding', async () => {
    const before = await AppDataSource.getRepository(Category).count();
    const cat = await seedGroup(`stable-${Date.now()}`, 'Stable');
    await centralSyncService.upsertProduct({
      externalId: uid('ERP-P'), sku: uid('SKU'), name: 'P', basePrice: 1,
      groupCode: deriveGroupCode(cat.category.slug),
    });
    expect(cat.category.id).toMatch(/^[0-9a-f-]{36}$/);
    expect(await AppDataSource.getRepository(Category).count()).toBe(before + 1);
  });
});
export {};
