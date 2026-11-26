import { Request, Response, NextFunction } from 'express';
import { inventoryService } from '../services/business/inventoryService';

export const getInventory = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const inventory = await inventoryService.getInventory();
    res.json({ success: true, data: inventory });
  } catch (error) {
    next(error);
  }
};
