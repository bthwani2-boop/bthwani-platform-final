import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@mikro-orm/nestjs';
import { EntityRepository } from '@mikro-orm/postgresql';
import { DeliveryEntity, DeliveryStatus } from '../infrastructure/entities/delivery.entity';
import { DeliveryEventEntity } from '../infrastructure/entities/delivery-event.entity';
import { ZoneEntity } from '../infrastructure/entities/zone.entity';
import { DeliveryRepository } from '../infrastructure/repositories/delivery.repository';
import { DeliveryEventRepository } from '../infrastructure/repositories/delivery-event.repository';
import { ZoneRepository } from '../infrastructure/repositories/zone.repository';
import { CreateDeliveryDto } from '../dto/create-delivery.dto';
import { UpdateDeliveryLocationDto } from '../dto/update-delivery-location.dto';

/**
 * DSH Delivery Service
 *
 * Manages delivery operations, tracking, and GPS updates.
 * Provides real-time delivery status and performance metrics.
 */
@Injectable()
export class DshDeliveryService {
  constructor(
    private readonly deliveryRepository: DeliveryRepository,
    private readonly deliveryEventRepository: DeliveryEventRepository,
    private readonly zoneRepository: ZoneRepository,
  ) {}

  /**
   * Create a new delivery for an order
   */
  async createDelivery(orderId: string, createDeliveryDto: CreateDeliveryDto): Promise<DeliveryEntity> {
    // Check if delivery already exists for this order
    const existingDelivery = await this.deliveryRepository.findByOrderId(orderId);
    if (existingDelivery) {
      throw new BadRequestException(`Delivery already exists for order ${orderId}`);
    }

    const delivery = new DeliveryEntity();
    delivery.order_id = orderId;
    delivery.pickup_address = createDeliveryDto.pickupAddress;
    delivery.delivery_address = createDeliveryDto.deliveryAddress;
    delivery.estimated_distance_km = createDeliveryDto.estimatedDistanceKm;
    delivery.estimated_duration_minutes = createDeliveryDto.estimatedDurationMinutes;

    await this.deliveryRepository.persistAndFlush(delivery);

    // Create initial assignment event
    await this.deliveryEventRepository.createEvent(
      delivery.id,
      'delivery_created',
      'Delivery created and assigned',
      undefined,
      { orderId, estimatedDistance: createDeliveryDto.estimatedDistanceKm }
    );

    return delivery;
  }

  /**
   * Assign delivery to a captain
   */
  async assignToCaptain(deliveryId: string, captainId: string): Promise<DeliveryEntity> {
    const delivery = await this.deliveryRepository.findOne({ id: deliveryId });
    if (!delivery) {
      throw new NotFoundException(`Delivery ${deliveryId} not found`);
    }

    if (delivery.status !== DeliveryStatus.ASSIGNED) {
      throw new BadRequestException(`Delivery ${deliveryId} is not in assignable state`);
    }

    delivery.captain_id = captainId;
    delivery.updated_at = new Date();

    await this.deliveryRepository.flush();

    // Create assignment event
    await this.deliveryEventRepository.createEvent(
      deliveryId,
      'captain_assigned',
      `Assigned to captain ${captainId}`,
      undefined,
      { captainId }
    );

    return delivery;
  }

  /**
   * Update delivery status
   */
  async updateDeliveryStatus(
    deliveryId: string,
    status: DeliveryStatus,
    captainId?: string,
    notes?: string
  ): Promise<DeliveryEntity> {
    const delivery = await this.deliveryRepository.findOne({ id: deliveryId });
    if (!delivery) {
      throw new NotFoundException(`Delivery ${deliveryId} not found`);
    }

    // Validate captain permission
    if (captainId && delivery.captain_id !== captainId) {
      throw new BadRequestException('Unauthorized captain for this delivery');
    }

    const oldStatus = delivery.status;
    delivery.status = status;
    delivery.updated_at = new Date();

    // Set timestamps based on status
    if (status === DeliveryStatus.PICKED_UP && !delivery.pickup_time) {
      delivery.pickup_time = new Date();
    } else if (status === DeliveryStatus.DELIVERED && !delivery.delivery_time) {
      delivery.delivery_time = new Date();
      delivery.actual_duration_minutes = Math.round(
        (delivery.delivery_time.getTime() - delivery.created_at.getTime()) / (1000 * 60)
      );
    }

    await this.deliveryRepository.flush();

    // Create status change event
    await this.deliveryEventRepository.createEvent(
      deliveryId,
      `status_${status}`,
      `Status changed from ${oldStatus} to ${status}`,
      undefined,
      { oldStatus, newStatus: status, captainId, notes }
    );

    return delivery;
  }

