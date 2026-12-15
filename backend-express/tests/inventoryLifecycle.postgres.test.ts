/**
 * PostgreSQL inventory lifecycle tests.
 *
 * These NEVER run against the production/Neon database. They execute only
 * when TEST_DATABASE_URL points at a disposable PostgreSQL instance
 * (e.g. a local container). Without that variable the whole suite skips.
 *
 * What this proves that SQLite cannot:
 *  - two concurrent orders racing for the last unit (real row locking:
 *    the loser blocks, re-evaluates, and fails cleanly)
 *  - concurrent cancellations restoring exactly once
 *  - multi-item orders with crossed product order (deadlock safety)
 *  - full rollback when one item's deduction fails
 *
 * Run (example):
 *   TEST_DATABASE_URL=postgres://user:pass@localhost:55432/testdb npx jest tests/inventoryLifecycle.postgres.test.ts
 */

const TEST_PG_URL = process.env.TEST_DATABASE_URL;

process.env.NODE_ENV = 'development'; // synchronize=true so schema is created on the empty test DB
process.env.JWT_SECRET = 'inventory-pg-test-secret';
if (TEST_PG_URL) {
  process.env.DATABASE_URL = TEST_PG_URL;
  process.env.DB_TYPE = 'postgres'; // explicit: dotenv (.env may carry DB_TYPE=sqlite) must not win
  delete process.env.DB_FILE;
  // Phase 1A guard: local dev PostgreSQL requires the exact target fingerprint.
  const target = new URL(TEST_PG_URL);
  process.env.LOCAL_PG_CONFIRMED = require('crypto')
    .createHash('sha256')
    .update(`${target.hostname}:${target.pathname.slice(1)}`)
    .digest('hex');
}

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

const makeProduct = async (stockQuantity: number) => {
  const suffix = Math.random().toString(36).slice(2, 10);
  const category = await AppDataSource.getRepository(Category).save(
    AppDataSource.getRepository(Category).create({ name: `PgCat ${suffix}`, slug: `pg-cat-${suffix}`, isActive: true })
  );
  return AppDataSource.getRepository(Product).save(
    AppDataSource.getRepository(Product).create({
      sku: `PG-${suffix}`,
      name: `PG Product ${suffix}`,
      slug: `pg-product-${suffix}`,
      categoryId: category.id,
      basePrice: 10,
      unit: 'piece',
      stockQuantity,
      isInStock: stockQuantity > 0,
      isActive: true,
    })
  );
};

const stockOf = async (id: string) =>
  Number((await AppDataSource.getRepository(Product).findOne({ where: { id } }))?.stockQuantity);

const placeOrder = (productId: string, quantity: number) =>
  orderService.createOrder({ userId, addressId, paymentMethod: 'cash', items: [{ productId, quantity }] });

const describePg = TEST_PG_URL ? describe : describe.skip;

describePg('inventory lifecycle on PostgreSQL', () => {
  beforeAll(async () => {
    await AppDataSource.initialize();
    // M2: order creation writes to the payment ledger — apply the migration
    // file after synchronize so the ledger tables exist (production parity).
    const { Client } = require('pg');
    const fs = require('fs');
    const path = require('path');
    const c = new Client({ connectionString: process.env.DATABASE_URL });
    await c.connect();
    await c.query(
      fs.readFileSync(path.join(__dirname, '..', 'scripts', 'migration-m2-payment-system.sql'), 'utf8')
    );
    await c.end();
    const user = await AppDataSource.getRepository(User).save(
      AppDataSource.getRepository(User).create({
        email: `pg-inv-${Date.now()}@example.com`,
        passwordHash: 'not-a-real-hash',
        firstName: 'Pg',
        lastName: 'Test',
        isActive: true,
      })
    );
    userId = user.id;
    const address = await AppDataSource.getRepository(UserAddress).save(
      AppDataSource.getRepository(UserAddress).create({ userId, city: 'Addis Ababa', streetAddress: 'PG St 1' })
    );
    addressId = address.id;
  });

  afterAll(async () => {
    await AppDataSource.destroy();
  });

  test('two concurrent buyers of the last unit: exactly one wins (row locking)', async () => {
    const product = await makeProduct(1);
    const [first, second] = await Promise.allSettled([placeOrder(product.id, 1), placeOrder(product.id, 1)]);

    const outcomes = [first, second].map((r: any) => (r.status === 'fulfilled' ? 'won' : 'lost')).sort();
    expect(outcomes).toEqual(['lost', 'won']);
    expect(await stockOf(product.id)).toBe(0);
  });

  test('concurrent cancellations restore exactly once', async () => {
    const product = await makeProduct(5);
    const order = await placeOrder(product.id, 2);

    const [first, second] = await Promise.allSettled([
      orderService.cancelOrder(userId, order.id),
      orderService.cancelOrder(userId, order.id),
    ]);
    const fulfilled = [first, second].filter((r: any) => r.status === 'fulfilled').length;
    expect(fulfilled).toBe(1);
    expect(await stockOf(product.id)).toBe(5);
  });

  test('crossed multi-item orders complete without deadlock', async () => {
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

  test('one failing item rolls back the sibling deduction completely', async () => {
    const a = await makeProduct(5);
    const b = await makeProduct(0);
    const before = await AppDataSource.getRepository(Order).count();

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
    expect(await AppDataSource.getRepository(Order).count()).toBe(before);
  });

  test('return restores exactly once', async () => {
    const product = await makeProduct(5);
    const order = await placeOrder(product.id, 1);
    for (const status of ['confirmed', 'processing', 'shipped', 'delivered']) {
      await orderService.updateOrderStatus({ id: order.id, status });
    }
    await orderService.updateOrderStatus({ id: order.id, status: 'returned' });
    await orderService.updateOrderStatus({ id: order.id, status: 'returned' });
    expect(await stockOf(product.id)).toBe(5);
  });
});
export {};
