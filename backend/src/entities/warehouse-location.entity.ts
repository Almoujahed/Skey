import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn, Unique } from 'typeorm';
import { WarehouseZone } from './warehouse-zone.entity';

@Entity('warehouse_locations')
@Unique(['zoneId', 'code'])
export class WarehouseLocation {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => WarehouseZone, zone => zone.locations)
  @JoinColumn({ name: 'zone_id' })
  zone: WarehouseZone;

  @Column({ name: 'zone_id' })
  zoneId: string;

  @Column({ length: 50 })
  code: string;

  @Column({ nullable: true })
  aisle: string;

  @Column({ nullable: true })
  rack: string;

  @Column({ nullable: true })
  shelf: string;

  @Column({ nullable: true })
  bin: string;

  @Column({ nullable: true })
  barcode: string;

  @Column({ nullable: true })
  capacity: number;

  @Column({ name: 'is_active', default: true })
  isActive: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
