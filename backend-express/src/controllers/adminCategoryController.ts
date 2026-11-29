import { Request, Response, NextFunction } from 'express';
import { adminCategoryService } from '../services/business/adminCategoryService';

export const createCategory = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const category = await adminCategoryService.createCategory(req.body ?? {});
    res.status(201).json({ success: true, data: category, message: 'Category created successfully' });
  } catch (error) {
    next(error);
  }
};

export const updateCategory = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const category = await adminCategoryService.updateCategory(req.params.id, req.body ?? {});
    res.json({ success: true, data: category, message: 'Category updated successfully' });
  } catch (error) {
    next(error);
  }
};
