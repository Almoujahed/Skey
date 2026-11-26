import { Router } from 'express';
import {
  getProducts,
  getProductBySlug,
  getBrands,
  createReview,
  getProductReviews,
  getProductDetails,
  getProductPrice,
  getProductStock,
  searchProducts,
} from '../controllers/productController';
import { createProduct, updateProduct, deleteProduct } from '../controllers/adminProductController';
import { authenticate, requireAdmin } from '../middleware/auth';

const router = Router();

// UUID-shaped :id routes must be registered BEFORE the generic :slug route so
// that requests carrying a real product identifier reach the id handler first.
const UUID_PARAM = ':id([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})';

router.get('/products', getProducts as any);
router.get('/products/search', searchProducts as any);
router.post('/products', authenticate as any, requireAdmin as any, createProduct as any);
router.put('/products/:id', authenticate as any, requireAdmin as any, updateProduct as any);
router.delete('/products/:id', authenticate as any, requireAdmin as any, deleteProduct as any);
router.get(`/products/${UUID_PARAM}`, getProductDetails as any);
router.get('/products/:slug', getProductBySlug as any);
router.get('/products/:id/details', getProductDetails as any);
router.get('/products/:id/price', getProductPrice as any);
router.get('/products/:id/stock', getProductStock as any);
router.get('/products/:productId/reviews', getProductReviews as any);
router.post('/products/:productId/reviews', createReview as any);
router.get('/brands', getBrands as any);

export default router;
