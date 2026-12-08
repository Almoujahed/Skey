/**
 * Checkout price-integrity tests.
 *
 * The server-computed price is ALWAYS the charged price. expectedUnitPrice
 * from the client is a change DETECTOR only:
 *  - matching quote → order proceeds
 *  - stale quote → 409 PRICE_CHANGED, no order, no stock movement
 *  - absent quote → backward-compatible behavior (order proceeds)
 *
 * Runs against a real in-memory SQLite database.
 */

process.env.DB_TYPE = 'sqlite';
process.env.DB_FILE = ':memory:';
process.env.JWT_SECRET = 'checkout-price-test-secret';

const { AppDataSource } = require('../src/config/database');
const { orderService } = require('../src/services/business/orderService');
const { User } = require('../src/models/User');
const { UserAddress } = require('../src/models/UserAddress');
const { Category } = require('../src/models/Category');
const { Product } = require('../src/models/Product');
const { Order } = require('../src/models/Order');

let userId: string;
let addressId: string;

const makeProduct = async (price: number, stock = 10) => {
  const suffix = Math.random().toString(36).slice(2, 8);
  const category = await AppDataSource.getRepository(Category).save(
    AppDataSource.getRepository(Category).create({ name: `PC ${suffix}`, slug: `pc-${suffix}`, isActive: true })
  );
  return AppDataSource.getRepository(Product).save(
    AppDataSource.getRepository(Product).create({
      sku: `PC-${suffix}`,
      name: `Price Product ${suffix}`,
      slug: `price-product-${suffix}`,
      categoryId: category.id,
      basePrice: price,
      unit: 'piece',
      stockQuantity: stock,
      isActive: true,
    })
  );
};

const stockOf = async (id: string) =>
  Number((await AppDataSource.getRepository(Product).findOne({ where: { id } }))?.stockQuantity);
const orderCount = () => AppDataSource.getRepository(Order).count();

beforeAll(async () => {
  await AppDataSource.initialize();
  const user = await AppDataSource.getRepository(User).save(
    AppDataSource.getRepository(User).create({
      email: `price-${Date.now()}@example.com`,
      passwordHash: 'x',
      firstName: 'P',
      lastName: 'T',
      isActive: true,
    })
  );
  userId = user.id;
  const address = await AppDataSource.getRepository(UserAddress).save(
    AppDataSource.getRepository(UserAddress).create({ userId, city: 'Addis', streetAddress: 'S1' })
  );
  addressId = address.id;
});

afterAll(async () => {
  await AppDataSource.destroy();
});

describe('checkout price integrity', () => {
  test('matching expectedUnitPrice → order succeeds at the server price', async () => {
    const product = await makeProduct(10);
    const order = await orderService.createOrder({
      userId,
      addressId,
      paymentMethod: 'cash',
      items: [{ productId: product.id, quantity: 1, expectedUnitPrice: 10 }],
    });
    expect(Number(order.total)).toBeGreaterThanOrEqual(10);
    expect(Number(order.items[0].price)).toBe(10);
  });

  test('stale expectedUnitPrice → 409 PRICE_CHANGED, no order, no stock movement', async () => {
    const product = await makeProduct(10);
    const before = await orderCount();

    await expect(
      orderService.createOrder({
        userId,
        addressId,
        paymentMethod: 'cash',
        items: [{ productId: product.id, quantity: 2, expectedUnitPrice: 8 }],
      })
    ).rejects.toMatchObject({ statusCode: 409, code: 'PRICE_CHANGED' });

    expect(await orderCount()).toBe(before);
    expect(await stockOf(product.id)).toBe(10);
  });

  test('absent expectedUnitPrice → backward-compatible success', async () => {
    const product = await makeProduct(10);
    const order = await orderService.createOrder({
      userId,
      addressId,
      paymentMethod: 'cash',
      items: [{ productId: product.id, quantity: 1 }],
    });
    expect(Number(order.items[0].price)).toBe(10);
  });

  test('price snapshot: order item keeps the purchase-time price after a later price change', async () => {
    const product = await makeProduct(10);
    const order = await orderService.createOrder({
      userId,
      addressId,
      paymentMethod: 'cash',
      items: [{ productId: product.id, quantity: 1, expectedUnitPrice: 10 }],
    });

    // price changes afterwards (admin/ERP push)
    const { productAdminService } = require('../src/services/business/productAdminService');
    await productAdminService.updateProduct(product.id, { basePrice: 20 });

    const stored = await AppDataSource.getRepository(Order).findOne({
      where: { id: order.id },
      relations: ['items'],
    });
    expect(Number(stored.items[0].price)).toBe(10); // snapshot unchanged
  });

  test('server price is authoritative even if client sends a lower expected price and it matches nothing', async () => {
    const product = await makeProduct(10);
    // client tries to "pay" 1 by quoting 1 → mismatch → 409, never charged 1
    await expect(
      orderService.createOrder({
        userId,
        addressId,
        paymentMethod: 'cash',
        items: [{ productId: product.id, quantity: 1, expectedUnitPrice: 1 }],
      })
    ).rejects.toMatchObject({ code: 'PRICE_CHANGED' });
  });
});
export {};
