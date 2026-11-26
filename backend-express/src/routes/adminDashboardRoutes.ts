import { Router } from 'express';
import { getDashboardStats } from '../controllers/adminDashboardController';
import { authenticate, requireAdmin } from '../middleware/auth';

const router = Router();

router.get('/stats', authenticate as any, requireAdmin as any, getDashboardStats as any);

export default router;
