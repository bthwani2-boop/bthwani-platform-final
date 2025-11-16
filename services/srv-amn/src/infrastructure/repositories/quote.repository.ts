import { Injectable } from '@nestjs/common';
import { InjectRepository, InjectEntityManager } from '@mikro-orm/nestjs';
import { EntityRepository, EntityManager } from '@mikro-orm/core';
import { QuoteEntity } from '../entities/quote.entity';

@Injectable()
export class QuoteRepository {
  constructor(
    @InjectRepository(QuoteEntity)
    private readonly repository: EntityRepository<QuoteEntity>,
    @InjectEntityManager('default')
    private readonly em: EntityManager,
  ) {}

  async create(quote: QuoteEntity): Promise<QuoteEntity> {
    this.em.persist(quote);
    await this.em.flush();
    return quote;
  }

  async findOne(id: string): Promise<QuoteEntity | null> {
    return this.repository.findOne({ id });
  }

  async findByIdempotencyKey(idempotencyKey: string): Promise<QuoteEntity | null> {
    return this.repository.findOne({ idempotency_key: idempotencyKey });
  }
}

