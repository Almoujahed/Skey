import { Request, Response, NextFunction } from 'express';
import { orderService, VALID_ORDER_STATUSES } from '../services/business/orderService';
import { PAYMENT_POLICY } from '../config/paymentPolicy';
import { ValidationError } from '../utils/errors';
import { assertSingleCouponPayload } from '../services/business/couponService';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const ADMIN_ORDER_SORT_FIELDS = ['createdAt', 'total', 'status', 'orderNumber'];

export const getOrders = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as any).user?.userId;
    const { status, page = 1, limit = 10 } = req.query;

    const result = await orderService.getOrders(userId, {
      status: status as string | undefined,
      page: Number(page),
      limit: Number(limit),
    });

    res.json({
      success: true,
      data: result.orders,
      meta: {
        page: result.page,
        limit: result.limit,
        total: result.total,
        totalPages: result.totalPages,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getOrderById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as any).user?.userId;
    const { id } = req.params;

    const order = await orderService.getOrderById(userId, id);
    res.json({ success: true, data: order });
  } catch (error) {
    next(error);
  }
};

export const createOrder = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as any).user?.userId;
    assertSingleCouponPayload(req.body);
    const { addressId, paymentMethod, couponCode, notes } = req.body;
    const items = req.body.items;
    const idempotencyKey = (req.header('idempotency-key') || '').trim().slice(0, 128) || undefined;

    const order = await orderService.createOrder({
      userId,
      addressId,
      paymentMethod,
      couponCode,
      notes,
      items,
      idempotencyKey,
    });

    const status = idempotencyKey ? 200 : 201;
    res.status(status).json({
      success: true,
      data: order,
      message: 'Order placed successfully',
    });
  } catch (error) {
    next(error);
  }
};

export const cancelOrder = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as any).user?.userId;
    const { id } = req.params;

    await orderService.cancelOrder(userId, id);
    res.json({ success: true, message: 'Order cancelled successfully' });
  } catch (error) {
    next(error);
  }
};

export const getOrderTracking = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as any).user?.userId;
    const { id } = req.params;

    const result = await orderService.getOrderTracking(userId, id);
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

// ============================================
// ADMIN ORDER MANAGEMENT
// ============================================

export const getAdminOrderStatusCounts = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await orderService.getAdminOrderStatusCounts();
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

export const getAdminOrders = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { status, search, page = 1, limit = 20, customerId, dateFrom, dateTo, sortBy, sortOrder, facet } = req.query;

    if (customerId && !UUID_REGEX.test(customerId as string)) {
      throw new ValidationError('customerId must be a valid UUID');
    }

    for (const [key, value] of Object.entries({ dateFrom, dateTo })) {
      if (value && Number.isNaN(new Date(value as string).getTime())) {
        throw new ValidationError(`${key} must be a valid ISO date`);
      }
    }

    if (sortBy && !ADMIN_ORDER_SORT_FIELDS.includes(sortBy as string)) {
      throw new ValidationError(`sortBy must be one of: ${ADMIN_ORDER_SORT_FIELDS.join(', ')}`);
    }

    if (sortOrder && !['asc', 'desc'].includes((sortOrder as string).toLowerCase())) {
      throw new ValidationError('sortOrder must be asc or desc');
    }

    // Date-only dateTo values are extended to the end of that day.
    let dateToValue = dateTo as string | undefined;
    if (dateToValue && /^\d{4}-\d{2}-\d{2}$/.test(dateToValue)) {
      dateToValue = `${dateToValue}T23:59:59.999Z`;
    }

    const result = await orderService.getAdminOrders({
      status: status as string | undefined,
      facet: facet as string | undefined,
      search: search as string | undefined,
      page: Number(page),
      limit: Number(limit),
      customerId: customerId as string | undefined,
      dateFrom: dateFrom as string | undefined,
      dateTo: dateToValue,
      sortBy: sortBy as string | undefined,
      sortOrder: sortOrder as string | undefined,
    });

    res.json({
      success: true,
      data: result.orders,
      meta: {
        page: result.page,
        limit: result.limit,
        total: result.total,
        totalPages: result.totalPages,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const createAdminOrder = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const adminId = (req as any).user?.userId;
    const created = await orderService.adminCreateOrder(adminId, req.body ?? {});
    const fullOrder = await orderService.getAdminOrderById(created.id);
    res.status(201).json({ success: true, data: fullOrder, message: 'Order created successfully' });
  } catch (error) {
    next(error);
  }
};

export const getAdminOrderById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;

    const order = await orderService.getAdminOrderById(id);
    res.json({ success: true, data: order });
  } catch (error) {
    next(error);
  }
};

export const updateOrderStatus = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { status, notes } = req.body;
    const adminId = (req as any).user?.userId;

    const order = await orderService.updateOrderStatus({ id, status, notes, adminId });
    res.json({ success: true, data: order, message: 'Order status updated successfully' });
  } catch (error) {
    next(error);
  }
};

export const deleteOrder = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;

    await orderService.deleteOrder(id);
    res.json({ success: true, message: 'Order deleted successfully' });
  } catch (error) {
    next(error);
  }
};

// ============================================
// ORDER LOOKUP HELPERS
// ============================================

export const getOrderStatuses = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    res.json({ success: true, data: { statuses: VALID_ORDER_STATUSES } });
  } catch (error) {
    next(error);
  }
};

export const getPaymentMethods = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    // SKEY STORE PAYMENT POLICY: all four methods are documented; only
    // 'enabled' ones are selectable and accepted by POST /orders.
    res.json({
      success: true,
      data: {
        methods: PAYMENT_POLICY.map((m) => ({
          code: m.code,
          name: m.name,
          nameAr: m.nameAr,
          isActive: m.status === 'enabled', // backward-compatible field
          status: m.status,
          selectable: m.selectable,
          customerNote: m.customerNote,
        })),
        note: 'Only methods with status "enabled" can be used at checkout. Electronic methods are pending their providers and are rejected by the API until activated.',
      },
    });
  } catch (error) {
    next(error);
  }
};
