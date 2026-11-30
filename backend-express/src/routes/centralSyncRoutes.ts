import { Router } from 'express';
import { upsertCentralRecords, lookupCentralRecord } from '../controllers/centralSyncController';
import { authenticate, requireAdmin } from '../middleware/auth';

const router = Router();

// POST /api/v1/admin/sync/upsert — idempotent INSERT/UPDATE of central records
// (categories, products, brands) preserving their Skey ERP identifiers.
router.post('/upsert', authenticate as any, requireAdmin as any, upsertCentralRecords as any);

// GET /api/v1/admin/sync/lookup?entity=&externalId= — retrieve by central id.
router.get('/lookup', authenticate as any, requireAdmin as any, lookupCentralRecord as any);

export default router;
