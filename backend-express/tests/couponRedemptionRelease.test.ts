import fs from 'fs';
import os from 'os';
import path from 'path';
import { execFileSync } from 'child_process';
import sqlite3 from 'sqlite3';

process.env.DB_TYPE = 'sqlite';
process.env.DB_FILE = ':memory:';
process.env.JWT_SECRET = 'coupon-release-test-secret';
process.env.SKEY_BASE_CURRENCY = 'YER';

const { AppDataSource } = require('../src/config/database');
const { orderService } = require('../src/services/business/orderService');
const { couponAdminService } = require('../src/services/business/couponAdminService');
const { assertSingleCouponPayload } = require('../src/services/business/couponService');
const { createOrder: createOrderController } = require('../src/controllers/orderController');
const { quoteCoupon: quoteCouponController } = require('../src/controllers/couponController');
const { User } = require('../src/models/User');
const { UserAddress } = require('../src/models/UserAddress');
const { Category } = require('../src/models/Category');
const { Product } = require('../src/models/Product');
const { Coupon } = require('../src/models/Coupon');
const { CouponRedemption } = require('../src/models/CouponRedemption');

jest.setTimeout(60000);

let seq = 0;
const uid = (prefix: string) => `${prefix}-${Date.now()}-${seq++}`;
let userId: string;
let secondUserId: string;
let addressId: string;
let secondAddressId: string;

const makeUser = async () => {
  const user = await AppDataSource.getRepository(User).save(
    AppDataSource.getRepository(User).create({
      email: `${uid('release')}@example.com`,
      passwordHash: 'x',
      firstName: 'Release',
      lastName: 'Tester',
      isActive: true,
    })
  );
  const address = await AppDataSource.getRepository(UserAddress).save(
    AppDataSource.getRepository(UserAddress).create({ userId: user.id, city: 'Sanaa', streetAddress: 'Main' })
  );
  return { userId: user.id, addressId: address.id };
};

const makeProduct = async (price = 100, stock = 20) => {
  const category = await AppDataSource.getRepository(Category).save(
    AppDataSource.getRepository(Category).create({ name: uid('Cat'), slug: uid('cat'), isActive: true })
  );
  return AppDataSource.getRepository(Product).save(
    AppDataSource.getRepository(Product).create({
      sku: uid('SKU'),
      name: uid('Product'),
      slug: uid('product'),
      categoryId: category.id,
      basePrice: price,
      unit: 'piece',
      stockQuantity: stock,
      isActive: true,
    })
  );
};

const makeCoupon = async (overrides: Record<string, unknown> = {}) =>
  AppDataSource.getRepository(Coupon).save(
    AppDataSource.getRepository(Coupon).create({
      code: uid('REL'),
      name: 'Release coupon',
      discountType: 'percentage',
      discountValue: 20,
      thresholdCurrency: 'YER',
      discountCurrency: 'YER',
      expiresAt: new Date(Date.now() + 86400000),
      isActive: true,
      usesCount: 0,
      ...overrides,
    })
  );

const placeOrder = (couponCode: string | undefined, productId: string, actor = userId, address = addressId) =>
  orderService.createOrder({
    userId: actor,
    addressId: address,
    paymentMethod: 'cash',
    couponCode,
    items: [{ productId, quantity: 1 }],
  });

const usesOf = async (couponId: string) =>
  Number((await AppDataSource.getRepository(Coupon).findOne({ where: { id: couponId } }))?.usesCount);

beforeAll(async () => {
  await AppDataSource.initialize();
  ({ userId, addressId } = await makeUser());
  ({ userId: secondUserId, addressId: secondAddressId } = await makeUser());
});

afterAll(async () => {
  if (AppDataSource.isInitialized) await AppDataSource.destroy();
});

