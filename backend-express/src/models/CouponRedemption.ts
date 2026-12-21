import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, Index } from 'typeorm';

@Entity('coupon_redemptions')
@Index(['couponId'])
@Index(['userId'])
@Index(['orderId', 'couponId'], { unique: true })
export class CouponRedemption {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'coupon_id', type: 'varchar' })
  couponId!: string;

  @Column({ name: 'order_id', type: 'varchar' })
  orderId!: string;

  @Column({ name: 'user_id', type: 'varchar' })
  userId!: string;

  @Column({ name: 'coupon_code', type: 'varchar', length: 50 })
  couponCode!: string;

  @Column({ name: 'discount_amount', type: 'decimal', precision: 14, scale: 2 })
  discountAmount!: number;

  @Column({ name: 'eligible_subtotal', type: 'decimal', precision: 14, scale: 2 })
  eligibleSubtotal!: number;

  @Column({ type: 'varchar', length: 8 })
  currency!: string;

  @Column({ name: 'threshold_currency', type: 'varchar', length: 8 })
  thresholdCurrency!: string;

  @Column({ name: 'exchange_rate', type: 'decimal', precision: 20, scale: 8 })
  exchangeRate!: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @Column({ name: 'released_at', type: process.env.DB_TYPE === 'sqlite' ? 'datetime' : 'timestamptz', nullable: true })
  releasedAt?: Date;

  @Column({ name: 'release_reason', type: 'varchar', length: 50, nullable: true })
  releaseReason?: string;
}
