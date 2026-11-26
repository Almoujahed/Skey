import { Controller, Get, Post, Body, Param, UseGuards, Request } from '@nestjs/common';
import { PaymentsService } from './payments.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('payments')
export class PaymentsController {
  constructor(private paymentsService: PaymentsService) {}

  @Post('process/:orderId')
  @UseGuards(JwtAuthGuard)
  async processPayment(
    @Request() req,
    @Param('orderId') orderId: string,
    @Body() paymentData: any,
  ) {
    return this.paymentsService.processPayment(orderId, req.user.userId, paymentData);
  }

  @Get('wallet')
  @UseGuards(JwtAuthGuard)
  async getWallet(@Request() req) {
    return this.paymentsService.getWallet(req.user.userId);
  }

  @Get('wallet/transactions')
  @UseGuards(JwtAuthGuard)
  async getWalletTransactions(@Request() req) {
    return this.paymentsService.getWalletTransactions(req.user.userId);
  }

  @Post('wallet/add')
  @UseGuards(JwtAuthGuard)
  async addWalletBalance(@Request() req, @Body() body: { amount: number; description?: string }) {
    return this.paymentsService.addWalletBalance(req.user.userId, body.amount, body.description);
  }

  @Get('stats')
  @UseGuards(JwtAuthGuard)
  async getStats() {
    return this.paymentsService.getPaymentStats();
  }
}
