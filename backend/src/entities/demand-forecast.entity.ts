import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn } from 'typeorm';
import { Product } from './product.entity';
import { Warehouse } from './warehouse.entity';
import { MlModel } from './ml-model.entity';

@Entity('demand_forecasts')
export class DemandForecast {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Product)
  @JoinColumn({ name: 'product_id' })
  product: Product;

  @Column({ name: 'product_id' })
  productId: string;

  @ManyToOne(() => Warehouse, { nullable: true })
  @JoinColumn({ name: 'warehouse_id' })
  warehouse: Warehouse;

  @Column({ name: 'warehouse_id', nullable: true })
  warehouseId: string;

  @ManyToOne(() => MlModel, { nullable: true })
  @JoinColumn({ name: 'model_id' })
  model: MlModel;

  @Column({ name: 'model_id', nullable: true })
  modelId: string;

  @Column({ name: 'forecast_date' })
  forecastDate: Date;

  @Column({ name: 'predicted_quantity', type: 'decimal', precision: 10, scale: 2 })
  predictedQuantity: number;

  @Column({ name: 'confidence_lower', type: 'decimal', precision: 10, scale: 2, nullable: true })
  confidenceLower: number;

  @Column({ name: 'confidence_upper', type: 'decimal', precision: 10, scale: 2, nullable: true })
  confidenceUpper: number;

  @Column({ name: 'confidence_level', type: 'decimal', precision: 5, scale: 2, default: 95.00 })
  confidenceLevel: number;

  @Column({ name: 'actual_quantity', type: 'decimal', precision: 10, scale: 2, nullable: true })
  actualQuantity: number;

  @Column({ type: 'decimal', precision: 5, scale: 2, nullable: true })
  accuracy: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
