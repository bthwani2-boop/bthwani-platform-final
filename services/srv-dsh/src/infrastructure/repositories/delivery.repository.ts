import { EntityRepository } from '@mikro-orm/postgresql';
import { Injectable } from '@nestjs/common';
import { DeliveryEntity, DeliveryStatus } from '../entities/delivery.entity';

/**
 * Delivery Repository
 *
 * Handles database operations for delivery entities.
 */
@Injectable()
export class DeliveryRepository extends EntityRepository<DeliveryEntity> {

  /**
   * Find delivery by order ID
   */
  async findByOrderId(orderId: string): Promise<DeliveryEntity | null> {
    return this.findOne({ order_id: orderId });
  }

  /**
   * Find deliveries by captain
   */
  async findByCaptain(captainId: string, status?: DeliveryStatus): Promise<DeliveryEntity[]> {
    const where: any = { captain_id: captainId };
    if (status) {
      where.status = status;
    }
    return this.find(where, { orderBy: { created_at: 'DESC' } });
  }

  /**
   * Find active deliveries (not delivered/cancelled/failed)
   */
  async findActiveDeliveries(): Promise<DeliveryEntity[]> {
    return this.find({
      status: { $nin: [DeliveryStatus.DELIVERED, DeliveryStatus.CANCELLED, DeliveryStatus.FAILED] }
    });
  }

  /**
   * Update delivery status with location
   */
  async updateStatusWithLocation(
    deliveryId: string,
    status: DeliveryStatus,
    location?: { lat: number; lon: number }
  ): Promise<DeliveryEntity | null> {
    const delivery = await this.findOne({ id: deliveryId });
    if (!delivery) {
      return null;
    }

    delivery.status = status;
    if (location) {
      delivery.current_location = location;
    }
    delivery.updated_at = new Date();

    await this.flush();
    return delivery;
  }

  /**
   * Get delivery statistics for a captain
   */
  async getCaptainStats(captainId: string, dateFrom?: Date, dateTo?: Date): Promise<{
    total: number;
    completed: number;
    inProgress: number;
    avgDuration: number;
  }> {
    const qb = this.createQueryBuilder('d')
      .select([
        'COUNT(*) as total',
        'COUNT(CASE WHEN d.status = $1 THEN 1 END) as completed',
        'COUNT(CASE WHEN d.status IN ($2, $3) THEN 1 END) as in_progress',
        'AVG(EXTRACT(EPOCH FROM (d.delivery_time - d.created_at))/60) as avg_duration'
      ])
      .where({ captain_id: captainId });

    if (dateFrom) {
      qb.andWhere({ created_at: { $gte: dateFrom } });
    }
    if (dateTo) {
      qb.andWhere({ created_at: { $lte: dateTo } });
    }

    const result = await qb.execute('get');
    return {
      total: parseInt(result.total) || 0,
      completed: parseInt(result.completed) || 0,
      inProgress: parseInt(result.in_progress) || 0,
      avgDuration: parseFloat(result.avg_duration) || 0
    };
  }
}
