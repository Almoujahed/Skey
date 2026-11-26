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
exports.TrackingService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const delivery_tracking_entity_1 = require("../entities/delivery-tracking.entity");
const order_status_history_entity_1 = require("../entities/order-status-history.entity");
const order_entity_1 = require("../entities/order.entity");
const delivery_driver_entity_1 = require("../entities/delivery-driver.entity");
let TrackingService = class TrackingService {
    constructor(trackingRepository, statusHistoryRepository, orderRepository, driverRepository) {
        this.trackingRepository = trackingRepository;
        this.statusHistoryRepository = statusHistoryRepository;
        this.orderRepository = orderRepository;
        this.driverRepository = driverRepository;
    }
    async logStatusChange(orderId, newStatus, previousStatus, changedBy, notes) {
        const history = this.statusHistoryRepository.create({
            orderId,
            status: newStatus,
            previousStatus,
            changedById: changedBy,
            notes,
        });
        return this.statusHistoryRepository.save(history);
    }
    async getOrderStatusHistory(orderId) {
        return this.statusHistoryRepository.find({
            where: { orderId },
            order: { createdAt: 'DESC' },
        });
    }
    async createTrackingEntry(orderId, data) {
        const entry = this.trackingRepository.create({
            orderId,
            ...data,
        });
        return this.trackingRepository.save(entry);
    }
    async getLatestTracking(orderId) {
        return this.trackingRepository.findOne({
            where: { orderId },
            order: { createdAt: 'DESC' },
            relations: { driver: { user: true } },
        });
    }
    async getTrackingHistory(orderId) {
        return this.trackingRepository.find({
            where: { orderId },
            order: { createdAt: 'ASC' },
            relations: { driver: { user: true } },
        });
    }
    async getOrderTrackingData(orderId) {
        const order = await this.orderRepository.findOne({
            where: { id: orderId },
            relations: {
                items: { product: true },
                deliveryAddress: true,
                assignedDriver: { user: true },
                user: true,
            },
        });
        if (!order)
            throw new common_1.NotFoundException('Order not found');
        const trackingHistory = await this.getTrackingHistory(orderId);
        const statusHistory = await this.getOrderStatusHistory(orderId);
        const latestTracking = trackingHistory.length > 0 ? trackingHistory[trackingHistory.length - 1] : null;
        let estimatedMinutes = 30;
        if (order.status === 'shipped' && latestTracking) {
            const warehouseLat = 24.7136;
            const warehouseLng = 46.6753;
            const deliveryLat = order.deliveryAddress?.latitude || warehouseLat;
            const deliveryLng = order.deliveryAddress?.longitude || warehouseLng;
            const distance = this.calculateDistance(warehouseLat, warehouseLng, deliveryLat, deliveryLng);
            estimatedMinutes = Math.max(15, Math.round(distance * 2));
        }
        return {
            order: {
                id: order.id,
                orderNumber: order.orderNumber,
                status: order.status,
                totalAmount: order.totalAmount,
                deliveryFee: order.deliveryFee,
                createdAt: order.createdAt,
                estimatedDeliveryTime: order.estimatedDeliveryTime,
                items: order.items?.map(item => ({
                    id: item.id,
                    name: item.product?.name || 'منتج',
                    nameAr: item.product?.nameAr || item.product?.name || 'منتج',
                    quantity: item.quantity,
                    price: item.unitPrice,
                    totalPrice: item.totalPrice,
                    image: item.product?.images?.[0]?.imageUrl || '📦',
                })) || [],
            },
            driver: order.assignedDriver ? {
                id: order.assignedDriver.id,
                name: order.assignedDriver.user?.firstName + ' ' + order.assignedDriver.user?.lastName || 'سائق',
                phone: order.assignedDriver.user?.phone || '',
                vehicleType: order.assignedDriver.vehicleType || 'دراجة نارية',
                vehicleNumber: order.assignedDriver.vehicleNumber || '',
                rating: order.assignedDriver.rating || 5,
                totalDeliveries: order.assignedDriver.totalDeliveries || 0,
                latitude: latestTracking?.latitude || order.assignedDriver.latitude,
                longitude: latestTracking?.longitude || order.assignedDriver.longitude,
                lastLocationUpdatedAt: latestTracking?.createdAt || order.assignedDriver.lastLocationUpdatedAt,
            } : null,
            latestTracking: latestTracking ? {
                status: latestTracking.status,
                latitude: latestTracking.latitude,
                longitude: latestTracking.longitude,
                speedKmh: latestTracking.speedKmh,
                batteryLevel: latestTracking.batteryLevel,
                createdAt: latestTracking.createdAt,
            } : null,
            trackingHistory: trackingHistory.map(t => ({
                status: t.status,
                notes: t.notes,
                createdAt: t.createdAt,
            })),
            statusHistory: statusHistory.map(s => ({
                status: s.status,
                previousStatus: s.previousStatus,
                notes: s.notes,
                createdAt: s.createdAt,
            })),
            estimatedMinutesRemaining: order.status === 'delivered' ? 0 : estimatedMinutes,
        };
    }
    async updateDriverLocation(driverId, orderId, latitude, longitude, speedKmh, batteryLevel) {
        await this.driverRepository.update(driverId, {
            latitude,
            longitude,
            lastLocationUpdatedAt: new Date(),
        });
        const entry = this.trackingRepository.create({
            orderId,
            driverId,
            status: 'in_transit',
            latitude,
            longitude,
            speedKmh,
            batteryLevel,
        });
        return this.trackingRepository.save(entry);
    }
    async updateOrderStatus(orderId, newStatus, changedBy, notes) {
        const order = await this.orderRepository.findOne({ where: { id: orderId } });
        if (!order)
            throw new common_1.NotFoundException('Order not found');
        const previousStatus = order.status;
        const validTransitions = {
            pending: ['confirmed', 'cancelled'],
            confirmed: ['processing', 'cancelled'],
            processing: ['picked', 'packed', 'shipped', 'cancelled'],
            picked: ['packed', 'shipped'],
            packed: ['shipped'],
            shipped: ['delivered', 'failed'],
            delivered: [],
            cancelled: [],
            failed: ['shipped'],
        };
        const allowed = validTransitions[previousStatus] || [];
        if (!allowed.includes(newStatus) && previousStatus !== newStatus) {
            throw new Error(`Invalid status transition from ${previousStatus} to ${newStatus}`);
        }
        await this.orderRepository.update(orderId, {
            status: newStatus,
            updatedAt: new Date(),
            ...(newStatus === 'delivered' ? { actualDeliveryTime: new Date() } : {}),
        });
        await this.logStatusChange(orderId, newStatus, previousStatus, changedBy, notes);
        if (['shipped', 'delivered', 'failed'].includes(newStatus)) {
            const trackingStatus = newStatus === 'shipped' ? 'in_transit' : newStatus === 'delivered' ? 'delivered' : 'failed';
            await this.createTrackingEntry(orderId, {
                status: trackingStatus,
                notes: notes || `Status changed to ${newStatus}`,
            });
        }
        return this.orderRepository.findOne({
            where: { id: orderId },
            relations: { items: { product: true }, assignedDriver: { user: true } },
        });
    }
    async simulateDriverMovement(orderId, driverId, steps = 5) {
        const order = await this.orderRepository.findOne({
            where: { id: orderId },
            relations: { deliveryAddress: true },
        });
        if (!order)
            throw new common_1.NotFoundException('Order not found');
        const warehouseLat = 24.7136;
        const warehouseLng = 46.6753;
        const deliveryLat = order.deliveryAddress?.latitude || 24.7136;
        const deliveryLng = order.deliveryAddress?.longitude || 46.6753;
        const results = [];
        for (let i = 1; i <= steps; i++) {
            const progress = i / steps;
            const lat = warehouseLat + (deliveryLat - warehouseLat) * progress;
            const lng = warehouseLng + (deliveryLng - warehouseLng) * progress;
            const status = i === steps ? 'arrived' : 'in_transit';
            const entry = await this.createTrackingEntry(orderId, {
                driverId,
                status,
                latitude: lat,
                longitude: lng,
                speedKmh: 30 + Math.random() * 20,
                batteryLevel: 80 - i * 3,
                notes: i === steps ? 'وصل السائق إلى العنوان' : 'السائق في الطريق',
            });
            results.push(entry);
        }
        return results;
    }
    calculateDistance(lat1, lng1, lat2, lng2) {
        const R = 6371;
        const dLat = (lat2 - lat1) * Math.PI / 180;
        const dLng = (lng2 - lng1) * Math.PI / 180;
        const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
                Math.sin(dLng / 2) * Math.sin(dLng / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return Math.round(R * c);
    }
};
exports.TrackingService = TrackingService;
exports.TrackingService = TrackingService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(delivery_tracking_entity_1.DeliveryTracking)),
    __param(1, (0, typeorm_1.InjectRepository)(order_status_history_entity_1.OrderStatusHistory)),
    __param(2, (0, typeorm_1.InjectRepository)(order_entity_1.Order)),
    __param(3, (0, typeorm_1.InjectRepository)(delivery_driver_entity_1.DeliveryDriver)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], TrackingService);
//# sourceMappingURL=tracking.service.js.map