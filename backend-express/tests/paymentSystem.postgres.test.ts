/**
 * M2 payment service on REAL PostgreSQL (embedded-postgres 17, started by
 * tests/pg-global-setup.js) — sequential semantics plus TRUE concurrency that
 * SQLite cannot exercise (withStockLock is a no-op on PG; conditional atomic
 * updates are the only protection).
 *
 * Concurrency invariants proven here:
 *  - two parallel cash collections  → exactly one 'collected' audit, loser
 *    collapses into an idempotent duplicate_ignored result (never double-paid)
 *  - two parallel approvals         → one paid, loser gets 409
 *  - two parallel transfer submits  → one under_review, loser gets 409
 *  - two parallel same-key orders   → one order, stock deducted once
 */

import os from 'os';
import path from 'path';
import fs from 'fs';

jest.setTimeout(300000);

process.env.DB_TYPE = 'postgres';
process.env.NODE_ENV = 'development'; // synchronize ON: TypeORM creates the pre-existing table set (mirrors prod history)
process.env.DB_SPATIAL = 'off'; // embedded cluster has no PostGIS — degrade geography columns to text
process.env.JWT_SECRET = 'pg-payment-test-secret';
process.env.MOCK_WEBHOOK_SECRET = 'whsec-pg-test';
process.env.DATABASE_URL = 'postgres://placeholder:0/x'; // replaced below BEFORE requiring src modules

const nodeCrypto = require('crypto');

const CONFIG = JSON.parse(
  fs.readFileSync(path.join(os.tmpdir(), 'skey-epg.json'), 'utf8')
);

let AppDataSource: any;
let orderService: any;
let paymentService: any;
let registerPaymentProvider: any;
let User: any;
let UserAddress: any;
let Category: any;
let Product: any;
let Order: any;
let IdempotencyKey: any;

let userId: string;
let addressId: string;
const ADMIN = '11111111-2222-4333-8444-555555555555';
const ADMIN2 = '22222222-3333-4444-8555-666666666666';

const canonical = (v: unknown): string => {
  if (v === null || typeof v !== 'object') return JSON.stringify(v);
  if (Array.isArray(v)) return `[${v.map(canonical).join(',')}]`;
  return `{${Object.keys(v as any).sort().map((k) => `${JSON.stringify(k)}:${canonical((v as any)[k])}`).join(',')}}`;
};

