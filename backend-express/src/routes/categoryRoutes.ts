import { Router } from 'express';
import {
  getCategories,
  getAllCategories,
  getCategoryBySlug,
  getCategoryById,
  getCategoryProducts,
  getProductCategories,
  getGroups,
  getGroupCategories,
  getGroupProducts,
} from '../controllers/categoryController';
import { authenticate, requireAdmin } from '../middleware/auth';

const router = Router();

// UUID-shaped :id routes must be registered BEFORE the generic :slug route so
// that requests carrying a real identifier reach the id handler first.
const UUID_PARAM = ':id([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})';

// Public customer endpoints
router.get('/categories', getCategories as any);
// Legacy client compatibility: POST /groups remains a read alias (serves the
// same READ data as GET and persists nothing). POST /categories, however,
// used to fake-success with the category LIST while creating nothing —
// that misled integrators into thinking creation worked. Creation is an
// admin operation: fail explicitly and point to the right endpoint.
router.post('/groups', getGroups as any);
router.post('/categories', (_req, res) => {
  res.status(405).json({
    success: false,
    error: {
      code: 'METHOD_NOT_ALLOWED',
      message:
        'POST is not supported on /api/v1/categories (read-only catalog). Create categories via POST /api/v1/admin/categories with an admin JWT.',
    },
  });
});
router.get(`/categories/${UUID_PARAM}`, getCategoryById as any);
router.get('/categories/:slug', getCategoryBySlug as any);
router.get(`/categories/${UUID_PARAM}/products`, getCategoryProducts as any);
router.get('/groups', getGroups as any);
router.get('/groups/:id/categories', getGroupCategories as any);
router.get('/groups/:id/products', getGroupProducts as any);
router.get('/product-categories', getProductCategories as any);

// Admin endpoints
router.get('/admin/categories', authenticate as any, requireAdmin as any, getAllCategories as any);

export default router;
