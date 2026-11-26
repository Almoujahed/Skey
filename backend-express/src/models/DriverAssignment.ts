import {
  Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn,
  ManyToOne, JoinColumn, Index
} from 'typeorm'
import { Driver } from './Driver'
import { Order } from './Order'

export type AssignmentStatus = 'assigned' | 'accepted' | 'picked_up' | 'in_transit' | 'delivered' | 'cancelled'

@Entity('driver_assignments')
@Index(['driverId'])
@Index(['orderId'], { unique: true })
export class DriverAssignment {
  @PrimaryGeneratedColumn('uuid')
  id!: string

  @Column({ name: 'driver_id', type: 'uuid' })
  driverId!: string

  @ManyToOne(() => Driver, (driver) => driver.assignments, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'driver_id' })
  driver!: Driver

  @Column({ name: 'order_id', type: 'uuid', unique: true })
  orderId!: string

  @ManyToOne(() => Order, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'order_id' })
  order!: Order

  @Column({
    type: process.env.DB_TYPE === 'sqlite' ? 'simple-enum' : 'enum',
    enum: ['assigned', 'accepted', 'picked_up', 'in_transit', 'delivered', 'cancelled'],
    default: 'assigned'
  })
  status!: AssignmentStatus

  @Column({ name: 'assigned_at', type: process.env.DB_TYPE === 'sqlite' ? 'datetime' : 'timestamptz' })
  assignedAt!: Date

  @Column({ name: 'accepted_at', type: process.env.DB_TYPE === 'sqlite' ? 'datetime' : 'timestamptz', nullable: true })
  acceptedAt?: Date

  @Column({ name: 'picked_up_at', type: process.env.DB_TYPE === 'sqlite' ? 'datetime' : 'timestamptz', nullable: true })
  pickedUpAt?: Date

  @Column({ name: 'delivered_at', type: process.env.DB_TYPE === 'sqlite' ? 'datetime' : 'timestamptz', nullable: true })
  deliveredAt?: Date

  @Column({ name: 'delivery_notes', type: 'text', nullable: true })
  deliveryNotes?: string

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  earnings?: number

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date
}
