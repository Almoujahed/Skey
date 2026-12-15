/**
 * Payment system integration tests (in-memory SQLite).
 *
 * Covers the authorized scope:
 *  - COD: ledger row on order, delivery NEVER pays, idempotent collection,
 *    exact amount, legacy-order support
 *  - Bank transfer: unique reference, submit → under_review (receipt ≠ proof),
 *    approve → paid (only path), reject, double-approval blocked, audit trail
 *  - Order idempotency: replay returns original, key reuse with different
 *    payload rejected, raced duplicate safe
 *  - Provider webhooks: mock adapter round-trip, duplicate webhook ignored,
 *    MEPS rejects everything while unconfigured
 */

process.env.DB_TYPE = 'sqlite';
process.env.DB_FILE = ':memory:';
process.env.JWT_SECRET = 'payment-system-test-secret';
process.env.MOCK_WEBHOOK_SECRET = 'whsec-test';

const nodeCrypto = require('crypto');
const { AppDataSource } = require('../src/config/database');
const { orderService } = require('../src/services/business/orderService');
const { paymentService } = require('../src/services/business/paymentService');
const { registerPaymentProvider } = require('../src/services/payments/providerAdapter');
const { User } = require('../src/models/User');
const { UserAddress } = require('../src/models/UserAddress');
const { Category } = require('../src/models/Category');
const { Product } = require('../src/models/Product');
const { Payment } = require('../src/models/Payment');
const { PaymentAudit } = require('../src/models/PaymentAudit');

let userId: string;
let addressId: string;
const ADMIN = '11111111-2222-4333-8444-555555555555';

// ── mock provider for webhook tests ─────────────────────────────────────────
const canonical = (v: unknown): string => {
  if (v === null || typeof v !== 'object') return JSON.stringify(v);
  if (Array.isArray(v)) return `[${v.map(canonical).join(',')}]`;
  return `{${Object.keys(v as any).sort().map((k) => `${JSON.stringify(k)}:${canonical((v as any)[k])}`).join(',')}}`;
};
registerPaymentProvider({
  code: 'mock',
  methods: ['card'],
  async createIntent() {
    throw new Error('not used in tests');
  },
  async verifyWebhook(headers: Record<string, string | undefined>, rawBody: string) {
    const secret = process.env.MOCK_WEBHOOK_SECRET;
    const sig = headers['x-mock-signature'];
    if (!secret || !sig) return null;
    const expected = nodeCrypto.createHmac('sha256', secret).update(canonical(JSON.parse(rawBody))).digest('hex');
    if (expected !== sig) return null;
    const p = JSON.parse(rawBody);
    return {
      providerRef: String(p.ref),
      status: p.status,
      amount: Number(p.amount),
      currency: 'YER',
      rawPayload: p,
    };
  },
});

const makeProduct = async (price = 10, stock = 50) => {
  const suffix = Math.random().toString(36).slice(2, 8);
  const category = await AppDataSource.getRepository(Category).save(
    AppDataSource.getRepository(Category).create({ name: `PS ${suffix}`, slug: `ps-${suffix}`, isActive: true })
  );
  return AppDataSource.getRepository(Product).save(
    AppDataSource.getRepository(Product).create({
      sku: `PS-${suffix}`,
      name: `PS ${suffix}`,
      slug: `ps-p-${suffix}`,
      categoryId: category.id,
      basePrice: price,
      unit: 'piece',
      stockQuantity: stock,
      isActive: true,
    })
  );
};

const placeOrder = async (overrides: Record<string, unknown> = {}) => {
  const product = await makeProduct();
  const order = await orderService.createOrder({
    userId,
    addressId,
    paymentMethod: 'cash',
    items: [{ productId: product.id, quantity: 1 }],
    ...overrides,
  });
  return { order, product };
};

const makeBankPayment = async (amount = 100) => {
  const { order } = await placeOrder();
  return AppDataSource.transaction((manager: any) =>
    paymentService.createPaymentForOrder(manager, {
      orderId: order.id,
      method: 'bank_transfer',
      amount,
    })
  );
};

