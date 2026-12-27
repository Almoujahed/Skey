import { Request, Response, NextFunction } from 'express';
import { merchantService } from '../services/business/merchantService';

export const listMerchantStores = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const stores = await merchantService.listStores();
    res.json({ success: true, data: stores });
  } catch (error: any) {
    // TEMP-DEBUG(demo): surface the real error for live diagnosis
    res.status(500).json({ success: false, error: { code: 'MERCHANT_DEBUG', message: String(error?.message), stack: String(error?.stack || '').slice(0, 400) } });
    return;
  }
  next();
};

export const createMerchantStore = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const store = await merchantService.createStore(req.body ?? {});
    res.status(201).json({ success: true, data: store, message: 'Merchant store created successfully' });
  } catch (error) {
    next(error);
  }
};

export const getMerchantStorefront = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const store = await merchantService.getPublicStorefront(req.params.subdomain);
    res.json({ success: true, data: store });
  } catch (error) {
    next(error);
  }
};

export const getMyMerchantStore = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as any).user?.userId;
    const store = await merchantService.getMyStore(userId);
    res.json({ success: true, data: store });
  } catch (error) {
    next(error);
  }
};
