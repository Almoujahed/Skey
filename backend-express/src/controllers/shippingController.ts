import { Request, Response, NextFunction } from 'express';
import { shippingService } from '../services/business/shippingService';

export const getShippingCompanies = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await shippingService.getCompanies();
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

export const getShippingCompanyById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await shippingService.getCompanyById(req.params.id as string);
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};
