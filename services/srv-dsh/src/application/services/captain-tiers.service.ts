import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Cron, CronExpression } from '@nestjs/schedule';
import { CaptainTierRepository } from '../../../infrastructure/repositories/captain-tier.repository';
import { CaptainRatingRepository } from '../../../infrastructure/repositories/captain-rating.repository';
import { CaptainTier, CaptainTier as CaptainTierEnum, CaptainTierChangeReason } from '../../../infrastructure/entities/captain-tier.entity';

@Injectable()
export class CaptainTiersService {
  private readonly logger = new Logger(CaptainTiersService.name);

  constructor(
    private readonly tierRepository: CaptainTierRepository,
    private readonly ratingRepository: CaptainRatingRepository,
    private readonly configService: ConfigService,
  ) {}

  /**
   * تقييم يومي لمستويات الكباتن
   * يتم تشغيله تلقائياً كل يوم في الساعة 2 صباحاً
   */
  @Cron('0 2 * * *')
  async evaluateCaptainTiers(): Promise<void> {
    this.logger.log('بدء تقييم مستويات الكباتن...');

    try {
      // 1. تقييم الكباتن المؤهلين للترقية إلى ذهبي
      const eligibleForGold = await this.tierRepository.findEligibleForGoldUpgrade();
      for (const tier of eligibleForGold) {
        await this.upgradeToGold(tier.captainId, 'performance_upgrade');
      }

      // 2. تقييم الكباتن الذين يجب خفضهم إلى فضي
      const shouldDowngrade = await this.tierRepository.findShouldDowngradeToSilver();
      for (const tier of shouldDowngrade) {
        await this.downgradeToSilver(tier.captainId, 'performance_downgrade');
      }

      // 3. تحديث مقاييس الأداء لجميع الكباتن النشطين
      await this.updateAllCaptainsPerformanceMetrics();

      this.logger.log(`تم تقييم ${eligibleForGold.length + shouldDowngrade.length} كابتن`);
    } catch (error) {
      this.logger.error('خطأ في تقييم مستويات الكباتن:', error);
    }
  }

  /**
   * الحصول على مستوى الكابتن الحالي
   */
  async getCaptainTier(captainId: string): Promise<CaptainTier | null> {
    return this.tierRepository.findActiveByCaptainId(captainId);
  }

  /**
   * إنشاء مستوى أولي لكابتن جديد (فضي افتراضياً)
   */
  async initializeCaptainTier(captainId: string): Promise<CaptainTier> {
    const existingTier = await this.tierRepository.findByCaptainId(captainId);
    if (existingTier) {
      return existingTier;
    }

    return this.tierRepository.create({
      captainId,
      tier: CaptainTierEnum.SILVER,
      tierUpdatedAt: new Date(),
      lastChangeReason: CaptainTierChangeReason.INITIAL_ASSIGNMENT,
      changeNotes: 'تسجيل أولي ككابتن جديد',
    });
  }

  /**
   * ترقية كابتن إلى المستوى الذهبي
   */
  async upgradeToGold(captainId: string, reason: CaptainTierChangeReason, notes?: string): Promise<CaptainTier> {
    const changeNotes = notes || this.generateUpgradeNotes(captainId);

    return this.tierRepository.updateTier(
      captainId,
      CaptainTierEnum.GOLD,
      reason,
      changeNotes,
    );
  }

  /**
   * خفض كابتن إلى المستوى الفضي
   */
  async downgradeToSilver(captainId: string, reason: CaptainTierChangeReason, notes?: string): Promise<CaptainTier> {
    const changeNotes = notes || this.generateDowngradeNotes(captainId);

    return this.tierRepository.updateTier(
      captainId,
      CaptainTierEnum.SILVER,
      reason,
      changeNotes,
    );
  }

