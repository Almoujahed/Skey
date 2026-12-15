/**
 * Inventory lifecycle integration tests.
 *
 * These run the REAL order service against a REAL SQLite database
 * (in-memory) — not mocks. Env must be set before any source module is
 * required because the entities evaluate DB_TYPE at import time.
 *
 * Coverage maps to the mandated acceptance matrix:
 *  - deduction happens once, at the correct point, by the right amount
 *  - overselling is impossible (atomic conditional update)
 *  - two buyers racing for the last unit: exactly one succeeds
 *  - cancellation/return restores stock exactly once
 *  - status transitions never deduct or double-restore
 *  - a failed multi-item order rolls back every deduction
 */

process.env.DB_TYPE = 'sqlite';
process.env.DB_FILE = ':memory:';
process.env.JWT_SECRET = 'inventory-lifecycle-test-secret';

const { AppDataSource } = require('../src/config/database');
const { orderService } = require('../src/services/business/orderService');
const { User } = require('../src/models/User');
const { UserAddress } = require('../src/models/UserAddress');
const { Category } = require('../src/models/Category');
const { Product } = require('../src/models/Product');
const { Order } = require('../src/models/Order');

const EXPECT_400 = { statusCode: 400, code: 'VALIDATION_ERROR' };

let userId: string;
let addressId: string;

const makeProduct = async (stockQuantity: number, basePrice = 10) => {
  const suffix = Math.random().toString(36).slice(2, 10);
  const category = await AppDataSource.getRepository(Category).save(
    AppDataSource.getRepository(Category).create({
      name: `Cat ${suffix}`,
      slug: `cat-${suffix}`,
      isActive: true,
    })
  );
  return AppDataSource.getRepository(Product).save(
    AppDataSource.getRepository(Product).create({
      sku: `SKU-${suffix}`,
      name: `Product ${suffix}`,
      slug: `product-${suffix}`,
      categoryId: category.id,
      basePrice,
      unit: 'piece',
      stockQuantity,
      isInStock: stockQuantity > 0,
      isActive: true,
    })
  );
};

const stockOf = async (id: string) => {
  const p = await AppDataSource.getRepository(Product).findOne({ where: { id } });
  return p ? Number(p.stockQuantity) : null;
};

const orderCount = async () => AppDataSource.getRepository(Order).count();

const placeOrder = (productId: string, quantity: number) =>
  orderService.createOrder({
    userId,
    addressId,
    paymentMethod: 'cash',
    items: [{ productId, quantity }],
  });

beforeAll(async () => {
  await AppDataSource.initialize();

  const user = await AppDataSource.getRepository(User).save(
    AppDataSource.getRepository(User).create({
      email: `inv-test-${Date.now()}@example.com`,
      passwordHash: 'not-a-real-hash',
      firstName: 'Inv',
      lastName: 'Test',
      isActive: true,
    })
  );
  userId = user.id;

  const address = await AppDataSource.getRepository(UserAddress).save(
    AppDataSource.getRepository(UserAddress).create({
      userId,
      type: 'home',
      label: 'home',
      city: 'Addis Ababa',
      streetAddress: 'Test Street 1',
    })
  );
  addressId = address.id;
});

afterAll(async () => {
  await AppDataSource.destroy();
});

