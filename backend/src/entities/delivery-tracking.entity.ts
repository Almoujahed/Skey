import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn } from 'typeorm';
import { Order } from './order.entity';
import { DeliveryDriver } from './delivery-driver.entity';

@Entity('delivery_tracking')
export class DeliveryTracking {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Order)
  @JoinColumn({ name: 'order_id' })
  order: Order;

  @Column({ name: 'order_id' })
  orderId: string;

  @ManyToOne(() => DeliveryDriver, { nullable: true })
  @JoinColumn({ name: 'driver_id' })
  driver: DeliveryDriver;

  @Column({ name: 'driver_id', nullable: true })
  driverId: string;

  @Column()
  status: string; // assigned, picked_up, in_transit, nearby, arrived, delivered, failed

  @Column({ type: 'decimal', precision: 10, scale: 8, nullable: true })
  latitude: number;

  @Column({ type: 'decimal', precision: 11, scale: 8, nullable: true })
  longitude: number;

  @Column({ name: 'accuracy_meters', type: 'decimal', precision: 8, scale: 2, nullable: true })
  accuracyMeters: number;

  @Column({ name: 'speed_kmh', type: 'decimal', precision: 5, scale: 2, nullable: true })
  speedKmh: number;

  @Column({ name: 'battery_level', nullable: true })
  batteryLevel: number;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
