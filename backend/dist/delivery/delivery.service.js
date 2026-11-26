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
exports.DeliveryService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const delivery_driver_entity_1 = require("../entities/delivery-driver.entity");
const order_entity_1 = require("../entities/order.entity");
let DeliveryService = class DeliveryService {
    constructor(driverRepository, orderRepository) {
        this.driverRepository = driverRepository;
        this.orderRepository = orderRepository;
    }
    async findAllDrivers() {
        return this.driverRepository.find({ relations: { user: true } });
    }
    async findAvailableDrivers() {
        return this.driverRepository.find({
            where: { isActive: true, isAvailable: true },
            relations: { user: true },
        });
    }
    async findDriverById(id) {
        return this.driverRepository.findOne({
            where: { id },
            relations: { user: true },
        });
    }
    async updateDriverLocation(id, latitude, longitude) {
        await this.driverRepository.update(id, {
            latitude,
            longitude,
            lastLocationUpdatedAt: new Date(),
        });
        return this.findDriverById(id);
    }
    async assignDriver(orderId, driverId) {
        await this.orderRepository.update(orderId, {
            assignedDriverId: driverId,
            status: 'assigned',
        });
        return this.orderRepository.findOne({
            where: { id: orderId },
            relations: { items: true, assignedDriver: true },
        });
    }
    async getDriverOrders(driverId) {
        return this.orderRepository.find({
            where: { assignedDriverId: driverId },
            relations: { items: true, user: true, deliveryAddress: true },
            order: { createdAt: 'DESC' },
        });
    }
    async getDeliveryStats() {
        const totalDrivers = await this.driverRepository.count();
        const availableDrivers = await this.driverRepository.count({
            where: { isActive: true, isAvailable: true },
        });
        const activeDeliveries = await this.orderRepository.count({
            where: { status: 'shipped' },
        });
        const completedToday = await this.orderRepository.count({
            where: { status: 'delivered' },
        });
        return {
            totalDrivers,
            availableDrivers,
            activeDeliveries,
            completedToday,
        };
    }
};
exports.DeliveryService = DeliveryService;
exports.DeliveryService = DeliveryService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(delivery_driver_entity_1.DeliveryDriver)),
    __param(1, (0, typeorm_1.InjectRepository)(order_entity_1.Order)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository])
], DeliveryService);
//# sourceMappingURL=delivery.service.js.map