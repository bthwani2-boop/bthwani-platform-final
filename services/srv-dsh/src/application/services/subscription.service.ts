import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  UserSubscriptionRepository
} from '../../../infrastructure/repositories';
import {
  UserSubscription,
  SubscriptionTier,
  SubscriptionStatus,
  SubscriptionSource
} from '../../../infrastructure/entities/user-subscription.entity';

export interface SubscriptionPlan {
  tier: SubscriptionTier;
  name: string;
  price: number;
  currency: string;
  durationMonths: number;
  features: string[];
  isPopular?: boolean;
}

export interface SubscriptionUpgradePreview {
  currentTier: SubscriptionTier;
  newTier: SubscriptionTier;
  priceDifference: number;
  proratedAmount: number;
  effectiveDate: Date;
  featuresGained: string[];
  featuresLost: string[];
}

@Injectable()
export class SubscriptionService {
  constructor(
    private readonly subscriptionRepository: UserSubscriptionRepository,
    private readonly configService: ConfigService,
  ) {}

  async getUserSubscription(userId: string): Promise<UserSubscription | null> {
    return this.subscriptionRepository.findActiveByUserId(userId);
  }

  async getSubscriptionPlans(): Promise<SubscriptionPlan[]> {
    // This would typically come from a database or configuration
    return [
      {
        tier: SubscriptionTier.BASIC,
        name: 'Basic',
        price: 0,
        currency: 'YER',
        durationMonths: 0, // Unlimited
        features: [
          'Standard delivery rates',
          'Basic customer support',
          'Limited coupon usage',
          'Standard points earning',
        ],
      },
      {
        tier: SubscriptionTier.PRO,
        name: 'Pro',
        price: this.configService.get<number>('DSH_SUB_PRO_PRICE', 5000),
        currency: 'YER',
        durationMonths: 1,
        features: [
          `${this.configService.get<number>('VAR_DSH_SUB_PRO_DELIVERY_DISCOUNT_PCT', 30)}% delivery discount`,
          'Priority order routing',
          `${this.configService.get<number>('VAR_DSH_SUB_PRO_POINTS_MULTIPLIER', 1.5)}x points earning`,
          'Exclusive coupons',
          'Extended coupon limits',
          'Premium support',
        ],
        isPopular: true,
      },
      {
        tier: SubscriptionTier.FAMILY,
        name: 'Family',
        price: this.configService.get<number>('DSH_SUB_FAMILY_PRICE', 8000),
        currency: 'YER',
        durationMonths: 1,
        features: [
          `${this.configService.get<number>('VAR_DSH_SUB_FAMILY_DELIVERY_DISCOUNT_PCT', 25)}% delivery discount`,
          'Up to 10 family members',
          'Shared or individual points',
          'Family-exclusive offers',
          'Bulk ordering discounts',
          'Family support priority',
        ],
      },
    ];
  }

  async upgradeSubscription(
    userId: string,
    newTier: SubscriptionTier,
    paymentMethod?: string,
  ): Promise<UserSubscription> {
    const currentSubscription = await this.subscriptionRepository.findActiveByUserId(userId);

    // Validate upgrade
    if (currentSubscription?.tier === newTier) {
      throw new BadRequestException('User is already on this subscription tier');
    }

    if (newTier === SubscriptionTier.BASIC) {
      throw new BadRequestException('Cannot upgrade to basic tier');
    }

    // Cancel current subscription if exists
    if (currentSubscription) {
      await this.subscriptionRepository.update(currentSubscription.id, {
        status: SubscriptionStatus.CANCELLED,
      });
    }

    // Create new subscription
    const subscriptionData: Partial<UserSubscription> = {
      userId,
      tier: newTier,
      status: SubscriptionStatus.ACTIVE,
      source: SubscriptionSource.PAID,
      startedAt: new Date(),
    };

    // Set expiration based on tier
    if (newTier !== SubscriptionTier.BASIC) {
      const durationMonths = newTier === SubscriptionTier.PRO ? 1 : 1; // Could be configurable
      const expiresAt = new Date();
      expiresAt.setMonth(expiresAt.getMonth() + durationMonths);
      subscriptionData.expiresAt = expiresAt;
    }

    return this.subscriptionRepository.create(subscriptionData);
  }

