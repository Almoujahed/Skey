/**
 * SKEY STORE PAYMENT POLICY — contract tests.
 * Pure module checks: no database, no HTTP.
 */

const originalEnv = process.env;

beforeEach(() => {
  jest.resetModules();
  process.env = { ...originalEnv, JWT_SECRET: 'policy-test-secret' };
});

afterAll(() => {
  process.env = originalEnv;
});

describe('SKEY STORE PAYMENT POLICY', () => {
  test('exactly the four approved methods exist', () => {
    const { PAYMENT_POLICY } = require('../src/config/paymentPolicy');
    expect(PAYMENT_POLICY.map((m: any) => m.code).sort()).toEqual(
      ['bank_transfer', 'card', 'cash', 'wallet'].sort()
    );
  });

  test('statuses match the approved policy', () => {
    const { PAYMENT_POLICY, getPaymentMethodPolicy } = require('../src/config/paymentPolicy');
    expect(getPaymentMethodPolicy('cash')?.status).toBe('enabled');
    expect(getPaymentMethodPolicy('card')?.status).toBe('pending_provider');
    expect(getPaymentMethodPolicy('wallet')?.status).toBe('pending_provider');
    expect(getPaymentMethodPolicy('bank_transfer')?.status).toBe('pending_verification');
    // only cash is selectable
    expect(PAYMENT_POLICY.filter((m: any) => m.selectable).map((m: any) => m.code)).toEqual(['cash']);
  });

  test('orderService accepts only enabled methods', () => {
    const { SUPPORTED_PAYMENT_METHODS } = require('../src/services/business/orderService');
    expect(SUPPORTED_PAYMENT_METHODS).toEqual(['cash']);
  });
});
export {};