  /**
   * Update delivery location (GPS tracking)
   */
  async updateLocation(
    deliveryId: string,
    captainId: string,
    locationUpdate: UpdateDeliveryLocationDto
  ): Promise<DeliveryEntity> {
    const delivery = await this.deliveryRepository.findOne({ id: deliveryId });
    if (!delivery) {
      throw new NotFoundException(`Delivery ${deliveryId} not found`);
    }

    if (delivery.captain_id !== captainId) {
      throw new BadRequestException('Unauthorized captain for this delivery');
    }

    delivery.current_location = locationUpdate.location;
    delivery.updated_at = new Date();

    await this.deliveryRepository.flush();

    // Create location update event (less frequent to avoid spam)
    const lastLocationEvent = await this.deliveryEventRepository.getLatestEvent(deliveryId);
    const shouldCreateEvent = !lastLocationEvent ||
      (Date.now() - lastLocationEvent.event_time.getTime()) > (5 * 60 * 1000); // 5 minutes

    if (shouldCreateEvent) {
      await this.deliveryEventRepository.createEvent(
        deliveryId,
        'location_update',
        'GPS location updated',
        locationUpdate.location,
        { captainId }
      );
    }

    return delivery;
  }

  /**
   * Get delivery details with events
   */
  async getDeliveryDetails(deliveryId: string): Promise<{
    delivery: DeliveryEntity;
    events: any[];
    stats: any;
  }> {
    const delivery = await this.deliveryRepository.findOne({ id: deliveryId });
    if (!delivery) {
      throw new NotFoundException(`Delivery ${deliveryId} not found`);
    }

    const events = await this.deliveryEventRepository.getEventTimeline(deliveryId);
    const stats = await this.deliveryEventRepository.getEventStats(deliveryId);

    return { delivery, events, stats };
  }

  /**
   * Get captain's active deliveries
   */
  async getCaptainDeliveries(captainId: string): Promise<DeliveryEntity[]> {
    return this.deliveryRepository.findByCaptain(captainId);
  }

  /**
   * Get captain performance statistics
   */
  async getCaptainPerformance(captainId: string, dateFrom?: Date, dateTo?: Date): Promise<{
    totalDeliveries: number;
    completedDeliveries: number;
    averageDuration: number;
    onTimeRate: number;
  }> {
    const stats = await this.deliveryRepository.getCaptainStats(captainId, dateFrom, dateTo);

    // Calculate on-time rate (simplified - in real implementation, compare with estimated time)
    const onTimeRate = stats.total > 0 ? (stats.completed / stats.total) * 100 : 0;

    return {
      totalDeliveries: stats.total,
      completedDeliveries: stats.completed,
      averageDuration: stats.avgDuration,
      onTimeRate
    };
  }

  /**
   * Calculate delivery fee based on zone and distance
   */
  async calculateDeliveryFee(
    pickupLat: number,
    pickupLon: number,
    deliveryLat: number,
    deliveryLon: number,
    distanceKm: number
  ): Promise<number> {
    // Find zones containing the delivery location
    const zones = await this.zoneRepository.findZonesContainingPoint(deliveryLat, deliveryLon);

    if (zones.length === 0) {
      throw new BadRequestException('No delivery zone found for this location');
    }

    // Use the first active zone (in production, might have more complex logic)
    const zone = zones[0];
    const fee = await this.zoneRepository.calculateDeliveryFee(zone.id, distanceKm);

    return fee;
  }
}
