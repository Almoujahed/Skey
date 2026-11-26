import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DeliveryTracking } from '../entities/delivery-tracking.entity';
import { OrderStatusHistory } from '../entities/order-status-history.entity';
import { Order } from '../entities/order.entity';
import { DeliveryDriver } from '../entities/delivery-driver.entity';

@Injectable()
export class TrackingService {
  constructor(
    @InjectRepository(DeliveryTracking)
    private trackingRepository: Repository<DeliveryTracking>,
    @InjectRepository(OrderStatusHistory)
    private statusHistoryRepository: Repository<OrderStatusHistory>,
    @InjectRepository(Order)
    private orderRepository: Repository<Order>,
    @InjectRepository(DeliveryDriver)
    private driverRepository: Repository<DeliveryDriver>,
  ) {}

  // Log order status change with history
  async logStatusChange(orderId: string, newStatus: string, previousStatus?: string, changedBy?: string, notes?: string): Promise<OrderStatusHistory> {
    const history = this.statusHistoryRepository.create({
      orderId,
      status: newStatus,
      previousStatus,
      changedById: changedBy,
      notes,
    });
    return this.statusHistoryRepository.save(history);
  }

  // Get order status history
  async getOrderStatusHistory(orderId: string): Promise<OrderStatusHistory[]> {
    return this.statusHistoryRepository.find({
      where: { orderId },
      order: { createdAt: 'DESC' },
    });
  }

  // Create tracking entry
  async createTrackingEntry(orderId: string, data: Partial<DeliveryTracking>): Promise<DeliveryTracking> {
    const entry = this.trackingRepository.create({
      orderId,
      ...data,
    });
    return this.trackingRepository.save(entry);
  }

  // Get latest tracking for order
  async getLatestTracking(orderId: string): Promise<DeliveryTracking | null> {
    return this.trackingRepository.findOne({
      where: { orderId },
      order: { createdAt: 'DESC' },
      relations: { driver: { user: true } },
    });
  }

  // Get full tracking history for order
  async getTrackingHistory(orderId: string): Promise<DeliveryTracking[]> {
    return this.trackingRepository.find({
      where: { orderId },
      order: { createdAt: 'ASC' },
      relations: { driver: { user: true } },
    });
  }

  // Get tracking data with order details (for customer tracking page)
  async getOrderTrackingData(orderId: string): Promise<any> {
    const order = await this.orderRepository.findOne({
      where: { id: orderId },
      relations: { 
        items: { product: true }, 
        deliveryAddress: true,
        assignedDriver: { user: true },
        user: true,
      },
    });

    if (!order) throw new NotFoundException('Order not found');

    const trackingHistory = await this.getTrackingHistory(orderId);
    const statusHistory = await this.getOrderStatusHistory(orderId);
    const latestTracking = trackingHistory.length > 0 ? trackingHistory[trackingHistory.length - 1] : null;

    // Calculate estimated delivery time
    let estimatedMinutes = 30;
    if (order.status === 'shipped' && latestTracking) {
      // Simple distance-based estimation (can be enhanced with real routing)
      const warehouseLat = 24.7136; // Default Riyadh warehouse
      const warehouseLng = 46.6753;
      const deliveryLat = order.deliveryAddress?.latitude || warehouseLat;
      const deliveryLng = order.deliveryAddress?.longitude || warehouseLng;
      
      // Haversine distance
      const distance = this.calculateDistance(warehouseLat, warehouseLng, deliveryLat, deliveryLng);
      estimatedMinutes = Math.max(15, Math.round(distance * 2)); // ~2 min per km
    }

    return {
      order: {
        id: order.id,
        orderNumber: order.orderNumber,
        status: order.status,
        totalAmount: order.totalAmount,
        deliveryFee: order.deliveryFee,
        createdAt: order.createdAt,
        estimatedDeliveryTime: order.estimatedDeliveryTime,
        items: order.items?.map(item => ({
          id: item.id,
          name: item.product?.name || 'منتج',
          nameAr: item.product?.nameAr || item.product?.name || 'منتج',
          quantity: item.quantity,
          price: item.unitPrice,
          totalPrice: item.totalPrice,
          image: item.product?.images?.[0]?.imageUrl || '📦',
        })) || [],
      },
      driver: order.assignedDriver ? {
        id: order.assignedDriver.id,
        name: order.assignedDriver.user?.firstName + ' ' + order.assignedDriver.user?.lastName || 'سائق',
        phone: order.assignedDriver.user?.phone || '',
        vehicleType: order.assignedDriver.vehicleType || 'دراجة نارية',
        vehicleNumber: order.assignedDriver.vehicleNumber || '',
        rating: order.assignedDriver.rating || 5,
        totalDeliveries: order.assignedDriver.totalDeliveries || 0,
        latitude: latestTracking?.latitude || order.assignedDriver.latitude,
        longitude: latestTracking?.longitude || order.assignedDriver.longitude,
        lastLocationUpdatedAt: latestTracking?.createdAt || order.assignedDriver.lastLocationUpdatedAt,
      } : null,
      latestTracking: latestTracking ? {
        status: latestTracking.status,
        latitude: latestTracking.latitude,
        longitude: latestTracking.longitude,
        speedKmh: latestTracking.speedKmh,
        batteryLevel: latestTracking.batteryLevel,
        createdAt: latestTracking.createdAt,
      } : null,
      trackingHistory: trackingHistory.map(t => ({
        status: t.status,
        notes: t.notes,
        createdAt: t.createdAt,
      })),
      statusHistory: statusHistory.map(s => ({
        status: s.status,
        previousStatus: s.previousStatus,
        notes: s.notes,
        createdAt: s.createdAt,
      })),
      estimatedMinutesRemaining: order.status === 'delivered' ? 0 : estimatedMinutes,
    };
  }