const makeProduct = async (price = 10, stock = 50) => {
  const suffix = Math.random().toString(36).slice(2, 8);
  const category = await AppDataSource.getRepository(Category).save(
    AppDataSource.getRepository(Category).create({ name: `PG ${suffix}`, slug: `pg-${suffix}`, isActive: true })
  );
  return AppDataSource.getRepository(Product).save(
    AppDataSource.getRepository(Product).create({
      sku: `PG-${suffix}`,
      name: `PG ${suffix}`,
      slug: `pg-p-${suffix}`,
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
    paymentService.createPaymentForOrder(manager, { orderId: order.id, method: 'bank_transfer', amount })
  );
};

const submitTransfer = (payment: any, amount: number) =>
  paymentService.submitBankTransfer({
    referenceCode: payment.referenceCode!,
    userId,
    amount,
    bankName: 'CBY',
    senderName: 'Test Sender',
    receiptImageUrl: 'https://example.com/receipt.jpg',
  });

beforeAll(async () => {
  // Point the app at the real server FIRST, then load the modules (env is read at module load).
  process.env.DATABASE_URL = CONFIG.dbs.service;
  // Phase 1A guard: local dev PostgreSQL requires the exact target fingerprint.
  process.env.LOCAL_PG_CONFIRMED = nodeCrypto
    .createHash('sha256')
    .update(`127.0.0.1:${new URL(CONFIG.dbs.service).pathname.slice(1)}`)
    .digest('hex');
  ({ AppDataSource } = require('../src/config/database'));
  ({ orderService } = require('../src/services/business/orderService'));
  ({ paymentService } = require('../src/services/business/paymentService'));
  ({ registerPaymentProvider } = require('../src/services/payments/providerAdapter'));
  ({ User } = require('../src/models/User'));
  ({ UserAddress } = require('../src/models/UserAddress'));
  ({ Category } = require('../src/models/Category'));
  ({ Product } = require('../src/models/Product'));
  ({ Order } = require('../src/models/Order'));
  ({ IdempotencyKey } = require('../src/models/IdempotencyKey'));

  await AppDataSource.initialize();

  // Apply the migration file on top (additive indexes; CREATE TABLE IF NOT
  // EXISTS no-ops). Final state == production after migration v2.
  const { Client } = require('pg');
  const c = new Client({ connectionString: process.env.DATABASE_URL });
  await c.connect();
  await c.query(
    fs.readFileSync(path.join(__dirname, '..', 'scripts', 'migration-m2-payment-system.sql'), 'utf8')
  );
  await c.end();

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
      return { providerRef: String(p.ref), status: p.status, amount: Number(p.amount), currency: 'YER', rawPayload: p };
    },
  });

  const user = await AppDataSource.getRepository(User).save(
    AppDataSource.getRepository(User).create({
      email: `pg-ps-${Date.now()}@example.com`,
      passwordHash: 'x',
      firstName: 'P',
      lastName: 'G',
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
  if (AppDataSource?.isInitialized) await AppDataSource.destroy();
});

describe('schema ground truth (synchronize-created, migration indexes applied)', () => {
  test('payment tables exist with uuid PKs; status column is the ORM enum', async () => {
    const { Client } = require('pg');
    const c = new Client({ connectionString: process.env.DATABASE_URL });
    await c.connect();
    const { rows } = await c.query(
      `SELECT table_name, column_name, udt_name
       FROM information_schema.columns
       WHERE table_name IN ('payments','payment_audit','idempotency_keys')
         AND column_name IN ('id','order_id','status','verified_at')`
    );
    await c.end();
    const col = (t: string, n: string) => rows.find((r: any) => r.table_name === t && r.column_name === n);
    expect(col('payments', 'id').udt_name).toBe('uuid');
    expect(col('payments', 'order_id').udt_name).toBe('uuid');
    expect(col('payments', 'verified_at').udt_name).toBe('timestamptz');
    // synchronize creates a real PG enum for Payment.status (migration ships
    // varchar — runtime-compatible, verified by the raw-SQL migration suite).
    expect(col('payments', 'status').udt_name).not.toBe('varchar');
    expect(col('idempotency_keys', 'id').udt_name).toBe('uuid');
  });
});

describe('COD on PostgreSQL', () => {
  test('order opens a pending ledger row; DELIVERED never pays', async () => {
    const { order } = await placeOrder();
    const payments = await paymentService.getPaymentsForOrder(order.id);
    expect(payments).toHaveLength(1);
    expect(payments[0]).toMatchObject({ method: 'cod', status: 'pending' });

    await orderService.updateOrderStatus({ id: order.id, status: 'confirmed' });
    await orderService.updateOrderStatus({ id: order.id, status: 'processing' });
    await orderService.updateOrderStatus({ id: order.id, status: 'shipped' });
    await orderService.updateOrderStatus({ id: order.id, status: 'delivered' });
    expect((await paymentService.getPaymentsForOrder(order.id))[0].status).toBe('pending');
    expect((await AppDataSource.getRepository(Order).findOne({ where: { id: order.id } })).paymentStatus).toBe('pending');
  });

  test('CONCURRENT cash collection: exactly one collected audit, loser collapses idempotently', async () => {
    const { order } = await placeOrder();
    const payment = (await paymentService.getPaymentsForOrder(order.id))[0];
    const amount = Number(order.total);

    const [a, b] = await Promise.allSettled([
      paymentService.recordCashCollection({ paymentId: payment.id, collectorId: ADMIN, amount }),
      paymentService.recordCashCollection({ paymentId: payment.id, collectorId: ADMIN2, amount }),
    ]);
    expect(a.status).toBe('fulfilled');
    expect(b.status).toBe('fulfilled');

    const final = await paymentService.getPaymentById(payment.id);
    expect(final.status).toBe('paid');
    expect(final.verifiedBy).toBeTruthy();

    const audits = await paymentService.getAuditTrail(payment.id);
    expect(audits.filter((x: any) => x.action === 'collected')).toHaveLength(1);
    expect(audits.filter((x: any) => x.action === 'duplicate_ignored')).toHaveLength(1);

    const orderRow = await AppDataSource.getRepository(Order).findOne({ where: { id: order.id } });
    expect(orderRow.paymentStatus).toBe('paid');
  });

  test('CONCURRENT same-idempotency-key collection collapses to a single paid row', async () => {
    const { order } = await placeOrder();
    const payment = (await paymentService.getPaymentsForOrder(order.id))[0];
    const amount = Number(order.total);

    const [a, b] = await Promise.allSettled([
      paymentService.recordCashCollection({ paymentId: payment.id, collectorId: ADMIN, amount, idempotencyKey: 'pg-collect-race-1' }),
      paymentService.recordCashCollection({ paymentId: payment.id, collectorId: ADMIN2, amount, idempotencyKey: 'pg-collect-race-1' }),
    ]);
    expect(a.status).toBe('fulfilled');
    expect(b.status).toBe('fulfilled');
    expect((await paymentService.getPaymentById(payment.id)).status).toBe('paid');
    expect((await paymentService.getAuditTrail(payment.id)).filter((x: any) => x.action === 'collected')).toHaveLength(1);
  });
});

describe('Bank transfer on PostgreSQL', () => {
  test('full lifecycle: submit (receipt ≠ proof) → approve → paid, audit sequence intact', async () => {
    const payment = await makeBankPayment();
    expect(payment.referenceCode).toMatch(/^SK-/);

    const submitted = await submitTransfer(payment, 100);
    expect(submitted.status).toBe('under_review');
    expect(JSON.parse(submitted.metadata).receiptImageUrl).toContain('receipt.jpg');

    const approved = await paymentService.approvePayment({ paymentId: payment.id, adminId: ADMIN, note: 'matched' });
    expect(approved.status).toBe('paid');
    expect(approved.verifiedBy).toBe(ADMIN);

    const audits = await paymentService.getAuditTrail(payment.id);
    expect(audits.map((x: any) => x.action)).toEqual(['created', 'submitted', 'approved']);

    const orderRow = await AppDataSource.getRepository(Order).findOne({ where: { id: payment.orderId } });
    expect(orderRow.paymentStatus).toBe('paid');

    // Sequential double-approval still blocked.
    await expect(
      paymentService.approvePayment({ paymentId: payment.id, adminId: ADMIN })
    ).rejects.toMatchObject({ statusCode: 409 });
  });

  test('wrong amount at submit is rejected; payment stays pending', async () => {
    const payment = await makeBankPayment();
    await expect(submitTransfer(payment, 999)).rejects.toMatchObject({ statusCode: 400 });
    expect((await paymentService.getPaymentById(payment.id)).status).toBe('pending');
  });

  test('CONCURRENT submissions: one under_review, loser gets 409', async () => {
    const payment = await makeBankPayment();
    const [a, b] = await Promise.allSettled([submitTransfer(payment, 100), submitTransfer(payment, 100)]);
    const outcomes = [a, b].map((r: any) => (r.status === 'fulfilled' ? 'fulfilled' : r.reason?.statusCode)).sort();
    expect(outcomes).toEqual([409, 'fulfilled']);
    expect((await paymentService.getPaymentById(payment.id)).status).toBe('under_review');
    expect((await paymentService.getAuditTrail(payment.id)).filter((x: any) => x.action === 'submitted')).toHaveLength(1);
  });

  test('CONCURRENT approvals: one wins, loser gets 409, no double-paid ledger', async () => {
    const payment = await makeBankPayment();
    await submitTransfer(payment, 100);

    const [a, b] = await Promise.allSettled([
      paymentService.approvePayment({ paymentId: payment.id, adminId: ADMIN }),
      paymentService.approvePayment({ paymentId: payment.id, adminId: ADMIN2 }),
    ]);
    const outcomes = [a, b].map((r: any) => (r.status === 'fulfilled' ? 'fulfilled' : r.reason?.statusCode)).sort();
    expect(outcomes).toEqual([409, 'fulfilled']);

    const final = await paymentService.getPaymentById(payment.id);
    expect(final.status).toBe('paid');
    expect(final.verifiedBy).toBeTruthy();
    const audits = await paymentService.getAuditTrail(payment.id);
    expect(audits.filter((x: any) => x.action === 'approved')).toHaveLength(1);
    expect(audits.filter((x: any) => x.action === 'rejected')).toHaveLength(0);
  });

  test('reject after submission is atomic; approval of a rejected row is 409', async () => {
    const payment = await makeBankPayment();
    await submitTransfer(payment, 100);
    const rejected = await paymentService.rejectPayment({ paymentId: payment.id, adminId: ADMIN, reason: 'amount mismatch' });
    expect(rejected.status).toBe('rejected');
    await expect(
      paymentService.approvePayment({ paymentId: payment.id, adminId: ADMIN })
    ).rejects.toMatchObject({ statusCode: 409 });
  });
});

describe('Order idempotency under true concurrency', () => {
  test('same key + same payload in parallel → ONE order, stock deducted once', async () => {
    const product = await makeProduct(20, 10);
    const stockBefore = (await AppDataSource.getRepository(Product).findOne({ where: { id: product.id } })).stockQuantity;
    const ordersBefore = await AppDataSource.getRepository(Order).count();

    const payload = {
      userId,
      addressId,
      paymentMethod: 'cash',
      items: [{ productId: product.id, quantity: 1 }],
      idempotencyKey: 'pg-order-race-1',
    };
    const [a, b] = await Promise.allSettled([
      orderService.createOrder(payload),
      orderService.createOrder(payload),
    ]);
    expect(a.status).toBe('fulfilled');
    expect(b.status).toBe('fulfilled');
    expect((a as any).value.id).toBe((b as any).value.id);

    const stockAfter = (await AppDataSource.getRepository(Product).findOne({ where: { id: product.id } })).stockQuantity;
    expect(Number(stockAfter)).toBe(Number(stockBefore) - 1);
    expect(await AppDataSource.getRepository(Order).count()).toBe(ordersBefore + 1);
    expect(
      await AppDataSource.getRepository(IdempotencyKey).count({ where: { key: 'pg-order-race-1', userId } })
    ).toBe(1);
  });

  test('same key with a DIFFERENT payload → 409', async () => {
    const product = await makeProduct();
    await orderService.createOrder({
      userId, addressId, paymentMethod: 'cash',
      items: [{ productId: product.id, quantity: 1 }],
      idempotencyKey: 'pg-order-reuse-1',
    });
    await expect(
      orderService.createOrder({
        userId, addressId, paymentMethod: 'cash',
        items: [{ productId: product.id, quantity: 2 }],
        idempotencyKey: 'pg-order-reuse-1',
      })
    ).rejects.toMatchObject({ statusCode: 409 });
  });
});

describe('Provider webhooks on PostgreSQL', () => {
  test('mock adapter round-trip; duplicate webhook ignored once', async () => {
    const { order } = await placeOrder();
    const payment = (await paymentService.getPaymentsForOrder(order.id))[0];
    payment.provider = 'mock';
    payment.providerRef = 'mock-ref-pg-1';
    payment.status = 'processing';
    await AppDataSource.getRepository(require('../src/models/Payment').Payment).save(payment);

    const body = JSON.stringify({ ref: 'mock-ref-pg-1', status: 'paid', amount: Number(order.total) });
    const sign = (raw: string) => nodeCrypto.createHmac('sha256', process.env.MOCK_WEBHOOK_SECRET).update(canonical(JSON.parse(raw))).digest('hex');

    const first = await paymentService.handleProviderWebhook({ provider: 'mock', headers: { 'x-mock-signature': sign(body) }, rawBody: body });
    expect(first.accepted).toBe(true);
    expect(first.payment.status).toBe('paid');

    const replay = await paymentService.handleProviderWebhook({ provider: 'mock', headers: { 'x-mock-signature': sign(body) }, rawBody: body });
    expect(replay.accepted).toBe(true);
    const audits = await paymentService.getAuditTrail(payment.id);
    expect(audits.filter((x: any) => x.action === 'webhook' && x.toStatus === 'paid')).toHaveLength(1);
    expect(audits.filter((x: any) => x.action === 'duplicate_ignored')).toHaveLength(1);
  });

  test('MEPS stays dormant while unconfigured: webhook rejected, initiation unavailable', async () => {
    const rejected = await paymentService.handleProviderWebhook({
      provider: 'meps',
      headers: {},
      rawBody: '{}',
    });
    expect(rejected.accepted).toBe(false);
    await expect(
      paymentService.initiateProviderPayment({ orderId: 'x', method: 'card', amount: 1, currency: 'YER', idempotencyKey: 'k' })
    ).rejects.toMatchObject({ statusCode: 503 });
  });
});
