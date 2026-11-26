import { Request, Response, NextFunction } from 'express';
import { warehouseService } from '../services/business/warehouseService';

export const getWarehouses = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await warehouseService.getWarehouses();
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

export const getWarehouseById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await warehouseService.getWarehouseById(req.params.id as string);
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

export const getWarehouseStock = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await warehouseService.getWarehouseStock(req.params.id as string);
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};
