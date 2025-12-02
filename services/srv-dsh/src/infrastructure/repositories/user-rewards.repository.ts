import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserReward, RewardTransactionType, RewardTransactionSource } from '../entities/user-rewards.entity';

@Injectable()
export class UserRewardsRepository {
  constructor(
    @InjectRepository(UserReward)
    private readonly repository: Repository<UserReward>,
  ) {}

  async findByUserId(userId: string, limit: number = 50, offset: number = 0): Promise<UserReward[]> {
    return this.repository.find({
      where: { userId },
      order: { createdAt: 'DESC' },
      take: limit,
      skip: offset,
    });
  }

  async findByFamilyId(familyId: string, limit: number = 50, offset: number = 0): Promise<UserReward[]> {
    return this.repository.find({
      where: { familyId },
      order: { createdAt: 'DESC' },
      take: limit,
      skip: offset,
    });
  }

  async findByOrderId(orderId: string): Promise<UserReward[]> {
    return this.repository.find({
      where: { orderId },
      order: { createdAt: 'DESC' },
    });
  }

  async create(reward: Partial<UserReward>): Promise<UserReward> {
    const entity = this.repository.create(reward);
    return this.repository.save(entity);
  }

  async getUserBalance(userId: string): Promise<number> {
    const result = await this.repository
      .createQueryBuilder('reward')
      .select('COALESCE(SUM(reward.points), 0)', 'balance')
      .where('reward.user_id = :userId', { userId })
      .andWhere('reward.expires_at IS NULL OR reward.expires_at > :now', { now: new Date() })
      .getRawOne();

    return parseInt(result.balance) || 0;
  }

  async getFamilyBalance(familyId: string): Promise<number> {
    const result = await this.repository
      .createQueryBuilder('reward')
      .select('COALESCE(SUM(reward.points), 0)', 'balance')
      .where('reward.family_id = :familyId', { familyId })
      .andWhere('reward.expires_at IS NULL OR reward.expires_at > :now', { now: new Date() })
      .getRawOne();

    return parseInt(result.balance) || 0;
  }

  async getExpiringPoints(userId: string, days: number = 30): Promise<UserReward[]> {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() + days);

