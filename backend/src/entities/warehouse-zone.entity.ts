import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, OneToMany, CreateDateColumn, Unique } from 'typeorm';
import { Warehouse } from './warehouse.entity';
import { WarehouseLocation } from './warehouse-location.entity';

@Entity('warehouse_zones')
@Unique(['warehouseId', 'code'])
export class WarehouseZone {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Warehouse, warehouse => warehouse.zones)
  @JoinColumn({ name: 'warehouse_id' })
  warehouse: Warehouse;

  @Column({ name: 'warehouse_id' })
  warehouseId: string;

  @Column({ length: 50 })
  code: string;

  @Column({ length: 100 })
  name: string;

  @Column({ name: 'zone_type' })
  zoneType: string;

  @Column({ name: 'temperature_min', type: 'decimal', precision: 5, scale: 2, nullable: true })
  temperatureMin: number;

  @Column({ name: 'temperature_max', type: 'decimal', precision: 5, scale: 2, nullable: true })
  temperatureMax: number;

  @Column({ name: 'humidity_min', type: 'decimal', precision: 5, scale: 2, nullable: true })
  humidityMin: number;

  @Column({ name: 'humidity_max', type: 'decimal', precision: 5, scale: 2, nullable: true })
  humidityMax: number;

  @Column({ name: 'is_active', default: true })
  isActive: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @OneToMany(() => WarehouseLocation, location => location.zone)
  locations: WarehouseLocation[];
}
