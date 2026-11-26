import { Request, Response, NextFunction } from 'express';
import { AppDataSource } from '../config/database';
import { Brand } from '../models/Brand';
import { ProductReview } from '../models/ProductReview';
import { productService } from '../services/business/productService';
import { ValidationError, NotFoundError } from '../utils/errors';

const brandRepo = () => AppDataSource.getRepository(Brand);
const reviewRepo = () => AppDataSource.getRepository(ProductReview);

export const getProducts = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {
      search,
      category,
      brand,
      minPrice,
      maxPrice,
      sortBy = 'createdAt',
      sortOrder = 'desc',
      page = 1,
      limit = 24,
      isFeatured,
      isNew,
    } = req.query;

    const result = await productService.getProducts({
      search: search as string | undefined,
      category: category as string | undefined,
      brand: brand as string | undefined,
      minPrice: minPrice ? Number(minPrice) : undefined,
      maxPrice: maxPrice ? Number(maxPrice) : undefined,
      isFeatured: isFeatured === 'true',
      isNew: isNew === 'true',
      page: Number(page),
      limit: Number(limit),
      sortBy: sortBy as string,
      sortOrder: sortOrder === 'asc' ? 'asc' : 'desc',
    });

    res.json({
      success: true,
      data: result.items,
      meta: {
        page: Number(page),
        limit: Number(limit),
        total: result.total,
        totalPages: Math.ceil(result.total / Number(limit)),
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getProductBySlug = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { slug } = req.params;
    const product = await productService.getProductBySlug(slug);

    if (!product) {
      throw new NotFoundError('Product');
    }

    res.json({ success: true, data: product });
  } catch (error) {
    next(error);
  }
};

export const getBrands = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const brands = await brandRepo().find({
      where: { isActive: true },
      order: { name: 'ASC' },
    });

    res.json({ success: true, data: brands });
  } catch (error) {
    next(error);
  }
};

export const createReview = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { productId } = req.params;
    const { rating, title, content } = req.body;
    const userId = (req as any).user.userId;

    if (!rating || rating < 1 || rating > 5) {
      throw new ValidationError('Rating must be between 1 and 5');
    }

    const product = await productService.getProductById(productId);
    if (!product) {
      throw new NotFoundError('Product');
    }

    const review = reviewRepo().create({
      productId,
      userId,
      rating,
      title,
      content,
      isVerifiedPurchase: true,
      isApproved: true,
    });

    await reviewRepo().save(review);

    res.status(201).json({ success: true, data: review });
  } catch (error) {
    next(error);
  }
};

export const getProductReviews = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { productId } = req.params;
    const { page = 1, limit = 10 } = req.query;

    const [reviews, total] = await reviewRepo().findAndCount({
      where: { productId, isApproved: true },
      relations: ['user'],
      order: { createdAt: 'DESC' },
      skip: (Number(page) - 1) * Number(limit),
      take: Number(limit),
    });

    res.json({
      success: true,
      data: reviews,
      meta: {
        page: Number(page),
        limit: Number(limit),
        total,
        totalPages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getProductDetails = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const product = await productService.getProductDetails(id);

    if (!product) {
      throw new NotFoundError('Product');
    }

    res.json({ success: true, data: product });
  } catch (error) {
    next(error);
  }
};

export const getProductPrice = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const price = await productService.getProductPrice(id);
    res.json({ success: true, data: { productId: id, price } });
  } catch (error) {
    next(error);
  }
};

export const getProductStock = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const stock = await productService.getAvailableStock(id);
    res.json({ success: true, data: { productId: id, stock } });
  } catch (error) {
    next(error);
  }
};

export const searchProducts = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { q, limit = '20' } = req.query;
    if (!q || typeof q !== 'string') {
      throw new ValidationError('Search query is required');
    }
    const items = await productService.searchProducts(q);
    const capped = items.slice(0, Math.min(Number(limit), 50));
    res.json({ success: true, data: capped });
  } catch (error) {
    next(error);
  }
};
