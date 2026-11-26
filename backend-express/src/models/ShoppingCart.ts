import {
  Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn,
  ManyToOne, JoinColumn, OneToMany, Index
} from 'typeorm'
import { User } from './User'
import { CartItem } from './CartItem'

@Entity('shopping_carts')
@Index(['userId'])
export class ShoppingCart {
  @PrimaryGeneratedColumn('uuid')
  id!: string

  @Column({ name: 'user_id', type: 'uuid' })
  userId!: string

  @ManyToOne(() => User, (user) => user.carts, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user!: User

  @Column({ name: 'session_id', type: 'varchar', length: 255, nullable: true })
  sessionId?: string

  @OneToMany(() => CartItem, (item) => item.cart, { cascade: true })
  items!: CartItem[]

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date
}
