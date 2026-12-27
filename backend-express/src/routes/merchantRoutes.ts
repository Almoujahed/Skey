import { Router } from 'express';
import { getMerchantStorefront, getMyMerchantStore } from '../controllers/merchantController';
import { authenticate, requireRole } from '../middleware/auth';

const router = Router();

router.get('/by-subdomain/:subdomain', getMerchantStorefront as any);
router.get('/me', authenticate as any, requireRole('merchant') as any, getMyMerchantStore as any);

export default router;
