import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { User } from './User';

const isSqlite = process.env.DB_TYPE === 'sqlite';
// DB_SPATIAL=off degrades PostGIS geography columns to text for environments
// without the extension (embedded test clusters). Production (Neon/PostGIS)
// leaves this unset and keeps real geography columns.
const spatialOff = process.env.DB_SPATIAL === 'off';

@Entity('user_addresses')
@Index(['userId'])
export class UserAddress {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid', name: 'user_id' })
  userId: string;

  @Column({ type: 'varchar', length: 20, default: 'home' })
  type: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  label: string | null;

  @Column({ type: 'boolean', default: false, name: 'is_default' })
  isDefault: boolean;

  @Column({ type: 'varchar', length: 200, nullable: true, name: 'recipient_name' })
  recipientName: string | null;

  @Column({ type: 'varchar', length: 20, nullable: true })
  phone: string | null;

  @Column({ type: 'varchar', length: 100, default: 'Ethiopia' })
  country: string;

  @Column({ type: 'varchar', length: 2, default: 'ET' })
  countryCode: string;

  @Column({ type: 'varchar', length: 100 })
  city: string;

  @Column({ type: 'varchar', length: 50, nullable: true, name: 'city_id' })
  cityId: string | null;

  @Column({ type: 'varchar', length: 100, nullable: true })
  subCity: string | null;

  @Column({ type: 'varchar', length: 100, nullable: true })
  neighborhood: string | null;

  @Column({ type: 'text', name: 'street_address' })
  streetAddress: string;

  @Column({ type: 'varchar', length: 100, nullable: true, name: 'building_name' })
  buildingName: string | null;

  @Column({ type: 'varchar', length: 50, nullable: true, name: 'apartment_number' })
  apartmentNumber: string | null;

  @Column({ type: 'varchar', length: 10, nullable: true, name: 'floor_number' })
  floorNumber: string | null;

  @Column({ type: 'text', nullable: true })
  landmark: string | null;

  @Column({ type: 'varchar', length: 20, nullable: true, name: 'postal_code' })
  postalCode: string | null;

  @Column({ type: 'decimal', precision: 10, scale: 8, nullable: true })
  latitude: number | null;

  @Column({ type: 'decimal', precision: 11, scale: 8, nullable: true })
  longitude: number | null;

  @Column(isSqlite || spatialOff ? { type: 'text', nullable: true } : { type: 'geography', spatialFeatureType: 'Point', srid: 4326, nullable: true })
  location: any | null;

  @Column({ type: 'text', nullable: true, name: 'delivery_instructions' })
  deliveryInstructions: string | null;

  @Column({ type: 'boolean', default: true })
  isActive: boolean;

  @CreateDateColumn({ type: process.env.DB_TYPE === 'sqlite' ? 'datetime' : 'timestamptz', name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ type: process.env.DB_TYPE === 'sqlite' ? 'datetime' : 'timestamptz', name: 'updated_at' })
  updatedAt: Date;

  @DeleteDateColumn({ type: process.env.DB_TYPE === 'sqlite' ? 'datetime' : 'timestamptz', nullable: true, name: 'deleted_at' })
  deletedAt: Date | null;

  @ManyToOne(() => User, (user) => user.addresses)
  @JoinColumn({ name: 'user_id' })
  user: User;
}
