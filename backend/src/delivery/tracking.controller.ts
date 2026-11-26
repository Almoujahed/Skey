import { Controller, Get, Post, Put, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { TrackingService } from './tracking.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('tracking')
export class TrackingController {
  constructor(private trackingService: TrackingService) {}

  // Get full tracking data for an order (customer view)
  @Get('order/:orderId')
  @UseGuards(JwtAuthGuard)
  async getOrderTracking(@Param('orderId') orderId: string) {
    return this.trackingService.getOrderTrackingData(orderId);
  }

  // Get tracking history for an order
  @Get('order/:orderId/history')
  @UseGuards(JwtAuthGuard)
  async getTrackingHistory(@Param('orderId') orderId: string) {
    return this.trackingService.getTrackingHistory(orderId);
  }

  // Get status history for an order
  @Get('order/:orderId/status-history')
  @UseGuards(JwtAuthGuard)
  async getStatusHistory(@Param('orderId') orderId: string) {
    return this.trackingService.getOrderStatusHistory(orderId);
  }

  // Update driver location (for driver app)
  @Put('driver/:driverId/location')
  @UseGuards(JwtAuthGuard)
  async updateDriverLocation(
    @Param('driverId') driverId: string,
    @Body() body: { orderId: string; latitude: number; longitude: number; speedKmh?: number; batteryLevel?: number },
  ) {
    return this.trackingService.updateDriverLocation(
      driverId,
      body.orderId,
      body.latitude,
      body.longitude,
      body.speedKmh,
      body.batteryLevel,
    );
  }

  // Update order status with tracking
  @Put('order/:orderId/status')
  @UseGuards(JwtAuthGuard)
  async updateOrderStatus(
    @Request() req,
    @Param('orderId') orderId: string,
    @Body() body: { status: string; notes?: string },
  ) {
    return this.trackingService.updateOrderStatus(orderId, body.status, req.user.userId, body.notes);
  }

  // Simulate driver movement (for demo)
  @Post('order/:orderId/simulate')
  @UseGuards(JwtAuthGuard)
  async simulateMovement(
    @Param('orderId') orderId: string,
    @Body() body: { driverId: string; steps?: number },
  ) {
    return this.trackingService.simulateDriverMovement(orderId, body.driverId, body.steps || 5);
  }

  // Get latest driver location for an order
  @Get('order/:orderId/driver-location')
  @UseGuards(JwtAuthGuard)
  async getDriverLocation(@Param('orderId') orderId: string) {
    const latest = await this.trackingService.getLatestTracking(orderId);
    if (!latest) return { message: 'No tracking data available' };
    return {
      latitude: latest.latitude,
      longitude: latest.longitude,
      speedKmh: latest.speedKmh,
      batteryLevel: latest.batteryLevel,
      status: latest.status,
      updatedAt: latest.createdAt,
    };
  }
}
