import {
  Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, DeleteDateColumn,
  Index
} from 'typeorm'

export type DiscountType = 'percentage' | 'fixed_amount'

@Entity('coupons')
@Index(['code'], { unique: true })
@Index(['isActive'])
@Index(['expiresAt'])
export class Coupon {
  @PrimaryGeneratedColumn('uuid')
  id!: string

  @Column({ type: 'varchar', length: 50, unique: true })
  code!: string

  @Column({ type: 'varchar', length: 255 })
  name!: string

  @Column({ type: 'text', nullable: true })
  description?: string

  @Column({
    type: process.env.DB_TYPE === 'sqlite' ? 'simple-enum' : 'enum',
    enum: ['percentage', 'fixed_amount'],
    default: 'percentage'
  })
  discountType!: DiscountType

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  discountValue!: number

  @Column({ name: 'min_order_amount', type: 'decimal', precision: 10, scale: 2, nullable: true })
  minOrderAmount?: number

  @Column({ name: 'max_discount_amount', type: 'decimal', precision: 10, scale: 2, nullable: true })
  maxDiscountAmount?: number

  @Column({ name: 'max_uses', type: 'integer', nullable: true })
  maxUses?: number

  @Column({ name: 'uses_count', type: 'integer', default: 0 })
  usesCount!: number

  @Column({ name: 'max_uses_per_user', type: 'integer', nullable: true })
  maxUsesPerUser?: number

  @Column({ name: 'threshold_currency', type: 'varchar', length: 8, default: 'YER' })
  thresholdCurrency!: string

  @Column({ name: 'discount_currency', type: 'varchar', length: 8, default: 'YER' })
  discountCurrency!: string

  @Column({ name: 'eligible_product_ids', type: 'simple-json', nullable: true })
  eligibleProductIds?: string[]

  @Column({ name: 'eligible_category_ids', type: 'simple-json', nullable: true })
  eligibleCategoryIds?: string[]

  @Column({ name: 'eligible_customer_ids', type: 'simple-json', nullable: true })
  eligibleCustomerIds?: string[]

  @Column({ name: 'is_first_order_only', type: 'boolean', default: false })
  isFirstOrderOnly!: boolean

  @Column({ name: 'free_delivery', type: 'boolean', default: false })
  freeDelivery!: boolean

  @Column({ name: 'is_stackable', type: 'boolean', default: false })
  isStackable!: boolean

  @Column({ name: 'starts_at', type: process.env.DB_TYPE === 'sqlite' ? 'datetime' : 'timestamptz', nullable: true })
  startsAt?: Date

  @Column({ name: 'expires_at', type: process.env.DB_TYPE === 'sqlite' ? 'datetime' : 'timestamptz' })
  expiresAt!: Date

  @Column({ type: 'boolean', default: true })
  isActive!: boolean

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date

  @DeleteDateColumn({ name: 'deleted_at' })
  deletedAt?: Date
}
