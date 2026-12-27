import { Router } from 'express';
import { createMerchantStore, listMerchantStores } from '../controllers/merchantController';
import { authenticate, requireAdmin } from '../middleware/auth';

const router = Router();

router.use(authenticate as any, requireAdmin as any);
router.get('/', listMerchantStores as any);
router.post('/', createMerchantStore as any);

export default router;
