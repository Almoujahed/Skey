import { Request, Response, NextFunction } from 'express';
import { categoryService } from '../services/business/categoryService';
import { productService } from '../services/business/productService';
import { NotFoundError } from '../utils/errors';

const parsePagination = (req: Request): { page: number; limit: number } => {
  const page = Math.max(1, parseInt(String(req.query.page || '1'), 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(String(req.query.limit || '24'), 10) || 24));
  return { page, limit };
};

const pagedProductResponse = (
  res: Response,
  result: { items: unknown[]; total: number },
  page: number,
  limit: number
) => {
  res.json({
    success: true,
    data: result.items,
    meta: {
      page,
      limit,
      total: result.total,
      totalPages: Math.ceil(result.total / limit),
    },
  });
};

export const getCategories = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const categories = await categoryService.getCategories(true);
    res.json({ success: true, data: categories });
  } catch (error) {
    next(error);
  }
};

export const getAllCategories = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const categories = await categoryService.getAllCategories();
    res.json({ success: true, data: categories });
  } catch (error) {
    next(error);
  }
};

export const getCategoryBySlug = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { slug } = req.params;
    const category = await categoryService.getCategoryBySlug(slug);

    if (!category) {
      throw new NotFoundError('Category');
    }

    res.json({ success: true, data: category });
  } catch (error) {
    next(error);
  }
};

export const getProductCategories = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const categories = await categoryService.getProductCategories();
    res.json({ success: true, data: categories });
  } catch (error) {
    next(error);
  }
};

export const getCategoryById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const category = await categoryService.getCategoryById(id);

    if (!category) {
      throw new NotFoundError('Category');
    }

    res.json({ success: true, data: category });
  } catch (error) {
    next(error);
  }
};

export const getCategoryProducts = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { page, limit } = parsePagination(req);

    const category = await categoryService.getCategoryById(id);
    if (!category) {
      throw new NotFoundError('Category');
    }

    const result = await productService.getProductsByCategoryId(id, page, limit);
    pagedProductResponse(res, result, page, limit);
  } catch (error) {
    next(error);
  }
};

export const getGroups = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    // Documented store-local definition: groups are top-level categories
    // (parentId = null). Not a confirmed Skey ERP schema fact.
    const groups = await categoryService.getGroups();
    res.json({ success: true, data: groups });
  } catch (error) {
    next(error);
  }
};

export const getGroupCategories = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;

    const group = await categoryService.getCategoryById(id);
    if (!group) {
      throw new NotFoundError('Group');
    }

    const categories = await categoryService.getGroupCategories(id);
    res.json({ success: true, data: categories });
  } catch (error) {
    next(error);
  }
};

export const getGroupProducts = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { page, limit } = parsePagination(req);

    const group = await categoryService.getCategoryById(id);
    if (!group) {
      throw new NotFoundError('Group');
    }

    const categoryIds = await categoryService.getGroupCategoryIds(id);
    const result = await productService.getProductsByCategoryIds(categoryIds, page, limit);
    pagedProductResponse(res, result, page, limit);
  } catch (error) {
    next(error);
  }
};
