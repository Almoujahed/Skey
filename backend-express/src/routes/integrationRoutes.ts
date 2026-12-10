import { Router } from 'express';
import { authenticateService, requireServiceScopes } from '../middleware/serviceAuth';
import { orderIntegrationService } from '../services/business/orderIntegrationService';
import { NotFoundError } from '../utils/errors';

/**
 * Integration surface for external systems (Skey ERP).
 *
 * Protected by the independent service-key stack (Phase 1); unavailable
 * (503) while SERVICE_AUTH_ENABLED is not 'true'. The order endpoints are
 * strictly read-only exports/lookups for ERP consumption.
 */
const router = Router();

router.get('/health', authenticateService, requireServiceScopes('integration:health'), (req: any, res) => {
  const service = req.service as { name: string; scopes: string[] };
  res.json({
    success: true,
    data: {
      serviceAuth: 'enabled',
      service: service.name,
      scopes: service.scopes,
      timestamp: new Date().toISOString(),
    },
  });
});

// ── Orders (read-only; scope orders:read) ───────────────────────────────────

router.get(
  '/orders',
  authenticateService,
  requireServiceScopes('orders:read'),
  async (req, res, next) => {
    try {
      const { status, dateFrom, dateTo, page, limit } = req.query as Record<string, string | undefined>;
      const result = await orderIntegrationService.exportOrders({ status, dateFrom, dateTo, page: Number(page), limit: Number(limit) });
      res.set('X-Total-Count', String(result.total));
      res.json({ success: true, data: result });
    } catch (e) {
      next(e);
    }
  }
);

router.get(
  '/orders/by-number/:orderNumber',
  authenticateService,
  requireServiceScopes('orders:read'),
  async (req, res, next) => {
    try {
      const order = await orderIntegrationService.findByOrderNumber(String(req.params.orderNumber));
      if (!order) throw new NotFoundError('Order');
      res.json({ success: true, data: order });
    } catch (e) {
      next(e);
    }
  }
);

router.get(
  '/orders/:id',
  authenticateService,
  requireServiceScopes('orders:read'),
  async (req, res, next) => {
    try {
      const order = await orderIntegrationService.getById(String(req.params.id));
      if (!order) throw new NotFoundError('Order');
      res.json({ success: true, data: order });
    } catch (e) {
      next(e);
    }
  }
);

export default router;
