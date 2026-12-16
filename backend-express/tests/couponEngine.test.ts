process.env.DB_TYPE = 'sqlite';
process.env.DB_FILE = ':memory:';
process.env.JWT_SECRET = 'coupon-engine-test-secret';
process.env.SKEY_BASE_CURRENCY = 'YER';

const { AppDataSource } = require('../src/config/database');
const { orderService } = require('../src/services/business/orderService');
const { couponService } = require('../src/services/business/couponService');
const { couponAdminService } = require('../src/services/business/couponAdminService');
const { requireAdmin } = require('../src/middleware/auth');
const { User } = require('../src/models/User');
const { UserAddress } = require('../src/models/UserAddress');
const { Category } = require('../src/models/Category');
const { Product } = require('../src/models/Product');
const { Coupon } = require('../src/models/Coupon');
const { Payment } = require('../src/models/Payment');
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
      email: `${uid('coupon')}@example.com`,
      passwordHash: 'x',
      firstName: 'Coupon',
      lastName: 'Tester',
      isActive: true,
    })
  );
  const address = await AppDataSource.getRepository(UserAddress).save(
    AppDataSource.getRepository(UserAddress).create({ userId: user.id, city: 'Sanaa', streetAddress: 'Main' })
  );
  return { userId: user.id, addressId: address.id };
};

const makeCategory = async () =>
  AppDataSource.getRepository(Category).save(
    AppDataSource.getRepository(Category).create({ name: uid('Cat'), slug: uid('cat'), isActive: true })
  );