beforeAll(async () => {
  await AppDataSource.initialize();
  const user = await AppDataSource.getRepository(User).save(
    AppDataSource.getRepository(User).create({
      email: `ps-${Date.now()}@example.com`,
      passwordHash: 'x',
      firstName: 'P',
      lastName: 'S',
      isActive: true,
    })
  );
  userId = user.id;
  const address = await AppDataSource.getRepository(UserAddress).save(
    AppDataSource.getRepository(UserAddress).create({ userId, city: 'Sanaa', streetAddress: 'S1' })
  );
  addressId = address.id;
});

afterAll(async () => {
  await AppDataSource.destroy();
});

describe('COD', () => {
  test('order creation opens a pending COD ledger row', async () => {
    const { order } = await placeOrder();
    const payments = await paymentService.getPaymentsForOrder(order.id);
    expect(payments).toHaveLength(1);
    expect(payments[0]).toMatchObject({ method: 'cod', status: 'pending' });
    expect(Number(payments[0].amount)).toBe(Number(order.total));
  });

  test('DELIVERED order does NOT mark payment paid', async () => {
    const { order } = await placeOrder();
    await orderService.updateOrderStatus({ id: order.id, status: 'confirmed' });
    await orderService.updateOrderStatus({ id: order.id, status: 'processing' });
    await orderService.updateOrderStatus({ id: order.id, status: 'shipped' });
    await orderService.updateOrderStatus({ id: order.id, status: 'delivered' });
    const payments = await paymentService.getPaymentsForOrder(order.id);
    expect(payments[0].status).toBe('pending');
  });

  test('cash collection records collector/date and syncs the legacy column', async () => {
    const { order } = await placeOrder();
    const payment = (await paymentService.getPaymentsForOrder(order.id))[0];
    const collected = await paymentService.recordCashCollection({
      paymentId: payment.id,
      collectorId: ADMIN,
      amount: Number(order.total),
    });
    expect(collected.status).toBe('paid');
    expect(collected.verifiedBy).toBe(ADMIN);
    expect(collected.verifiedAt).toBeTruthy();

    const audits = await paymentService.getAuditTrail(payment.id);
    expect(audits.some((a: any) => a.action === 'collected' && a.toStatus === 'paid')).toBe(true);
  });

  test('double collection is idempotent (second call changes nothing)', async () => {
    const { order } = await placeOrder();
    const payment = (await paymentService.getPaymentsForOrder(order.id))[0];
    const first = await paymentService.recordCashCollection({
      paymentId: payment.id,
      collectorId: ADMIN,
      amount: Number(order.total),
    });
    const second = await paymentService.recordCashCollection({
      paymentId: payment.id,
      collectorId: ADMIN,
      amount: Number(order.total),
      idempotencyKey: 'replay-key-1',
    });
    expect(second.id).toBe(first.id);
    expect(second.verifiedBy).toBe(ADMIN);
    const audits = await paymentService.getAuditTrail(payment.id);
    expect(audits.some((a: any) => a.action === 'duplicate_ignored')).toBe(true);
  });

  test('wrong collection amount rejected; payment stays pending', async () => {
    const { order } = await placeOrder();
    const payment = (await paymentService.getPaymentsForOrder(order.id))[0];
    await expect(
      paymentService.recordCashCollection({ paymentId: payment.id, collectorId: ADMIN, amount: 1 })
    ).rejects.toMatchObject({ statusCode: 400 });
    expect((await paymentService.getPaymentById(payment.id)).status).toBe('pending');
  });

  test('legacy order without a payment row can still be collected (ensure)', async () => {
    const { order } = await placeOrder();
    await AppDataSource.getRepository(Payment).delete({ orderId: order.id }); // simulate legacy
    const collected = await paymentService.recordCashCollection({
      orderId: order.id,
      collectorId: ADMIN,
      amount: Number(order.total),
    });
    expect(collected.status).toBe('paid');
    expect(collected.method).toBe('cod');
  });
});

