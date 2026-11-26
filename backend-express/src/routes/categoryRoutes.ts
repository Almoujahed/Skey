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
// Legacy client compatibility: POST aliases for read-only list endpoints.
// They serve the same READ data as GET and persist nothing.
router.post('/groups', getGroups as any);
router.post('/categories', getCategories as any);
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
