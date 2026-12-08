import {
  Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, DeleteDateColumn,
  ManyToOne, JoinColumn, OneToMany, Index
} from 'typeorm'
import { User } from './User'
import { DriverAssignment } from './DriverAssignment'

const isSqlite = process.env.DB_TYPE === 'sqlite'
// DB_SPATIAL=off degrades PostGIS geography columns to text for environments
// without the extension (embedded test clusters). Production (Neon/PostGIS)
// leaves this unset and keeps real geography columns.
const spatialOff = process.env.DB_SPATIAL === 'off'

export type DriverStatus = 'available' | 'busy' | 'offline' | 'suspended'

@Entity('drivers')
@Index(['userId'], { unique: true })
@Index(['status'])
export class Driver {
  @PrimaryGeneratedColumn('uuid')
  id!: string

  @Column({ name: 'user_id', type: 'uuid', unique: true })
  userId!: string

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user!: User

  @Column({ type: 'varchar', length: 100 })
  vehicleType!: string

  @Column({ name: 'vehicle_number', type: 'varchar', length: 50 })
  vehicleNumber!: string

  @Column({ name: 'license_number', type: 'varchar', length: 100 })
  licenseNumber!: string

  @Column(isSqlite || spatialOff ? { type: 'text', nullable: true } : { type: 'geography', spatialFeatureType: 'Point', srid: 4326, nullable: true })
  currentLocation?: any

  @Column({
    type: isSqlite ? 'simple-enum' : 'enum',
    enum: ['available', 'busy', 'offline', 'suspended'],
    default: 'offline'
  })
  status!: DriverStatus

  @Column({ name: 'rating_average', type: 'decimal', precision: 2, scale: 1, default: 5.0 })
  ratingAverage!: number

  @Column({ name: 'total_deliveries', type: 'integer', default: 0 })
  totalDeliveries!: number

  @Column({ name: 'total_earnings', type: 'decimal', precision: 12, scale: 2, default: 0 })
  totalEarnings!: number

  @OneToMany(() => DriverAssignment, (assignment) => assignment.driver)
  assignments!: DriverAssignment[]

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date

  @DeleteDateColumn({ name: 'deleted_at' })
  deletedAt?: Date
}