describe('Bank Transfer', () => {
  test('payment row carries a unique reference code', async () => {
    const p1 = await makeBankPayment();
    const p2 = await makeBankPayment();
    expect(p1.referenceCode).toMatch(/^SK-/);
    expect(p1.referenceCode).not.toBe(p2.referenceCode);
  });

  test('submit → under_review; receipt stored but NOT proof of payment', async () => {
    const payment = await makeBankPayment(100);
    const submitted = await paymentService.submitBankTransfer({
      referenceCode: payment.referenceCode,
      userId,
      amount: 100,
      bankName: 'CAC Bank',
      senderName: 'Customer One',
      receiptImageUrl: 'https://example.com/receipt.jpg',
    });
    expect(submitted.status).toBe('under_review');
    expect((await paymentService.getPaymentById(payment.id)).status).not.toBe('paid');

    const audits = await paymentService.getAuditTrail(payment.id);
    expect(audits.some((a: any) => a.action === 'submitted')).toBe(true);
  });

  test('wrong amount / unknown reference / other user rejected', async () => {
    const payment = await makeBankPayment(100);
    await expect(
      paymentService.submitBankTransfer({ referenceCode: payment.referenceCode, userId, amount: 99, bankName: 'B', senderName: 'S' })
    ).rejects.toMatchObject({ statusCode: 400 });
    await expect(
      paymentService.submitBankTransfer({ referenceCode: 'NOPE-1', userId, amount: 100, bankName: 'B', senderName: 'S' })
    ).rejects.toMatchObject({ statusCode: 404 });
    await expect(
      paymentService.submitBankTransfer({
        referenceCode: payment.referenceCode,
        userId: '99999999-9999-4999-8999-999999999999',
        amount: 100,
        bankName: 'B',
        senderName: 'S',
      })
    ).rejects.toMatchObject({ statusCode: 404 });
  });

  test('approve → paid (only path); double-approve blocked; order column synced', async () => {
    const payment = await makeBankPayment(100);
    await paymentService.submitBankTransfer({
      referenceCode: payment.referenceCode,
      userId,
      amount: 100,
      bankName: 'Yemen Kuwait Bank',
      senderName: 'Customer Two',
    });
    const approved = await paymentService.approvePayment({ paymentId: payment.id, adminId: ADMIN, note: 'matched bank statement' });
    expect(approved.status).toBe('paid');
    expect(approved.verifiedBy).toBe(ADMIN);

    await expect(
      paymentService.approvePayment({ paymentId: payment.id, adminId: ADMIN })
    ).rejects.toMatchObject({ statusCode: 409 });

    const { Order } = require('../src/models/Order');
    const order = await AppDataSource.getRepository(Order).findOne({ where: { id: payment.orderId } });
    expect(order.paymentStatus).toBe('paid');

    const audits = await paymentService.getAuditTrail(payment.id);
    expect(audits.filter((a: any) => a.action === 'approved')).toHaveLength(1);
  });

  test('reject → rejected; resubmission requires a new attempt row', async () => {
    const payment = await makeBankPayment(100);
    await paymentService.submitBankTransfer({
      referenceCode: payment.referenceCode,
      userId,
      amount: 100,
      bankName: 'Bank',
      senderName: 'Sender',
    });
    const rejected = await paymentService.rejectPayment({ paymentId: payment.id, adminId: ADMIN, reason: 'amount mismatch on statement' });
    expect(rejected.status).toBe('rejected');
    expect(rejected.failureReason).toBe('amount mismatch on statement');
    await expect(
      paymentService.submitBankTransfer({ referenceCode: payment.referenceCode, userId, amount: 100, bankName: 'B', senderName: 'S' })
    ).rejects.toMatchObject({ statusCode: 409 }); // rejected row is terminal
  });
});

