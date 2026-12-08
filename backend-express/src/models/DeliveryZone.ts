import {
  Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, DeleteDateColumn,
  Index
} from 'typeorm'

const isSqlite = process.env.DB_TYPE === 'sqlite'
// DB_SPATIAL=off degrades PostGIS geography columns to text for environments
// without the extension (embedded test clusters). Production (Neon/PostGIS)
// leaves this unset and keeps real geography columns.
const spatialOff = process.env.DB_SPATIAL === 'off'

@Entity('delivery_zones')
@Index(['name'], { unique: true })
@Index(['isActive'])
export class DeliveryZone {
  @PrimaryGeneratedColumn('uuid')
  id!: string

  @Column({ type: 'varchar', length: 100 })
  name!: string

  @Column({ type: 'text', nullable: true })
  description?: string

  @Column(isSqlite || spatialOff ? { type: 'text', nullable: true } : { type: 'geography', spatialFeatureType: 'Polygon', srid: 4326, nullable: true })
  boundary?: any

  @Column({ name: 'base_fee', type: 'decimal', precision: 10, scale: 2, default: 0 })
  baseFee!: number

  @Column({ name: 'min_order_free_delivery', type: 'decimal', precision: 10, scale: 2, nullable: true })
  minOrderFreeDelivery?: number

  @Column({ name: 'estimated_delivery_min', type: 'integer', default: 10 })
  estimatedDeliveryMin!: number

  @Column({ name: 'estimated_delivery_max', type: 'integer', default: 30 })
  estimatedDeliveryMax!: number

  @Column({ type: 'boolean', default: true })
  isActive!: boolean

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date

  @DeleteDateColumn({ name: 'deleted_at' })
  deletedAt?: Date
}