  async downgradeSubscription(userId: string): Promise<UserSubscription> {
    const currentSubscription = await this.subscriptionRepository.findActiveByUserId(userId);

    if (!currentSubscription) {
      throw new NotFoundException('No active subscription found');
    }

    if (currentSubscription.tier === SubscriptionTier.BASIC) {
      throw new BadRequestException('Cannot downgrade from basic tier');
    }

    // Cancel current subscription
    await this.subscriptionRepository.update(currentSubscription.id, {
      status: SubscriptionStatus.CANCELLED,
    });

    // Create basic subscription
    return this.subscriptionRepository.create({
      userId,
      tier: SubscriptionTier.BASIC,
      status: SubscriptionStatus.ACTIVE,
      source: SubscriptionSource.MANUAL,
      startedAt: new Date(),
    });
  }

  async cancelSubscription(userId: string): Promise<void> {
    const currentSubscription = await this.subscriptionRepository.findActiveByUserId(userId);

    if (!currentSubscription) {
      throw new NotFoundException('No active subscription found');
    }

    await this.subscriptionRepository.update(currentSubscription.id, {
      status: SubscriptionStatus.CANCELLED,
    });
  }

  async previewUpgrade(
    userId: string,
    newTier: SubscriptionTier,
  ): Promise<SubscriptionUpgradePreview> {
    const currentSubscription = await this.subscriptionRepository.findActiveByUserId(userId);

    const plans = await this.getSubscriptionPlans();
    const currentPlan = plans.find(p => p.tier === (currentSubscription?.tier || SubscriptionTier.BASIC));
    const newPlan = plans.find(p => p.tier === newTier);

    if (!newPlan) {
      throw new BadRequestException('Invalid subscription tier');
    }

    const priceDifference = newPlan.price - (currentPlan?.price || 0);

    // Simple prorated calculation (could be more complex)
    let proratedAmount = newPlan.price;
    if (currentSubscription?.expiresAt) {
      const daysRemaining = Math.max(0,
        Math.ceil((currentSubscription.expiresAt.getTime() - Date.now()) / (1000 * 60 * 60 * 24))
      );
      const totalDays = newPlan.durationMonths * 30; // Approximate
      proratedAmount = (newPlan.price * daysRemaining) / totalDays;
    }

    return {
      currentTier: currentSubscription?.tier || SubscriptionTier.BASIC,
      newTier,
      priceDifference,
      proratedAmount: Math.max(0, proratedAmount),
      effectiveDate: new Date(),
      featuresGained: newPlan.features,
      featuresLost: currentPlan?.features || [],
    };
  }

  async getSubscriptionHistory(userId: string): Promise<UserSubscription[]> {
    return this.subscriptionRepository.findByUserId(userId);
  }

  async checkSubscriptionExpiry(): Promise<void> {
    // Move expired subscriptions to grace period
    await this.subscriptionRepository.moveToGracePeriod();

    // Deactivate grace period expired subscriptions
    await this.subscriptionRepository.deactivateExpiredSubscriptions();
  }

  async getSubscriptionStats(): Promise<any> {
    return this.subscriptionRepository.getSubscriptionStats();
  }

  // Helper methods
  getDeliveryDiscount(tier: SubscriptionTier): number {
    switch (tier) {
      case SubscriptionTier.PRO:
        return this.configService.get<number>('VAR_DSH_SUB_PRO_DELIVERY_DISCOUNT_PCT', 30);
      case SubscriptionTier.FAMILY:
        return this.configService.get<number>('VAR_DSH_SUB_FAMILY_DELIVERY_DISCOUNT_PCT', 25);
      default:
        return 0;
    }
  }

  getPointsMultiplier(tier: SubscriptionTier): number {
    switch (tier) {
      case SubscriptionTier.PRO:
        return this.configService.get<number>('VAR_DSH_SUB_PRO_POINTS_MULTIPLIER', 1.5);
      case SubscriptionTier.FAMILY:
        return this.configService.get<number>('VAR_DSH_SUB_FAMILY_POINTS_MULTIPLIER', 1.25);
      default:
        return this.configService.get<number>('VAR_DSH_SUB_USER_BASIC_POINTS_MULTIPLIER', 1.0);
    }
  }

  canUseExclusiveCoupons(tier: SubscriptionTier): boolean {
    return tier === SubscriptionTier.PRO || tier === SubscriptionTier.FAMILY;
  }

  getMaxFreeDeliveries(tier: SubscriptionTier): number {
    switch (tier) {
      case SubscriptionTier.PRO:
        return this.configService.get<number>('VAR_DSH_SUB_PRO_MAX_FREE_DELIVERIES_MONTHLY', 3);
      case SubscriptionTier.FAMILY:
        return this.configService.get<number>('VAR_DSH_SUB_FAMILY_MAX_FREE_DELIVERIES_MONTHLY', 5);
      default:
        return 0;
    }
  }
}
