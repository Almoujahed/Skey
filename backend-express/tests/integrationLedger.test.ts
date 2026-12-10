/**
 * M3 ledger fields tests — durable stock movements, orders.erp_reference,
 * products.price_version. In-memory SQLite only; no production DB.
 */

process.env.DB_TYPE = 'sqlite';
process.env.DB_FILE = ':memory:';
process.env.JWT_SECRET = 'integration-ledger-test-secret';

const { AppDataSource } = require('../src/config/database');
const { centralSyncService } = require('../src/services/business/centralSyncService');
const { orderIntegrationService } = require('../src/services/business/orderIntegrationService');
const { orderService } = require('../src/services/business/orderService');
const { User } = require('../src/models/User');
const { UserAddress } = require('../src/models/UserAddress');
const { Category } = require('../src/models/Category');
const { Product } = require('../src/models/Product');
const { InventoryMovement } = require('../src/models/InventoryMovement');
const { Order } = require('../src/models/Order');

jest.setTimeout(60000);

let seq = 0;
const uid = (p: string) => `${p}-${Date.now()}-${seq++}`;
let userId: string;
let addressId: string;

const makeOrder = async (stock = 10) => {
  const cat = await AppDataSource.getRepository(Category).save(
    AppDataSource.getRepository(Category).create({ name: uid('Cat'), slug: uid('cat'), isActive: true })
  );
  const product = await AppDataSource.getRepository(Product).save(
    AppDataSource.getRepository(Product).create({
      sku: uid('SKU'), name: uid('P'), slug: uid('p'), categoryId: cat.id,
      basePrice: 20, unit: 'piece', stockQuantity: stock, isActive: true,
    })
  );
  const order = await orderService.createOrder({
    userId, addressId, paymentMethod: 'cash', items: [{ productId: product.id, quantity: 2 }],
  });
  return { order, product };
};

beforeAll(async () => {
  await AppDataSource.initialize();
  const user = await AppDataSource.getRepository(User).save(
    AppDataSource.getRepository(User).create({
      email: `ledger-${Date.now()}@example.com`, passwordHash: 'x', firstName: 'L', lastName: 'G', isActive: true,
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

describe('M3 — durable stock movement ledger', () => {
  test('order creation records a deduct movement with exact before/after in the same transaction', async () => {
    const { order, product } = await makeOrder(10);
    const rows = await AppDataSource.getRepository(InventoryMovement).find({ where: { productId: product.id } });
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ kind: 'deduct', quantity: 2, stockBefore: 10, stockAfter: 8, source: 'order.create' });
    expect((await AppDataSource.getRepository(Product).findOne({ where: { id: product.id } }))!.stockQuantity).toBe(8);
    expect(order.id).toBeTruthy();
  });

  test('cancellation records a restore movement exactly once', async () => {
    const { order, product } = await makeOrder(10);
    await orderService.cancelOrder(userId, order.id);
    const rows = await AppDataSource.getRepository(InventoryMovement).find({
      where: { productId: product.id }, order: { createdAt: 'ASC' },
    });
    const kinds = rows.map((r: any) => r.kind);
    expect(kinds).toContain('deduct');
    expect(kinds.filter((k: string) => k === 'restore')).toHaveLength(1);
    const restore = rows.find((r: any) => r.kind === 'restore')!;
    expect(restore).toMatchObject({ quantity: 2, stockBefore: 8, stockAfter: 10, referenceId: order.id });
    expect((await AppDataSource.getRepository(Product).findOne({ where: { id: product.id } }))!.stockQuantity).toBe(10);
    await expect(orderService.cancelOrder(userId, order.id)).rejects.toThrow();
    expect(await AppDataSource.getRepository(InventoryMovement).count({ where: { productId: product.id, kind: 'restore' } })).toBe(1);
  });
});

describe('M3 — orders.erp_reference & products.price_version', () => {
  test('erpReference is stored and exposed by the order integration read-model', async () => {
    const { order } = await makeOrder();
    await AppDataSource.getRepository(Order).update({ id: order.id }, { erpReference: uid('ERP-ORD') });
    const found = await orderIntegrationService.findByOrderNumber(order.orderNumber);
    expect((found as any).erpReference).toBeTruthy();
  });

  test('priceVersion is persisted by central sync on create and update', async () => {
    const cat = await centralSyncService.upsertCategory({ externalId: uid('ERP-C'), name: 'PV', isActive: true });
    const ext = uid('ERP-P');
    const created = await centralSyncService.upsertProduct({
      externalId: ext, sku: uid('SKU'), name: 'PV', basePrice: 5,
      categoryExternalId: cat.category.externalId, priceVersion: 'v1',
    });
    expect(created.product.priceVersion).toBe('v1');
    const updated = await centralSyncService.upsertProduct({ externalId: ext, basePrice: 6, price_version: 'v2' });
    expect(updated.product.priceVersion).toBe('v2');
  });
});
export {};
