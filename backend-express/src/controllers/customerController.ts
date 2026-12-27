import { Request, Response, NextFunction } from 'express';
import { adminCustomerService } from '../services/business/adminCustomerService';

export const getCustomers = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { search, status, dateFrom, dateTo, page = '1', limit = '12', sortBy } = req.query;
    const result = await adminCustomerService.listCustomers({
      search: search as string | undefined,
      status: status as string | undefined,
      dateFrom: dateFrom as string | undefined,
      dateTo: dateTo as string | undefined,
      page: Number(page),
      limit: Number(limit),
      sortBy: sortBy as string | undefined,
    });
    res.json({ success: true, data: result.items, summary: result.summary, meta: result.meta });
  } catch (error) {
    next(error);
  }
};

export const createCustomer = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const customer = await adminCustomerService.createCustomer(req.body ?? {});
    res.status(201).json({ success: true, data: customer, message: 'Customer created successfully' });
  } catch (error) {
    next(error);
  }
};

export const getCustomerById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const customer = await adminCustomerService.getCustomerDetails(req.params.id);
    res.json({ success: true, data: customer });
  } catch (error) {
    next(error);
  }
};
