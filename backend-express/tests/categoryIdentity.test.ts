/**
 * Phase 2 — Permanent Category Identity Resolution tests (in-memory SQLite).
 * Covers the shared resolver, topological batch ordering, per-record bulk
 * isolation (207), unique-race 409 mapping, deep cycle rejection, leading
 * zeros, and preservation of existing Store UUIDs.
 */

process.env.DB_TYPE = 'sqlite';
process.env.DB_FILE = ':memory:';
process.env.JWT_SECRET = 'category-identity-test-secret';

const { AppDataSource } = require('../src/config/database');
const { centralSyncService } = require('../src/services/business/centralSyncService');
const { productAdminService } = require('../src/services/business/productAdminService');
const { upsertCentralRecords } = require('../src/controllers/centralSyncController');
const { Category } = require('../src/models/Category');
const { Product } = require('../src/models/Product');

jest.setTimeout(90000);

let seq = 0;
const uid = (p: string) => `${p}-${Date.now()}-${seq++}`;
const runId = `${Date.now()}`;

const callBulk = async (body: any) => {
  const req: any = { body };
  const res: any = {
    statusCode: 0, body: undefined,
    status(c: number) { this.statusCode = c; return this; },
    json(b: any) { this.body = b; return this; },
  };
  const next = jest.fn();
  await upsertCentralRecords(req, res, next);
  return { res, next };
};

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

beforeAll(async () => {
  await AppDataSource.initialize();
});
afterAll(async () => {
  if (AppDataSource.isInitialized) await AppDataSource.destroy();
});

