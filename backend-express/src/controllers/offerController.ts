import { Request, Response, NextFunction } from 'express';
import { productService } from '../services/business/productService';

export const getOffers = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await productService.getOffers();

    res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const getFlashSale = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await productService.getFlashSale();

    res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};
