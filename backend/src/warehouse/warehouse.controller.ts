import { Controller, Get, Post, Put, Body, Param, Query, UseGuards } from '@nestjs/common';
import { WarehouseService } from './warehouse.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('warehouse')
export class WarehouseController {
  constructor(private warehouseService: WarehouseService) {}

  @Get()
  @UseGuards(JwtAuthGuard)
  async findAll() {
    return this.warehouseService.findAllWarehouses();
  }

  @Get('stats')
  @UseGuards(JwtAuthGuard)
  async getStats() {
    return this.warehouseService.getInventoryStats();
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  async findById(@Param('id') id: string) {
    return this.warehouseService.findWarehouseById(id);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  async create(@Body() data: any) {
    return this.warehouseService.createWarehouse(data);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard)
  async update(@Param('id') id: string, @Body() data: any) {
    return this.warehouseService.updateWarehouse(id, data);
  }

  @Get('inventory/all')
  @UseGuards(JwtAuthGuard)
  async getInventory(@Query('warehouseId') warehouseId?: string) {
    return this.warehouseService.getInventory(warehouseId);
  }

  @Put('inventory/:productId/:warehouseId')
  @UseGuards(JwtAuthGuard)
  async updateInventory(
    @Param('productId') productId: string,
    @Param('warehouseId') warehouseId: string,
    @Body('quantity') quantity: number,
  ) {
    return this.warehouseService.updateInventory(productId, warehouseId, quantity);
  }

  @Get('inventory/low-stock')
  @UseGuards(JwtAuthGuard)
  async getLowStock() {
    return this.warehouseService.getLowStock();
  }
}
