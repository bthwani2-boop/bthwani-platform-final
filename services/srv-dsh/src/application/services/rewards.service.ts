import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { UserRewardsRepository, UserSubscriptionRepository, FamilyAccountRepository } from '../../../infrastructure/repositories';
import { UserReward, RewardTransactionType, RewardTransactionSource } from '../../../infrastructure/entities/user-rewards.entity';
import { SubscriptionTier } from '../../../infrastructure/entities/user-subscription.entity';

@Injectable()
export class RewardsService {
  constructor(
    private readonly rewardsRepository: UserRewardsRepository,
    private readonly subscriptionRepository: UserSubscriptionRepository,
    private readonly familyAccountRepository: FamilyAccountRepository,
    private readonly configService: ConfigService,
  ) {}

  async getUserRewardsBalance(userId: string): Promise<{
    personalBalance: number;
    familyBalance?: number;
    totalAvailable: number;
  }> {
    const personalBalance = await this.rewardsRepository.getUserBalance(userId);

    // Check if user has family subscription
    const userSubscription = await this.subscriptionRepository.findActiveByUserId(userId);
    let familyBalance = 0;

    if (userSubscription?.familyId) {
      familyBalance = await this.rewardsRepository.getFamilyBalance(userSubscription.familyId);
    }

    return {
      personalBalance,
      familyBalance: userSubscription?.familyId ? familyBalance : undefined,
      totalAvailable: personalBalance + familyBalance,
    };
  }

  async getUserRewardsHistory(userId: string, limit: number = 20, offset: number = 0): Promise<UserReward[]> {
    return this.rewardsRepository.findByUserId(userId, limit, offset);
  }

  async earnPoints(
    userId: string,
    orderId: string,
    orderTotal: number,
    source: RewardTransactionSource = RewardTransactionSource.ORDER_COMPLETION,
  ): Promise<UserReward[]> {
    const rewards: Partial<UserReward>[] = [];

    // Get user subscription for multiplier
    const subscription = await this.subscriptionRepository.findActiveByUserId(userId);
    const tier = subscription?.tier || SubscriptionTier.BASIC;

    // Calculate points earned
    const basePointsPer1000YER = this.configService.get<number>('VAR_DSH_REWARDS_POINTS_PER_1000_YER', 10);
    const basePoints = Math.floor((orderTotal / 1000) * basePointsPer1000YER);

    // Apply multiplier
    let multiplier = 1.0;
    if (tier === SubscriptionTier.PRO) {
      multiplier = this.configService.get<number>('VAR_DSH_SUB_PRO_POINTS_MULTIPLIER', 1.5);
    } else if (tier === SubscriptionTier.FAMILY) {
      multiplier = this.configService.get<number>('VAR_DSH_SUB_FAMILY_POINTS_MULTIPLIER', 1.25);
    }

    const pointsEarned = Math.floor(basePoints * multiplier);

    if (pointsEarned > 0) {
      // Check if family points should be shared
      let familyId: string | undefined;
      if (subscription?.familyId) {
        const family = await this.familyAccountRepository.findById(subscription.familyId);
        if (family?.hasSharedPoints) {
          familyId = subscription.familyId;
          // Add points to family balance
          await this.familyAccountRepository.addPoints(familyId, pointsEarned);
        }
      }

      // Create reward transaction
      const reward = await this.rewardsRepository.create({
        userId,
        familyId,
        orderId,
        transactionType: RewardTransactionType.EARNED,
        source,
        points: pointsEarned,
        balanceBefore: await this.rewardsRepository.getUserBalance(userId),
        balanceAfter: (await this.rewardsRepository.getUserBalance(userId)) + pointsEarned,
        description: `Points earned from order ${orderId}`,
        metadata: {
          orderTotal,
          tier,
          multiplier,
          basePoints,
        },
      });

      rewards.push(reward);
    }

    return rewards;
  }

