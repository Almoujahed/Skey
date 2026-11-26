import { Request, Response, NextFunction } from 'express';
import { customerService } from '../services/business/customerService';
import { NotFoundError } from '../utils/errors';

export const getCustomers = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const customers = await customerService.getCustomers();
    res.json({ success: true, data: customers });
  } catch (error) {
    next(error);
  }
};

export const getCustomerById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const customer = await customerService.getCustomer(id);

    if (!customer) {
      throw new NotFoundError('Customer');
    }

    res.json({ success: true, data: customer });
  } catch (error) {
    next(error);
  }
};
