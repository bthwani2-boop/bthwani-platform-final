import { Injectable } from '@nestjs/common';
import { InjectRepository, InjectEntityManager } from '@mikro-orm/nestjs';
import { EntityRepository, EntityManager } from '@mikro-orm/core';
import { OrderEntity, OrderStatus } from '../entities/order.entity';

@Injectable()
export class OrderRepository {
  constructor(
    @InjectRepository(OrderEntity)
    private readonly repository: EntityRepository<OrderEntity>,
    @InjectEntityManager('default')
    private readonly em: EntityManager,
  ) {}

  async create(order: OrderEntity): Promise<OrderEntity> {
    this.em.persist(order);
    await this.em.flush();
    return order;
  }

  async findOne(id: string): Promise<OrderEntity | null> {
    return this.repository.findOne({ id });
  }

  async findByCustomerId(
    customerId: string,
    cursor?: string,
    limit: number = 20,
  ): Promise<OrderEntity[]> {
    const where: Record<string, unknown> = { customer_id: customerId };

    if (cursor) {
      where.created_at = { $lt: new Date(cursor) };
    }

    return this.repository.find(where, {
      limit,
      orderBy: { created_at: 'DESC' },
    });
  }

  async findByIdempotencyKey(idempotencyKey: string): Promise<OrderEntity | null> {
    return this.repository.findOne({ idempotency_key: idempotencyKey });
  }

  async findByStatus(status: OrderStatus, limit: number = 100): Promise<OrderEntity[]> {
    return this.repository.find({ status }, { limit, orderBy: { created_at: 'DESC' } });
  }

  /**
   * Find Orders With Filters
   *
   * Supports admin/partner listing with multiple filters and sorting.
   */
  async findWithFilters(
    filters: {
      status?: OrderStatus;
      vendor_id?: string;
      type?: string;
      date_from?: Date;
      date_to?: Date;
    },
    options: {
      cursor?: string;
      limit: number;
      sort_by?: string;
      sort_order?: 'ASC' | 'DESC';
    },
  ): Promise<OrderEntity[]> {
    const where: Record<string, unknown> = {};

    if (filters.status) {
      where.status = filters.status;
    }

    if (filters.vendor_id) {
      where.vendor_id = filters.vendor_id;
    }

    if (filters.type) {
      where.type = filters.type;
    }

    if (filters.date_from || filters.date_to) {
      where.created_at = {};
      if (filters.date_from) {
        where.created_at = { ...(where.created_at as Record<string, unknown>), $gte: filters.date_from };
      }
      if (filters.date_to) {
        where.created_at = { ...(where.created_at as Record<string, unknown>), $lte: filters.date_to };
      }
    }

    if (options.cursor) {
      const cursorDate = new Date(options.cursor);
      if (options.sort_order === 'ASC') {
        where.created_at = { ...(where.created_at as Record<string, unknown>), $gt: cursorDate };
      } else {
        where.created_at = { ...(where.created_at as Record<string, unknown>), $lt: cursorDate };
      }
    }

    const orderBy: Record<string, 'ASC' | 'DESC'> = {};
    orderBy[options.sort_by || 'created_at'] = options.sort_order || 'DESC';

    return this.repository.find(where, {
      limit: options.limit,
      orderBy,
    });
  }
}
