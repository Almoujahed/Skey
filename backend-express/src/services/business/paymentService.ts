import crypto from 'crypto';
import { EntityManager, In } from 'typeorm';
import { AppDataSource } from '../../config/database';
import { Payment, PaymentStatus, PaymentMethod } from '../../models/Payment';
import { PaymentAudit } from '../../models/PaymentAudit';
import { Order } from '../../models/Order';
import { ValidationError, NotFoundError, ConflictError, ServiceUnavailableError } from '../../utils/errors';
import { getProviderForMethod, getProviderByCode } from '../payments/providerAdapter';
import '../payments/mepsAdapter'; // registers the dormant MEPS adapter
import type { VerifiedWebhookEvent } from '../payments/providerAdapter';

/**
 * Payment business service — the ONLY writer of payment state.
 *
 * Architecture: Checkout → OrderService → PaymentService →
 * (COD | Bank reconciliation | Provider adapter) → Ledger + Audit.
 *
 * Invariants:
 * - Delivery NEVER marks a payment paid.
 * - A receipt image alone NEVER marks a bank transfer paid — only an
 *   authorized approval does.
 * - Every mutation appends an immutable payment_audit row.
 * - Collections and approvals are idempotent.
 * - Retries after failed/rejected attempts are NEW ledger rows.
 */
const ALLOWED_TRANSITIONS: Record<PaymentStatus, PaymentStatus[]> = {
  pending: ['processing', 'under_review', 'paid', 'cancelled'],
  processing: ['paid', 'failed', 'cancelled'],
  under_review: ['paid', 'rejected'],
  paid: ['refunded'],
  rejected: [], // resubmission creates a NEW payment row (multi-attempt ledger)
  failed: [],
  cancelled: [],
  refunded: [],
};

interface AuditInput {
  paymentId: string;
  action: string;
  fromStatus?: PaymentStatus | null;
  toStatus?: PaymentStatus | null;
  actorId?: string | null;
  actorType: 'user' | 'system' | 'webhook';
  amount?: number | null;
  note?: string | null;
}

const generateReferenceCode = (): string => {
  const rand = crypto.randomBytes(5).toString('hex').toUpperCase(); // 10 chars
  return `SK-${rand}`;
};

export class PaymentService {
  private payments = () => AppDataSource.getRepository(Payment);
  private audit = () => AppDataSource.getRepository(PaymentAudit);

  // ── internal helpers ──────────────────────────────────────────────────────

  private async writeAudit(manager: EntityManager, input: AuditInput): Promise<void> {
    await manager.getRepository(PaymentAudit).save(
      manager.getRepository(PaymentAudit).create({
        paymentId: input.paymentId,
        action: input.action,
        fromStatus: input.fromStatus ?? null,
        toStatus: input.toStatus ?? null,
        actorId: input.actorId ?? null,
        actorType: input.actorType,
        amount: input.amount ?? null,
        note: input.note ?? null,
      })
    );
  }

  /** Guarded transition + audit. Throws ConflictError on illegal moves. */
  applyTransition(payment: Payment, to: PaymentStatus, by: string | null, reason: string | null): Payment {
    const from = payment.status;
    if (from === to) return payment;
    if (!ALLOWED_TRANSITIONS[from].includes(to)) {
      throw new ConflictError(`Illegal payment transition: ${from} → ${to}`);
    }
    const history: unknown[] = payment.statusHistory ? JSON.parse(payment.statusHistory) : [];
    history.push({ from, to, at: new Date().toISOString(), by, reason });
    payment.status = to;
    payment.statusHistory = JSON.stringify(history);
    return payment;
  }

  private assertAmountMatches(payment: Payment, amount: number, label: string): void {
    if (Math.abs(Number(payment.amount) - amount) > 0.001) {
      throw new ValidationError(
        `${label} ${amount} does not match the order total ${Number(payment.amount)}`
      );
    }
  }

  // ── creation ──────────────────────────────────────────────────────────────

