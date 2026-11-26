import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { OrdersService } from './orders.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('orders')
export class OrdersController {
  constructor(private ordersService: OrdersService) {}

  @Get()
  @UseGuards(JwtAuthGuard)
  async findAll(@Request() req) {
    return this.ordersService.findAll(req.user.userId);
  }

  @Get('stats')
  @UseGuards(JwtAuthGuard)
  async getStats() {
    return this.ordersService.getOrderStats();
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  async findById(@Param('id') id: string) {
    return this.ordersService.findById(id);
  }

  @Get('number/:orderNumber')
  @UseGuards(JwtAuthGuard)
  async findByOrderNumber(@Param('orderNumber') orderNumber: string) {
    return this.ordersService.findByOrderNumber(orderNumber);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  async createOrder(@Request() req, @Body() orderData: any) {
    return this.ordersService.createOrder(req.user.userId, orderData);
  }

  @Put(':id/status')
  @UseGuards(JwtAuthGuard)
  async updateStatus(@Param('id') id: string, @Body() body: { status: string; notes?: string }) {
    return this.ordersService.updateStatus(id, body.status, body.notes);
  }

  @Put(':id/cancel')
  @UseGuards(JwtAuthGuard)
  async cancelOrder(@Param('id') id: string) {
    return this.ordersService.cancelOrder(id);
  }

  // Cart endpoints
  @Get('cart/me')
  @UseGuards(JwtAuthGuard)
  async getCart(@Request() req) {
    return this.ordersService.getCart(req.user.userId);
  }

  @Post('cart/add')
  @UseGuards(JwtAuthGuard)
  async addToCart(@Request() req, @Body() itemData: any) {
    return this.ordersService.addToCart(req.user.userId, itemData);
  }

  @Put('cart/items/:itemId')
  @UseGuards(JwtAuthGuard)
  async updateCartItem(@Request() req, @Param('itemId') itemId: string, @Body() body: { quantity: number }) {
    return this.ordersService.updateCartItem(req.user.userId, itemId, body.quantity);
  }

  @Delete('cart/items/:itemId')
  @UseGuards(JwtAuthGuard)
  async removeFromCart(@Request() req, @Param('itemId') itemId: string) {
    return this.ordersService.removeFromCart(req.user.userId, itemId);
  }

  @Delete('cart/clear')
  @UseGuards(JwtAuthGuard)
  async clearCart(@Request() req) {
    await this.ordersService.clearCart(req.user.userId);
    return { message: 'Cart cleared' };
  }
}
