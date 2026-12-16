import { NextFunction, Request, Response } from 'express';
import { couponService } from '../services/business/couponService';
import { couponAdminService } from '../services/business/couponAdminService';

export const quoteCoupon = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as any).user?.userId;
    const { code, items } = req.body;
    const quote = await couponService.quote(userId, code, items);
    res.json({ success: true, data: quote });
  } catch (error) {
    next(error);
  }
};

export const listAdminCoupons = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    res.json({ success: true, data: await couponAdminService.list() });
  } catch (error) {
    next(error);
  }
};

export const createAdminCoupon = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const coupon = await couponAdminService.create(req.body);
    res.status(201).json({ success: true, data: coupon });
  } catch (error) {
    next(error);
  }
};

export const updateAdminCoupon = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const coupon = await couponAdminService.update(req.params.id, req.body);
    res.json({ success: true, data: coupon });
  } catch (error) {
    next(error);
  }
};

export const listExchangeRates = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    res.json({ success: true, data: await couponAdminService.listExchangeRates() });
  } catch (error) {
    next(error);
  }
};

export const upsertExchangeRate = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const rate = await couponAdminService.upsertExchangeRate(req.body, (req as any).user?.userId);
    res.json({ success: true, data: rate });
  } catch (error) {
    next(error);
  }
};
