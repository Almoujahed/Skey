import { Router } from 'express';
import {
  attachProductImage,
  bulkPriceUpdate,
  bulkStockUpdate,
  getAdminProduct,
} from '../controllers/adminProductController';
import { authenticate, requireAdmin } from '../middleware/auth';

const router = Router();

router.get('/:id', authenticate as any, requireAdmin as any, getAdminProduct as any);
router.post('/:id/images', authenticate as any, requireAdmin as any, attachProductImage as any);
router.post('/bulk-price-update', authenticate as any, requireAdmin as any, bulkPriceUpdate as any);
router.post('/bulk-stock-update', authenticate as any, requireAdmin as any, bulkStockUpdate as any);

export default router;
