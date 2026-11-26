import { Module } from '@nestjs/common';
import { AiService } from './ai.service';
import { AiController } from './ai.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MlModel } from '../entities/ml-model.entity';
import { DemandForecast } from '../entities/demand-forecast.entity';
import { RecommendationLog } from '../entities/recommendation-log.entity';
import { Product } from '../entities/product.entity';

@Module({
  imports: [TypeOrmModule.forFeature([MlModel, DemandForecast, RecommendationLog, Product])],
  providers: [AiService],
  controllers: [AiController],
  exports: [AiService],
})
export class AiModule {}
