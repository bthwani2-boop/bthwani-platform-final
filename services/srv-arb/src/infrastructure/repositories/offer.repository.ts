import { Injectable } from '@nestjs/common';
import { InjectRepository, InjectEntityManager } from '@mikro-orm/nestjs';
import { EntityRepository, EntityManager } from '@mikro-orm/core';
import { OfferEntity, OfferStatus } from '../entities/offer.entity';
import { OfferSortOption } from '../../interfaces/dto/offers/search-offers.dto';

@Injectable()
export class OfferRepository {
  constructor(
    @InjectRepository(OfferEntity)
    private readonly repository: EntityRepository<OfferEntity>,
    @InjectEntityManager('default')
    private readonly em: EntityManager,
  ) {}

  async create(offer: OfferEntity): Promise<OfferEntity> {
    this.em.persist(offer);
    await this.em.flush();
    return offer;
  }

  async findOne(id: string): Promise<OfferEntity | null> {
    return this.repository.findOne({ id });
  }

  async findByIdempotencyKey(idempotencyKey: string): Promise<OfferEntity | null> {
    return this.repository.findOne({ idempotency_key: idempotencyKey });
  }

  async search(options?: {
    partner_id?: string;
    category_id?: string;
    subcategory_id?: string;
    region_code?: string;
    status?: OfferStatus;
    q?: string;
    min_price?: number;
    max_price?: number;
    sort?: OfferSortOption;
    cursor?: string;
    limit?: number;
  }): Promise<OfferEntity[]> {
    const where: Record<string, unknown> = {};
    if (options?.partner_id) {
      where.partner_id = options.partner_id;
    }
    if (options?.category_id) {
      where.category_id = options.category_id;
    }
    if (options?.subcategory_id) {
      where.subcategory_id = options.subcategory_id;
    }
    if (options?.region_code) {
      where.region_code = options.region_code;
    }
    if (options?.status) {
      where.status = options.status;
    }
    if (options?.cursor) {
      where.created_at = { $lt: new Date(options.cursor) };
    }

    let orderBy: Record<string, 'ASC' | 'DESC'> = { created_at: 'DESC' };
    if (options?.sort) {
      switch (options.sort) {
        case OfferSortOption.CREATED_DESC:
          orderBy = { created_at: 'DESC' };
          break;
        default:
          orderBy = { created_at: 'DESC' };
          break;
      }
    }

    const entities = await this.repository.find(where, {
      orderBy,
      ...(options?.limit !== undefined && { limit: options.limit * 2 }),
    });

    let filtered = entities;

    if (options?.q) {
      const queryLower = options.q.toLowerCase();
      filtered = filtered.filter(
        (offer) =>
          offer.title_ar?.toLowerCase().includes(queryLower) ||
          offer.title_en?.toLowerCase().includes(queryLower) ||
          offer.description_ar?.toLowerCase().includes(queryLower) ||
          offer.description_en?.toLowerCase().includes(queryLower),
      );
    }

    if (options?.min_price !== undefined || options?.max_price !== undefined) {
      filtered = filtered.filter((offer) => {
        const priceAmount = parseInt(offer.price.amount, 10);
        if (options?.min_price !== undefined && priceAmount < options.min_price) {
          return false;
        }
        if (options?.max_price !== undefined && priceAmount > options.max_price) {
          return false;
        }
        return true;
      });
    }

    if (options?.sort === OfferSortOption.PRICE_ASC || options?.sort === OfferSortOption.PRICE_DESC) {
      filtered.sort((a, b) => {
        const priceA = parseInt(a.price.amount, 10);
        const priceB = parseInt(b.price.amount, 10);
        if (options.sort === OfferSortOption.PRICE_ASC) {
          return priceA - priceB;
        } else {
          return priceB - priceA;
        }
      });
    }

    if (options?.limit !== undefined) {
      return filtered.slice(0, options.limit);
    }

    return filtered;
  }

  async findByPartner(
    partnerId: string,
    options?: {
      status?: OfferStatus;
      cursor?: string;
      limit?: number;
    },
  ): Promise<OfferEntity[]> {
    const where: Record<string, unknown> = { partner_id: partnerId };
    if (options?.status) {
      where.status = options.status;
    }
    if (options?.cursor) {
      where.created_at = { $lt: new Date(options.cursor) };
    }

    return this.repository.find(where, {
      orderBy: { created_at: 'DESC' },
      ...(options?.limit !== undefined && { limit: options.limit }),
    });
  }

  async update(offer: OfferEntity): Promise<OfferEntity> {
    await this.em.flush();
    return offer;
  }

  async countByStatus(status: OfferStatus): Promise<number> {
    return this.repository.count({ status });
  }
}
