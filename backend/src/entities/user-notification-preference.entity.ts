import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { User } from './user.entity';

@Entity('user_notification_preferences')
export class UserNotificationPreference {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ name: 'user_id', unique: true })
  userId: string;

  @Column({ name: 'push_enabled', default: true })
  pushEnabled: boolean;

  @Column({ name: 'email_enabled', default: true })
  emailEnabled: boolean;

  @Column({ name: 'sms_enabled', default: true })
  smsEnabled: boolean;

  @Column({ name: 'marketing_enabled', default: true })
  marketingEnabled: boolean;

  @Column({ name: 'order_updates_push', default: true })
  orderUpdatesPush: boolean;

  @Column({ name: 'order_updates_email', default: true })
  orderUpdatesEmail: boolean;

  @Column({ name: 'order_updates_sms', default: false })
  orderUpdatesSms: boolean;

  @Column({ name: 'promotions_push', default: true })
  promotionsPush: boolean;

  @Column({ name: 'promotions_email', default: true })
  promotionsEmail: boolean;

  @Column({ name: 'promotions_sms', default: false })
  promotionsSms: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
