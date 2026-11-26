import { Module } from '@nestjs/common';
import { WarehouseService } from './warehouse.service';
import { WarehouseController } from './warehouse.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Warehouse } from '../entities/warehouse.entity';
import { WarehouseZone } from '../entities/warehouse-zone.entity';
import { WarehouseLocation } from '../entities/warehouse-location.entity';
import { ProductInventory } from '../entities/product-inventory.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Warehouse, WarehouseZone, WarehouseLocation, ProductInventory])],
  providers: [WarehouseService],
  controllers: [WarehouseController],
  exports: [WarehouseService],
})
export class WarehouseModule {}
