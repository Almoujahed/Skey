"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.OrdersService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const order_entity_1 = require("../entities/order.entity");
const order_item_entity_1 = require("../entities/order-item.entity");
const cart_entity_1 = require("../entities/cart.entity");
const cart_item_entity_1 = require("../entities/cart-item.entity");
const product_entity_1 = require("../entities/product.entity");
let OrdersService = class OrdersService {
    constructor(orderRepository, orderItemRepository, cartRepository, cartItemRepository, productRepository) {
        this.orderRepository = orderRepository;
        this.orderItemRepository = orderItemRepository;
        this.cartRepository = cartRepository;
        this.cartItemRepository = cartItemRepository;
        this.productRepository = productRepository;
    }
    async findAll(userId) {
        const query = this.orderRepository.createQueryBuilder('order')
            .leftJoinAndSelect('order.items', 'items')
            .leftJoinAndSelect('items.product', 'product')
            .orderBy('order.createdAt', 'DESC');
        if (userId) {
            query.where('order.userId = :userId', { userId });
        }
        return query.getMany();
    }
    async findById(id) {
        const order = await this.orderRepository.findOne({
            where: { id },
            relations: { items: { product: true }, deliveryAddress: true },
        });
        if (!order)
            throw new common_1.NotFoundException('Order not found');
        return order;
    }
    async findByOrderNumber(orderNumber) {
        return this.orderRepository.findOne({
            where: { orderNumber },
            relations: { items: { product: true }, deliveryAddress: true },
        });
    }
    async createOrder(userId, orderData) {
        const orderNumber = `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 5).toUpperCase()}`;
        const order = this.orderRepository.create({
            ...orderData,
            userId,
            orderNumber,
            status: 'pending',
            paymentStatus: 'pending',
        });
        const savedOrder = await this.orderRepository.save(order);
        const orderId = savedOrder.id;
        if (orderData.items) {
            const orderItems = orderData.items.map((item) => this.orderItemRepository.create({
                orderId: orderId,
                productId: item.productId,
                variantId: item.variantId,
                quantity: item.quantity,
                unitPrice: item.unitPrice,
                totalPrice: item.totalPrice,
            }));
            await this.orderItemRepository.save(orderItems);
        }
        return this.findById(orderId);
    }
    async updateStatus(id, status, notes) {
        await this.orderRepository.update(id, { status, updatedAt: new Date() });
        return this.findById(id);
    }
    async cancelOrder(id) {
        await this.orderRepository.update(id, { status: 'cancelled', updatedAt: new Date() });
        return this.findById(id);
    }
    async getCart(userId) {
        let cart = await this.cartRepository.findOne({
            where: { userId, status: 'active' },
            relations: { items: { product: true } },
        });
        if (!cart) {
            cart = this.cartRepository.create({
                userId,
                status: 'active',
            });
            cart = await this.cartRepository.save(cart);
        }
        return cart;
    }
    async addToCart(userId, itemData) {
        const cart = await this.getCart(userId);
        const existingItem = await this.cartItemRepository.findOne({
            where: {
                cartId: cart.id,
                productId: itemData.productId,
                variantId: itemData.variantId || null,
            },
        });
        if (existingItem) {
            existingItem.quantity += itemData.quantity || 1;
            existingItem.totalPrice = existingItem.unitPrice * existingItem.quantity;
            await this.cartItemRepository.save(existingItem);
        }
        else {
            const product = await this.productRepository.findOne({
                where: { id: itemData.productId },
            });
            const cartItem = this.cartItemRepository.create({
                cartId: cart.id,
                productId: itemData.productId,
                variantId: itemData.variantId,
                quantity: itemData.quantity || 1,
                unitPrice: product.salePrice || product.basePrice,
                totalPrice: (product.salePrice || product.basePrice) * (itemData.quantity || 1),
            });
            await this.cartItemRepository.save(cartItem);
        }
        return this.getCart(userId);
    }
    async updateCartItem(userId, itemId, quantity) {
        const cart = await this.getCart(userId);
        const item = await this.cartItemRepository.findOne({
            where: { id: itemId, cartId: cart.id },
        });
        if (!item)
            throw new common_1.NotFoundException('Cart item not found');
        if (quantity <= 0) {
            await this.cartItemRepository.delete(itemId);
        }
        else {
            item.quantity = quantity;
            item.totalPrice = item.unitPrice * quantity;
            await this.cartItemRepository.save(item);
        }
        return this.getCart(userId);
    }
    async removeFromCart(userId, itemId) {
        const cart = await this.getCart(userId);
        await this.cartItemRepository.delete({ id: itemId, cartId: cart.id });
        return this.getCart(userId);
    }
    async clearCart(userId) {
        const cart = await this.getCart(userId);
        await this.cartItemRepository.delete({ cartId: cart.id });
    }
    async getOrderStats() {
        const totalOrders = await this.orderRepository.count();
        const pendingOrders = await this.orderRepository.count({ where: { status: 'pending' } });
        const completedOrders = await this.orderRepository.count({ where: { status: 'delivered' } });
        const cancelledOrders = await this.orderRepository.count({ where: { status: 'cancelled' } });
        const revenue = await this.orderRepository
            .createQueryBuilder('order')
            .select('SUM(order.totalAmount)', 'total')
            .where('order.status = :status', { status: 'delivered' })
            .getRawOne();
        return {
            totalOrders,
            pendingOrders,
            completedOrders,
            cancelledOrders,
            totalRevenue: revenue?.total || 0,
        };
    }
};
exports.OrdersService = OrdersService;
exports.OrdersService = OrdersService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(order_entity_1.Order)),
    __param(1, (0, typeorm_1.InjectRepository)(order_item_entity_1.OrderItem)),
    __param(2, (0, typeorm_1.InjectRepository)(cart_entity_1.Cart)),
    __param(3, (0, typeorm_1.InjectRepository)(cart_item_entity_1.CartItem)),
    __param(4, (0, typeorm_1.InjectRepository)(product_entity_1.Product)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], OrdersService);
//# sourceMappingURL=orders.service.js.map