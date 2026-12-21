import { Router } from 'express';
import { quoteCoupon } from '../controllers/couponController';
import { authenticate } from '../middleware/auth';

const router = Router();

router.post('/quote', authenticate as any, quoteCoupon as any);

export default router;
