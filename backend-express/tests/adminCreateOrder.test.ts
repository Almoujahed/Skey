process.env.DB_TYPE = 'sqlite';
process.env.DB_FILE = ':memory:';
process.env.JWT_SECRET = 'admin-create-order-test-secret';
process.env.SKEY_ENABLED = 'false';

const { AppDataSource } = require('../src/config/database');
const { User } = require('../src/models/User');
const { Category } = require('../src/models/Category');
const { Product } = require('../src/models/Product');
const { Payment } = require('../src/models/Payment');
const { UserAddress } = require('../src/models/UserAddress');
const { orderService } = require('../src/services/business/orderService');

jest.setTimeout(60000);

let adminId: string;
let customerId: string;
let productId: string;

beforeAll(async () => {
  await AppDataSource.initialize();

  const userRepo = AppDataSource.getRepository(User);
  const admin = await userRepo.save(
    userRepo.create({ email: 'admin@order.test', passwordHash: 'x', firstName: 'Admin', lastName: 'User', role: 'admin', isActive: true, isVerified: true })
  );
  adminId = admin.id;

  const customer = await userRepo.save(
    userRepo.create({
      email: 'mohammed.mojahed@orders.test',
      passwordHash: 'x',
      firstName: 'Mohammed',
      lastName: 'Mojahed',
      role: 'customer',
      phone: '+966598754876',
      isActive: true,
      isVerified: true,
    })
  );
  customerId = customer.id;

  const category = await AppDataSource.getRepository(Category).save(
    AppDataSource.getRepository(Category).create({ name: 'Groceries', slug: 'groceries' })
  );
  const product = await AppDataSource.getRepository(Product).save(
    AppDataSource.getRepository(Product).create({
      sku: '001005',
      name: 'salla001005 - 001005',
      slug: 'salla-001005',
      categoryId: category.id,
      basePrice: 100,
      costPrice: 60,
      stockQuantity: 10,
      isInStock: true,
      unit: 'piece',
    })
  );
  productId = product.id;
});

afterAll(async () => {
  await AppDataSource.destroy();
});

describe('OrderService.adminCreateOrder', () => {
  test('creates an order with an Addis Ababa address, COD fee, paid payment ledger and stock deduction', async () => {
    const order = await orderService.adminCreateOrder(adminId, {
      userId: customerId,
      items: [{ productId, quantity: 2 }],
      deliveryMethod: 'shipping',
      shippingCompany: 'Dev Company',
      deliveryFee: 50,
      codFee: 5,
      paymentStatus: 'paid',
      paymentMethod: 'cash',
      address: {
        recipientName: 'Mohammed Mojahed',
        phone: '+966598754876',
        region: 'Addis Ababa',
        city: 'Addis Ababa',
        subCity: 'Bole',
        streetAddress: 'Bole Road',
        buildingName: '2310',
        postalCode: '1000',
        shortAddressCode: 'BLTY2040',
        latitude: 8.99,
        longitude: 38.79,
      },
    });

    expect(order.subtotal).toBe(200);
    expect(order.deliveryFee).toBe(55);
    expect(order.total).toBe(255);
    expect(order.paymentStatus).toBe('paid');
    expect(order.paymentMethod).toBe('cash');

    const product = await AppDataSource.getRepository(Product).findOne({ where: { id: productId } });
    expect(product.stockQuantity).toBe(8);

    const address = await AppDataSource.getRepository(UserAddress).findOne({ where: { id: order.addressId } });
    expect(address.country).toBe('Ethiopia');
    expect(address.city).toBe('Addis Ababa');
    expect(address.subCity).toBe('Bole');
    expect(address.postalCode).toBe('1000');
    expect(Number(address.latitude)).toBeCloseTo(8.99);

    const payment = await AppDataSource.getRepository(Payment).findOne({ where: { orderId: order.id } });
    expect(payment.method).toBe('cod');
    expect(payment.status).toBe('paid');
    expect(payment.verifiedBy).toBe(adminId);
  });

  test('applies free delivery and pending bank transfer correctly', async () => {
    const order = await orderService.adminCreateOrder(adminId, {
      userId: customerId,
      items: [{ productId, quantity: 1 }],
      freeDelivery: true,
      paymentStatus: 'pending',
      paymentMethod: 'bank_transfer',
      addressId: (await AppDataSource.getRepository(UserAddress).findOne({ where: { userId: customerId } })).id,
    });
    expect(order.deliveryFee).toBe(0);
    expect(order.total).toBe(100);
    expect(order.paymentStatus).toBe('pending');
    const payment = await AppDataSource.getRepository(Payment).findOne({ where: { orderId: order.id } });
    expect(payment.method).toBe('bank_transfer');
    expect(payment.status).toBe('pending');
  });

  test('rejects non-4-digit postal codes and overselling stock', async () => {
    await expect(
      orderService.adminCreateOrder(adminId, {
        userId: customerId,
        items: [{ productId, quantity: 1 }],
        address: { city: 'Addis Ababa', streetAddress: 'Bole Road', postalCode: '3242303' },
      })
    ).rejects.toMatchObject({ statusCode: 400, code: 'VALIDATION_ERROR' });

    await expect(
      orderService.adminCreateOrder(adminId, {
        userId: customerId,
        items: [{ productId, quantity: 999 }],
        address: { city: 'Addis Ababa', streetAddress: 'Bole Road', postalCode: '1000' },
      })
    ).rejects.toMatchObject({ statusCode: 400 });
  });
});

export {};
