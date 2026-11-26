import {
  Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, DeleteDateColumn,
  Index
} from 'typeorm'

@Entity('banners')
@Index(['position'])
@Index(['isActive'])
@Index(['startDate'])
@Index(['endDate'])
export class Banner {
  @PrimaryGeneratedColumn('uuid')
  id!: string

  @Column({ type: 'varchar', length: 255 })
  title!: string

  @Column({ type: 'text', nullable: true })
  description?: string

  @Column({ type: 'varchar', length: 500 })
  imageUrl!: string

  @Column({ type: 'varchar', length: 500, nullable: true })
  mobileImageUrl?: string

  @Column({ type: 'varchar', length: 500, nullable: true })
  linkUrl?: string

  @Column({ type: 'varchar', length: 50, default: 'home_top' })
  position!: string

  @Column({ name: 'sort_order', type: 'integer', default: 0 })
  sortOrder!: number

  @Column({ name: 'start_date', type: process.env.DB_TYPE === 'sqlite' ? 'datetime' : 'timestamptz', nullable: true })
  startDate?: Date

  @Column({ name: 'end_date', type: process.env.DB_TYPE === 'sqlite' ? 'datetime' : 'timestamptz', nullable: true })
  endDate?: Date

  @Column({ type: 'boolean', default: true })
  isActive!: boolean

  @Column({ name: 'click_count', type: 'integer', default: 0 })
  clickCount!: number

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date

  @DeleteDateColumn({ name: 'deleted_at' })
  deletedAt?: Date
}
