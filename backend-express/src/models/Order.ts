import {
  Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, DeleteDateColumn,
  ManyToOne, JoinColumn, OneToMany, Index
} from 'typeorm'
import { User } from './User'
import { UserAddress } from './UserAddress'
import { OrderItem } from './OrderItem'
import { OrderStatusHistory } from './OrderStatusHistory'

export type OrderStatus = 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'returned'
export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded'

@Entity('orders')
@Index(['userId'])
@Index(['status'])
@Index(['orderNumber'], { unique: true })
export class Order {
  @PrimaryGeneratedColumn('uuid')
  id!: string

  @Column({ name: 'order_number', type: 'varchar', length: 50, unique: true })
  orderNumber!: string

  @Column({ name: 'user_id', type: 'uuid' })
  userId!: string

  @ManyToOne(() => User, (user) => user.orders, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user!: User

  @Column({ name: 'address_id', type: 'uuid' })
  addressId!: string

  @ManyToOne(() => UserAddress)
  @JoinColumn({ name: 'address_id' })
  address!: UserAddress

  @Column({
    type: process.env.DB_TYPE === 'sqlite' ? 'simple-enum' : 'enum',
    enum: ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'returned'],
    default: 'pending'
  })
  status!: OrderStatus

  @Column({
    name: 'payment_status',
    type: process.env.DB_TYPE === 'sqlite' ? 'simple-enum' : 'enum',
    enum: ['pending', 'paid', 'failed', 'refunded'],
    default: 'pending'
  })
  paymentStatus!: PaymentStatus

  @Column({ name: 'payment_method', type: 'varchar', length: 50 })
  paymentMethod!: string

  @Column({ name: 'subtotal', type: 'decimal', precision: 10, scale: 2 })
  subtotal!: number

  @Column({ name: 'delivery_fee', type: 'decimal', precision: 10, scale: 2, default: 0 })
  deliveryFee!: number

  @Column({ name: 'discount', type: 'decimal', precision: 10, scale: 2, default: 0 })
  discount!: number

  @Column({ name: 'tax', type: 'decimal', precision: 10, scale: 2, default: 0 })
  tax!: number

  @Column({ name: 'total', type: 'decimal', precision: 10, scale: 2 })
  total!: number

  @Column({ name: 'coupon_code', type: 'varchar', length: 50, nullable: true })
  couponCode?: string

  @Column({ name: 'coupon_discount', type: 'decimal', precision: 10, scale: 2, nullable: true })
  couponDiscount?: number

  @Column({ type: 'varchar', length: 8, default: 'YER' })
  currency!: string

  @Column({ name: 'eligible_subtotal', type: 'decimal', precision: 14, scale: 2, default: 0 })
  eligibleSubtotal!: number

  @Column({ name: 'threshold_currency', type: 'varchar', length: 8, nullable: true })
  thresholdCurrency?: string

  @Column({ name: 'exchange_rate', type: 'decimal', precision: 20, scale: 8, nullable: true })
  exchangeRate?: number

  @Column({ name: 'discount_currency', type: 'varchar', length: 8, nullable: true })
  discountCurrency?: string

  @Column({ name: 'coupon_snapshot', type: 'simple-json', nullable: true })
  couponSnapshot?: Record<string, unknown>

  @Column({ name: 'delivery_notes', type: 'text', nullable: true })
  deliveryNotes?: string

  @Column({ name: 'estimated_delivery', type: process.env.DB_TYPE === 'sqlite' ? 'datetime' : 'timestamptz', nullable: true })
  estimatedDelivery?: Date

  @Column({ name: 'delivered_at', type: process.env.DB_TYPE === 'sqlite' ? 'datetime' : 'timestamptz', nullable: true })
  deliveredAt?: Date

  @Column({ name: 'erp_reference', type: 'varchar', length: 100, nullable: true, unique: true })
  erpReference?: string | null

  @OneToMany(() => OrderItem, (item) => item.order, { cascade: true })
  items!: OrderItem[]

  @OneToMany(() => OrderStatusHistory, (history) => history.order, { cascade: true })
  statusHistory!: OrderStatusHistory[]

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date

  @DeleteDateColumn({ name: 'deleted_at' })
  deletedAt?: Date
}