  // Update driver location and create tracking entry
  async updateDriverLocation(driverId: string, orderId: string, latitude: number, longitude: number, speedKmh?: number, batteryLevel?: number): Promise<DeliveryTracking> {
    // Update driver location
    await this.driverRepository.update(driverId, {
      latitude,
      longitude,
      lastLocationUpdatedAt: new Date(),
    });

    // Create tracking entry
    const entry = this.trackingRepository.create({
      orderId,
      driverId,
      status: 'in_transit',
      latitude,
      longitude,
      speedKmh,
      batteryLevel,
    });

    return this.trackingRepository.save(entry);
  }

  // Update order status with validation and logging
  async updateOrderStatus(orderId: string, newStatus: string, changedBy?: string, notes?: string): Promise<any> {
    const order = await this.orderRepository.findOne({ where: { id: orderId } });
    if (!order) throw new NotFoundException('Order not found');

    const previousStatus = order.status;

    // Valid status transitions
    const validTransitions: Record<string, string[]> = {
      pending: ['confirmed', 'cancelled'],
      confirmed: ['processing', 'cancelled'],
      processing: ['picked', 'packed', 'shipped', 'cancelled'],
      picked: ['packed', 'shipped'],
      packed: ['shipped'],
      shipped: ['delivered', 'failed'],
      delivered: [],
      cancelled: [],
      failed: ['shipped'],
    };

    const allowed = validTransitions[previousStatus] || [];
    if (!allowed.includes(newStatus) && previousStatus !== newStatus) {
      throw new Error(`Invalid status transition from ${previousStatus} to ${newStatus}`);
    }

    // Update order
    await this.orderRepository.update(orderId, { 
      status: newStatus, 
      updatedAt: new Date(),
      ...(newStatus === 'delivered' ? { actualDeliveryTime: new Date() } : {}),
    });

    // Log status change
    await this.logStatusChange(orderId, newStatus, previousStatus, changedBy, notes);

    // Create tracking entry for delivery-related statuses
    if (['shipped', 'delivered', 'failed'].includes(newStatus)) {
      const trackingStatus = newStatus === 'shipped' ? 'in_transit' : newStatus === 'delivered' ? 'delivered' : 'failed';
      await this.createTrackingEntry(orderId, {
        status: trackingStatus,
        notes: notes || `Status changed to ${newStatus}`,
      });
    }

    return this.orderRepository.findOne({
      where: { id: orderId },
      relations: { items: { product: true }, assignedDriver: { user: true } },
    });
  }

  // Simulate driver movement for demo (creates tracking points along a route)
  async simulateDriverMovement(orderId: string, driverId: string, steps: number = 5): Promise<DeliveryTracking[]> {
    const order = await this.orderRepository.findOne({
      where: { id: orderId },
      relations: { deliveryAddress: true },
    });

    if (!order) throw new NotFoundException('Order not found');

    const warehouseLat = 24.7136;
    const warehouseLng = 46.6753;
    const deliveryLat = order.deliveryAddress?.latitude || 24.7136;
    const deliveryLng = order.deliveryAddress?.longitude || 46.6753;

    const results: DeliveryTracking[] = [];

    for (let i = 1; i <= steps; i++) {
      const progress = i / steps;
      const lat = warehouseLat + (deliveryLat - warehouseLat) * progress;
      const lng = warehouseLng + (deliveryLng - warehouseLng) * progress;
      
      const status = i === steps ? 'arrived' : 'in_transit';
      
      const entry = await this.createTrackingEntry(orderId, {
        driverId,
        status,
        latitude: lat,
        longitude: lng,
        speedKmh: 30 + Math.random() * 20,
        batteryLevel: 80 - i * 3,
        notes: i === steps ? 'وصل السائق إلى العنوان' : 'السائق في الطريق',
      });

      results.push(entry);
    }

    return results;
  }

  private calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLng / 2) * Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return Math.round(R * c);
  }
}
