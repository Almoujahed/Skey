import { Request, Response, NextFunction } from 'express';
import { productAdminService } from '../services/business/productAdminService';

export const createProduct = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const product = await productAdminService.createProduct(req.body ?? {});
    res.status(201).json({ success: true, data: product });
  } catch (error) {
    next(error);
  }
};

export const updateProduct = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const product = await productAdminService.updateProduct(req.params.id, req.body ?? {});
    res.json({ success: true, data: product });
  } catch (error) {
    next(error);
  }
};

export const deleteProduct = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await productAdminService.deleteProduct(req.params.id);
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

export const getAdminProduct = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const product = await productAdminService.getProductForAdmin(req.params.id);
    res.json({ success: true, data: product });
  } catch (error) {
    next(error);
  }
};

export const attachProductImage = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const image = await productAdminService.attachImageToProduct(req.params.id, req.body ?? {});
    res.status(201).json({ success: true, data: image });
  } catch (error) {
    next(error);
  }
};

export const bulkPriceUpdate = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const rawUpdates = Array.isArray(req.body?.updates) ? req.body.updates : [];
    const updates = rawUpdates.map((u: any) => ({
      productId: u?.productId,
      price: u?.price,
      percentage: u?.percentage,
    }));

    const result = await productAdminService.bulkPriceUpdate(updates);

    res.json({
      success: true,
      data: {
        results: result.results,
        total: result.results.length,
        succeeded: result.results.filter((r) => r.success).length,
        failed: result.results.filter((r) => !r.success).length,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const bulkStockUpdate = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const rawUpdates = Array.isArray(req.body?.updates) ? req.body.updates : [];
    const updates = rawUpdates.map((u: any) => ({
      productId: u?.productId,
      quantity: u?.quantity,
      adjustment: u?.adjustment,
    }));

    const result = await productAdminService.bulkStockUpdate(updates);

    res.json({
      success: true,
      data: {
        results: result.results,
        total: result.results.length,
        succeeded: result.results.filter((r) => r.success).length,
        failed: result.results.filter((r) => !r.success).length,
      },
    });
  } catch (error) {
    next(error);
  }
};