  /**
   * Create the payment row for an order inside the caller's transaction.
   * Idempotent: an existing OPEN payment for (orderId, method) is returned;
   * an idempotency key that already maps to a payment returns that payment.
   */
  async createPaymentForOrder(
    manager: EntityManager,
    input: {
      orderId: string;
      method: string;
      amount: number;
      currency?: string;
      idempotencyKey?: string;
    }
  ): Promise<Payment> {
    const repository = manager.getRepository(Payment);

    if (input.idempotencyKey) {
      const byKey = await repository
        .createQueryBuilder('p')
        .where('p.idempotencyKey = :k', { k: input.idempotencyKey })
        .withDeleted()
        .getOne();
      if (byKey) return byKey;
    }

    const openStatuses: PaymentStatus[] = ['pending', 'processing', 'under_review'];
    const existing = await repository.findOne({
      where: { orderId: input.orderId, method: input.method as PaymentMethod, status: In(openStatuses) },
    });
    if (existing) return existing;

    const method = input.method as PaymentMethod;
    const saved = await repository.save(
      repository.create({
        orderId: input.orderId,
        method,
        status: 'pending',
        amount: input.amount,
        currency: input.currency ?? 'YER',
        idempotencyKey: input.idempotencyKey ?? null,
        referenceCode: method === 'bank_transfer' ? generateReferenceCode() : null,
        statusHistory: JSON.stringify([
          { from: null, to: 'pending', at: new Date().toISOString(), by: null, reason: 'payment created' },
        ]),
      })
    );
    await this.writeAudit(manager, {
      paymentId: saved.id,
      action: 'created',
      toStatus: 'pending',
      actorType: 'system',
      amount: Number(saved.amount),
      note: `method=${method}`,
    });
    return saved;
  }

  /** Legacy/admin helper: guarantee a payment row exists for an order. */
  async ensurePaymentForOrder(input: { orderId: string; method: string; amount: number }): Promise<Payment> {
    const open = await this.payments().findOne({
      where: {
        orderId: input.orderId,
        method: input.method as PaymentMethod,
        status: In(['pending', 'processing', 'under_review'] as PaymentStatus[]),
      },
    });
    if (open) return open;
    return AppDataSource.transaction((manager) =>
      this.createPaymentForOrder(manager, { ...input, method: input.method })
    );
  }

  // ── reads ─────────────────────────────────────────────────────────────────

  async getPaymentsForOrder(orderId: string): Promise<Payment[]> {
    return this.payments().find({ where: { orderId }, order: { createdAt: 'ASC' } });
  }

  async listPayments(filter: { status?: string; method?: string; limit?: number } = {}): Promise<Payment[]> {
    const where: Record<string, unknown> = {};
    if (filter.status) where.status = filter.status;
    if (filter.method) where.method = filter.method;
    return this.payments().find({ where, order: { createdAt: 'DESC' }, take: filter.limit ?? 100 });
  }

  async getPaymentById(id: string): Promise<Payment> {
    const payment = await this.payments().findOne({ where: { id } });
    if (!payment) throw new NotFoundError('Payment not found');
    return payment;
  }

  async getAuditTrail(paymentId: string): Promise<PaymentAudit[]> {
    return this.audit().find({ where: { paymentId }, order: { createdAt: 'ASC' } });
  }

  // ── COD collection ────────────────────────────────────────────────────────

  /**
   * Record ACTUAL cash receipt — the only way COD becomes paid. Idempotent:
   * a second call returns the already-paid row unchanged (duplicate_ignored
   * audit entry). Exact amount required. Works for legacy orders by ensuring
   * a payment row first (same transaction).
   */
  async recordCashCollection(input: {
    paymentId?: string;
    orderId?: string;
    collectorId: string;
    amount: number;
    idempotencyKey?: string;
  }): Promise<Payment> {
    const amount = Number(input.amount);
    if (!Number.isFinite(amount) || amount <= 0) {
      throw new ValidationError('Collected amount must be a positive number');
    }

    return AppDataSource.transaction(async (manager) => {
      const repository = manager.getRepository(Payment);

      if (input.idempotencyKey) {
        const byKey = await repository
          .createQueryBuilder('p')
          .where('p.idempotencyKey = :k', { k: input.idempotencyKey })
          .withDeleted()
          .getOne();
        if (byKey) {
          if (byKey.status === 'paid') {
            await this.writeAudit(manager, {
              paymentId: byKey.id,
              action: 'duplicate_ignored',
              actorType: 'user',
              actorId: input.collectorId,
              amount,
              note: 'idempotent cash collection replay',
            });
            return byKey;
          }
          throw new ConflictError('Idempotency key is already bound to an unfinished payment');
        }
      }

      let payment: Payment | null = null;
      if (input.paymentId) {
        payment = await repository.findOne({ where: { id: input.paymentId } });
        if (!payment) throw new NotFoundError('Payment not found');
      } else if (input.orderId) {
        const order = await manager.getRepository(Order).findOne({ where: { id: input.orderId } });
        if (!order) throw new NotFoundError('Order not found');
        payment = await this.createPaymentForOrder(manager, {
          orderId: order.id,
          method: 'cod',
          amount: Number(order.total),
        });
      } else {
        throw new ValidationError('paymentId or orderId is required');
      }

      if (payment.method !== 'cod') {
        throw new ValidationError('Cash collection applies to COD payments only');
      }

      // Idempotency: already collected → return unchanged (never double-record).
      if (payment.status === 'paid') {
        await this.writeAudit(manager, {
          paymentId: payment.id,
          action: 'duplicate_ignored',
          actorType: 'user',
          actorId: input.collectorId,
          amount,
          note: 'cash collection requested for an already-paid payment',
        });
        return payment;
      }

      this.assertAmountMatches(payment, amount, 'Collected amount');
      this.applyTransition(payment, 'paid', input.collectorId, 'cash collected on delivery');
      payment.verifiedBy = input.collectorId;
      payment.verifiedAt = new Date();
      if (input.idempotencyKey) payment.idempotencyKey = input.idempotencyKey;
      const saved = await repository.save(payment);

      await this.writeAudit(manager, {
        paymentId: saved.id,
        action: 'collected',
        fromStatus: 'pending',
        toStatus: 'paid',
        actorType: 'user',
        actorId: input.collectorId,
        amount,
        note: 'cash collection recorded',
      });

      // Keep the legacy order column in sync (ledger is the source of truth).
      await manager.getRepository(Order).update({ id: saved.orderId }, { paymentStatus: 'paid' });
      return saved;
    });
  }

