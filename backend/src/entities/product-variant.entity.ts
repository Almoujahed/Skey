import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn } from 'typeorm';
import { Product } from './product.entity';

@Entity('product_variants')
export class ProductVariant {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Product, product => product.variants)
  @JoinColumn({ name: 'product_id' })
  product: Product;

  @Column({ name: 'product_id' })
  productId: string;

  @Column({ unique: true, length: 100 })
  sku: string;

  @Column({ length: 100 })
  name: string;

  @Column({ type: 'jsonb' })
  options: Record<string, any>;

  @Column({ name: 'price_adjustment', type: 'decimal', precision: 12, scale: 2, default: 0 })
  priceAdjustment: number;

  @Column({ name: 'weight_kg', type: 'decimal', precision: 8, scale: 3, nullable: true })
  weightKg: number;

  @Column({ nullable: true })
  barcode: string;

  @Column({ name: 'is_active', default: true })
  isActive: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
