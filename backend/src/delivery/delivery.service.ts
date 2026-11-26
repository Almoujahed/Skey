import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DeliveryDriver } from '../entities/delivery-driver.entity';
import { Order } from '../entities/order.entity';

@Injectable()
export class DeliveryService {
  constructor(
    @InjectRepository(DeliveryDriver)
    private driverRepository: Repository<DeliveryDriver>,
    @InjectRepository(Order)
    private orderRepository: Repository<Order>,
  ) {}

  async findAllDrivers(): Promise<DeliveryDriver[]> {
    return this.driverRepository.find({ relations: { user: true } });
  }

  async findAvailableDrivers(): Promise<DeliveryDriver[]> {
    return this.driverRepository.find({
      where: { isActive: true, isAvailable: true },
      relations: { user: true },
    });
  }

  async findDriverById(id: string): Promise<DeliveryDriver | null> {
    return this.driverRepository.findOne({
      where: { id },
      relations: { user: true },
    });
  }

  async updateDriverLocation(id: string, latitude: number, longitude: number): Promise<DeliveryDriver> {
    await this.driverRepository.update(id, {
      latitude,
      longitude,
      lastLocationUpdatedAt: new Date(),
    });
    return this.findDriverById(id);
  }

  async assignDriver(orderId: string, driverId: string): Promise<Order> {
    await this.orderRepository.update(orderId, {
      assignedDriverId: driverId,
      status: 'assigned',
    });
    return this.orderRepository.findOne({
      where: { id: orderId },
      relations: { items: true, assignedDriver: true },
    });
  }

  async getDriverOrders(driverId: string): Promise<Order[]> {
    return this.orderRepository.find({
      where: { assignedDriverId: driverId },
      relations: { items: true, user: true, deliveryAddress: true },
      order: { createdAt: 'DESC' },
    });
  }

  async getDeliveryStats() {
    const totalDrivers = await this.driverRepository.count();
    const availableDrivers = await this.driverRepository.count({
      where: { isActive: true, isAvailable: true },
    });
    const activeDeliveries = await this.orderRepository.count({
      where: { status: 'shipped' },
    });
    const completedToday = await this.orderRepository.count({
      where: { status: 'delivered' },
    });

    return {
      totalDrivers,
      availableDrivers,
      activeDeliveries,
      completedToday,
    };
  }
}
