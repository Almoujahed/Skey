import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  Index,
} from 'typeorm';

/**
 * Durable stock-movement ledger — written in the same DB transaction as
 * atomic deductions/restorations so a movement is never lost and never
 * applied twice outside its owning order transition.
 */
@Entity('inventory_movements')
@Index(['productId'])
@Index(['createdAt'])
export class InventoryMovement {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'product_id', type: 'uuid' })
  productId!: string;

  @Column({ type: 'varchar', length: 24 })
  kind!: 'deduct' | 'restore';

  @Column({ type: 'int' })
  quantity!: number;

  @Column({ name: 'stock_before', type: 'int' })
  stockBefore!: number;

  @Column({ name: 'stock_after', type: 'int' })
  stockAfter!: number;

  @Column({ type: 'varchar', length: 40 })
  source!: string; // e.g. order.create | order.cancel | order.status | admin

  @Column({ name: 'reference_id', type: 'uuid', nullable: true })
  referenceId!: string | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;
}