  async redeemPoints(
    userId: string,
    pointsToRedeem: number,
    orderId?: string,
  ): Promise<UserReward> {
    const currentBalance = await this.rewardsRepository.getUserBalance(userId);

    if (currentBalance < pointsToRedeem) {
      throw new BadRequestException('Insufficient points balance');
    }

    // Get subscription for limits
    const subscription = await this.subscriptionRepository.findActiveByUserId(userId);
    const tier = subscription?.tier || SubscriptionTier.BASIC;

    // Check redemption limits
    const maxPctPerOrder = this.getMaxRedemptionPercentage(tier);
    // Note: Order total would need to be passed or retrieved
    // For now, we'll assume the check is done at order level

    // Create redemption transaction
    const reward = await this.rewardsRepository.create({
      userId,
      orderId,
      transactionType: RewardTransactionType.REDEEMED,
      source: RewardTransactionSource.ORDER_COMPLETION,
      points: -pointsToRedeem, // Negative for redemption
      balanceBefore: currentBalance,
      balanceAfter: currentBalance - pointsToRedeem,
      description: `Points redeemed for order ${orderId || 'discount'}`,
      metadata: {
        tier,
        redemptionPercentage: maxPctPerOrder,
      },
    });

    return reward;
  }

  async redeemFamilyPoints(
    userId: string,
    familyId: string,
    pointsToRedeem: number,
    orderId?: string,
  ): Promise<UserReward> {
    // Verify user has access to family
    const subscription = await this.subscriptionRepository.findActiveByUserId(userId);
    if (!subscription?.familyId || subscription.familyId !== familyId) {
      throw new BadRequestException('User does not have access to this family account');
    }

    const family = await this.familyAccountRepository.findById(familyId);
    if (!family?.hasSharedPoints) {
      throw new BadRequestException('Family does not have shared points enabled');
    }

    if (family.pointsBalance < pointsToRedeem) {
      throw new BadRequestException('Insufficient family points balance');
    }

    // Deduct from family balance
    await this.familyAccountRepository.deductPoints(familyId, pointsToRedeem);

    // Create family redemption transaction
    const reward = await this.rewardsRepository.create({
      userId,
      familyId,
      orderId,
      transactionType: RewardTransactionType.REDEEMED,
      source: RewardTransactionSource.ORDER_COMPLETION,
      points: -pointsToRedeem,
      balanceBefore: family.pointsBalance,
      balanceAfter: family.pointsBalance - pointsToRedeem,
      description: `Family points redeemed for order ${orderId || 'discount'}`,
      metadata: {
        familyName: family.familyName,
        redemptionType: 'family_shared',
      },
    });

    return reward;
  }

  async getExpiringPoints(userId: string, days: number = 30): Promise<UserReward[]> {
    return this.rewardsRepository.getExpiringPoints(userId, days);
  }

  async expireOldPoints(): Promise<number> {
    return this.rewardsRepository.expirePoints();
  }

  async getRewardsStats(userId: string): Promise<any> {
    return this.rewardsRepository.getRewardsStats(userId);
  }

  async getGlobalRewardsStats(): Promise<any> {
    return this.rewardsRepository.getGlobalRewardsStats();
  }

  // Helper methods
  private getMaxRedemptionPercentage(tier: SubscriptionTier): number {
    switch (tier) {
      case SubscriptionTier.PRO:
      case SubscriptionTier.FAMILY:
        return 100; // No limit for premium users
      default:
        return this.configService.get<number>('VAR_DSH_BASIC_POINTS_MAX_PCT_PER_ORDER', 20);
    }
  }

  getPointsValueInYER(points: number): number {
    // Points are typically worth 100 YER per point, but could be configurable
    const yerPerPoint = this.configService.get<number>('VAR_DSH_REWARDS_YER_PER_POINT', 100);
    return points * yerPerPoint;
  }

  getPointsForYERAmmount(amount: number, tier: SubscriptionTier = SubscriptionTier.BASIC): number {
    const basePoints = Math.floor(amount / this.configService.get<number>('VAR_DSH_REWARDS_POINTS_PER_1000_YER', 10));

    let multiplier = 1.0;
    if (tier === SubscriptionTier.PRO) {
      multiplier = this.configService.get<number>('VAR_DSH_SUB_PRO_POINTS_MULTIPLIER', 1.5);
    } else if (tier === SubscriptionTier.FAMILY) {
      multiplier = this.configService.get<number>('VAR_DSH_SUB_FAMILY_POINTS_MULTIPLIER', 1.25);
    }

    return Math.floor(basePoints * multiplier);
  }

  canRedeemPoints(tier: SubscriptionTier, pointsToRedeem: number, orderTotal: number): boolean {
    const maxPct = this.getMaxRedemptionPercentage(tier);
    const maxPointsValue = (orderTotal * maxPct) / 100;
    const pointsValue = this.getPointsValueInYER(pointsToRedeem);

    return pointsValue <= maxPointsValue;
  }
}
