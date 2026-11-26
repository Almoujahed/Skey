import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { User } from './user.entity';

@Entity('user_addresses')
export class UserAddress {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => User, user => user.addresses)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ name: 'user_id' })
  userId: string;

  @Column({ name: 'address_type', default: 'home' })
  addressType: string;

  @Column({ nullable: true })
  label: string;

  @Column({ name: 'street_address' })
  streetAddress: string;

  @Column({ name: 'building_number', nullable: true })
  buildingNumber: string;

  @Column({ name: 'apartment_number', nullable: true })
  apartmentNumber: string;

  @Column({ name: 'floor_number', nullable: true })
  floorNumber: string;

  @Column()
  city: string;

  @Column({ nullable: true })
  state: string;

  @Column({ name: 'postal_code', nullable: true })
  postalCode: string;

  @Column({ default: 'SA' })
  country: string;

  @Column({ type: 'decimal', precision: 10, scale: 8, nullable: true })
  latitude: number;

  @Column({ type: 'decimal', precision: 11, scale: 8, nullable: true })
  longitude: number;

  @Column({ name: 'is_default', default: false })
  isDefault: boolean;

  @Column({ name: 'delivery_instructions', nullable: true })
  deliveryInstructions: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