  // ── Bank transfer ─────────────────────────────────────────────────────────

  /**
   * Customer submits transfer details against a reference code. Moves the
   * payment to under_review — NOTHING here marks it paid. A receipt image is
   * stored as metadata only and is never proof of payment.
   */
  async submitBankTransfer(input: {
    referenceCode: string;
    userId: string;
    amount: number;
    bankName: string;
    senderName: string;
    receiptImageUrl?: string | null;
    note?: string | null;
  }): Promise<Payment> {
    const amount = Number(input.amount);
    if (!Number.isFinite(amount) || amount <= 0) throw new ValidationError('amount must be positive');
    if (!input.bankName?.trim()) throw new ValidationError('bankName is required');
    if (!input.senderName?.trim()) throw new ValidationError('senderName is required');

    return AppDataSource.transaction(async (manager) => {
      const repository = manager.getRepository(Payment);
      const payment = await repository
        .createQueryBuilder('p')
        .where('p.referenceCode = :ref', { ref: input.referenceCode.trim().toUpperCase() })
        .getOne();
      if (!payment) throw new NotFoundError('Transfer reference not found');
      if (payment.method !== 'bank_transfer') {
        throw new ValidationError('Reference does not belong to a bank transfer');
      }
      const order = await manager.getRepository(Order).findOne({ where: { id: payment.orderId } });
      if (!order || order.userId !== input.userId) {
        throw new NotFoundError('Transfer reference not found'); // do not leak ownership
      }

      this.assertAmountMatches(payment, amount, 'Transferred amount');
      if (payment.status !== 'pending') {
        throw new ConflictError(`Transfer cannot be submitted while payment is '${payment.status}'`);
      }

      this.applyTransition(payment, 'under_review', input.userId, 'transfer details submitted');
      payment.metadata = JSON.stringify({
        bankName: input.bankName.trim(),
        senderName: input.senderName.trim(),
        receiptImageUrl: input.receiptImageUrl ?? null, // evidence, NOT proof
        note: input.note ?? null,
        submittedAt: new Date().toISOString(),
      });
      const saved = await repository.save(payment);

      await this.writeAudit(manager, {
        paymentId: saved.id,
        action: 'submitted',
        fromStatus: 'pending',
        toStatus: 'under_review',
        actorType: 'user',
        actorId: input.userId,
        amount,
        note: `bank=${input.bankName.trim()} sender=${input.senderName.trim()}${input.receiptImageUrl ? ' receiptAttached' : ''}`,
      });
      return saved;
    });
  }

  /**
   * Admin reconciliation: approve a submitted transfer → paid. The ONLY
   * path to paid for bank transfers. Under-review status required, so
   * double-approval is impossible (second call → 409).
   */
  async approvePayment(input: { paymentId: string; adminId: string; note?: string | null }): Promise<Payment> {
    return AppDataSource.transaction(async (manager) => {
      const repository = manager.getRepository(Payment);
      const payment = await repository.findOne({ where: { id: input.paymentId } });
      if (!payment) throw new NotFoundError('Payment not found');
      if (payment.status !== 'under_review') {
        throw new ConflictError(`Only payments under review can be approved (current: '${payment.status}')`);
      }
      this.applyTransition(payment, 'paid', input.adminId, input.note ?? 'bank transfer reconciled');
      payment.verifiedBy = input.adminId;
      payment.verifiedAt = new Date();
      const saved = await repository.save(payment);

      await this.writeAudit(manager, {
        paymentId: saved.id,
        action: 'approved',
        fromStatus: 'under_review',
        toStatus: 'paid',
        actorType: 'user',
        actorId: input.adminId,
        amount: Number(saved.amount),
        note: input.note ?? null,
      });
      await manager.getRepository(Order).update({ id: saved.orderId }, { paymentStatus: 'paid' });
      return saved;
    });
  }

