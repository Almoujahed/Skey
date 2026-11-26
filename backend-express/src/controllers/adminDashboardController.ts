import { Request, Response, NextFunction } from 'express';
import { AppDataSource } from '../config/database';
import { Order } from '../models/Order';
import { categoryService } from '../services/business/categoryService';
import { productService } from '../services/business/productService';
import { customerService } from '../services/business/customerService';

const orderRepo = () => AppDataSource.getRepository(Order);

export const getDashboardStats = async (
  _req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const [
      totalOrders,
      totalRevenue,
      totalProducts,
      totalCategories,
      totalCustomers,
    ] = await Promise.all([
      orderRepo().count({ where: { deletedAt: null as any } }),
      orderRepo()
        .createQueryBuilder('order')
        .where('order.deletedAt IS NULL')
        .select('COALESCE(SUM(order.total), 0)', 'total')
        .getRawOne()
        .then((r) => Number(r?.total || 0)),
      productService.getProductCount(),
      categoryService.getCategoryCount(true),
      customerService.getCustomerCount(),
    ]);

    const [
      pendingOrders,
      preparingOrders,
      outForDelivery,
      deliveredOrders,
      cancelledOrders,
    ] = await Promise.all([
      orderRepo().count({ where: { status: 'pending', deletedAt: null as any } }),
      orderRepo().count({ where: { status: 'confirmed', deletedAt: null as any } }),
      orderRepo().count({ where: { status: 'shipped', deletedAt: null as any } }),
      orderRepo().count({ where: { status: 'delivered', deletedAt: null as any } }),
      orderRepo().count({ where: { status: 'cancelled', deletedAt: null as any } }),
    ]);

    const recentOrders = await orderRepo()
      .createQueryBuilder('order')
      .leftJoinAndSelect('order.items', 'items')
      .leftJoinAndSelect('order.user', 'user')
      .where('order.deletedAt IS NULL')
      .orderBy('order.createdAt', 'DESC')
      .take(5)
      .getMany();

    // Strip credential fields from the embedded user before serialization.
    for (const order of recentOrders as any[]) {
      if (order.user) delete order.user.passwordHash;
    }

    // Sales chart for the last 7 days
    const days: { day: string; value: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      days.push({
        day: d.toLocaleDateString('ar-SA', { weekday: 'long' }),
        value: 0,
      });
    }

    const startOfRange = new Date();
    startOfRange.setDate(startOfRange.getDate() - 6);
    startOfRange.setHours(0, 0, 0, 0);

    const dailySales = await orderRepo()
      .createQueryBuilder('order')
      .where('order.deletedAt IS NULL')
      .andWhere('order.createdAt >= :start', { start: startOfRange.toISOString() })
      .select("DATE(order.createdAt)", 'date')
      .addSelect('COALESCE(SUM(order.total), 0)', 'total')
      .groupBy("DATE(order.createdAt)")
      .getRawMany();

    const salesData = days.map((entry) => {
      const match = dailySales.find((row: any) => {
        const rowDate = new Date(row.date);
        const rowDay = rowDate.toLocaleDateString('ar-SA', { weekday: 'long' });
        return rowDay === entry.day;
      });
      return {
        day: entry.day,
        value: Number(match?.total || 0),
      };
    });

    res.json({
      success: true,
      data: {
        totalOrders,
        totalRevenue,
        totalProducts,
        totalCategories,
        totalCustomers,
        pendingOrders,
        preparingOrders,
        outForDelivery,
        deliveredOrders,
        cancelledOrders,
        recentOrders,
        salesData,
      },
    });
  } catch (error) {
    next(error);
  }
};
