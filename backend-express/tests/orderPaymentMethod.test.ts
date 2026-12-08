/**
 * Tests for the order payment-method guard
 * (OrderService.createOrder payment validation).
 *
 * These tests exercise the validation layer only: every assertion here
 * rejects BEFORE any database access (the guard runs before the order
 * transaction starts), so no DataSource connection is required and no
 * store data is touched.
 *
 * Assertions use statusCode/code (not class identity) because the service
 * and the errors module are loaded through jest.resetModules().
 *
 * Invariants under test:
 *  - Only 'cash' is an accepted payment method (SUPPORTED_PAYMENT_METHODS).
 *  - Any other value — including previously "accepted" ones like
 *    credit_card / cbe_b / c_birr — is rejected with 400 VALIDATION_ERROR.
 *  - The rejection happens before the order transaction, so no order,
 *    status history or notification row can be created for a rejected
 *    payment method.
 */

const originalEnv = process.env;

beforeEach(() => {
  jest.resetModules();
  process.env = { ...originalEnv };
  process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-secret-not-for-production';
});

afterAll(() => {
  process.env = originalEnv;
});

function loadService() {
  jest.resetModules();
  return require('../src/services/business/orderService').orderService;
}

const EXPECT_400 = { statusCode: 400, code: 'VALIDATION_ERROR' };

// Minimal input that passes every validation step that runs BEFORE the
// payment-method guard (non-empty items, addressId present).
const baseInput = {
  userId: '00000000-0000-4000-8000-000000000001',
  addressId: '00000000-0000-4000-8000-000000000002',
  items: [{ productId: '00000000-0000-4000-8000-000000000003', quantity: 1 }],
};

describe('OrderService.createOrder payment-method guard', () => {
  test('exposes cash as the only supported payment method', () => {
    jest.resetModules();
    const { SUPPORTED_PAYMENT_METHODS } = require('../src/services/business/orderService');
    expect(SUPPORTED_PAYMENT_METHODS).toEqual(['cash']);
  });

  test('rejects missing payment method with 400 VALIDATION_ERROR', async () => {
    const service = loadService();
    await expect(service.createOrder({ ...baseInput } as never)).rejects.toMatchObject(EXPECT_400);
  });

  test('rejects credit_card with 400 VALIDATION_ERROR', async () => {
    const service = loadService();
    await expect(
      service.createOrder({ ...baseInput, paymentMethod: 'credit_card' } as never)
    ).rejects.toMatchObject(EXPECT_400);
  });

  test('rejects cbe_b with 400 VALIDATION_ERROR', async () => {
    const service = loadService();
    await expect(
      service.createOrder({ ...baseInput, paymentMethod: 'cbe_b' } as never)
    ).rejects.toMatchObject(EXPECT_400);
  });

  test('rejects c_birr with 400 VALIDATION_ERROR', async () => {
    const service = loadService();
    await expect(
      service.createOrder({ ...baseInput, paymentMethod: 'c_birr' } as never)
    ).rejects.toMatchObject(EXPECT_400);
  });

  test('rejects cbe_birr (seen in historical orders) with 400 VALIDATION_ERROR', async () => {
    const service = loadService();
    await expect(
      service.createOrder({ ...baseInput, paymentMethod: 'cbe_birr' } as never)
    ).rejects.toMatchObject(EXPECT_400);
  });

  test('rejects an unknown arbitrary value with 400 VALIDATION_ERROR', async () => {
    const service = loadService();
    await expect(
      service.createOrder({ ...baseInput, paymentMethod: 'not_a_real_method' } as never)
    ).rejects.toMatchObject(EXPECT_400);
  });

  test('rejects cash with different casing (whitelist is exact)', async () => {
    const service = loadService();
    await expect(
      service.createOrder({ ...baseInput, paymentMethod: 'CASH' } as never)
    ).rejects.toMatchObject(EXPECT_400);
  });
});
export {};
