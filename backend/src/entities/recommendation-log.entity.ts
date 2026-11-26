import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn } from 'typeorm';
import { User } from './user.entity';
import { Product } from './product.entity';
import { MlModel } from './ml-model.entity';

@Entity('recommendation_logs')
export class RecommendationLog {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ name: 'user_id' })
  userId: string;

  @ManyToOne(() => MlModel, { nullable: true })
  @JoinColumn({ name: 'model_id' })
  model: MlModel;

  @Column({ name: 'model_id', nullable: true })
  modelId: string;

  @ManyToOne(() => Product)
  @JoinColumn({ name: 'product_id' })
  product: Product;

  @Column({ name: 'product_id' })
  productId: string;

  @Column({ name: 'recommendation_type' })
  recommendationType: string;

  @Column({ type: 'decimal', precision: 5, scale: 4 })
  score: number;

  @Column({ type: 'jsonb', nullable: true })
  context: Record<string, any>;

  @Column({ default: false })
  clicked: boolean;

  @Column({ default: false })
  converted: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
