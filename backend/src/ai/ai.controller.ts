import { Controller, Get, Post, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { AiService } from './ai.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('ai')
export class AiController {
  constructor(private aiService: AiService) {}

  // Demand Forecasting
  @Get('forecast/:productId')
  @UseGuards(JwtAuthGuard)
  async getDemandForecast(
    @Param('productId') productId: string,
    @Query('days') days: number = 7,
  ) {
    return this.aiService.predictDemand(productId, days);
  }

  // Recommendations
  @Get('recommendations')
  @UseGuards(JwtAuthGuard)
  async getRecommendations(
    @Request() req,
    @Query('type') type: string = 'personalized',
    @Query('limit') limit: number = 10,
  ) {
    return this.aiService.getRecommendations(req.user.userId, type, limit);
  }

  @Get('trending')
  async getTrendingProducts(@Query('limit') limit: number = 10) {
    return this.aiService.getTrendingProducts(limit);
  }

  @Get('similar/:productId')
  async getSimilarProducts(
    @Param('productId') productId: string,
    @Query('limit') limit: number = 8,
  ) {
    return this.aiService.getSimilarProducts(productId, limit);
  }

  @Get('frequently-bought/:productId')
  async getFrequentlyBoughtTogether(
    @Param('productId') productId: string,
    @Query('limit') limit: number = 5,
  ) {
    return this.aiService.getFrequentlyBoughtTogether(productId, limit);
  }

  // Churn Prediction
  @Get('churn-risk')
  @UseGuards(JwtAuthGuard)
  async predictChurn(@Request() req) {
    return this.aiService.predictChurn(req.user.userId);
  }

  // Price Optimization
  @Get('price-optimize/:productId')
  @UseGuards(JwtAuthGuard)
  async optimizePrice(@Param('productId') productId: string) {
    return this.aiService.optimizePrice(productId);
  }

  // Model Management
  @Get('models')
  @UseGuards(JwtAuthGuard)
  async getModels() {
    return this.aiService.getModels();
  }

  @Post('models/train')
  @UseGuards(JwtAuthGuard)
  async trainModel(@Body() body: { modelType: string; name: string }) {
    return this.aiService.trainModel(body.modelType, body.name);
  }

  @Get('stats')
  @UseGuards(JwtAuthGuard)
  async getStats() {
    return this.aiService.getAiStats();
  }
}
