import { Injectable } from '@nestjs/common';
import { InjectRepository, InjectEntityManager } from '@mikro-orm/nestjs';
import { EntityRepository, EntityManager } from '@mikro-orm/core';
import { PaymentIntentEntity, PaymentIntentStatus } from '../entities/payment-intent.entity';

@Injectable()
export class PaymentIntentRepository {
  constructor(
    @InjectRepository(PaymentIntentEntity)
    private readonly repository: EntityRepository<PaymentIntentEntity>,
    @InjectEntityManager('default')
    private readonly em: EntityManager,
  ) {}

  async create(intent: PaymentIntentEntity): Promise<PaymentIntentEntity> {
    this.em.persist(intent);
    await this.em.flush();
    return intent;
  }

  async findOne(id: string): Promise<PaymentIntentEntity | null> {
    return this.repository.findOne({ id });
  }

  async findByOrderReference(orderReference: string): Promise<PaymentIntentEntity | null> {
    return this.repository.findOne(
      { order_reference: orderReference },
      { orderBy: { created_at: 'DESC' } },
    );
  }

  async findByCustomer(
    customerId: string,
    options?: { limit?: number },
  ): Promise<PaymentIntentEntity[]> {
    return this.repository.find(
      { customer_id: customerId },
      {
        limit: options?.limit || 50,
        orderBy: { created_at: 'DESC' },
      },
    );
  }

  async updateStatus(
    id: string,
    status: PaymentIntentStatus,
    metadata?: Record<string, unknown>,
  ): Promise<PaymentIntentEntity> {
    const intent = await this.repository.findOneOrFail({ id });
    intent.status = status;
    intent.updated_at = new Date();
    if (metadata) {
      intent.metadata = { ...(intent.metadata || {}), ...metadata };
    }
    await this.em.flush();
    return intent;
  }

  async updateProviderData(
    id: string,
    providerIntentId: string,
    providerResponse: Record<string, unknown>,
    clientSecret?: string,
    nextAction?: { type: string; data?: Record<string, unknown> },
  ): Promise<PaymentIntentEntity> {
    const intent = await this.repository.findOneOrFail({ id });
    intent.provider_intent_id = providerIntentId;
    intent.provider_response = providerResponse;
    if (clientSecret) {
      intent.client_secret = clientSecret;
    }
    if (nextAction) {
      intent.next_action = nextAction;
    }
    intent.updated_at = new Date();
    await this.em.flush();
    return intent;
  }

  async updateCaptureAmount(id: string, deltaAmount: number): Promise<PaymentIntentEntity> {
    const intent = await this.repository.findOneOrFail({ id });
    intent.amount = Number(intent.amount) + deltaAmount;
    intent.updated_at = new Date();
    await this.em.flush();
    return intent;
  }
}