describe('Shared category identity resolution', () => {
  test('1. valid ERP external category ID with leading zeros ("007") preserved verbatim', async () => {
    const ext = `007-${runId}`;
    const cat = await centralSyncService.upsertCategory({ externalId: ext, name: `Zeros ${runId}`, isActive: true });
    expect(cat.category.externalId).toBe(ext);
    const prod = await centralSyncService.upsertProduct({
      externalId: uid('ERP-P'), sku: uid('SKU'), name: 'Zeros P', basePrice: 5,
      categoryExternalId: ext,
    });
    expect(prod.product.categoryId).toBe(cat.category.id);
  });

  test('2. existing internal UUID resolves identically in sync and admin paths', async () => {
    const cat = await centralSyncService.upsertCategory({ externalId: uid('ERP-C'), name: `Uuid ${runId}`, isActive: true });
    const synced = await centralSyncService.upsertProduct({
      externalId: uid('ERP-P'), sku: uid('SKU'), name: 'By UUID', basePrice: 5, categoryId: cat.category.id,
    });
    const admin = await productAdminService.createProduct({
      sku: uid('SKU'), name: `Admin UUID ${runId}`, basePrice: 5, unit: 'piece', categoryId: cat.category.id,
    } as any);
    expect(synced.product.categoryId).toBe(cat.category.id);
    expect(admin.categoryId).toBe(cat.category.id);
  });

  test('3. valid categorySlug resolves in BOTH paths', async () => {
    const slug = `slug-${runId}`;
    const cat = await centralSyncService.upsertCategory({ externalId: uid('ERP-C'), name: `Slug ${runId}`, slug, isActive: true });
    const synced = await centralSyncService.upsertProduct({
      externalId: uid('ERP-P'), sku: uid('SKU'), name: 'By Slug', basePrice: 5, categorySlug: slug,
    });
    const admin = await productAdminService.createProduct({
      sku: uid('SKU'), name: `Admin Slug ${runId}`, basePrice: 5, unit: 'piece', categorySlug: slug,
    } as any);
    expect(synced.product.categoryId).toBe(cat.category.id);
    expect(admin.categoryId).toBe(cat.category.id);
  });

  test('4. missing category identifier rejected (400) on create', async () => {
    await expectAppError(
      productAdminService.createProduct({ sku: uid('SKU'), name: 'No Cat', basePrice: 5, unit: 'piece' } as any),
      400,
      /categoryId is required/
    );
  });

  test('5. unknown external ID rejected (422 CATEGORY_MAPPING_NOT_FOUND)', async () => {
    await expectAppError(
      productAdminService.createProduct({
        sku: uid('SKU'), name: 'Unknown Cat', basePrice: 5, unit: 'piece', categoryExternalId: 'DOES-NOT-EXIST',
      } as any),
      422,
      /No local category matches/
    );
  });

  test('6 & 7. duplicate externalId in a batch is idempotent; conflicting slug/external mapping → 409 per record', async () => {
    const slug = `dup-slug-${runId}`;
    const extA = uid('ERP-C-A');
    const extB = uid('ERP-C-B');
    const { res } = await callBulk({
      entity: 'category',
      records: [
        { externalId: extA, name: `Dup ${runId}`, slug },
        { externalId: extA, name: `Dup ${runId} updated`, slug },
        { externalId: extB, name: `Conflict ${runId}`, slug },
      ],
    });
    expect(res.statusCode).toBe(207);
    expect(res.body.success).toBe(false);
    expect(res.body.data.failed).toBe(1);
    expect(res.body.data.results[0].action).toBe('created');
    expect(res.body.data.results[1].action).toBe('updated');
    expect(res.body.data.results[1].id).toBe(res.body.data.results[0].id);
    expect(res.body.data.results[2].status).toBe('failed');
    expect(res.body.data.results[2].error.code).toBe('CONFLICT');
    expect(await AppDataSource.getRepository(Category).count({ where: { externalId: extA } })).toBe(1);
  });

  test('8a. parent-before-child in one batch links hierarchy', async () => {
    const p = uid('ERP-PARENT');
    const c = uid('ERP-CHILD');
    const { res } = await callBulk({
      entity: 'category',
      records: [
        { externalId: p, name: `Parent ${runId}`, isActive: true },
        { externalId: c, name: `Child ${runId}`, parentExternalId: p, isActive: true },
      ],
    });
    expect(res.statusCode).toBe(200);
    const parent = await AppDataSource.getRepository(Category).findOne({ where: { externalId: p } });
    const child = await AppDataSource.getRepository(Category).findOne({ where: { externalId: c } });
    expect(child!.parentId).toBe(parent!.id);
  });

  test('8b. CHILD-BEFORE-PARENT in one batch is reordered and linked (207 not needed)', async () => {
    const p = uid('ERP-PARENT');
    const c = uid('ERP-CHILD');
    const g = uid('ERP-GRAND');
    const { res } = await callBulk({
      entity: 'category',
      records: [
        { externalId: g, name: `GrandChild ${runId}`, parentExternalId: c, isActive: true },
        { externalId: c, name: `Child ${runId}`, parentExternalId: p, isActive: true },
        { externalId: p, name: `RootParent ${runId}`, isActive: true },
      ],
    });
    expect(res.statusCode).toBe(200);
    expect(res.body.data.failed).toBe(0);
    const root = await AppDataSource.getRepository(Category).findOne({ where: { externalId: p } });
    const child = await AppDataSource.getRepository(Category).findOne({ where: { externalId: c } });
    const grand = await AppDataSource.getRepository(Category).findOne({ where: { externalId: g } });
    expect(child!.parentId).toBe(root!.id);
    expect(grand!.parentId).toBe(child!.id);
  });

  test('9 & 11. product sync with valid category + repeated sync creates no duplicates', async () => {
    const catExt = uid('ERP-C');
    const prodExt = uid('ERP-P');
    await centralSyncService.upsertCategory({ externalId: catExt, name: `Rep ${runId}`, isActive: true });
    const first = await centralSyncService.upsertProduct({ externalId: prodExt, sku: uid('SKU'), name: 'R1', basePrice: 5, categoryExternalId: catExt });
    const second = await centralSyncService.upsertProduct({ externalId: prodExt, basePrice: 8 });
    expect(first.action).toBe('created');
    expect(second.action).toBe('updated');
    expect(second.product.id).toBe(first.product.id);
    expect(Number(second.product.basePrice)).toBe(8);
    expect(await AppDataSource.getRepository(Product).count({ where: { externalId: prodExt } })).toBe(1);
  });

  test('10. product sync with unknown category is refused and reported as failed in bulk', async () => {
    const validExt = uid('ERP-P');
    const { res } = await callBulk({
      entity: 'product',
      records: [
        { externalId: validExt, sku: uid('SKU'), name: 'Good', basePrice: 5, categoryExternalId: 'MISSING-CAT' },
        { externalId: uid('ERP-P'), sku: uid('SKU'), name: 'Also Bad', basePrice: 5 },
      ],
    });
    expect(res.statusCode).toBe(207);
    expect(res.body.data.failed).toBe(2);
    expect(res.body.data.results[0].status).toBe('failed');
    expect(res.body.data.results[0].error.code).toBe('CATEGORY_MAPPING_NOT_FOUND');
    expect(await AppDataSource.getRepository(Product).count({ where: { externalId: validExt } })).toBe(0);
  });

  test('12. existing Store category UUID is preserved across updates', async () => {
    const ext = uid('ERP-C');
    const created = await centralSyncService.upsertCategory({ externalId: ext, name: `Keep ${runId}`, isActive: true });
    const updated = await centralSyncService.upsertCategory({ externalId: ext, name: `Keep ${runId} Renamed`, isActive: true });
    expect(updated.category.id).toBe(created.category.id);
    expect(updated.action).toBe('updated');
  });

  test('13. bulk partial failure: valid records after a bad record still commit, results stay in input order', async () => {
    const goodExt = uid('ERP-P');
    const { res } = await callBulk({
      entity: 'product',
      records: [
        { externalId: 'BAD-NO-SKU-NAME', name: '' },
        { externalId: goodExt, sku: uid('SKU'), name: 'Valid After Failure', basePrice: 10, category: 'nonexistent-slug' },
        { externalId: 'NOPE' },
      ],
    });
    // Force a mixed case: first bad, second valid with a real category.
    const cat = await centralSyncService.upsertCategory({ externalId: uid('ERP-C'), name: `Bulk ${runId}`, isActive: true });
    const good2 = uid('ERP-P');
    const mixed = await callBulk({
      entity: 'product',
      records: [
        { externalId: 'BAD' },
        { externalId: good2, sku: uid('SKU'), name: 'Committed', basePrice: 10, categoryExternalId: cat.category.externalId },
      ],
    });
    expect(mixed.res.statusCode).toBe(207);
    expect(mixed.res.body.success).toBe(false);
    expect(mixed.res.body.data.created).toBe(1);
    expect(mixed.res.body.data.failed).toBe(1);
    expect(mixed.res.body.data.results[0].index).toBe(0);
    expect(mixed.res.body.data.results[0].status).toBe('failed');
    expect(mixed.res.body.data.results[1].index).toBe(1);
    expect(mixed.res.body.data.results[1].action).toBe('created');
    expect(await AppDataSource.getRepository(Product).count({ where: { externalId: good2 } })).toBe(1);
    expect(res.statusCode).toBe(207);
  });

  test('14. unique-constraint race on save maps to 409 CONFLICT (never 500)', async () => {
    const repo = AppDataSource.getRepository(Category);
    const spy = jest.spyOn(repo, 'save').mockRejectedValueOnce(Object.assign(new Error('duplicate key value'), { code: '23505' }));
    try {
      await expectAppError(
        centralSyncService.upsertCategory({ externalId: uid('ERP-C'), name: `Race ${runId}`, slug: `race-${runId}` }),
        409,
        /Concurrent sync created category/
      );
    } finally {
      spy.mockRestore();
    }
  });

  test('15. deep hierarchy cycle (A→B→C→A) is rejected safely', async () => {
    const a = uid('ERP-A'), b = uid('ERP-B'), c = uid('ERP-C');
    await centralSyncService.upsertCategory({ externalId: a, name: `A ${runId}`, isActive: true });
    await centralSyncService.upsertCategory({ externalId: b, name: `B ${runId}`, parentExternalId: a, isActive: true });
    await centralSyncService.upsertCategory({ externalId: c, name: `C ${runId}`, parentExternalId: b, isActive: true });
    await expectAppError(
      centralSyncService.upsertCategory({ externalId: a, parentExternalId: c }),
      400,
      /circular parent relationship/
    );
  });

  test('16. non-integer central ids are rejected cleanly (400)', async () => {
    await expectAppError(centralSyncService.upsertCategory({ id: 3.14, name: 'Bad Id' }), 400, /integer/);
  });
});
export {};
