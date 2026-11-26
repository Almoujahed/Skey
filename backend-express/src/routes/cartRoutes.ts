import { Router } from 'express';
import {
  getCart, addToCart, updateCartItem, removeFromCart, clearCart
} from '../controllers/cartController';
import { authenticate } from '../middleware/auth';

const router = Router();

router.get('/', authenticate as any, getCart as any);
router.post('/', authenticate as any, addToCart as any);
router.patch('/items/:itemId', authenticate as any, updateCartItem as any);
router.delete('/items/:itemId', authenticate as any, removeFromCart as any);
router.delete('/', authenticate as any, clearCart as any);

export default router;