const makeProduct = async (price: number, categoryId?: string, stock = 100) => {
  const category = categoryId ? { id: categoryId } : await makeCategory();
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
      code: uid('CP'),
      name: 'Test coupon',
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

const createOrder = (code: string | undefined, productId: string, quantity: number, key?: string, actor = userId, address = addressId, expectedUnitPrice?: number) =>
  orderService.createOrder({
    userId: actor,
    addressId: address,
    paymentMethod: 'cash',
    couponCode: code,
    idempotencyKey: key,
    items: [{ productId, quantity, expectedUnitPrice }],
  });

const stockOf = async (id: string) =>
  Number((await AppDataSource.getRepository(Product).findOne({ where: { id } }))?.stockQuantity);

beforeAll(async () => {
  await AppDataSource.initialize();
  ({ userId, addressId } = await makeUser());
  ({ userId: secondUserId, addressId: secondAddressId } = await makeUser());
});

afterAll(async () => {
  if (AppDataSource.isInitialized) await AppDataSource.destroy();
});

describe('Minimum purchase coupon engine', () => {
  test('1. missing exchange rate fails closed instead of using a hardcoded rate', async () => {
    const product = await makeProduct(1000);
    const coupon = await makeCoupon({ minOrderAmount: 200, thresholdCurrency: 'USD' });
    await expect(couponService.quote(userId, coupon.code, [{ productId: product.id, quantity: 2 }])).rejects.toMatchObject({
      code: 'EXCHANGE_RATE_NOT_CONFIGURED',
    });
  });

  test('2. eligibility is gained at threshold and lost when quantity falls, excluding delivery', async () => {
    await couponAdminService.upsertExchangeRate({ baseCurrency: 'YER', quoteCurrency: 'USD', rate: 10 });
    const product = await makeProduct(1000);
    const coupon = await makeCoupon({
      code: 'THRESHOLD50',
      minOrderAmount: 200,
      thresholdCurrency: 'USD',
      discountValue: 50,
      maxDiscountAmount: 100,
    });

    const below = await couponService.quote(userId, coupon.code, [{ productId: product.id, quantity: 1 }]);
    expect(below.eligible).toBe(false);
    expect(below.reasonCode).toBe('COUPON_THRESHOLD_NOT_MET');
    expect(below.thresholdSubtotal).toBe(100);
    expect(below.remainingAmount).toBe(100);
    expect(below.discount).toBe(0);

    const reached = await couponService.quote(userId, coupon.code, [{ productId: product.id, quantity: 2 }]);
    expect(reached.eligible).toBe(true);
    expect(reached.eligibleSubtotal).toBe(2000);
    expect(reached.thresholdSubtotal).toBe(200);
    expect(reached.remainingAmount).toBe(0);
    expect(reached.itemDiscount).toBe(100);
    expect(reached.total).toBe(1900);

    const order = await createOrder(coupon.code, product.id, 2, 'threshold-order');
    expect(Number(order.discount)).toBe(100);
    expect(Number(order.couponDiscount)).toBe(100);
    expect(Number(order.total)).toBe(1900);
    expect(Number(order.exchangeRate)).toBe(10);
    expect(order.thresholdCurrency).toBe('USD');
    expect(order.currency).toBe('YER');
    expect(Number(order.eligibleSubtotal)).toBe(2000);
    expect((order.couponSnapshot as any).code).toBe(coupon.code);

    const payment = await AppDataSource.getRepository(Payment).findOne({ where: { orderId: order.id } });
    expect(Number(payment?.amount)).toBe(1900);
    expect(await AppDataSource.getRepository(CouponRedemption).count({ where: { orderId: order.id } })).toBe(1);
    expect(Number((await AppDataSource.getRepository(Coupon).findOne({ where: { id: coupon.id } }))?.usesCount)).toBe(1);

    const dropped = await couponService.quote(userId, coupon.code, [{ productId: product.id, quantity: 1 }]);
    expect(dropped.eligible).toBe(false);
    expect(dropped.remainingAmount).toBe(100);
    const stockBefore = await stockOf(product.id);
    await expect(createOrder(coupon.code, product.id, 1)).rejects.toMatchObject({ code: 'COUPON_THRESHOLD_NOT_MET' });
    expect(await stockOf(product.id)).toBe(stockBefore);
  });

  test('3. delivery fee is not counted toward the threshold', async () => {
    const product = await makeProduct(19.99);
    const coupon = await makeCoupon({ minOrderAmount: 24.99 });
    const quote = await couponService.quote(userId, coupon.code, [{ productId: product.id, quantity: 1 }]);
    expect(quote.subtotal).toBe(19.99);
    expect(quote.deliveryFee).toBe(4.99);
    expect(quote.eligibleSubtotal).toBe(19.99);
    expect(quote.eligible).toBe(false);
  });

  test('4. fixed discount cannot exceed eligible products or make total negative', async () => {
    const product = await makeProduct(10);
    const coupon = await makeCoupon({ discountType: 'fixed_amount', discountValue: 50 });
    const quote = await couponService.quote(userId, coupon.code, [{ productId: product.id, quantity: 1 }]);
    expect(quote.discount).toBe(10);
    expect(quote.total).toBe(4.99);
  });

  test('5. maximum discount is respected', async () => {
    const product = await makeProduct(100);
    const coupon = await makeCoupon({ discountValue: 80, maxDiscountAmount: 15 });
    const quote = await couponService.quote(userId, coupon.code, [{ productId: product.id, quantity: 1 }]);
    expect(quote.discount).toBe(15);
    expect(quote.total).toBe(85);
  });

  test('6. free-delivery coupon affects delivery only', async () => {
    const product = await makeProduct(10);
    const coupon = await makeCoupon({ freeDelivery: true, discountType: 'fixed_amount', discountValue: 0 });
    const quote = await couponService.quote(userId, coupon.code, [{ productId: product.id, quantity: 1 }]);
    expect(quote.eligible).toBe(true);
    expect(quote.itemDiscount).toBe(0);
    expect(quote.deliveryDiscount).toBe(4.99);
    expect(quote.total).toBe(10);
  });

  test('7. rejects nonexistent, inactive, expired and not-yet-started coupons', async () => {
    const product = await makeProduct(100);
    await expect(couponService.quote(userId, 'MISSING', [{ productId: product.id, quantity: 1 }])).rejects.toMatchObject({
      statusCode: 404,
    });
    const inactive = await makeCoupon({ isActive: false });
    const expired = await makeCoupon({ expiresAt: new Date(Date.now() - 1000) });
    const future = await makeCoupon({ startsAt: new Date(Date.now() + 86400000), expiresAt: new Date(Date.now() + 172800000) });
    for (const [coupon, code] of [
      [inactive, 'COUPON_INACTIVE'],
      [expired, 'COUPON_EXPIRED'],
      [future, 'COUPON_NOT_STARTED'],
    ] as const) {
      const quote = await couponService.quote(userId, coupon.code, [{ productId: product.id, quantity: 1 }]);
      expect(quote.eligible).toBe(false);
      expect(quote.reasonCode).toBe(code);
      await expect(createOrder(coupon.code, product.id, 1)).rejects.toMatchObject({ code });
    }
  });

  test('8. product and category restrictions use only eligible subtotal', async () => {
    const category = await makeCategory();
    const eligible = await makeProduct(80, category.id);
    const other = await makeProduct(100);
    const byProduct = await makeCoupon({ minOrderAmount: 50, eligibleProductIds: [eligible.id] });
    const byCategory = await makeCoupon({ minOrderAmount: 50, eligibleCategoryIds: [category.id] });
    const productQuote = await couponService.quote(userId, byProduct.code, [
      { productId: eligible.id, quantity: 1 },
      { productId: other.id, quantity: 1 },
    ]);
    const categoryQuote = await couponService.quote(userId, byCategory.code, [
      { productId: eligible.id, quantity: 1 },
      { productId: other.id, quantity: 1 },
    ]);
    expect(productQuote.eligibleSubtotal).toBe(80);
    expect(categoryQuote.eligibleSubtotal).toBe(80);
    expect(productQuote.discount).toBe(16);
    expect(categoryQuote.discount).toBe(16);
  });

  test('9. global usage and per-customer usage limits are enforced', async () => {
    const product = await makeProduct(100);
    const globalCoupon = await makeCoupon({ maxUses: 1 });
    await createOrder(globalCoupon.code, product.id, 1, undefined, userId, addressId);
    await expect(createOrder(globalCoupon.code, product.id, 1, undefined, secondUserId, secondAddressId)).rejects.toMatchObject({
      code: 'COUPON_USAGE_LIMIT_REACHED',
    });

    const perUserCoupon = await makeCoupon({ maxUsesPerUser: 1, maxUses: 10 });
    await createOrder(perUserCoupon.code, product.id, 1, undefined, userId, addressId);
    await expect(createOrder(perUserCoupon.code, product.id, 1, undefined, userId, addressId)).rejects.toMatchObject({
      code: 'COUPON_USER_USAGE_LIMIT_REACHED',
    });
    const otherUserOrder = await createOrder(perUserCoupon.code, product.id, 1, undefined, secondUserId, secondAddressId);
    expect(otherUserOrder.couponCode).toBe(perUserCoupon.code);
  });

  test('10. first-order and customer-specific restrictions', async () => {
    const product = await makeProduct(100);
    const firstOrderCoupon = await makeCoupon({ isFirstOrderOnly: true });
    await createOrder(undefined, product.id, 1);
    const quote = await couponService.quote(userId, firstOrderCoupon.code, [{ productId: product.id, quantity: 1 }]);
    expect(quote.reasonCode).toBe('COUPON_FIRST_ORDER_ONLY');

    const customerCoupon = await makeCoupon({ eligibleCustomerIds: [secondUserId] });
    const rejected = await couponService.quote(userId, customerCoupon.code, [{ productId: product.id, quantity: 1 }]);
    expect(rejected.reasonCode).toBe('COUPON_CUSTOMER_NOT_ELIGIBLE');
    const allowed = await couponService.quote(secondUserId, customerCoupon.code, [{ productId: product.id, quantity: 1 }]);
    expect(allowed.eligible).toBe(true);
  });

  test('11. price changes are revalidated and idempotent replay never consumes twice', async () => {
    const product = await makeProduct(100, undefined, 10);
    const coupon = await makeCoupon({ discountValue: 10, maxUses: 5 });
    const quote = await couponService.quote(userId, coupon.code, [{ productId: product.id, quantity: 1 }]);
    expect(quote.eligible).toBe(true);

    const order = await createOrder(coupon.code, product.id, 1, 'same-coupon-key');
    const replay = await createOrder(coupon.code, product.id, 1, 'same-coupon-key');
    expect(replay.id).toBe(order.id);
    expect(Number((await AppDataSource.getRepository(Coupon).findOne({ where: { id: coupon.id } }))?.usesCount)).toBe(1);

    await AppDataSource.getRepository(Product).update(product.id, { basePrice: 150 });
    await expect(createOrder(coupon.code, product.id, 1, undefined, userId, addressId, 100)).rejects.toMatchObject({
      code: 'PRICE_CHANGED',
    });
    const repriced = await createOrder(coupon.code, product.id, 1);
    expect(Number(repriced.items[0].price)).toBe(150);
    expect(Number(repriced.discount)).toBe(15);
  });

  test('12. concurrent orders cannot consume the last global use twice', async () => {
    const product = await makeProduct(100, undefined, 10);
    const coupon = await makeCoupon({ maxUses: 1 });
    const results = await Promise.allSettled([
      createOrder(coupon.code, product.id, 1, undefined, userId, addressId),
      createOrder(coupon.code, product.id, 1, undefined, secondUserId, secondAddressId),
    ]);
    expect(results.filter((result) => result.status === 'fulfilled')).toHaveLength(1);
    expect(results.filter((result) => result.status === 'rejected')).toHaveLength(1);
    expect(Number((await AppDataSource.getRepository(Coupon).findOne({ where: { id: coupon.id } }))?.usesCount)).toBe(1);
  });

  test('13. admin coupon management computes real redemption totals and protects authorization', async () => {
    const product = await makeProduct(100);
    const coupon = await couponAdminService.create({
      code: uid('ADMIN'),
      name: 'Admin coupon',
      discountType: 'fixed_amount',
      discountValue: 10,
      expiresAt: new Date(Date.now() + 86400000),
    });
    await createOrder(coupon.code, product.id, 2);
    const updated = await couponAdminService.update(coupon.id, { isActive: false, maxDiscountAmount: 8 });
    expect(updated.isActive).toBe(false);
    const row = (await couponAdminService.list()).find((entry: any) => entry.id === coupon.id);
    expect(row.totalDiscount).toBe(10);
    expect(row.redemptions).toBe(1);

    const nextCustomer = jest.fn();
    requireAdmin({ user: { userId: 'u1', roles: ['customer'] } } as any, {} as any, nextCustomer);
    expect(nextCustomer).toHaveBeenCalledWith(expect.objectContaining({ statusCode: 403 }));
    const nextAdmin = jest.fn();
    requireAdmin({ user: { userId: 'a1', roles: ['admin'] } } as any, {} as any, nextAdmin);
    expect(nextAdmin).toHaveBeenCalledWith();
  });
});
export {};
