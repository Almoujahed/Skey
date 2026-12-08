import { Router } from 'express';
import { paymentService } from '../services/business/paymentService';
import { Payment } from '../models/Payment';
import { AppDataSource } from '../config/database';
import { authenticate, requireAdmin } from '../middleware/auth';
import { ValidationError } from '../utils/errors';

const router = Router();

// ── Customer-facing (authenticated) ─────────────────────────────────────────

// View own bank-transfer instructions/status by reference code.
router.get('/bank-transfer/:referenceCode', authenticate as any, async (req, res, next) => {
  try {
    const payment = await AppDataSource.getRepository(Payment)
      .createQueryBuilder('p')
      .leftJoinAndSelect('p.order', 'order')
      .where('p.referenceCode = :ref', { ref: String(req.params.referenceCode).toUpperCase() })
      .getOne();
    if (!payment || (payment.order as any)?.userId !== (req as any).user?.userId) {
      res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Reference not found' } });
      return;
    }
    res.json({
      success: true,
      data: {
        referenceCode: payment.referenceCode,
        status: payment.status,
        amount: payment.amount,
        currency: payment.currency,
        bankAccount: process.env.BANK_TRANSFER_ACCOUNT_INFO || null, // displayed only when configured
        note: payment.failureReason,
      },
    });
  } catch (error) {
    next(error);
  }
});

// Submit transfer details → under_review (receipt is evidence, never proof).
router.post('/bank-transfer/submit', authenticate as any, async (req, res, next) => {
  try {
    const body = req.body ?? {};
    const payment = await paymentService.submitBankTransfer({
      referenceCode: String(body.referenceCode ?? ''),
      userId: (req as any).user?.userId,
      amount: Number(body.amount),
      bankName: String(body.bankName ?? ''),
      senderName: String(body.senderName ?? ''),
      receiptImageUrl: body.receiptImageUrl ? String(body.receiptImageUrl) : null,
      note: body.note ? String(body.note) : null,
    });
    res.json({ success: true, data: payment, message: 'Transfer submitted for review' });
  } catch (error) {
    next(error);
  }
});

// Provider webhooks — signature-verified inside the service; never throw.
router.post('/webhooks/:provider', async (req, res) => {
  try {
    const result = await paymentService.handleProviderWebhook({
      provider: String(req.params.provider).toLowerCase(),
      headers: req.headers as Record<string, string | undefined>,
      rawBody: JSON.stringify(req.body),
    });
    // Always 200 to avoid leaking internals to unauthenticated callers.
    res.status(200).json({ received: result.accepted });
  } catch {
    res.status(200).json({ received: false });
  }
});

// ── Admin (authenticated + requireAdmin) ────────────────────────────────────

// Reconciliation queue.
router.get('/payments', authenticate as any, requireAdmin as any, async (req, res, next) => {
  try {
    const payments = await paymentService.listPayments({
      status: req.query.status as string | undefined,
      method: req.query.method as string | undefined,
      limit: Number(req.query.limit) || 100,
    });
    res.json({ success: true, data: payments });
  } catch (error) {
    next(error);
  }
});

router.get('/payments/:id', authenticate as any, requireAdmin as any, async (req, res, next) => {
  try {
    const payment = await paymentService.getPaymentById(req.params.id);
    res.json({ success: true, data: payment });
  } catch (error) {
    next(error);
  }
});

router.get('/payments/:id/audit', authenticate as any, requireAdmin as any, async (req, res, next) => {
  try {
    const trail = await paymentService.getAuditTrail(req.params.id);
    res.json({ success: true, data: trail });
  } catch (error) {
    next(error);
  }
});

router.get('/orders/:orderId/payments', authenticate as any, requireAdmin as any, async (req, res, next) => {
  try {
    const payments = await paymentService.getPaymentsForOrder(req.params.orderId);
    res.json({ success: true, data: payments });
  } catch (error) {
    next(error);
  }
});

// COD cash collection (idempotent; supports legacy orders via orderId).
router.post('/payments/collect-cash', authenticate as any, requireAdmin as any, async (req, res, next) => {
  try {
    const body = req.body ?? {};
    if (!body.paymentId && !body.orderId) {
      throw new ValidationError('paymentId or orderId is required');
    }
    const payment = await paymentService.recordCashCollection({
      paymentId: body.paymentId ? String(body.paymentId) : undefined,
      orderId: body.orderId ? String(body.orderId) : undefined,
      collectorId: (req as any).user?.userId,
      amount: Number(body.amount),
      idempotencyKey: body.idempotencyKey ? String(body.idempotencyKey) : undefined,
    });
    res.json({ success: true, data: payment, message: 'Cash collection recorded' });
  } catch (error) {
    next(error);
  }
});

// Bank transfer reconciliation.
router.post('/payments/:id/approve', authenticate as any, requireAdmin as any, async (req, res, next) => {
  try {
    const payment = await paymentService.approvePayment({
      paymentId: req.params.id,
      adminId: (req as any).user?.userId,
      note: (req.body ?? {}).note ? String((req.body as any).note) : null,
    });
    res.json({ success: true, data: payment, message: 'Payment approved' });
  } catch (error) {
    next(error);
  }
});

router.post('/payments/:id/reject', authenticate as any, requireAdmin as any, async (req, res, next) => {
  try {
    const payment = await paymentService.rejectPayment({
      paymentId: req.params.id,
      adminId: (req as any).user?.userId,
      reason: String((req.body ?? {}).reason ?? ''),
    });
    res.json({ success: true, data: payment, message: 'Payment rejected' });
  } catch (error) {
    next(error);
  }
});

export default router;