    return this.repository
      .createQueryBuilder('reward')
      .where('reward.user_id = :userId', { userId })
      .andWhere('reward.points > 0')
      .andWhere('reward.expires_at IS NOT NULL')
      .andWhere('reward.expires_at <= :cutoffDate', { cutoffDate })
      .andWhere('reward.expires_at > :now', { now: new Date() })
      .orderBy('reward.expires_at', 'ASC')
      .getMany();
  }

  async getExpiredPoints(userId: string): Promise<UserReward[]> {
    const now = new Date();
    return this.repository
      .createQueryBuilder('reward')
      .where('reward.user_id = :userId', { userId })
      .andWhere('reward.points > 0')
      .andWhere('reward.expires_at IS NOT NULL')
      .andWhere('reward.expires_at <= :now', { now })
      .getMany();
  }

  async expirePoints(): Promise<number> {
    const now = new Date();
    const result = await this.repository
      .createQueryBuilder()
      .update(UserReward)
      .set({
        transactionType: RewardTransactionType.EXPIRED,
        source: RewardTransactionSource.EXPIRY,
        points: () => 'points * -1', // Convert to negative to deduct from balance
      })
      .where('expires_at IS NOT NULL')
      .andWhere('expires_at <= :now', { now })
      .andWhere('points > 0')
      .execute();

    return result.affected || 0;
  }

  async getRewardsStats(userId: string): Promise<{
    totalEarned: number;
    totalRedeemed: number;
    currentBalance: number;
    expiringSoon: number;
    expired: number;
    transactionsCount: number;
  }> {
    const [
      earnedResult,
      redeemedResult,
      currentBalance,
      expiringSoon,
      expired,
      transactionsCount,
    ] = await Promise.all([
      this.repository
        .createQueryBuilder('reward')
        .select('COALESCE(SUM(reward.points), 0)', 'total')
        .where('reward.user_id = :userId', { userId })
        .andWhere('reward.transaction_type = :type', { type: RewardTransactionType.EARNED })
        .getRawOne(),

      this.repository
        .createQueryBuilder('reward')
        .select('COALESCE(SUM(ABS(reward.points)), 0)', 'total')
        .where('reward.user_id = :userId', { userId })
        .andWhere('reward.transaction_type = :type', { type: RewardTransactionType.REDEEMED })
        .getRawOne(),

      this.getUserBalance(userId),

      this.repository
        .createQueryBuilder('reward')
        .select('COALESCE(SUM(reward.points), 0)', 'total')
        .where('reward.user_id = :userId', { userId })
        .andWhere('reward.expires_at IS NOT NULL')
        .andWhere('reward.expires_at <= :cutoffDate', {
          cutoffDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
        })
        .andWhere('reward.expires_at > :now', { now: new Date() })
        .andWhere('reward.points > 0')
        .getRawOne(),

      this.repository
        .createQueryBuilder('reward')
        .select('COALESCE(SUM(reward.points), 0)', 'total')
        .where('reward.user_id = :userId', { userId })
        .andWhere('reward.transaction_type = :type', { type: RewardTransactionType.EXPIRED })
        .getRawOne(),

      this.repository.count({ where: { userId } }),
    ]);

    return {
      totalEarned: parseInt(earnedResult.total) || 0,
      totalRedeemed: parseInt(redeemedResult.total) || 0,
      currentBalance,
      expiringSoon: parseInt(expiringSoon.total) || 0,
      expired: Math.abs(parseInt(expired.total) || 0),
      transactionsCount,
    };
  }

  async getGlobalRewardsStats(): Promise<{
    totalUsersWithPoints: number;
    totalPointsInSystem: number;
    totalEarnedToday: number;
    totalRedeemedToday: number;
    expiringThisMonth: number;
  }> {
    const now = new Date();
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);

    const [
      usersWithPoints,
      totalPoints,
      earnedToday,
      redeemedToday,
      expiringThisMonth,
    ] = await Promise.all([
      this.repository
        .createQueryBuilder('reward')
        .select('COUNT(DISTINCT reward.user_id)', 'count')
        .where('reward.points > 0')
        .andWhere('reward.expires_at IS NULL OR reward.expires_at > :now', { now })
        .getRawOne(),

      this.repository
        .createQueryBuilder('reward')
        .select('COALESCE(SUM(reward.points), 0)', 'total')
        .where('reward.points > 0')
        .andWhere('reward.expires_at IS NULL OR reward.expires_at > :now', { now })
        .getRawOne(),

      this.repository
        .createQueryBuilder('reward')
        .select('COALESCE(SUM(reward.points), 0)', 'total')
        .where('reward.transaction_type = :type', { type: RewardTransactionType.EARNED })
        .andWhere('reward.created_at >= :startOfDay', { startOfDay })
        .getRawOne(),

      this.repository
        .createQueryBuilder('reward')
        .select('COALESCE(SUM(ABS(reward.points)), 0)', 'total')
        .where('reward.transaction_type = :type', { type: RewardTransactionType.REDEEMED })
        .andWhere('reward.created_at >= :startOfDay', { startOfDay })
        .getRawOne(),

      this.repository
        .createQueryBuilder('reward')
        .select('COALESCE(SUM(reward.points), 0)', 'total')
        .where('reward.points > 0')
        .andWhere('reward.expires_at IS NOT NULL')
        .andWhere('reward.expires_at <= :endOfMonth', { endOfMonth })
        .andWhere('reward.expires_at > :now', { now })
        .getRawOne(),
    ]);

    return {
      totalUsersWithPoints: parseInt(usersWithPoints.count) || 0,
      totalPointsInSystem: parseInt(totalPoints.total) || 0,
      totalEarnedToday: parseInt(earnedToday.total) || 0,
      totalRedeemedToday: parseInt(redeemedToday.total) || 0,
      expiringThisMonth: parseInt(expiringThisMonth.total) || 0,
    };
  }

  async bulkCreate(rewards: Partial<UserReward>[]): Promise<UserReward[]> {
    const entities = this.repository.create(rewards);
    return this.repository.save(entities);
  }
}
