import { OrdersService } from './orders.service';
export declare class OrdersController {
    private ordersService;
    constructor(ordersService: OrdersService);
    findAll(req: any): Promise<import("../entities/order.entity").Order[]>;
    getStats(): Promise<{
        totalOrders: number;
        pendingOrders: number;
        completedOrders: number;
        cancelledOrders: number;
        totalRevenue: any;
    }>;
    findById(id: string): Promise<import("../entities/order.entity").Order>;
    findByOrderNumber(orderNumber: string): Promise<import("../entities/order.entity").Order>;
    createOrder(req: any, orderData: any): Promise<import("../entities/order.entity").Order>;
    updateStatus(id: string, body: {
        status: string;
        notes?: string;
    }): Promise<import("../entities/order.entity").Order>;
    cancelOrder(id: string): Promise<import("../entities/order.entity").Order>;
    getCart(req: any): Promise<import("../entities/cart.entity").Cart>;
    addToCart(req: any, itemData: any): Promise<import("../entities/cart.entity").Cart>;
    updateCartItem(req: any, itemId: string, body: {
        quantity: number;
    }): Promise<import("../entities/cart.entity").Cart>;
    removeFromCart(req: any, itemId: string): Promise<import("../entities/cart.entity").Cart>;
    clearCart(req: any): Promise<{
        message: string;
    }>;
}
