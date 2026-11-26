import { Router } from 'express';
import { getInventory } from '../controllers/inventoryController';
import { authenticate, requireAdmin } from '../middleware/auth';

const router = Router();

// Admin endpoint: fetch inventory from Skey (or local fallback)
router.get('/admin/inventory', authenticate as any, requireAdmin as any, getInventory as any);

export default router;
