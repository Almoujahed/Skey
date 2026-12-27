import { Router } from 'express';
import {
  getAdminOrders,
  getAdminOrderStatusCounts,
  createAdminOrder,
  getAdminOrderById,
  updateOrderStatus,
  deleteOrder,
} from '../controllers/orderController';
import { authenticate, requireAdmin } from '../middleware/auth';

const router = Router();

router.get('/', authenticate as any, requireAdmin as any, getAdminOrders as any);
router.post('/', authenticate as any, requireAdmin as any, createAdminOrder as any);
router.get('/status-counts', authenticate as any, requireAdmin as any, getAdminOrderStatusCounts as any);
router.get('/:id', authenticate as any, requireAdmin as any, getAdminOrderById as any);
router.patch('/:id/status', authenticate as any, requireAdmin as any, updateOrderStatus as any);
router.delete('/:id', authenticate as any, requireAdmin as any, deleteOrder as any);

export default router;
