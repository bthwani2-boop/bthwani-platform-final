import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, MoreThanOrEqual } from 'typeorm';
import { CaptainTier, CaptainTier as CaptainTierEntity, CaptainTierChangeReason } from '../entities/captain-tier.entity';

@Injectable()
export class CaptainTierRepository {
  constructor(
    @InjectRepository(CaptainTierEntity)
    private readonly repository: Repository<CaptainTierEntity>,
  ) {}

  async findByCaptainId(captainId: string): Promise<CaptainTierEntity | null> {
    return this.repository.findOne({
      where: { captainId },
    });
  }

  async findActiveByCaptainId(captainId: string): Promise<CaptainTierEntity | null> {
    return this.repository.findOne({
      where: { captainId, isActive: true },
    });
  }

  async create(tier: Partial<CaptainTierEntity>): Promise<CaptainTierEntity> {
    const entity = this.repository.create(tier);
    return this.repository.save(entity);
  }

  async updateTier(
    captainId: string,
    newTier: CaptainTier,
    changeReason: CaptainTierChangeReason,
    changeNotes?: string,
  ): Promise<CaptainTierEntity> {
    const tier = await this.findActiveByCaptainId(captainId);
    if (!tier) {
      throw new Error(`No active tier found for captain ${captainId}`);
    }

    tier.tier = newTier;
    tier.tierUpdatedAt = new Date();
    tier.lastChangeReason = changeReason;
    if (changeNotes) {
      tier.changeNotes = changeNotes;
    }

    return this.repository.save(tier);
  }

  async updatePerformanceMetrics(
    captainId: string,
    metrics: {
      currentRating?: number;
      completedOrders30d?: number;
      acceptanceRate30d?: number;
      onTimeDeliveryRate30d?: number;
      violationsCount30d?: number;
      performanceMetrics?: any;
      tierRequirementsCheck?: any;
    },
  ): Promise<CaptainTierEntity> {
    const tier = await this.findActiveByCaptainId(captainId);
    if (!tier) {
      throw new Error(`No active tier found for captain ${captainId}`);
    }

    Object.assign(tier, metrics);
    return this.repository.save(tier);
  }

  async findGoldTierCaptains(limit?: number): Promise<CaptainTierEntity[]> {
    const query = this.repository
      .createQueryBuilder('tier')
      .where('tier.tier = :tier', { tier: CaptainTier.GOLD })
      .andWhere('tier.is_active = true')
      .orderBy('tier.current_rating', 'DESC')
      .addOrderBy('tier.completed_orders_30d', 'DESC');

    if (limit) {
      query.limit(limit);
    }

    return query.getMany();
  }

  async findSilverTierCaptains(limit?: number): Promise<CaptainTierEntity[]> {
    const query = this.repository
      .createQueryBuilder('tier')
      .where('tier.tier = :tier', { tier: CaptainTier.SILVER })
      .andWhere('tier.is_active = true')
      .orderBy('tier.current_rating', 'DESC')
      .addOrderBy('tier.completed_orders_30d', 'DESC');

    if (limit) {
      query.limit(limit);
    }

    return query.getMany();
  }

  async findEligibleForGoldUpgrade(): Promise<CaptainTierEntity[]> {
    return this.repository
      .createQueryBuilder('tier')
      .where('tier.tier = :currentTier', { currentTier: CaptainTier.SILVER })
      .andWhere('tier.is_active = true')
      .andWhere('tier.completed_orders_30d >= 120')
      .andWhere('tier.current_rating >= 4.7')
      .andWhere('tier.acceptance_rate_30d >= 0.85')
      .andWhere('tier.on_time_delivery_rate_30d >= 0.9')
      .andWhere('tier.violations_count_30d <= 2')
      .getMany();
  }

  async findShouldDowngradeToSilver(): Promise<CaptainTierEntity[]> {
    return this.repository
      .createQueryBuilder('tier')
      .where('tier.tier = :currentTier', { currentTier: CaptainTier.GOLD })
      .andWhere('tier.is_active = true')
      .andWhere(
        '(tier.completed_orders_30d < 100 OR ' +
        'tier.current_rating < 4.5 OR ' +
        'tier.violations_count_30d > 3 OR ' +
        'tier.acceptance_rate_30d < 0.8 OR ' +
        'tier.on_time_delivery_rate_30d < 0.85)'
      )
      .getMany();
  }

  async getTierStatistics(): Promise<{
    totalCaptains: number;
    goldCaptains: number;
    silverCaptains: number;
    averageRating: number;
    topPerformers: number;
  }> {
    const [
      totalResult,
      goldResult,
      silverResult,
      avgRatingResult,
      topPerformersResult,
    ] = await Promise.all([
      this.repository.count({ where: { isActive: true } }),
      this.repository.count({ where: { tier: CaptainTier.GOLD, isActive: true } }),
      this.repository.count({ where: { tier: CaptainTier.SILVER, isActive: true } }),
      this.repository
        .createQueryBuilder('tier')
        .select('AVG(tier.current_rating)', 'avg')
        .where('tier.is_active = true')
        .getRawOne(),
      this.repository
        .createQueryBuilder('tier')
        .where('tier.is_active = true')
        .andWhere('tier.current_rating >= 4.8')
        .andWhere('tier.completed_orders_30d >= 100')
        .getCount(),
    ]);

    return {
      totalCaptains: totalResult,
      goldCaptains: goldResult,
      silverCaptains: silverResult,
      averageRating: parseFloat(avgRatingResult?.avg || '0'),
      topPerformers: topPerformersResult,
    };
  }

  async deactivateCaptainTier(captainId: string): Promise<void> {
    await this.repository.update(
      { captainId },
      { isActive: false },
    );
  }

  async findTiersUpdatedBefore(date: Date): Promise<CaptainTierEntity[]> {
    return this.repository.find({
      where: {
        tierUpdatedAt: MoreThanOrEqual(date),
        isActive: true,
      },
    });
  }

  async bulkUpdatePerformanceMetrics(updates: Array<{
    captainId: string;
    metrics: Partial<CaptainTierEntity>;
  }>): Promise<void> {
    const updatePromises = updates.map(({ captainId, metrics }) =>
      this.repository.update({ captainId }, metrics)
    );

    await Promise.all(updatePromises);
  }
}
