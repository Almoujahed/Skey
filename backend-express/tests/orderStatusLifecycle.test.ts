/**
 * Admin order status lifecycle tests (in-memory SQLite only).
 * Covers full forward transitions, illegal-transition 409s, idempotent
 * same-status calls, single stock restoration, timeline ordering/actors,
 * and admin authorization middleware.
 */

process.env.DB_TYPE = 'sqlite';
process.env.DB_FILE = ':memory:';
process.env.JWT_SECRET = 'order-lifecycle-test-secret';

const { AppDataSource } = require('../src/config/database');
const { orderService, getAllowedNextStatuses } = require('../src/services/business/orderService');
const { authenticate, requireAdmin } = require('../src/middleware/auth');
const { User } = require('../src/models/User');
const { UserAddress } = require('../src/models/UserAddress');
const { Category } = require('../src/models/Category');
const { Product } = require('../src/models/Product');
const { OrderStatusHistory } = require('../src/models/OrderStatusHistory');

jest.setTimeout(60000);

let seq = 0;
const uid = (p: string) => `${p}-${Date.now()}-${seq++}`;

let userId: string;
let addressId: string;

const makeOrder = async (stock = 10, qty = 2) => {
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
    userId, addressId, paymentMethod: 'cash', items: [{ productId: product.id, quantity: qty }],
  });
  return { order, product };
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
  const user = await AppDataSource.getRepository(User).save(
    AppDataSource.getRepository(User).create({
      email: `lifecycle-${Date.now()}@example.com`, passwordHash: 'x', firstName: 'Sara', lastName: 'Ali', isActive: true,
    })
  );
  userId = user.id;
  const address = await AppDataSource.getRepository(UserAddress).save(
    AppDataSource.getRepository(UserAddress).create({ userId, city: 'Sanaa', streetAddress: 'Main St' })
  );
  addressId = address.id;
});

afterAll(async () => {
  if (AppDataSource.isInitialized) await AppDataSource.destroy();
});

describe('Order status lifecycle rules', () => {
  test('1. full forward chain pending → confirmed → processing → shipped → delivered → returned', async () => {
    const { order, product } = await makeOrder(10, 2);
    expect(order.status).toBe('pending');
    expect(await AppDataSource.getRepository(Product).findOne({ where: { id: product.id } }).then((p: any) => p.stockQuantity)).toBe(8);

    for (const status of ['confirmed', 'processing', 'shipped', 'delivered', 'returned']) {
      const updated = await orderService.updateOrderStatus({ id: order.id, status, adminId: userId });
      expect(updated.status).toBe(status);
    }
    const finalProduct = await AppDataSource.getRepository(Product).findOne({ where: { id: product.id } });
    expect(finalProduct!.stockQuantity).toBe(10);
    expect(finalProduct!.totalSold).toBe(0); // recorded on delivery, reversed on return
  });

  test('2. illegal transitions are rejected with 409', async () => {
    const { order } = await makeOrder();
    await expectAppError(orderService.updateOrderStatus({ id: order.id, status: 'delivered', adminId: userId }), 409, /Illegal order status transition/);
    await expectAppError(orderService.updateOrderStatus({ id: order.id, status: 'returned', adminId: userId }), 409, /Illegal order status transition/);

    const { order: o2 } = await makeOrder();
    for (const status of ['confirmed', 'processing', 'shipped', 'delivered']) {
      await orderService.updateOrderStatus({ id: o2.id, status, adminId: userId });
    }
    await expectAppError(orderService.updateOrderStatus({ id: o2.id, status: 'pending', adminId: userId }), 409, /Illegal order status transition/);
    await orderService.updateOrderStatus({ id: o2.id, status: 'returned', adminId: userId });
    await expectAppError(orderService.updateOrderStatus({ id: o2.id, status: 'processing', adminId: userId }), 409, /Illegal order status transition/);
  });

  test('3. cancellation restores stock exactly once and repeated same-status is an idempotent no-op', async () => {
    const { order, product } = await makeOrder(10, 3);
    await orderService.updateOrderStatus({ id: order.id, status: 'confirmed', adminId: userId });
    await orderService.updateOrderStatus({ id: order.id, status: 'cancelled', adminId: userId, notes: 'Customer requested cancel' });
    expect((await AppDataSource.getRepository(Product).findOne({ where: { id: product.id } }))!.stockQuantity).toBe(10);

    const historyBefore = await AppDataSource.getRepository(OrderStatusHistory).count({ where: { orderId: order.id } });
    await orderService.updateOrderStatus({ id: order.id, status: 'cancelled', adminId: userId });
    expect((await AppDataSource.getRepository(Product).findOne({ where: { id: product.id } }))!.stockQuantity).toBe(10);
    expect(await AppDataSource.getRepository(OrderStatusHistory).count({ where: { orderId: order.id } })).toBe(historyBefore);
  });

  test('4. order details return chronological timeline with fromStatus, actor, and allowedNextStatuses', async () => {
    const { order } = await makeOrder();
    await orderService.updateOrderStatus({ id: order.id, status: 'confirmed', adminId: userId });
    await orderService.updateOrderStatus({ id: order.id, status: 'processing', adminId: userId, notes: 'Packing' });

    const details = await orderService.getAdminOrderById(order.id) as any;
    expect(details.allowedNextStatuses).toEqual(getAllowedNextStatuses('processing'));
    expect(details.allowedNextStatuses).toEqual(['shipped', 'cancelled']);
    expect(details.statusHistory.map((h: any) => h.status)).toEqual(['pending', 'confirmed', 'processing']);
    expect(details.statusHistory[0].fromStatus).toBeNull();
    expect(details.statusHistory[1].fromStatus).toBe('pending');
    expect(details.statusHistory[2].fromStatus).toBe('confirmed');
    expect(details.statusHistory[2].notes).toBe('Packing');
    expect(details.statusHistory[2].actor?.firstName).toBe('Sara');
    expect(details.user.passwordHash).toBeUndefined();
  });
});

describe('Admin authorization on order status management', () => {
  const mockRes = () => {
    const res: any = {
      statusCode: 0, body: undefined,
      status(c: number) { this.statusCode = c; return this; },
      json(b: any) { this.body = b; return this; },
    };
    return res;
  };

  test('5. missing token is rejected with 401 by authenticate', async () => {
    const next = jest.fn();
    await authenticate({ headers: {} } as any, mockRes(), next);
    expect(next).toHaveBeenCalledWith(expect.objectContaining({ statusCode: 401 }));
  });

  test('6. non-admin user is rejected with 403 by requireAdmin; admin passes', () => {
    const res = mockRes();
    const nextCustomer = jest.fn();
    requireAdmin({ user: { userId: 'u1', roles: ['customer'] } } as any, res, nextCustomer);
    expect(nextCustomer).toHaveBeenCalledWith(expect.objectContaining({ statusCode: 403 }));

    const nextAdmin = jest.fn();
    requireAdmin({ user: { userId: userId, roles: ['admin'] } } as any, mockRes(), nextAdmin);
    expect(nextAdmin).toHaveBeenCalledWith();
  });
});
export {};