describe('inventory lifecycle', () => {
  test('buying 1 unit deducts exactly 1', async () => {
    const product = await makeProduct(5);
    const before = await orderCount();

    const order = await placeOrder(product.id, 1);

    expect(order.status).toBe('pending');
    expect(await stockOf(product.id)).toBe(4);
    expect(await orderCount()).toBe(before + 1);
  });

  test('buying 3 units deducts exactly 3', async () => {
    const product = await makeProduct(5);

    await placeOrder(product.id, 3);

    expect(await stockOf(product.id)).toBe(2);
  });

  test('buying more than available is rejected; stock and orders unchanged', async () => {
    const product = await makeProduct(2);
    const before = await orderCount();

    await expect(placeOrder(product.id, 3)).rejects.toMatchObject(EXPECT_400);

    expect(await stockOf(product.id)).toBe(2);
    expect(await orderCount()).toBe(before);
  });

  test('buying an out-of-stock product is rejected', async () => {
    const product = await makeProduct(0);

    await expect(placeOrder(product.id, 1)).rejects.toMatchObject(EXPECT_400);
    expect(await stockOf(product.id)).toBe(0);
  });

  test('cancelling a deducted order restores stock once', async () => {
    const product = await makeProduct(5);
    const order = await placeOrder(product.id, 2);
    expect(await stockOf(product.id)).toBe(3);

    await orderService.cancelOrder(userId, order.id);

    expect(await stockOf(product.id)).toBe(5);
  });

  test('re-cancelling is rejected and does not restore twice', async () => {
    const product = await makeProduct(5);
    const order = await placeOrder(product.id, 2);

    await orderService.cancelOrder(userId, order.id);
    expect(await stockOf(product.id)).toBe(5);

    await expect(orderService.cancelOrder(userId, order.id)).rejects.toMatchObject(EXPECT_400);
    expect(await stockOf(product.id)).toBe(5);
  });

  test('two buyers racing for the last unit: exactly one succeeds', async () => {
    const product = await makeProduct(1);
    const before = await orderCount();

    const [first, second] = await Promise.allSettled([
      placeOrder(product.id, 1),
      placeOrder(product.id, 1),
    ]);

    ([first, second] as any[]).forEach((r: any, i: number) => {
      if (r.status === 'rejected') {
        // eslint-disable-next-line no-console
        console.log(`race req${i} rejected:`, r.reason?.constructor?.name, String(r.reason?.message).slice(0, 140));
      }
    });

    const outcomes = [first, second].map((r) => (r.status === 'fulfilled' ? 'won' : 'lost'));
    expect(outcomes.sort()).toEqual(['lost', 'won']);
    expect(await stockOf(product.id)).toBe(0);
    expect(await orderCount()).toBe(before + 1);
  });

  test('multi-item order deducts each product correctly', async () => {
    const a = await makeProduct(5);
    const b = await makeProduct(5);

    await orderService.createOrder({
      userId,
      addressId,
      paymentMethod: 'cash',
      items: [
        { productId: a.id, quantity: 1 },
        { productId: b.id, quantity: 2 },
      ],
    });

    expect(await stockOf(a.id)).toBe(4);
    expect(await stockOf(b.id)).toBe(3);
  });

  test('one failing item rolls back the sibling deduction and creates no order', async () => {
    const a = await makeProduct(5);
    const b = await makeProduct(0);
    const before = await orderCount();

    await expect(
      orderService.createOrder({
        userId,
        addressId,
        paymentMethod: 'cash',
        items: [
          { productId: a.id, quantity: 1 },
          { productId: b.id, quantity: 1 },
        ],
      })
    ).rejects.toMatchObject(EXPECT_400);

    expect(await stockOf(a.id)).toBe(5);
    expect(await orderCount()).toBe(before);
  });

  test('fulfilment transitions (processing/shipped/delivered) never deduct again', async () => {
    const product = await makeProduct(5);
    const order = await placeOrder(product.id, 2);
    expect(await stockOf(product.id)).toBe(3);

    for (const status of ['confirmed', 'processing', 'shipped', 'delivered']) {
      await orderService.updateOrderStatus({ id: order.id, status });
      expect(await stockOf(product.id)).toBe(3);
    }
  });

  test('admin cancel restores once; repeating cancelled stays a no-op', async () => {
    const product = await makeProduct(5);
    const order = await placeOrder(product.id, 2);

    await orderService.updateOrderStatus({ id: order.id, status: 'cancelled' });
    expect(await stockOf(product.id)).toBe(5);

    await orderService.updateOrderStatus({ id: order.id, status: 'cancelled' });
    expect(await stockOf(product.id)).toBe(5);
  });

  test('returned restores stock exactly once', async () => {
    const product = await makeProduct(5);
    const order = await placeOrder(product.id, 1);
    await orderService.updateOrderStatus({ id: order.id, status: 'confirmed' });
    await orderService.updateOrderStatus({ id: order.id, status: 'processing' });
    await orderService.updateOrderStatus({ id: order.id, status: 'shipped' });
    await orderService.updateOrderStatus({ id: order.id, status: 'delivered' });
    expect(await stockOf(product.id)).toBe(4);

    await orderService.updateOrderStatus({ id: order.id, status: 'returned' });
    expect(await stockOf(product.id)).toBe(5);

    await orderService.updateOrderStatus({ id: order.id, status: 'returned' });
    expect(await stockOf(product.id)).toBe(5);
  });

  test('deleting an open order is refused and leaks no stock', async () => {
    const product = await makeProduct(5);
    const order = await placeOrder(product.id, 2);

    await expect(orderService.deleteOrder(order.id)).rejects.toMatchObject(EXPECT_400);
    expect(await stockOf(product.id)).toBe(3);
  });

  test('deleting a cancelled order is allowed without double restore', async () => {
    const product = await makeProduct(5);
    const order = await placeOrder(product.id, 2);

    await orderService.cancelOrder(userId, order.id);
    expect(await stockOf(product.id)).toBe(5);

    await orderService.deleteOrder(order.id);
    expect(await stockOf(product.id)).toBe(5);
  });

  test('deleting a delivered order keeps the sale committed', async () => {
    const product = await makeProduct(5);
    const order = await placeOrder(product.id, 2);
    await orderService.updateOrderStatus({ id: order.id, status: 'confirmed' });
    await orderService.updateOrderStatus({ id: order.id, status: 'processing' });
    await orderService.updateOrderStatus({ id: order.id, status: 'shipped' });
    await orderService.updateOrderStatus({ id: order.id, status: 'delivered' });

    await orderService.deleteOrder(order.id);
    expect(await stockOf(product.id)).toBe(3);
  });

  test('total_sold counts the first delivery only', async () => {
    const product = await makeProduct(5);
    const order = await placeOrder(product.id, 2);
    const soldOf = async () =>
      Number((await AppDataSource.getRepository(Product).findOne({ where: { id: product.id } }))?.totalSold);

    expect(await soldOf()).toBe(0);
    await orderService.updateOrderStatus({ id: order.id, status: 'confirmed' });
    await orderService.updateOrderStatus({ id: order.id, status: 'processing' });
    await orderService.updateOrderStatus({ id: order.id, status: 'shipped' });
    await orderService.updateOrderStatus({ id: order.id, status: 'delivered' });
    expect(await soldOf()).toBe(2);
    await orderService.updateOrderStatus({ id: order.id, status: 'delivered' });
    expect(await soldOf()).toBe(2);
  });

  test('cancelling or returning a delivered order reverses the sale once', async () => {
    const product = await makeProduct(5);
    const order = await placeOrder(product.id, 1);
    const soldOf = async () =>
      Number((await AppDataSource.getRepository(Product).findOne({ where: { id: product.id } }))?.totalSold);

    await orderService.updateOrderStatus({ id: order.id, status: 'confirmed' });
    await orderService.updateOrderStatus({ id: order.id, status: 'processing' });
    await orderService.updateOrderStatus({ id: order.id, status: 'shipped' });
    await orderService.updateOrderStatus({ id: order.id, status: 'delivered' });
    expect(await soldOf()).toBe(1);

    await orderService.updateOrderStatus({ id: order.id, status: 'returned' });
    expect(await soldOf()).toBe(0);

    await orderService.updateOrderStatus({ id: order.id, status: 'returned' });
    expect(await soldOf()).toBe(0);
  });

  test('orders with crossed item order deduct identically (deadlock-safe)', async () => {
    const a = await makeProduct(5);
    const b = await makeProduct(5);

    await orderService.createOrder({
      userId,
      addressId,
      paymentMethod: 'cash',
      items: [
        { productId: a.id, quantity: 1 },
        { productId: b.id, quantity: 2 },
      ],
    });
    await orderService.createOrder({
      userId,
      addressId,
      paymentMethod: 'cash',
      items: [
        { productId: b.id, quantity: 1 },
        { productId: a.id, quantity: 1 },
      ],
    });

    expect(await stockOf(a.id)).toBe(3);
    expect(await stockOf(b.id)).toBe(2);
  });

  test('local stock writes are refused loudly in production Skey mode', () => {
    process.env.SKEY_ENABLED = 'true';
    process.env.SKEY_MODE = 'skey';
    jest.isolateModules(() => {
      const port = require('../src/services/business/inventoryPort');
      expect(() => port.assertLocalStockAuthority()).toThrow(
        expect.objectContaining({ statusCode: 400 })
      );
      // deductStock must fail before touching the database — a silent local
      // deduction is worse than a clear refusal.
      const unreachableManager = new Proxy({}, { get: () => { throw new Error('manager must not be used'); } });
      return expect(port.deductStock(unreachableManager, 'any', 1)).rejects.toThrow(
        expect.objectContaining({ statusCode: 400 })
      );
    });
    delete process.env.SKEY_ENABLED;
    delete process.env.SKEY_MODE;
  });
});
export {};
