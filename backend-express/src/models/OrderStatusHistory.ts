import {
  Entity, PrimaryGeneratedColumn, Column, CreateDateColumn,
  ManyToOne, JoinColumn, Index
} from 'typeorm'
import { Order } from './Order'

@Entity('order_status_history')
@Index(['orderId'])
export class OrderStatusHistory {
  @PrimaryGeneratedColumn('uuid')
  id!: string

  @Column({ name: 'order_id', type: 'uuid' })
  orderId!: string

  @ManyToOne(() => Order, (order) => order.statusHistory, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'order_id' })
  order!: Order

  @Column({
    type: process.env.DB_TYPE === 'sqlite' ? 'simple-enum' : 'enum',
    enum: ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'returned']
  })
  status!: string

  @Column({ type: 'text', nullable: true })
  notes?: string

  @Column({ name: 'changed_by', type: 'uuid', nullable: true })
  changedBy?: string

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date
}
