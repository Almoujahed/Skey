import { AppDataSource } from '../../config/database';
import { Order } from '../../models/Order';

/**
 * Order integration read-model for external systems (Skey ERP).
 *
 * READ-ONLY by design: exposes store orders through the service-auth
 * integration surface (/api/v1/integration/orders, scope orders:read) without
 * altering order behavior, statuses, or the customer/admin APIs. No writes,
 * no state transitions, no ERP linking (erp_reference requires a future,
 * separately-approved migration).
 */
export class OrderIntegrationService {
  private stripSensitive(order: Order): Order {
    const user: any = (order as any).user;
    if (user) delete user.passwordHash;
    return order;
  }

  private baseQuery() {
    return AppDataSource.getRepository(Order)
      .createQueryBuilder('order')
      .leftJoinAndSelect('order.items', 'items')
      .leftJoinAndSelect('order.address', 'address')
      .leftJoinAndSelect('order.user', 'user');
  }

  async exportOrders(filter: {
    status?: string;
    dateFrom?: string;
    dateTo?: string;
    page?: number;
    limit?: number;
  }): Promise<{ orders: Order[]; total: number; page: number; limit: number }> {
    const page = Math.max(1, Number(filter.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(filter.limit) || 50));

    const qb = this.baseQuery().orderBy('order.createdAt', 'DESC');
    if (filter.status) qb.andWhere('order.status = :status', { status: filter.status });
    if (filter.dateFrom) qb.andWhere('order.createdAt >= :from', { from: new Date(filter.dateFrom) });
    if (filter.dateTo) qb.andWhere('order.createdAt <= :to', { to: new Date(filter.dateTo) });

    const [orders, total] = await qb.skip((page - 1) * limit).take(limit).getManyAndCount();
    return { orders: orders.map((o) => this.stripSensitive(o)), total, page, limit };
  }

  async findByOrderNumber(orderNumber: string): Promise<Order | null> {
    const order = await this.baseQuery()
      .where('order.orderNumber = :n', { n: orderNumber })
      .getOne();
    return order ? this.stripSensitive(order) : null;
  }

  async getById(id: string): Promise<Order | null> {
    const order = await this.baseQuery().where('order.id = :id', { id }).getOne();
    return order ? this.stripSensitive(order) : null;
  }
}

export const orderIntegrationService = new OrderIntegrationService();
