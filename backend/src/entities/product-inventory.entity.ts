import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn, UpdateDateColumn, Index, Unique } from 'typeorm';
import { Product } from './product.entity';
import { ProductVariant } from './product-variant.entity';
import { Warehouse } from './warehouse.entity';

@Entity('product_inventory')
@Unique(['productId', 'variantId', 'warehouseId'])
export class ProductInventory {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Product, product => product.inventory)
  @JoinColumn({ name: 'product_id' })
  product: Product;

  @Column({ name: 'product_id' })
  productId: string;

  @ManyToOne(() => ProductVariant, variant => variant.id, { nullable: true })
  @JoinColumn({ name: 'variant_id' })
  variant: ProductVariant;

  @Column({ name: 'variant_id', nullable: true })
  variantId: string;

  @ManyToOne(() => Warehouse, warehouse => warehouse.inventory)
  @JoinColumn({ name: 'warehouse_id' })
  warehouse: Warehouse;

  @Column({ name: 'warehouse_id' })
  warehouseId: string;

  @Column({ default: 0 })
  quantity: number;

  @Column({ name: 'reserved_quantity', default: 0 })
  reservedQuantity: number;

  @Column({ name: 'available_quantity', type: 'int', nullable: true })
  availableQuantity: number;

  @Column({ name: 'reorder_level', default: 10 })
  reorderLevel: number;

  @Column({ name: 'reorder_quantity', default: 50 })
  reorderQuantity: number;

  @Column({ name: 'last_counted_at', nullable: true })
  lastCountedAt: Date;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
