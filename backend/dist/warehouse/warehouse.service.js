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
exports.WarehouseService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const warehouse_entity_1 = require("../entities/warehouse.entity");
const warehouse_zone_entity_1 = require("../entities/warehouse-zone.entity");
const warehouse_location_entity_1 = require("../entities/warehouse-location.entity");
const product_inventory_entity_1 = require("../entities/product-inventory.entity");
let WarehouseService = class WarehouseService {
    constructor(warehouseRepository, zoneRepository, locationRepository, inventoryRepository) {
        this.warehouseRepository = warehouseRepository;
        this.zoneRepository = zoneRepository;
        this.locationRepository = locationRepository;
        this.inventoryRepository = inventoryRepository;
    }
    async findAllWarehouses() {
        return this.warehouseRepository.find({ relations: { zones: { locations: true } } });
    }
    async findWarehouseById(id) {
        return this.warehouseRepository.findOne({
            where: { id },
            relations: { zones: { locations: true }, inventory: true },
        });
    }
    async createWarehouse(data) {
        const warehouse = this.warehouseRepository.create(data);
        return this.warehouseRepository.save(warehouse);
    }
    async updateWarehouse(id, data) {
        await this.warehouseRepository.update(id, data);
        return this.findWarehouseById(id);
    }
    async getInventory(warehouseId) {
        const query = this.inventoryRepository.createQueryBuilder('inventory')
            .leftJoinAndSelect('inventory.product', 'product')
            .leftJoinAndSelect('inventory.warehouse', 'warehouse');
        if (warehouseId) {
            query.where('inventory.warehouseId = :warehouseId', { warehouseId });
        }
        return query.getMany();
    }
    async updateInventory(productId, warehouseId, quantity) {
        let inventory = await this.inventoryRepository.findOne({
            where: { productId, warehouseId },
        });
        if (inventory) {
            inventory.quantity = quantity;
            return this.inventoryRepository.save(inventory);
        }
        else {
            inventory = this.inventoryRepository.create({
                productId,
                warehouseId,
                quantity,
            });
            return this.inventoryRepository.save(inventory);
        }
    }
    async getLowStock() {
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
};
exports.WarehouseService = WarehouseService;
exports.WarehouseService = WarehouseService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(warehouse_entity_1.Warehouse)),
    __param(1, (0, typeorm_1.InjectRepository)(warehouse_zone_entity_1.WarehouseZone)),
    __param(2, (0, typeorm_1.InjectRepository)(warehouse_location_entity_1.WarehouseLocation)),
    __param(3, (0, typeorm_1.InjectRepository)(product_inventory_entity_1.ProductInventory)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], WarehouseService);
//# sourceMappingURL=warehouse.service.js.map