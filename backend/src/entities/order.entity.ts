import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, OneToMany, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { User } from './user.entity';
import { UserAddress } from './user-address.entity';
import { Warehouse } from './warehouse.entity';
import { DeliveryDriver } from './delivery-driver.entity';
import { OrderItem } from './order-item.entity';

@Entity('orders')
export class Order {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'order_number', unique: true, length: 50 })
  orderNumber: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ name: 'user_id' })
  userId: string;

  @Column({ default: 'pending' })
  status: string;

  @Column({ name: 'payment_status', default: 'pending' })
  paymentStatus: string;

  @Column({ name: 'fulfillment_status', default: 'unfulfilled' })
  fulfillmentStatus: string;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  subtotal: number;

  @Column({ name: 'discount_amount', type: 'decimal', precision: 12, scale: 2, default: 0 })
  discountAmount: number;

  @Column({ name: 'tax_amount', type: 'decimal', precision: 12, scale: 2, default: 0 })
  taxAmount: number;

  @Column({ name: 'delivery_fee', type: 'decimal', precision: 12, scale: 2, default: 0 })
  deliveryFee: number;

  @Column({ name: 'tip_amount', type: 'decimal', precision: 12, scale: 2, default: 0 })
  tipAmount: number;

  @Column({ name: 'total_amount', type: 'decimal', precision: 12, scale: 2, default: 0 })
  totalAmount: number;

  @Column({ name: 'delivery_type', default: 'standard' })
  deliveryType: string;

  @ManyToOne(() => UserAddress)
  @JoinColumn({ name: 'delivery_address_id' })
  deliveryAddress: UserAddress;

  @Column({ name: 'delivery_address_id' })
  deliveryAddressId: string;

  @Column({ name: 'delivery_instructions', nullable: true })
  deliveryInstructions: string;

  @Column({ name: 'preferred_delivery_time', nullable: true })
  preferredDeliveryTime: Date;

  @Column({ name: 'estimated_delivery_time', nullable: true })
  estimatedDeliveryTime: Date;

  @Column({ name: 'actual_delivery_time', nullable: true })
  actualDeliveryTime: Date;

  @ManyToOne(() => Warehouse)
  @JoinColumn({ name: 'warehouse_id' })
  warehouse: Warehouse;

  @Column({ name: 'warehouse_id', nullable: true })
  warehouseId: string;

  @ManyToOne(() => DeliveryDriver)
  @JoinColumn({ name: 'assigned_driver_id' })
  assignedDriver: DeliveryDriver;

  @Column({ name: 'assigned_driver_id', nullable: true })
  assignedDriverId: string;

  @Column({ default: 'web' })
  source: string;

  @Column({ nullable: true })
  notes: string;

  @Column({ type: 'simple-array', nullable: true })
  tags: string[];

  @Column({ type: 'jsonb', nullable: true })
  metadata: Record<string, any>;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @OneToMany(() => OrderItem, item => item.order)
  items: OrderItem[];
}