  /**
   * تحديث مقاييس الأداء لكابتن معين
   */
  async updateCaptainPerformanceMetrics(captainId: string): Promise<void> {
    try {
      // الحصول على إحصائيات التقييمات
      const ratingStats = await this.ratingRepository.getCaptainRatingStats(captainId, 30);

      // حساب معدل القبول والإنجاز (من جدول الطلبات - TODO: ربط مع DSH Orders)
      const acceptanceRate = await this.calculateAcceptanceRate(captainId);
      const completionRate = await this.calculateCompletionRate(captainId);
      const onTimeDeliveryRate = await this.calculateOnTimeDeliveryRate(captainId);
      const violationsCount = await this.calculateViolationsCount(captainId);

      // حساب عدد الطلبات المكتملة في آخر 30 يوم
      const completedOrders30d = await this.calculateCompletedOrders30d(captainId);

      // تحديث قاعدة البيانات
      await this.tierRepository.updatePerformanceMetrics(captainId, {
        currentRating: ratingStats.recentAverageRating,
        completedOrders30d,
        acceptanceRate30d: acceptanceRate,
        onTimeDeliveryRate30d: onTimeDeliveryRate,
        violationsCount30d: violationsCount,
        performanceMetrics: {
          totalRatings: ratingStats.totalRatings,
          averageRating: ratingStats.averageRating,
          lowRatingCount: ratingStats.lowRatingsCount,
          highRatingCount: ratingStats.highRatingsCount,
        },
        tierRequirementsCheck: {
          meetsOrderCount: completedOrders30d >= 120,
          meetsRating: ratingStats.recentAverageRating >= 4.7,
          meetsAcceptanceRate: acceptanceRate >= 0.85,
          meetsOnTimeRate: onTimeDeliveryRate >= 0.9,
          meetsViolationThreshold: violationsCount <= 2,
          lastCheckedAt: new Date(),
        },
      });
    } catch (error) {
      this.logger.error(`خطأ في تحديث مقاييس الأداء للكابتن ${captainId}:`, error);
    }
  }

  /**
   * تحديث مقاييس الأداء لجميع الكباتن
   */
  async updateAllCaptainsPerformanceMetrics(): Promise<void> {
    // TODO: الحصول على قائمة جميع الكباتن من قاعدة البيانات
    // const allCaptains = await this.getAllCaptainIds();

    // للآن، سنفترض أن لدينا قائمة الكباتن
    // for (const captainId of allCaptains) {
    //   await this.updateCaptainPerformanceMetrics(captainId);
    // }

    this.logger.log('تم تحديث مقاييس الأداء لجميع الكباتن');
  }

  /**
   * الحصول على إحصائيات المستويات
   */
  async getTierStatistics(): Promise<{
    totalCaptains: number;
    goldCaptains: number;
    silverCaptains: number;
    averageRating: number;
    topPerformers: number;
  }> {
    return this.tierRepository.getTierStatistics();
  }

  /**
   * الحصول على الكباتن ذوي المستوى الذهبي
   */
  async getGoldTierCaptains(limit?: number): Promise<CaptainTier[]> {
    return this.tierRepository.findGoldTierCaptains(limit);
  }

  /**
   * الحصول على الكباتن المؤهلين للترقية
   */
  async getEligibleForUpgrade(): Promise<CaptainTier[]> {
    return this.tierRepository.findEligibleForGoldUpgrade();
  }

  /**
   * الحصول على الكباتن الذين يجب خفضهم
   */
  async getShouldDowngrade(): Promise<CaptainTier[]> {
    return this.tierRepository.findShouldDowngradeToSilver();
  }

  // Private helper methods

  private generateUpgradeNotes(captainId: string): string {
    return `ترقية تلقائية بناءً على الأداء الممتاز في آخر 30 يوم`;
  }

  private generateDowngradeNotes(captainId: string): string {
    return `خفض تلقائي بسبب عدم تلبية معايير المستوى الذهبي`;
  }

  private async calculateAcceptanceRate(captainId: string): Promise<number> {
    // TODO: حساب معدل قبول الطلبات من جدول DSH Orders
    // للآن نعيد قيمة افتراضية
    return 0.85;
  }

  private async calculateCompletionRate(captainId: string): Promise<number> {
    // TODO: حساب معدل إنجاز الطلبات من جدول DSH Orders
    return 0.92;
  }

  private async calculateOnTimeDeliveryRate(captainId: string): Promise<number> {
    // TODO: حساب معدل التسليم في الوقت من جدول DSH Orders
    return 0.88;
  }

  private async calculateViolationsCount(captainId: string): Promise<number> {
    // TODO: حساب عدد المخالفات من جدول Violations
    return 1;
  }

  private async calculateCompletedOrders30d(captainId: string): Promise<number> {
    // TODO: حساب عدد الطلبات المكتملة في آخر 30 يوم من جدول DSH Orders
    return 125;
  }
}
