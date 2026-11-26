import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { getWarehouses, getWarehouseById, getWarehouseStock } from '../controllers/warehouseController';

const router = Router();

router.get('/', authenticate as any, getWarehouses as any);
router.get('/:id', authenticate as any, getWarehouseById as any);
router.get('/:id/stock', authenticate as any, getWarehouseStock as any);

// Legacy client compatibility: some existing clients send POST to read data.
// These aliases serve the same READ operation as GET. They do NOT create,
// update, or persist anything — documented in Swagger as legacy behavior.
router.post('/', authenticate as any, getWarehouses as any);
router.post('/:id', authenticate as any, getWarehouseById as any);
router.post('/:id/stock', authenticate as any, getWarehouseStock as any);

export default router;
