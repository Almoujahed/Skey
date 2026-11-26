import {
  Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, DeleteDateColumn,
  ManyToOne, JoinColumn, Index
} from 'typeorm'
import { User } from './User'

export type NotificationType = 'order' | 'promotion' | 'system' | 'delivery' | 'payment'

@Entity('notifications')
@Index(['userId'])
@Index(['isRead'])
@Index(['createdAt'])
export class Notification {
  @PrimaryGeneratedColumn('uuid')
  id!: string

  @Column({ name: 'user_id', type: 'uuid' })
  userId!: string

  @ManyToOne(() => User, (user) => user.notifications, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user!: User

  @Column({ type: 'varchar', length: 255 })
  title!: string

  @Column({ type: 'text' })
  message!: string

  @Column({
    type: process.env.DB_TYPE === 'sqlite' ? 'simple-enum' : 'enum',
    enum: ['order', 'promotion', 'system', 'delivery', 'payment'],
    default: 'system'
  })
  type!: NotificationType

  @Column({ type: 'boolean', default: false })
  isRead!: boolean

  @Column({ type: process.env.DB_TYPE === 'sqlite' ? 'simple-json' : 'jsonb', nullable: true })
  data?: Record<string, any>

  @Column({ name: 'action_url', type: 'varchar', length: 500, nullable: true })
  actionUrl?: string

  @Column({ type: process.env.DB_TYPE === 'sqlite' ? 'datetime' : 'timestamptz', nullable: true })
  readAt?: Date

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date

  @DeleteDateColumn({ name: 'deleted_at' })
  deletedAt?: Date
}
