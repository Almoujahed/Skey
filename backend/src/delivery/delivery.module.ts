import { Module } from '@nestjs/common';
import { DeliveryService } from './delivery.service';
import { DeliveryController } from './delivery.controller';
import { TrackingService } from './tracking.service';
import { TrackingController } from './tracking.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DeliveryDriver } from '../entities/delivery-driver.entity';
import { Order } from '../entities/order.entity';
import { DeliveryTracking } from '../entities/delivery-tracking.entity';
import { OrderStatusHistory } from '../entities/order-status-history.entity';

@Module({
  imports: [TypeOrmModule.forFeature([DeliveryDriver, Order, DeliveryTracking, OrderStatusHistory])],
  providers: [DeliveryService, TrackingService],
  controllers: [DeliveryController, TrackingController],
  exports: [DeliveryService, TrackingService],
})
export class DeliveryModule {}
