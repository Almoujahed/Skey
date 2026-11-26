import { Router } from 'express';
import { getCustomers, getCustomerById } from '../controllers/customerController';
import { authenticate, requireAdmin } from '../middleware/auth';

const router = Router();

// Admin endpoint: fetch customers from Skey (or local fallback)
router.get('/admin/customers', authenticate as any, requireAdmin as any, getCustomers as any);
router.get('/admin/customers/:id', authenticate as any, requireAdmin as any, getCustomerById as any);

export default router;
