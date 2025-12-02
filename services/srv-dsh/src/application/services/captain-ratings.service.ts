import { Injectable, Logger } from '@nestjs/common';
import { CaptainRatingRepository } from '../../../infrastructure/repositories/captain-rating.repository';
import { CaptainRating, RatingType } from '../../../infrastructure/entities/captain-rating.entity';

export interface CreateRatingDto {
  captainId: string;
  orderId: string;
  customerId: string;
  rating: number;
  ratingType?: RatingType;
  comment?: string;
  ratingDetails?: {
    timeliness?: number;
    professionalism?: number;
    communication?: number;
    package_condition?: number;
  };
}

export interface RatingStatsDto {
  totalRatings: number;
  averageRating: number;
  ratingDistribution: { [key: number]: number };
  lowRatingsCount: number;
  highRatingsCount: number;
  recentAverageRating: number;
}

@Injectable()
export class CaptainRatingsService {
  private readonly logger = new Logger(CaptainRatingsService.name);

  constructor(private readonly ratingRepository: CaptainRatingRepository) {}

  /**
   * إنشاء تقييم جديد لكابتن
   */
  async createRating(dto: CreateRatingDto): Promise<CaptainRating> {
    // التحقق من عدم وجود تقييم سابق لهذا الطلب
    const existingRating = await this.ratingRepository.findByOrderId(dto.orderId);
    if (existingRating) {
      throw new Error('Rating already exists for this order');
    }

    // التحقق من صحة التقييم
    if (dto.rating < 1 || dto.rating > 5) {
      throw new Error('Rating must be between 1 and 5');
    }

    // تحديد ما إذا كان التقييم يحتاج متابعة
    const requiresFollowup = dto.rating <= 2;

    return this.ratingRepository.create({
      captainId: dto.captainId,
      orderId: dto.orderId,
      customerId: dto.customerId,
      rating: dto.rating,
      ratingType: dto.ratingType || RatingType.OVERALL_RATING,
      comment: dto.comment,
      ratingDetails: dto.ratingDetails,
      requiresFollowup,
    });
  }

  /**
   * الحصول على تقييمات كابتن
   */
  async getCaptainRatings(captainId: string, limit: number = 50): Promise<CaptainRating[]> {
    return this.ratingRepository.findByCaptainId(captainId, limit);
  }

  /**
   * الحصول على إحصائيات تقييمات كابتن
   */
  async getCaptainRatingStats(captainId: string, days: number = 30): Promise<RatingStatsDto> {
    return this.ratingRepository.getCaptainRatingStats(captainId, days);
  }

  /**
   * الحصول على متوسط التقييم المرجح لكابتن
   */
  async getWeightedAverageRating(captainId: string): Promise<number> {
    return this.ratingRepository.getWeightedAverageRating(captainId);
  }

  /**
   * الحصول على التقييمات السلبية لكابتن
   */
  async getNegativeRatings(captainId: string, days: number = 30): Promise<CaptainRating[]> {
    return this.ratingRepository.findNegativeRatings(captainId, days);
  }

  /**
   * الحصول على التقييمات التي تحتاج متابعة
   */
  async getUnreviewedNegativeRatings(): Promise<CaptainRating[]> {
    return this.ratingRepository.findUnreviewedNegativeRatings();
  }

  /**
   * مراجعة تقييم سلبي
   */
  async reviewNegativeRating(
    ratingId: string,
    reviewerId: string,
    notes?: string,
  ): Promise<CaptainRating> {
    return this.ratingRepository.markAsReviewed(ratingId, reviewerId, notes);
  }

  /**
   * الحصول على إحصائيات التقييمات العامة
   */
  async getOverallRatingStats(): Promise<{
    totalRatings: number;
    averageRating: number;
    ratingDistribution: { [key: number]: number };
    captainsWithHighRatings: number;
    captainsWithLowRatings: number;
  }> {
    return this.ratingRepository.getOverallRatingStats();
  }

