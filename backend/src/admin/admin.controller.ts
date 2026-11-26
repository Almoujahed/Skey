import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { AdminService } from './admin.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('admin')
export class AdminController {
  constructor(private adminService: AdminService) {}

  @Get('dashboard')
  @UseGuards(JwtAuthGuard)
  async getDashboardStats() {
    return this.adminService.getDashboardStats();
  }

  @Get('sales-chart')
  @UseGuards(JwtAuthGuard)
  async getSalesChart(@Query('period') period: string = 'week') {
    return this.adminService.getSalesChart(period);
  }

  @Get('top-products')
  @UseGuards(JwtAuthGuard)
  async getTopProducts(@Query('limit') limit: number = 10) {
    return this.adminService.getTopProducts(limit);
  }

  @Get('recent-activity')
  @UseGuards(JwtAuthGuard)
  async getRecentActivity(@Query('limit') limit: number = 20) {
    return this.adminService.getRecentActivity(limit);
  }

  @Get('user-analytics')
  @UseGuards(JwtAuthGuard)
  async getUserAnalytics() {
    return this.adminService.getUserAnalytics();
  }

  @Get('system-health')
  @UseGuards(JwtAuthGuard)
  async getSystemHealth() {
    return this.adminService.getSystemHealth();
  }
}
