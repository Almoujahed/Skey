import { Router } from 'express';
import {
  createAdminCoupon,
  listAdminCouponRedemptions,
  listAdminCoupons,
  listExchangeRates,
  updateAdminCoupon,
  upsertExchangeRate,
} from '../controllers/couponController';
import { authenticate, requireAdmin } from '../middleware/auth';

const router = Router();

router.use(authenticate as any, requireAdmin as any);
router.get('/', listAdminCoupons as any);
router.post('/', createAdminCoupon as any);
router.patch('/:id', updateAdminCoupon as any);
router.get('/:id/redemptions', listAdminCouponRedemptions as any);
router.get('/exchange-rates', listExchangeRates as any);
router.put('/exchange-rates', upsertExchangeRate as any);

export default router;
