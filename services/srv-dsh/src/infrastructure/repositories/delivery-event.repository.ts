import { EntityRepository } from '@mikro-orm/postgresql';
import { Injectable } from '@nestjs/common';
import { DeliveryEventEntity } from '../entities/delivery-event.entity';

/**
 * Delivery Event Repository
 *
 * Handles database operations for delivery event entities.
 */
@Injectable()
export class DeliveryEventRepository extends EntityRepository<DeliveryEventEntity> {

  /**
   * Find events by delivery ID
   */
  async findByDeliveryId(deliveryId: string): Promise<DeliveryEventEntity[]> {
    return this.find(
      { delivery_id: deliveryId },
      { orderBy: { event_time: 'ASC' } }
    );
  }

  /**
   * Find events by delivery ID and event type
   */
  async findByDeliveryAndType(deliveryId: string, eventType: string): Promise<DeliveryEventEntity[]> {
    return this.find(
      { delivery_id: deliveryId, event_type: eventType },
      { orderBy: { event_time: 'ASC' } }
    );
  }

  /**
   * Get latest event for a delivery
   */
  async getLatestEvent(deliveryId: string): Promise<DeliveryEventEntity | null> {
    return this.findOne(
      { delivery_id: deliveryId },
      { orderBy: { event_time: 'DESC' } }
    );
  }

  /**
   * Create a new delivery event
   */
  async createEvent(
    deliveryId: string,
    eventType: string,
    description?: string,
    location?: { lat: number; lon: number },
    metadata?: any,
    recordedBy?: string
  ): Promise<DeliveryEventEntity> {
    const event = new DeliveryEventEntity();
    event.delivery_id = deliveryId;
    event.event_type = eventType;
    event.description = description;
    event.location = location;
    event.metadata = metadata;
    event.recorded_by = recordedBy;
    event.event_time = new Date();

    await this.persistAndFlush(event);
    return event;
  }

  /**
   * Get event timeline for a delivery
   */
  async getEventTimeline(deliveryId: string): Promise<Array<{
    eventType: string;
    description: string;
    eventTime: Date;
    location?: { lat: number; lon: number };
    recordedBy?: string;
  }>> {
    const events = await this.findByDeliveryId(deliveryId);

    return events.map(event => ({
      eventType: event.event_type,
      description: event.description || '',
      eventTime: event.event_time,
      location: event.location,
      recordedBy: event.recorded_by
    }));
  }

  /**
   * Get event statistics
   */
  async getEventStats(deliveryId: string): Promise<{
    totalEvents: number;
    eventTypes: Record<string, number>;
    firstEvent: Date | null;
    lastEvent: Date | null;
  }> {
    const events = await this.findByDeliveryId(deliveryId);

    const eventTypes: Record<string, number> = {};
    events.forEach(event => {
      eventTypes[event.event_type] = (eventTypes[event.event_type] || 0) + 1;
    });

    return {
      totalEvents: events.length,
      eventTypes,
      firstEvent: events.length > 0 ? events[0].event_time : null,
      lastEvent: events.length > 0 ? events[events.length - 1].event_time : null
    };
  }
}
