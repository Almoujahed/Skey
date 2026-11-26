import { Router } from 'express';
import { bulkPriceUpdate, bulkStockUpdate } from '../controllers/adminProductController';
import { authenticate, requireAdmin } from '../middleware/auth';

const router = Router();

router.post('/bulk-price-update', authenticate as any, requireAdmin as any, bulkPriceUpdate as any);
router.post('/bulk-stock-update', authenticate as any, requireAdmin as any, bulkStockUpdate as any);

export default router;