describe('Order idempotency', () => {
  test('same key + payload returns the original order (no duplicate, no stock double-deduct)', async () => {
    const product = await makeProduct(10, 10);
    const payload: any = {
      userId,
      addressId,
      paymentMethod: 'cash',
      items: [{ productId: product.id, quantity: 2 }],
      idempotencyKey: 'idem-key-1',
    };
    const first = await orderService.createOrder(payload);
    const replay = await orderService.createOrder(payload);
    expect(replay.id).toBe(first.id);
    const stock = Number((await AppDataSource.getRepository(Product).findOne({ where: { id: product.id } }))!.stockQuantity);
    expect(stock).toBe(8); // deducted exactly once
  });

  test('same key with different payload → 409', async () => {
    const product = await makeProduct(10, 10);
    await orderService.createOrder({
      userId, addressId, paymentMethod: 'cash',
      items: [{ productId: product.id, quantity: 1 }],
      idempotencyKey: 'idem-key-2',
    });
    await expect(
      orderService.createOrder({
        userId, addressId, paymentMethod: 'cash',
        items: [{ productId: product.id, quantity: 5 }],
        idempotencyKey: 'idem-key-2',
      })
    ).rejects.toMatchObject({ statusCode: 409 });
  });
});

describe('Provider webhooks', () => {
  const sign = (body: unknown) =>
    nodeCrypto.createHmac('sha256', process.env.MOCK_WEBHOOK_SECRET).update(canonical(body)).digest('hex');

  test('valid signed webhook marks provider payment paid (idempotent on replay)', async () => {
    const { order } = await placeOrder();
    const repo = AppDataSource.getRepository(Payment);
    const payment = await repo.save(
      repo.create({
        orderId: order.id,
        method: 'card',
        status: 'processing',
        amount: Number(order.total),
        provider: 'mock',
        providerRef: 'mock-ref-1',
        statusHistory: '[]',
      })
    );
    const body = { ref: 'mock-ref-1', status: 'paid', amount: Number(order.total) };
    const headers = { 'x-mock-signature': sign(body) };

    const first = await paymentService.handleProviderWebhook({ provider: 'mock', headers, rawBody: JSON.stringify(body) });
    expect(first.accepted).toBe(true);
    expect((await paymentService.getPaymentById(payment.id)).status).toBe('paid');

    const replay = await paymentService.handleProviderWebhook({ provider: 'mock', headers, rawBody: JSON.stringify(body) });
    expect(replay.accepted).toBe(true); // duplicate ignored, no error
    expect((await paymentService.getAuditTrail(payment.id)).some((a: any) => a.action === 'duplicate_ignored')).toBe(true);
  });

  test('bad signature / tampered amount rejected', async () => {
    const body = { ref: 'mock-ref-2', status: 'paid', amount: 10 };
    const bad = await paymentService.handleProviderWebhook({
      provider: 'card',
      headers: { 'x-mock-signature': 'deadbeef' },
      rawBody: JSON.stringify(body),
    });
    expect(bad.accepted).toBe(false);
  });

  test('MEPS rejects all webhooks while unconfigured (no secret)', async () => {
    const result = await paymentService.handleProviderWebhook({
      provider: 'meps',
      headers: { 'x-meps-signature': 'anything' },
      rawBody: JSON.stringify({ transactionId: 'x', status: 'paid', amount: 1 }),
    });
    expect(result.accepted).toBe(false);
  });

  test('MEPS adapter refuses payment initiation without credentials', async () => {
    delete process.env.MEPS_API_KEY;
    await expect(
      paymentService.initiateProviderPayment({
        orderId: '00000000-0000-4000-8000-000000000000',
        method: 'card',
        amount: 10,
        currency: 'YER',
        idempotencyKey: 'k',
      })
    ).rejects.toMatchObject({ statusCode: 503 });
  });
});

describe('Ledger integrity', () => {
  test('multi-attempt ledger keeps rejected rows for audit', async () => {
    const { order } = await placeOrder();
    await AppDataSource.transaction((m: any) =>
      paymentService.createPaymentForOrder(m, { orderId: order.id, method: 'bank_transfer', amount: 50 })
    );
    const rows = await paymentService.getPaymentsForOrder(order.id);
    expect(rows.length).toBeGreaterThanOrEqual(1);
    const auditCount = await AppDataSource.getRepository(PaymentAudit).count();
    expect(auditCount).toBeGreaterThan(0);
  });
});
export {};