  /** Admin rejection of a submitted transfer (wrong amount/reference/etc.). */
  async rejectPayment(input: { paymentId: string; adminId: string; reason: string }): Promise<Payment> {
    if (!input.reason?.trim()) throw new ValidationError('reason is required');
    return AppDataSource.transaction(async (manager) => {
      const repository = manager.getRepository(Payment);
      const payment = await repository.findOne({ where: { id: input.paymentId } });
      if (!payment) throw new NotFoundError('Payment not found');
      if (payment.status !== 'under_review') {
        throw new ConflictError(`Only payments under review can be rejected (current: '${payment.status}')`);
      }
      this.applyTransition(payment, 'rejected', input.adminId, input.reason.trim());
      payment.failureReason = input.reason.trim();
      const saved = await repository.save(payment);

      await this.writeAudit(manager, {
        paymentId: saved.id,
        action: 'rejected',
        fromStatus: 'under_review',
        toStatus: 'rejected',
        actorType: 'user',
        actorId: input.adminId,
        amount: Number(saved.amount),
        note: input.reason.trim(),
      });
      return saved;
    });
  }

  // ── Provider webhooks (MEPS / future adapters) ────────────────────────────

  /**
   * Process a provider webhook: verify via the adapter, reconcile amounts,
   * apply idempotently, audit with actor_type 'webhook'. Untrusted or
   * malformed payloads return { accepted: false } WITHOUT throwing, so the
   * provider receives a 200 and attackers learn nothing.
   */
  async handleProviderWebhook(input: {
    provider: string;
    headers: Record<string, string | undefined>;
    rawBody: string;
  }): Promise<{ accepted: boolean; payment?: Payment; event?: VerifiedWebhookEvent }> {
    const adapter = getProviderByCode(input.provider);
    if (!adapter) return { accepted: false };
    const event = await adapter.verifyWebhook(input.headers, input.rawBody);
    if (!event) return { accepted: false };

    const payment = await AppDataSource.transaction(async (manager) => {
      const repository = manager.getRepository(Payment);
      const row = await repository
        .createQueryBuilder('p')
        .where('p.providerRef = :ref', { ref: event.providerRef })
        .getOne();
      if (!row) throw new NotFoundError(`No payment matches provider reference ${event.providerRef}`);

      this.assertAmountMatches(row, event.amount, 'Webhook amount');

      if (row.status === 'paid' && event.status === 'paid') {
        // Idempotent replay — record and return.
        await this.writeAudit(manager, {
          paymentId: row.id,
          action: 'duplicate_ignored',
          actorType: 'webhook',
          amount: event.amount,
          note: 'duplicate paid webhook',
        });
        return row;
      }

      if (event.status === 'paid') {
        this.applyTransition(row, 'paid', null, 'provider webhook confirmed');
        row.verifiedAt = new Date();
        const saved = await repository.save(row);
        await manager.getRepository(Order).update({ id: saved.orderId }, { paymentStatus: 'paid' });
        await this.writeAudit(manager, {
          paymentId: saved.id,
          action: 'webhook',
          toStatus: 'paid',
          actorType: 'webhook',
          amount: event.amount,
          note: `provider=${adapter.code} ref=${event.providerRef}`,
        });
        return saved;
      }

      if (event.status === 'failed' || event.status === 'cancelled') {
        this.applyTransition(row, event.status, null, 'provider webhook');
        const saved = await repository.save(row);
        await this.writeAudit(manager, {
          paymentId: saved.id,
          action: 'webhook',
          toStatus: event.status,
          actorType: 'webhook',
          amount: event.amount,
          note: `provider=${adapter.code} ref=${event.providerRef}`,
        });
        return saved;
      }

      return row;
    });

    return { accepted: true, payment, event };
  }

  /** Initiate a provider payment (cards/wallets) — throws until MEPS is configured. */
  async initiateProviderPayment(input: {
    orderId: string;
    method: string;
    amount: number;
    currency: string;
    idempotencyKey: string;
    returnUrl?: string;
  }): Promise<never> {
    const adapter = getProviderForMethod(input.method);
    if (!adapter) {
      throw new ServiceUnavailableError(`No provider adapter for method '${input.method}'`);
    }
    // Adapters throw ServiceUnavailableError while unconfigured (MEPS today).
    await adapter.createIntent({
      orderId: input.orderId,
      amount: input.amount,
      currency: input.currency,
      idempotencyKey: input.idempotencyKey,
      returnUrl: input.returnUrl,
    });
    throw new ServiceUnavailableError('Provider payment initiation is not available yet');
  }
}

export const paymentService = new PaymentService();
