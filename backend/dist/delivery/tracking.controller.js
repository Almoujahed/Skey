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
exports.TrackingController = void 0;
const common_1 = require("@nestjs/common");
const tracking_service_1 = require("./tracking.service");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
let TrackingController = class TrackingController {
    constructor(trackingService) {
        this.trackingService = trackingService;
    }
    async getOrderTracking(orderId) {
        return this.trackingService.getOrderTrackingData(orderId);
    }
    async getTrackingHistory(orderId) {
        return this.trackingService.getTrackingHistory(orderId);
    }
    async getStatusHistory(orderId) {
        return this.trackingService.getOrderStatusHistory(orderId);
    }
    async updateDriverLocation(driverId, body) {
        return this.trackingService.updateDriverLocation(driverId, body.orderId, body.latitude, body.longitude, body.speedKmh, body.batteryLevel);
    }
    async updateOrderStatus(req, orderId, body) {
        return this.trackingService.updateOrderStatus(orderId, body.status, req.user.userId, body.notes);
    }
    async simulateMovement(orderId, body) {
        return this.trackingService.simulateDriverMovement(orderId, body.driverId, body.steps || 5);
    }
    async getDriverLocation(orderId) {
        const latest = await this.trackingService.getLatestTracking(orderId);
        if (!latest)
            return { message: 'No tracking data available' };
        return {
            latitude: latest.latitude,
            longitude: latest.longitude,
            speedKmh: latest.speedKmh,
            batteryLevel: latest.batteryLevel,
            status: latest.status,
            updatedAt: latest.createdAt,
        };
    }
};
exports.TrackingController = TrackingController;
__decorate([
    (0, common_1.Get)('order/:orderId'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Param)('orderId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], TrackingController.prototype, "getOrderTracking", null);
__decorate([
    (0, common_1.Get)('order/:orderId/history'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Param)('orderId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], TrackingController.prototype, "getTrackingHistory", null);
__decorate([
    (0, common_1.Get)('order/:orderId/status-history'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Param)('orderId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], TrackingController.prototype, "getStatusHistory", null);
__decorate([
    (0, common_1.Put)('driver/:driverId/location'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Param)('driverId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], TrackingController.prototype, "updateDriverLocation", null);
__decorate([
    (0, common_1.Put)('order/:orderId/status'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('orderId')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", Promise)
], TrackingController.prototype, "updateOrderStatus", null);
__decorate([
    (0, common_1.Post)('order/:orderId/simulate'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Param)('orderId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], TrackingController.prototype, "simulateMovement", null);
__decorate([
    (0, common_1.Get)('order/:orderId/driver-location'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Param)('orderId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], TrackingController.prototype, "getDriverLocation", null);
exports.TrackingController = TrackingController = __decorate([
    (0, common_1.Controller)('tracking'),
    __metadata("design:paramtypes", [tracking_service_1.TrackingService])
], TrackingController);
//# sourceMappingURL=tracking.controller.js.map