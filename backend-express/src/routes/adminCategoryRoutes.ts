import { Router } from 'express';
import { createCategory, updateCategory } from '../controllers/adminCategoryController';
import { authenticate, requireAdmin } from '../middleware/auth';

const router = Router();

// POST /api/v1/admin/categories — create a root group or a sub-category
// (body: { name, parentId? , ... }). parentId is OPTIONAL; when present it
// must be the id of an existing root category.
router.post('/', authenticate as any, requireAdmin as any, createCategory as any);

// PUT /api/v1/admin/categories/:id — partial update (name, parentId,
// isActive, ...). parentId: null promotes the category to a root group.
router.put('/:id', authenticate as any, requireAdmin as any, updateCategory as any);

export default router;
