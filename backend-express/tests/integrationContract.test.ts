/**
 * Phase 2B — Integration Contract tests (READ-ONLY against production code).
 *
 * Runs entirely on an isolated in-memory SQLite database. Proves the CURRENT
 * contract behavior of the existing services exactly as documented in
 * docs/integration/*.md. No Neon, no production PostgreSQL, no file changes
 * to any backend source. Field/messages asserted here were extracted from the
 * actual source (see comments citing file:line).
 */

process.env.DB_TYPE = 'sqlite';
process.env.DB_FILE = ':memory:';
process.env.JWT_SECRET = 'integration-contract-test-secret';

const { AppDataSource } = require('../src/config/database');
const { centralSyncService } = require('../src/services/business/centralSyncService');
const { productAdminService } = require('../src/services/business/productAdminService');
const { authenticateService, requireServiceScopes } = require('../src/middleware/serviceAuth');
const { Product } = require('../src/models/Product');
const { Category } = require('../src/models/Category');

jest.setTimeout(60000);

const expectAppError = async (promise: Promise<unknown>, statusCode: number, match?: RegExp) => {
  try {
    await promise;
  } catch (e: any) {
    expect(e.statusCode).toBe(statusCode);
    expect(e.code).toBeTruthy();
    if (match) expect(String(e.message)).toMatch(match);
    return;
  }
  throw new Error(`Expected AppError ${statusCode} but the call succeeded`);
};

let seq = 0;
const uid = (p: string) => `${p}-${Date.now()}-${seq++}`;

beforeAll(async () => {
  await AppDataSource.initialize();
});
afterAll(async () => {
  if (AppDataSource.isInitialized) await AppDataSource.destroy();
});

describe('Integration contract — products & categories (existing services)', () => {
  test('1. accepts a valid ERP product (externalId + sku + name + price + category)', async () => {
    const cat = await centralSyncService.upsertCategory({ externalId: uid('ERP-C'), name: 'Cat P1', isActive: true });
    const r = await centralSyncService.upsertProduct({
      externalId: uid('ERP-P'), sku: uid('SKU'), name: 'Contract Product', basePrice: 25,
      categoryExternalId: cat.category.externalId,
    });
    expect(r.action).toBe('created');
    expect(r.product.externalId).toMatch(/^ERP-P-/);
    expect(Number(r.product.basePrice)).toBe(25);
    expect(r.product.categoryId).toBe(cat.category.id);
  });

  test('2. rejects a product without sku and without central id (400)', async () => {
    await expectAppError(
      centralSyncService.upsertProduct({ name: 'Orphan' }),
      400,
      /needs at least a sku or a central id/ // centralSyncService.ts:298
    );
  });

  test('3. matches by externalId — resend updates instead of duplicating', async () => {
    const ext = uid('ERP-P');
    const cat = await centralSyncService.upsertCategory({ externalId: uid('ERP-C'), name: 'Cat Dup', isActive: true });
    const first = await centralSyncService.upsertProduct({
      externalId: ext, sku: uid('SKU'), name: 'Dup Check', basePrice: 10,
      categoryExternalId: cat.category.externalId,
    });
    const second = await centralSyncService.upsertProduct({ externalId: ext, sku: uid('SKU2'), name: 'Dup Check v2', basePrice: 12 });
    expect(first.action).toBe('created');
    expect(second.action).toBe('updated');
    expect(second.product.id).toBe(first.product.id);
    const count = await AppDataSource.getRepository(Product).count({ where: { externalId: ext } });
    expect(count).toBe(1);
    expect(Number(second.product.basePrice)).toBe(12);
  });

  test('5. resolves categoryExternalId to the internal category UUID', async () => {
    const cat = await centralSyncService.upsertCategory({ externalId: uid('ERP-C'), name: 'Contract Cat', isActive: true });
    const prod = await centralSyncService.upsertProduct({
      externalId: uid('ERP-P'), sku: uid('SKU'), name: 'Cat Linked', basePrice: 5,
      categoryExternalId: cat.category.externalId,
    });
    expect(prod.product.categoryId).toBe(cat.category.id);
  });

  test('6. rejects an unknown categoryExternalId (400)', async () => {
    await expectAppError(
      centralSyncService.upsertProduct({
        externalId: uid('ERP-P'), sku: uid('SKU'), name: 'Bad Cat', basePrice: 5,
        categoryExternalId: 'NOPE-NOT-SYNCED',
      }),
      400,
      /does not reference an existing synced category/ // centralSyncService.ts resolveCategoryId
    );
  });

  test('7. admin create rejects a non-UUID categoryId (400)', async () => {
    await expectAppError(
      productAdminService.createProduct({
        sku: uid('SKU'), name: 'Bad UUID Cat', basePrice: 5, unit: 'piece',
        categoryId: 'not-a-uuid',
      } as any),
      400,
      /categoryId must be a valid UUID/ // productAdminService.ts assertCategoryIdentifierFormats
    );
  });

  test('8. both paths reject an inactive category (gap closed)', async () => {
    const ext = uid('ERP-C');
    const inactive = await centralSyncService.upsertCategory({ externalId: ext, name: 'Inactive Cat', isActive: false });
    // Admin path: enforced.
    await expectAppError(
      productAdminService.createProduct({
        sku: uid('SKU'), name: 'P', basePrice: 5, unit: 'piece',
        categoryId: inactive.category.id,
      } as any),
      400,
      /references an inactive category/ // productAdminService.ts ensureActive
    );
    // Central-sync path: enforced as well (previously linked it — gap closed).
    await expectAppError(
      centralSyncService.upsertProduct({
        externalId: uid('ERP-P'), sku: uid('SKU'), name: 'Links Inactive', basePrice: 5,
        categoryExternalId: ext,
      }),
      400,
      /inactive synced category/
    );
  });

  test('admin path accepts snake_case category_id (UUID) — ERP sync contract alignment', async () => {
    const cat = await centralSyncService.upsertCategory({ externalId: uid('ERP-C'), name: 'Snake UUID', isActive: true });
    const prod = await productAdminService.createProduct({
      sku: uid('SKU'), name: 'Snake UUID P', basePrice: 9, unit: 'piece',
      category_id: cat.category.id,
    } as any);
    expect(prod.categoryId).toBe(cat.category.id);
  });

  test('admin path maps non-UUID category_id to categoryExternalId lookup', async () => {
    const ext = uid('ERP-C');
    const cat = await centralSyncService.upsertCategory({ externalId: ext, name: 'Snake Ext', isActive: true });
    const prod = await productAdminService.createProduct({
      sku: uid('SKU'), name: 'Snake Ext P', basePrice: 9, unit: 'piece',
      category_id: ext,
    } as any);
    expect(prod.categoryId).toBe(cat.category.id);
  });

  test('admin path converts numeric category_id (e.g. ERP numeric id 123) to external lookup', async () => {
    const cat = await centralSyncService.upsertCategory({ externalId: '123', name: 'Numeric Cat', isActive: true });
    const prod = await productAdminService.createProduct({
      sku: uid('SKU'), name: 'Numeric P', basePrice: 9, unit: 'piece',
      category_id: 123,
    } as any);
    expect(prod.categoryId).toBe(cat.category.id);
  });

  test('admin path still rejects a payload with NO category field at all (400)', async () => {
    await expectAppError(
      productAdminService.createProduct({
        sku: uid('SKU'), name: 'No Cat', basePrice: 9, unit: 'piece',
      } as any),
      400,
      /categoryId is required/
    );
  });

  test('11. existing lookup contract remains stable (category by external id)', async () => {
    const ext = uid('ERP-C');
    await centralSyncService.upsertCategory({ externalId: ext, name: 'Lookup Cat', isActive: true });
    const found = await centralSyncService.lookup('category', ext);
    expect(found).toBeTruthy();
    expect((found as any).externalId).toBe(ext);
  });
});