  /**
   * إنشاء تقييمات متعددة (للاستيراد أو البيانات التاريخية)
   */
  async bulkCreateRatings(ratings: CreateRatingDto[]): Promise<CaptainRating[]> {
    const ratingEntities = ratings.map(dto => ({
      captainId: dto.captainId,
      orderId: dto.orderId,
      customerId: dto.customerId,
      rating: dto.rating,
      ratingType: dto.ratingType || RatingType.OVERALL_RATING,
      comment: dto.comment,
      ratingDetails: dto.ratingDetails,
      requiresFollowup: dto.rating <= 2,
    }));

    return this.ratingRepository.bulkCreate(ratingEntities);
  }

  /**
   * تحليل الاتجاهات في التقييمات
   */
  async analyzeRatingTrends(captainId: string): Promise<{
    currentPeriod: { avg: number; count: number };
    previousPeriod: { avg: number; count: number };
    trend: 'improving' | 'declining' | 'stable';
    changePercentage: number;
  }> {
    const now = new Date();
    const currentPeriodStart = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const previousPeriodStart = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);
    const previousPeriodEnd = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const [currentRatings, previousRatings] = await Promise.all([
      this.ratingRepository.findByCaptainId(captainId).then(ratings =>
        ratings.filter(r => r.createdAt >= currentPeriodStart)
      ),
      this.ratingRepository.findByCaptainId(captainId).then(ratings =>
        ratings.filter(r => r.createdAt >= previousPeriodStart && r.createdAt < previousPeriodEnd)
      ),
    ]);

    const currentAvg = currentRatings.length > 0
      ? currentRatings.reduce((sum, r) => sum + r.rating, 0) / currentRatings.length
      : 0;

    const previousAvg = previousRatings.length > 0
      ? previousRatings.reduce((sum, r) => sum + r.rating, 0) / previousRatings.length
      : 0;

    let trend: 'improving' | 'declining' | 'stable' = 'stable';
    let changePercentage = 0;

    if (previousAvg > 0) {
      changePercentage = ((currentAvg - previousAvg) / previousAvg) * 100;
      if (changePercentage > 5) trend = 'improving';
      else if (changePercentage < -5) trend = 'declining';
    }

    return {
      currentPeriod: {
        avg: Math.round(currentAvg * 100) / 100,
        count: currentRatings.length,
      },
      previousPeriod: {
        avg: Math.round(previousAvg * 100) / 100,
        count: previousRatings.length,
      },
      trend,
      changePercentage: Math.round(changePercentage * 100) / 100,
    };
  }

  /**
   * تقرير الأداء بناءً على التقييمات
   */
  async generatePerformanceReport(captainId: string): Promise<{
    overallScore: number;
    strengths: string[];
    areasForImprovement: string[];
    recommendations: string[];
  }> {
    const stats = await this.getCaptainRatingStats(captainId);
    const trends = await this.analyzeRatingTrends(captainId);

    let overallScore = 0;
    const strengths: string[] = [];
    const areasForImprovement: string[] = [];
    const recommendations: string[] = [];

    // حساب النتيجة العامة
    overallScore = Math.min(100, Math.max(0, (stats.recentAverageRating - 1) * 25));

    // تحليل النقاط القوية
    if (stats.averageRating >= 4.5) {
      strengths.push('تقييمات ممتازة من العملاء');
    }
    if (stats.highRatingsCount > stats.lowRatingsCount * 2) {
      strengths.push('أغلبية التقييمات إيجابية');
    }
    if (trends.trend === 'improving') {
      strengths.push('تحسن مستمر في الأداء');
    }

    // تحليل مجالات التحسين
    if (stats.lowRatingsCount > 5) {
      areasForImprovement.push('عدد كبير من التقييمات السلبية');
    }
    if (stats.recentAverageRating < 4.0) {
      areasForImprovement.push('متوسط التقييمات الشهر الماضي منخفض');
    }
    if (trends.trend === 'declining') {
      areasForImprovement.push('انخفاض في مستوى التقييمات');
    }

    // التوصيات
    if (stats.recentAverageRating < 4.0) {
      recommendations.push('ركز على تحسين خدمة العملاء والتواصل');
    }
    if (stats.lowRatingsCount > 0) {
      recommendations.push('راجع التقييمات السلبية وتحسين نقاط الضعف');
    }
    if (trends.trend === 'declining') {
      recommendations.push('اطلب ملاحظات إضافية من العملاء لفهم المشاكل');
    }

    return {
      overallScore: Math.round(overallScore),
      strengths,
      areasForImprovement,
      recommendations,
    };
  }
}
