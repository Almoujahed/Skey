import { Request, Response, NextFunction } from 'express';
import { cartService } from '../services/business/cartService';

export const getCart = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as any).user?.userId;
    const cart = await cartService.getCart(userId);
    res.json({ success: true, data: cart });
  } catch (error) {
    next(error);
  }
};

export const addToCart = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as any).user?.userId;
    const { productId, quantity = 1, variantId } = req.body;

    const cart = await cartService.addToCart({ userId, productId, quantity, variantId });
    res.json({ success: true, data: cart });
  } catch (error) {
    next(error);
  }
};

export const updateCartItem = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as any).user?.userId;
    const { itemId } = req.params;
    const { quantity } = req.body;

    const cart = await cartService.updateCartItem({ userId, itemId, quantity });
    res.json({ success: true, data: cart });
  } catch (error) {
    next(error);
  }
};

export const removeFromCart = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as any).user?.userId;
    const { itemId } = req.params;

    const cart = await cartService.removeFromCart(userId, itemId);
    res.json({ success: true, data: cart });
  } catch (error) {
    next(error);
  }
};

export const clearCart = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as any).user?.userId;
    await cartService.clearCart(userId);
    res.json({ success: true, message: 'Cart cleared' });
  } catch (error) {
    next(error);
  }
};
