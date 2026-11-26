"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DeliveryModule = void 0;
const common_1 = require("@nestjs/common");
const delivery_service_1 = require("./delivery.service");
const delivery_controller_1 = require("./delivery.controller");
const tracking_service_1 = require("./tracking.service");
const tracking_controller_1 = require("./tracking.controller");
const typeorm_1 = require("@nestjs/typeorm");
const delivery_driver_entity_1 = require("../entities/delivery-driver.entity");
const order_entity_1 = require("../entities/order.entity");
const delivery_tracking_entity_1 = require("../entities/delivery-tracking.entity");
const order_status_history_entity_1 = require("../entities/order-status-history.entity");
let DeliveryModule = class DeliveryModule {
};
exports.DeliveryModule = DeliveryModule;
exports.DeliveryModule = DeliveryModule = __decorate([
    (0, common_1.Module)({
        imports: [typeorm_1.TypeOrmModule.forFeature([delivery_driver_entity_1.DeliveryDriver, order_entity_1.Order, delivery_tracking_entity_1.DeliveryTracking, order_status_history_entity_1.OrderStatusHistory])],
        providers: [delivery_service_1.DeliveryService, tracking_service_1.TrackingService],
        controllers: [delivery_controller_1.DeliveryController, tracking_controller_1.TrackingController],
        exports: [delivery_service_1.DeliveryService, tracking_service_1.TrackingService],
    })
], DeliveryModule);
//# sourceMappingURL=delivery.module.js.map