describe('M4 phase 2 — single coupon guard, redemption history and cancellation release', () => {
  test('1. rejects multi-coupon payloads with 400 MULTI_COUPON_NOT_SUPPORTED and accepts legacy orders without coupon', async () => {
    expect(() => assertSingleCouponPayload({ couponCodes: ['A', 'B'] })).toThrow(
      expect.objectContaining({ statusCode: 400, code: 'MULTI_COUPON_NOT_SUPPORTED' })
    );
    expect(() => assertSingleCouponPayload({ couponCode: 'A,B' })).toThrow(
      expect.objectContaining({ statusCode: 400, code: 'MULTI_COUPON_NOT_SUPPORTED' })
    );

    const product = await makeProduct();
    const req: any = {
      user: { userId },
      body: { addressId, paymentMethod: 'cash', couponCodes: ['A', 'B'], items: [{ productId: product.id, quantity: 1 }] },
    };
    const next = jest.fn();
    await createOrderController(req, {} as any, next);
    expect(next).toHaveBeenCalledWith(expect.objectContaining({ statusCode: 400, code: 'MULTI_COUPON_NOT_SUPPORTED' }));

    const quoteNext = jest.fn();
    await quoteCouponController({ user: { userId }, body: { couponCodes: ['A', 'B'], items: [{ productId: product.id, quantity: 1 }] } } as any, {} as any, quoteNext);
    expect(quoteNext).toHaveBeenCalledWith(expect.objectContaining({ statusCode: 400, code: 'MULTI_COUPON_NOT_SUPPORTED' }));

    const legacyOrder = await placeOrder(undefined, product.id);
    expect(legacyOrder.couponCode).toBeFalsy();
    expect(Number(legacyOrder.discount)).toBe(0);
  });

  test('2. cancellation releases coupon usage once, keeps audit record, and never goes negative on repeated cancel', async () => {
    const product = await makeProduct(100, 10);
    const coupon = await makeCoupon({ maxUses: 2 });
    const order = await placeOrder(coupon.code, product.id);
    expect(await usesOf(coupon.id)).toBe(1);

    await orderService.cancelOrder(userId, order.id);
    expect(await usesOf(coupon.id)).toBe(0);
    expect((await AppDataSource.getRepository(Product).findOne({ where: { id: product.id } }))!.stockQuantity).toBe(10);

    const rows = await couponAdminService.listRedemptions(coupon.id);
    expect(rows).toHaveLength(1);
    expect(rows[0].orderId).toBe(order.id);
    expect(rows[0].orderNumber).toBe(order.orderNumber);
    expect(rows[0].orderStatus).toBe('cancelled');
    expect(rows[0].releasedAt).toBeTruthy();
    expect(rows[0].releaseReason).toBe('order.cancelled');
    expect(Number(rows[0].discountAmount)).toBe(20);

    await expect(orderService.cancelOrder(userId, order.id)).rejects.toMatchObject({ statusCode: 400 });
    expect(await usesOf(coupon.id)).toBe(0);
    expect(await AppDataSource.getRepository(CouponRedemption).count({ where: { orderId: order.id } })).toBe(1);
  });

  test('3. released usage can be consumed again by another order after cancellation', async () => {
    const product = await makeProduct(100, 10);
    const coupon = await makeCoupon({ maxUses: 1 });
    const first = await placeOrder(coupon.code, product.id, userId, addressId);
    await expect(placeOrder(coupon.code, product.id, secondUserId, secondAddressId)).rejects.toMatchObject({
      code: 'COUPON_USAGE_LIMIT_REACHED',
    });

    await orderService.cancelOrder(userId, first.id);
    const second = await placeOrder(coupon.code, product.id, secondUserId, secondAddressId);
    expect(second.couponCode).toBe(coupon.code);
    expect(await usesOf(coupon.id)).toBe(1);
    expect(await AppDataSource.getRepository(CouponRedemption).count({ where: { couponId: coupon.id } })).toBe(2);
  });

  test('4. delivered/completed orders never release coupon usage through cancelOrder', async () => {
    const product = await makeProduct(100, 10);
    const coupon = await makeCoupon({ maxUses: 5 });
    const order = await placeOrder(coupon.code, product.id);
    for (const status of ['confirmed', 'processing', 'shipped', 'delivered']) {
      await orderService.updateOrderStatus({ id: order.id, status, adminId: userId });
    }
    await expect(orderService.cancelOrder(userId, order.id)).rejects.toMatchObject({ statusCode: 400 });
    expect(await usesOf(coupon.id)).toBe(1);
    const rows = await couponAdminService.listRedemptions(coupon.id);
    expect(rows[0].releasedAt).toBeFalsy();
  });

  test('5. concurrent usage on last slot lets one order win and release allows recovery', async () => {
    const product = await makeProduct(100, 10);
    const coupon = await makeCoupon({ maxUses: 1 });
    const results = await Promise.allSettled([
      placeOrder(coupon.code, product.id, userId, addressId),
      placeOrder(coupon.code, product.id, secondUserId, secondAddressId),
    ]);
    const winner = results.find((result) => result.status === 'fulfilled') as PromiseFulfilledResult<any>;
    expect(winner).toBeTruthy();
    expect(results.filter((result) => result.status === 'rejected')).toHaveLength(1);
    expect(await usesOf(coupon.id)).toBe(1);

    await orderService.cancelOrder(winner.value.userId, winner.value.id);
    expect(await usesOf(coupon.id)).toBe(0);
  });

  test('6. SQLite M4 + M4b migration runner is idempotent and preserves existing rows', async () => {
    const tempDb = path.join(os.tmpdir(), `skey-m4-idempotent-${Date.now()}.sqlite`);
    const db = new sqlite3.Database(tempDb);
    await new Promise<void>((resolve, reject) => {
      db.exec(
        `CREATE TABLE users (id varchar PRIMARY KEY);
         CREATE TABLE coupons (id varchar PRIMARY KEY, code varchar(50) NOT NULL, uses_count integer NOT NULL DEFAULT 0);
         CREATE TABLE orders (id varchar PRIMARY KEY, total decimal(10,2) NOT NULL);
         INSERT INTO coupons (id, code, uses_count) VALUES ('c1', 'KEEP10', 3);`,
        (error) => (error ? reject(error) : resolve())
      );
    });
    db.close();

    try {
      for (let run = 0; run < 2; run++) {
        execFileSync(process.execPath, ['node_modules/tsx/dist/cli.mjs', 'scripts/apply-m4-sqlite.ts', tempDb], {
          cwd: path.join(__dirname, '..'),
          stdio: 'pipe',
        });
      }
      const check = new sqlite3.Database(tempDb, sqlite3.OPEN_READONLY);
      const row = await new Promise<any>((resolve, reject) => {
        check.get('SELECT code, uses_count, threshold_currency FROM coupons WHERE id = ?', ['c1'], (error, result) =>
          error ? reject(error) : resolve(result)
        );
      });
      const columns = await new Promise<any[]>((resolve, reject) => {
        check.all('PRAGMA table_info(coupon_redemptions)', (error, result) => (error ? reject(error) : resolve(result)));
      });
      check.close();
      expect(row).toMatchObject({ code: 'KEEP10', uses_count: 3, threshold_currency: 'YER' });
      expect(columns.some((column) => column.name === 'released_at')).toBe(true);
      expect(columns.some((column) => column.name === 'release_reason')).toBe(true);
    } finally {
      if (fs.existsSync(tempDb)) fs.unlinkSync(tempDb);
    }
  });
});
export {};
