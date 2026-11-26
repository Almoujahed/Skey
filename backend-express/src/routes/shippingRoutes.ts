import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { getShippingCompanies, getShippingCompanyById } from '../controllers/shippingController';

const router = Router();

// Static routes must stay before any dynamic "/:id" style route.
router.get('/companies', authenticate as any, getShippingCompanies as any);
router.get('/companies/:id', authenticate as any, getShippingCompanyById as any);

export default router;
