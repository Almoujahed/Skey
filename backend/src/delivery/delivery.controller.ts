import { Controller, Get, Post, Put, Body, Param, UseGuards } from '@nestjs/common';
import { DeliveryService } from './delivery.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('delivery')
export class DeliveryController {
  constructor(private deliveryService: DeliveryService) {}

  @Get('drivers')
  @UseGuards(JwtAuthGuard)
  async findAllDrivers() {
    return this.deliveryService.findAllDrivers();
  }

  @Get('drivers/available')
  @UseGuards(JwtAuthGuard)
  async findAvailableDrivers() {
    return this.deliveryService.findAvailableDrivers();
  }

  @Get('drivers/:id')
  @UseGuards(JwtAuthGuard)
  async findDriverById(@Param('id') id: string) {
    return this.deliveryService.findDriverById(id);
  }

  @Put('drivers/:id/location')
  @UseGuards(JwtAuthGuard)
  async updateLocation(
    @Param('id') id: string,
    @Body() body: { latitude: number; longitude: number },
  ) {
    return this.deliveryService.updateDriverLocation(id, body.latitude, body.longitude);
  }

  @Post('orders/:orderId/assign/:driverId')
  @UseGuards(JwtAuthGuard)
  async assignDriver(
    @Param('orderId') orderId: string,
    @Param('driverId') driverId: string,
  ) {
    return this.deliveryService.assignDriver(orderId, driverId);
  }

  @Get('drivers/:id/orders')
  @UseGuards(JwtAuthGuard)
  async getDriverOrders(@Param('id') driverId: string) {
    return this.deliveryService.getDriverOrders(driverId);
  }

  @Get('stats')
  @UseGuards(JwtAuthGuard)
  async getStats() {
    return this.deliveryService.getDeliveryStats();
  }
}
