import { EntityRepository, EntityManager } from '@mikro-orm/core';
import { Injectable } from '@nestjs/common';
import { SubscriptionEntity, SubscriptionStatus } from '../entities/subscription.entity';

@Injectable()
export class SubscriptionRepository extends EntityRepository<SubscriptionEntity> {
  constructor(em: EntityManager) {
    super(em, SubscriptionEntity);
  }

  async findByPartnerId(partnerId: string): Promise<SubscriptionEntity | null> {
    return this.findOne({ partner_id: partnerId });
  }

  async findActiveByPartnerId(partnerId: string): Promise<SubscriptionEntity | null> {
    return this.findOne({
      partner_id: partnerId,
      status: SubscriptionStatus.ACTIVE,
    });
  }

  async findPendingRenewal(beforeDate: Date): Promise<SubscriptionEntity[]> {
    return this.find({
      status: SubscriptionStatus.ACTIVE,
      auto_renew: true,
      next_billing_date: { $lte: beforeDate },
    });
  }

  async findExpired(beforeDate: Date): Promise<SubscriptionEntity[]> {
    return this.find({
      status: SubscriptionStatus.ACTIVE,
      end_date: { $lte: beforeDate },
    });
  }
}