describe('Integration contract — service auth independence (Phase 1 unchanged)', () => {
  const ORIG = { ...process.env };
  afterEach(() => {
    for (const k of Object.keys(process.env)) delete process.env[k];
    Object.assign(process.env, ORIG);
    jest.resetModules();
  });
  const KEY = 'sk-contract-0123456789abcdef';
  const run = (mw: any, headers: Record<string, string>) => {
    const req: any = { headers, method: 'GET', originalUrl: '/api/v1/integration/health' };
    const res: any = {
      statusCode: 0, body: undefined,
      status(c: number) { this.statusCode = c; return this; },
      json(b: any) { this.body = b; return this; },
    };
    const next = jest.fn();
    mw(req, res, next);
    return { res, next };
  };

  test('9. a human user JWT is NOT accepted as a service key (401)', () => {
    process.env.SERVICE_AUTH_ENABLED = 'true';
    process.env.SERVICE_API_KEYS = JSON.stringify([{ name: 'erp', key: KEY, scopes: ['integration:health'] }]);
    const { res, next } = run(authenticateService, {
      authorization: 'Bearer eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJ1c2VyIn0.sig',
    });
    expect(res.statusCode).toBe(401);
    expect(next).not.toHaveBeenCalled();
  });

  test('10. a service key lacking the required scope is rejected (403)', () => {
    const req: any = { service: { name: 'erp', scopes: ['catalog:read'] } };
    const res: any = {
      statusCode: 0, body: undefined,
      status(c: number) { this.statusCode = c; return this; },
      json(b: any) { this.body = b; return this; },
    };
    const next = jest.fn();
    requireServiceScopes('integration:health')(req, res, next);
    expect(res.statusCode).toBe(403);
    expect(res.body.error.code).toBe('SERVICE_SCOPE_DENIED');
    expect(next).not.toHaveBeenCalled();
  });
});
