import { Router } from 'express';
import {
  getOrders, getOrderById, createOrder, cancelOrder, getOrderTracking,
  getOrderStatuses, getPaymentMethods
} from '../controllers/orderController';
import { authenticate } from '../middleware/auth';

const router = Router();

router.get('/', authenticate as any, getOrders as any);
router.post('/', authenticate as any, createOrder as any);
router.get('/statuses', authenticate as any, getOrderStatuses as any);
router.get('/payment-methods', authenticate as any, getPaymentMethods as any);
router.get('/shipping-companies', authenticate as any, (_req, res) => {
  res.json({
    success: true,
    data: {
      available: false,
      companies: [],
      reason: 'No shipping-company entity/table in current schema or Skey mapping.',
    },
  });
});
router.get('/:id', authenticate as any, getOrderById as any);
router.get('/:id/tracking', authenticate as any, getOrderTracking as any);
router.patch('/:id/cancel', authenticate as any, cancelOrder as any);

export default router;
