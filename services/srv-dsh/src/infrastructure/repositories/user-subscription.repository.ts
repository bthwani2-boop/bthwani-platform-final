import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { UserSubscription, SubscriptionTier, SubscriptionStatus, SubscriptionSource } from '../entities/user-subscription.entity';

@Injectable()
export class UserSubscriptionRepository {
  constructor(
    @InjectRepository(UserSubscription)
    private readonly repository: Repository<UserSubscription>,
  ) {}

  async findByUserId(userId: string): Promise<UserSubscription | null> {
    return this.repository.findOne({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
  }

  async findActiveByUserId(userId: string): Promise<UserSubscription | null> {
    return this.repository.findOne({
      where: {
        userId,
        status: SubscriptionStatus.ACTIVE,
      },
      order: { createdAt: 'DESC' },
    });
  }

  async create(subscription: Partial<UserSubscription>): Promise<UserSubscription> {
    const entity = this.repository.create(subscription);
    return this.repository.save(entity);
  }

  async update(id: string, updates: Partial<UserSubscription>): Promise<UserSubscription> {
    await this.repository.update(id, updates);
    const updated = await this.repository.findOne({ where: { id } });
    if (!updated) {
      throw new Error(`UserSubscription with id ${id} not found`);
    }
    return updated;
  }

  async findById(id: string): Promise<UserSubscription | null> {
    return this.repository.findOne({ where: { id } });
  }

  async findByFamilyId(familyId: string): Promise<UserSubscription[]> {
    return this.repository.find({
      where: { familyId },
      order: { createdAt: 'ASC' },
    });
  }

  async findExpiredSubscriptions(): Promise<UserSubscription[]> {
    const now = new Date();
    return this.repository
      .createQueryBuilder('subscription')
      .where('subscription.status = :status', { status: SubscriptionStatus.ACTIVE })
      .andWhere('subscription.expires_at IS NOT NULL')
      .andWhere('subscription.expires_at <= :now', { now })
      .getMany();
  }

  async findExpiringSoonSubscriptions(days: number = 7): Promise<UserSubscription[]> {
    const now = new Date();
    const futureDate = new Date();
    futureDate.setDate(now.getDate() + days);

    return this.repository
      .createQueryBuilder('subscription')
      .where('subscription.status = :status', { status: SubscriptionStatus.ACTIVE })
      .andWhere('subscription.expires_at IS NOT NULL')
      .andWhere('subscription.expires_at BETWEEN :now AND :futureDate', { now, futureDate })
      .getMany();
  }

  async countByTier(tier: SubscriptionTier): Promise<number> {
    return this.repository.count({
      where: { tier, status: SubscriptionStatus.ACTIVE },
    });
  }

  async countByStatus(status: SubscriptionStatus): Promise<number> {
    return this.repository.count({
      where: { status },
    });
  }

  async getSubscriptionStats(): Promise<{
    total: number;
    byTier: Record<SubscriptionTier, number>;
    byStatus: Record<SubscriptionStatus, number>;
  }> {
    const [total, basicCount, proCount, familyCount, activeCount, expiredCount, cancelledCount, trialCount, graceCount] = await Promise.all([
      this.repository.count(),
      this.countByTier(SubscriptionTier.BASIC),
      this.countByTier(SubscriptionTier.PRO),
      this.countByTier(SubscriptionTier.FAMILY),
      this.countByStatus(SubscriptionStatus.ACTIVE),
      this.countByStatus(SubscriptionStatus.EXPIRED),
      this.countByStatus(SubscriptionStatus.CANCELLED),
      this.countByStatus(SubscriptionStatus.TRIAL),
      this.countByStatus(SubscriptionStatus.GRACE_PERIOD),
    ]);

    return {
      total,
      byTier: {
        [SubscriptionTier.BASIC]: basicCount,
        [SubscriptionTier.PRO]: proCount,
        [SubscriptionTier.FAMILY]: familyCount,
      },
      byStatus: {
        [SubscriptionStatus.ACTIVE]: activeCount,
        [SubscriptionStatus.EXPIRED]: expiredCount,
        [SubscriptionStatus.CANCELLED]: cancelledCount,
        [SubscriptionStatus.TRIAL]: trialCount,
        [SubscriptionStatus.GRACE_PERIOD]: graceCount,
      },
    };
  }

  async deactivateExpiredSubscriptions(): Promise<number> {
    const now = new Date();
    const result = await this.repository
      .createQueryBuilder()
      .update(UserSubscription)
      .set({ status: SubscriptionStatus.EXPIRED })
      .where('status = :activeStatus', { activeStatus: SubscriptionStatus.ACTIVE })
      .andWhere('expires_at IS NOT NULL')
      .andWhere('expires_at <= :now', { now })
      .execute();

    return result.affected || 0;
  }

  async moveToGracePeriod(): Promise<number> {
    const now = new Date();
    const gracePeriodDays = 7; // This should come from config
    const graceEndDate = new Date();
    graceEndDate.setDate(now.getDate() + gracePeriodDays);

    const result = await this.repository
      .createQueryBuilder()
      .update(UserSubscription)
      .set({
        status: SubscriptionStatus.GRACE_PERIOD,
        gracePeriodEndsAt: graceEndDate
      })
      .where('status = :activeStatus', { activeStatus: SubscriptionStatus.ACTIVE })
      .andWhere('expires_at IS NOT NULL')
      .andWhere('expires_at <= :now', { now })
      .execute();

    return result.affected || 0;
  }
}
