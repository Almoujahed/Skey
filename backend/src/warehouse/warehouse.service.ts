import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Warehouse } from '../entities/warehouse.entity';
import { WarehouseZone } from '../entities/warehouse-zone.entity';
import { WarehouseLocation } from '../entities/warehouse-location.entity';
import { ProductInventory } from '../entities/product-inventory.entity';

@Injectable()
export class WarehouseService {
  constructor(
    @InjectRepository(Warehouse)
    private warehouseRepository: Repository<Warehouse>,
    @InjectRepository(WarehouseZone)
    private zoneRepository: Repository<WarehouseZone>,
    @InjectRepository(WarehouseLocation)
    private locationRepository: Repository<WarehouseLocation>,
    @InjectRepository(ProductInventory)
    private inventoryRepository: Repository<ProductInventory>,
  ) {}

  async findAllWarehouses(): Promise<Warehouse[]> {
    return this.warehouseRepository.find({ relations: { zones: { locations: true } } });
  }

  async findWarehouseById(id: string): Promise<Warehouse> {
    return this.warehouseRepository.findOne({
      where: { id },
      relations: { zones: { locations: true }, inventory: true },
    });
  }

  async createWarehouse(data: Partial<Warehouse>): Promise<Warehouse> {
    const warehouse = this.warehouseRepository.create(data);
    return this.warehouseRepository.save(warehouse);
  }

  async updateWarehouse(id: string, data: Partial<Warehouse>): Promise<Warehouse> {
    await this.warehouseRepository.update(id, data);
    return this.findWarehouseById(id);
  }

  async getInventory(warehouseId?: string): Promise<ProductInventory[]> {
    const query = this.inventoryRepository.createQueryBuilder('inventory')
      .leftJoinAndSelect('inventory.product', 'product')
      .leftJoinAndSelect('inventory.warehouse', 'warehouse');

    if (warehouseId) {
      query.where('inventory.warehouseId = :warehouseId', { warehouseId });
    }

    return query.getMany();
  }

  async updateInventory(productId: string, warehouseId: string, quantity: number): Promise<ProductInventory> {
    let inventory = await this.inventoryRepository.findOne({
      where: { productId, warehouseId },
    });

    if (inventory) {
      inventory.quantity = quantity;
      return this.inventoryRepository.save(inventory);
    } else {
      inventory = this.inventoryRepository.create({
        productId,
        warehouseId,
        quantity,
      });
      return this.inventoryRepository.save(inventory);
    }
  }

  async getLowStock(): Promise<ProductInventory[]> {
    return this.inventoryRepository.createQueryBuilder('inventory')
      .leftJoinAndSelect('inventory.product', 'product')
      .where('inventory.quantity <= inventory.reorderLevel')
      .getMany();
  }

  async getInventoryStats() {
    const totalProducts = await this.inventoryRepository.count();
    const lowStock = await this.inventoryRepository
      .createQueryBuilder('inventory')
      .where('inventory.quantity <= inventory.reorderLevel')
      .getCount();

    const outOfStock = await this.inventoryRepository
      .createQueryBuilder('inventory')
      .where('inventory.quantity = 0')
      .getCount();

    const totalValue = await this.inventoryRepository
      .createQueryBuilder('inventory')
      .leftJoin('inventory.product', 'product')
      .select('SUM(inventory.quantity * product.costPrice)', 'total')
      .getRawOne();

    return {
      totalProducts,
      lowStock,
      outOfStock,
      totalValue: totalValue?.total || 0,
    };
  }
}
