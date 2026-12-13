/**
 * Internal-gap fixes — integration gaps closed code-only (no schema change):
 *  1. parentExternalId hierarchy in category sync (parentId column pre-exists)
 *  2. sync path rejects inactive categories
 *  3. updatedAt staleness guard ("newer wins" with clock-skew tolerance)
 *  4. order integration read-model (lookup by number / export)
 * In-memory SQLite only.
 */

process.env.DB_TYPE = 'sqlite';
process.env.DB_FILE = ':memory:';
process.env.JWT_SECRET = 'integration-gaps-test-secret';

const { AppDataSource } = require('../src/config/database');
const { centralSyncService } = require('../src/services/business/centralSyncService');
const { orderIntegrationService } = require('../src/services/business/orderIntegrationService');
const { orderService } = require('../src/services/business/orderService');
const { User } = require('../src/models/User');
const { UserAddress } = require('../src/models/UserAddress');
const { Category } = require('../src/models/Category');
const { Product } = require('../src/models/Product');

jest.setTimeout(60000);

let seq = 0;
const uid = (p: string) => `${p}-${Date.now()}-${seq++}`;

let userId: string;
let addressId: string;

const expectAppError = async (promise: Promise<unknown>, statusCode: number, match?: RegExp) => {
  try {
    await promise;
  } catch (e: any) {
    expect(e.statusCode).toBe(statusCode);
    if (match) expect(String(e.message)).toMatch(match);
    return;
  }
  throw new Error(`Expected AppError ${statusCode} but the call succeeded`);
};

beforeAll(async () => {
  await AppDataSource.initialize();
  const user = await AppDataSource.getRepository(User).save(
    AppDataSource.getRepository(User).create({
      email: `gaps-${Date.now()}@example.com`, passwordHash: 'x', firstName: 'G', lastName: 'P', isActive: true,
    })
  );
  userId = user.id;
  const address = await AppDataSource.getRepository(UserAddress).save(
    AppDataSource.getRepository(UserAddress).create({ userId, city: 'Sanaa', streetAddress: 'S1' })
  );
  addressId = address.id;
});

afterAll(async () => {
  if (AppDataSource.isInitialized) await AppDataSource.destroy();
});

describe('Gap 1 — parentExternalId hierarchy (no schema change)', () => {
  test('syncs a child under its synced parent', async () => {
    const parent = await centralSyncService.upsertCategory({ externalId: uid('ERP-C'), name: 'Parent', isActive: true });
    const child = await centralSyncService.upsertCategory({
      externalId: uid('ERP-C'), name: 'Child', isActive: true,
      parentExternalId: parent.category.externalId,
    });
    expect(child.category.parentId).toBe(parent.category.id);
  });

  test('rejects an unknown parentExternalId (400)', async () => {
    await expectAppError(
      centralSyncService.upsertCategory({ externalId: uid('ERP-C'), name: 'Orphan', parentExternalId: 'NOPE' }),
      400,
      /does not reference an existing synced category/
    );
  });

  test('rejects self-parenting (400)', async () => {
    const cat = await centralSyncService.upsertCategory({ externalId: uid('ERP-C'), name: 'Self', isActive: true });
    await expectAppError(
      centralSyncService.upsertCategory({ externalId: cat.category.externalId, parentExternalId: cat.category.externalId }),
      400,
      /its own parent/
    );
  });
});

describe('Gap 2 — sync path rejects inactive categories', () => {
  test('product linked to an inactive synced category is refused (400)', async () => {
    const inactive = await centralSyncService.upsertCategory({ externalId: uid('ERP-C'), name: 'Off', isActive: false });
    await expectAppError(
      centralSyncService.upsertProduct({
        externalId: uid('ERP-P'), sku: uid('SKU'), name: 'X', basePrice: 5,
        categoryExternalId: inactive.category.externalId,
      }),
      400,
      /references an inactive category/
    );
  });
});

describe('Gap 3 — updatedAt staleness guard (newer wins)', () => {
  test('an older replayed event does not downgrade the price', async () => {
    const ext = uid('ERP-P');
    const cat = await centralSyncService.upsertCategory({ externalId: uid('ERP-C'), name: 'Staleness', isActive: true });
    const first = await centralSyncService.upsertProduct({
      externalId: ext, sku: uid('SKU'), name: 'P', basePrice: 10,
      categoryExternalId: cat.category.externalId, updatedAt: new Date().toISOString(),
    });
    // A stale event: timestamp older than the stored update.
    const stale = new Date(first.product.updatedAt.getTime() - 60 * 60 * 1000).toISOString();
    const replay = await centralSyncService.upsertProduct({ externalId: ext, basePrice: 99, updatedAt: stale });
    expect(Number(replay.product.basePrice)).toBe(10);
  });

  test('a newer event still applies', async () => {
    const ext = uid('ERP-P');
    const cat = await centralSyncService.upsertCategory({ externalId: uid('ERP-C'), name: 'Fresh', isActive: true });
    await centralSyncService.upsertProduct({
      externalId: ext, sku: uid('SKU'), name: 'P', basePrice: 10,
      categoryExternalId: cat.category.externalId, updatedAt: new Date().toISOString(),
    });
    const newer = await centralSyncService.upsertProduct({
      externalId: ext, basePrice: 42, updatedAt: new Date(Date.now() + 60 * 1000).toISOString(),
    });
    expect(Number(newer.product.basePrice)).toBe(42);
  });
});

describe('Gap 4 — order integration read-model', () => {
  const placeOrder = async () => {
    const cat = await AppDataSource.getRepository(Category).save(
      AppDataSource.getRepository(Category).create({ name: uid('Cat'), slug: uid('cat'), isActive: true })
    );
    const product = await AppDataSource.getRepository(Product).save(
      AppDataSource.getRepository(Product).create({
        sku: uid('SKU'), name: uid('P'), slug: uid('p'), categoryId: cat.id,
        basePrice: 30, unit: 'piece', stockQuantity: 10, isActive: true,
      })
    );
    return orderService.createOrder({
      userId, addressId, paymentMethod: 'cash', items: [{ productId: product.id, quantity: 1 }],
    });
  };

  test('finds an order by its order number and strips sensitive user fields', async () => {
    const order = await placeOrder();
    const found = await orderIntegrationService.findByOrderNumber(order.orderNumber);
    expect(found).toBeTruthy();
    expect((found as any).id).toBe(order.id);
    expect(((found as any).user as any).passwordHash).toBeUndefined();
    expect((found as any).items.length).toBeGreaterThan(0);
    expect(await orderIntegrationService.findByOrderNumber('ORD-NOPE')).toBeNull();
  });

  test('exports orders with pagination and filters', async () => {
    await placeOrder();
    const page1 = await orderIntegrationService.exportOrders({ page: 1, limit: 10 });
    expect(page1.total).toBeGreaterThanOrEqual(1);
    expect(page1.orders.length).toBeGreaterThanOrEqual(1);
    const filtered = await orderIntegrationService.exportOrders({ status: 'delivered', page: 1, limit: 10 });
    expect(filtered.orders.every((o: any) => o.status === 'delivered')).toBe(true);
  });
});
export {};
