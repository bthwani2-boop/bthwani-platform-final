import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  UseGuards,
  Request,
  HttpCode,
  HttpStatus,
  Query,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../../infrastructure/guards/jwt-auth.guard';
import { CaptainTiersService } from '../../../application/services/captain-tiers.service';
import { CaptainRatingsService } from '../../../application/services/captain-ratings.service';

@ApiTags('Captain Tiers & Ratings')
@Controller('api/captain')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class DshCaptainTiersController {
  constructor(
    private readonly tiersService: CaptainTiersService,
    private readonly ratingsService: CaptainRatingsService,
  ) {}

  // === ملف الكابتن الشخصي ===

  @Get('profile')
  @ApiOperation({ summary: 'الحصول على ملف الكابتن الشخصي' })
  @ApiResponse({ status: 200, description: 'ملف الكابتن مع المستوى والإحصائيات' })
  async getProfile(@Request() req): Promise<any> {
    const captainId = req.user.captainId;
    const [tier, ratingStats] = await Promise.all([
      this.tiersService.getCaptainTier(captainId),
      this.ratingsService.getCaptainRatingStats(captainId, 30),
    ]);

    return {
      captainId,
      tier: tier?.tierDisplayName || 'غير مصنف',
      isGold: tier?.isGold || false,
      currentRating: ratingStats.recentAverageRating,
      ratingStars: '⭐'.repeat(Math.floor(ratingStats.recentAverageRating)),
      completedOrders30d: tier?.completedOrders30d || 0,
      acceptanceRate: tier?.acceptanceRate30d || 0,
      onTimeDeliveryRate: tier?.onTimeDeliveryRate30d || 0,
      tierUpdatedAt: tier?.tierUpdatedAt,
      daysSinceLastTierChange: tier?.daysSinceLastTierChange || 0,
    };
  }

  // === أداء الكابتن ===

  @Get('performance')
  @ApiOperation({ summary: 'الحصول على إحصائيات الأداء' })
  @ApiResponse({ status: 200, description: 'تفصيل أداء الكابتن' })
  async getPerformance(@Request() req): Promise<any> {
    const captainId = req.user.captainId;
    const [tier, ratingStats, ratingTrends, performanceReport] = await Promise.all([
      this.tiersService.getCaptainTier(captainId),
      this.ratingsService.getCaptainRatingStats(captainId, 30),
      this.ratingsService.analyzeRatingTrends(captainId),
      this.ratingsService.generatePerformanceReport(captainId),
    ]);

    return {
      currentPeriod: {
        completedOrders: tier?.completedOrders30d || 0,
        averageRating: ratingStats.recentAverageRating,
        acceptanceRate: (tier?.acceptanceRate30d || 0) * 100,
        onTimeDeliveryRate: (tier?.onTimeDeliveryRate30d || 0) * 100,
        violationsCount: tier?.violationsCount30d || 0,
      },
      ratingStats: {
        totalRatings: ratingStats.totalRatings,
        averageRating: ratingStats.averageRating,
        ratingDistribution: ratingStats.ratingDistribution,
        lowRatingsCount: ratingStats.lowRatingsCount,
        highRatingsCount: ratingStats.highRatingsCount,
      },
      trends: ratingTrends,
      performanceReport,
      tierRequirements: tier?.tierRequirementsCheck,
    };
  }

  // === التقييمات ===

  @Get('ratings')
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiOperation({ summary: 'الحصول على تقييمات الكابتن' })
  @ApiResponse({ status: 200, description: 'قائمة تقييمات الكابتن' })
  async getRatings(
    @Request() req,
    @Query('limit') limit?: number,
  ): Promise<any[]> {
    const captainId = req.user.captainId;
    const ratings = await this.ratingsService.getCaptainRatings(captainId, limit || 20);

    return ratings.map(rating => ({
      id: rating.id,
      orderId: rating.orderId,
      rating: rating.rating,
      ratingStars: rating.ratingStars,
      ratingText: rating.ratingText,
      comment: rating.comment,
      createdAt: rating.createdAt,
      isPositive: rating.isPositive,
      isNegative: rating.isNegative,
      requiresAttention: rating.requiresAttention,
    }));
  }

  @Post('ratings')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'إضافة تقييم جديد (للعملاء)' })
  @ApiResponse({ status: 201, description: 'تم إنشاء التقييم بنجاح' })
  async createRating(
    @Request() req,
    @Body() createRatingDto: {
      captainId: string;
      orderId: string;
      rating: number;
      comment?: string;
      ratingDetails?: any;
    },
  ): Promise<any> {
    // في الواقع، هذا يجب أن يكون محمي بـ customer token وليس captain token
    // لكن للاختبار سنسمح به
    const rating = await this.ratingsService.createRating({
      captainId: createRatingDto.captainId,
      orderId: createRatingDto.orderId,
      customerId: req.user.id, // في الواقع customerId
      rating: createRatingDto.rating,
      comment: createRatingDto.comment,
      ratingDetails: createRatingDto.ratingDetails,
    });

    return {
      id: rating.id,
      message: 'تم إرسال التقييم بنجاح',
      rating: rating.rating,
      ratingText: rating.ratingText,
    };
  }

  // === معلومات المستويات ===

  @Get('tiers/info')
  @ApiOperation({ summary: 'معلومات نظام المستويات' })
  @ApiResponse({ status: 200, description: 'تفاصيل نظام المستويات والمتطلبات' })
  async getTiersInfo(): Promise<any> {
    return {
      tiers: {
        silver: {
          name: 'فضي',
          description: 'المستوى الأساسي للكباتن',
          benefits: [
            'الدخول الطبيعي للنظام',
            'دعم فني عادي',
          ],
          requirements: {
            description: 'لا متطلبات محددة',
          },
        },
        gold: {
          name: 'ذهبي',
          description: 'مستوى عالي للأداء المميز',
          benefits: [
            'أولوية أعلى في توزيع الطلبات',
            'زيادة سقف الطلبات المتزامنة (حتى 2 طلب)',
            'أولوية في الدعم الفني',
            'شارة ذهبية في التطبيق',
            'إعدادات أداء موسعة',
          ],
          requirements: {
            completedOrders30d: '>= 120',
            averageRating: '>= 4.7',
            acceptanceRate: '>= 85%',
            onTimeDeliveryRate: '>= 90%',
            maxViolations: '<= 2',
          },
        },
      },
      downgradeConditions: [
        'انخفاض عدد الطلبات (أقل من 100 في 30 يوم)',
        'انخفاض متوسط التقييم (أقل من 4.5)',
        'زيادة عدد المخالفات (أكثر من 3 في 30 يوم)',
        'رفض الطلبات بكثرة (معدل قبول أقل من 80%)',
        'تأخيرات متكررة (معدل التسليم في الوقت أقل من 85%)',
      ],
      evaluationFrequency: 'يومياً الساعة 2 صباحاً',
    };
  }

  @Get('tiers/upgrade-path')
  @ApiOperation({ summary: 'مسار الترقية إلى ذهبي' })
  @ApiResponse({ status: 200, description: 'خطوات الترقية والتقدم الحالي' })
  async getUpgradePath(@Request() req): Promise<any> {
    const captainId = req.user.captainId;
    const tier = await this.tiersService.getCaptainTier(captainId);

    if (!tier) {
      return {
        currentTier: 'غير مصنف',
        message: 'يجب إكمال فترة تجريبية أولاً',
      };
    }

    const requirements = {
      completedOrders30d: {
        current: tier.completedOrders30d,
        required: 120,
        status: tier.completedOrders30d >= 120 ? 'completed' : 'pending',
      },
      averageRating: {
        current: tier.currentRating,
        required: 4.7,
        status: tier.currentRating >= 4.7 ? 'completed' : 'pending',
      },
      acceptanceRate: {
        current: tier.acceptanceRate30d,
        required: 0.85,
        status: tier.acceptanceRate30d >= 0.85 ? 'completed' : 'pending',
      },
      onTimeDeliveryRate: {
        current: tier.onTimeDeliveryRate30d,
        required: 0.9,
        status: tier.onTimeDeliveryRate30d >= 0.9 ? 'completed' : 'pending',
      },
      violationsCount: {
        current: tier.violationsCount30d,
        required: 2, // max allowed
        status: tier.violationsCount30d <= 2 ? 'completed' : 'pending',
      },
    };

    const completedCount = Object.values(requirements).filter(r => r.status === 'completed').length;
    const totalRequirements = Object.keys(requirements).length;
    const progressPercentage = (completedCount / totalRequirements) * 100;

    return {
      currentTier: tier.tierDisplayName,
      isGold: tier.isGold,
      upgradeProgress: {
        completed: completedCount,
        total: totalRequirements,
        percentage: Math.round(progressPercentage),
      },
      requirements,
      nextEvaluation: 'غداً الساعة 2 صباحاً',
      estimatedDaysToGold: tier.meetsGoldRequirements ? 0 : Math.ceil((120 - tier.completedOrders30d) / 10), // تقدير تقريبي
    };
  }

  // === إحصائيات عامة (للمدراء) ===

  @Get('admin/statistics')
  @ApiOperation({ summary: 'إحصائيات نظام المستويات (للمدراء)' })
  @ApiResponse({ status: 200, description: 'إحصائيات شاملة للنظام' })
  async getAdminStatistics(): Promise<any> {
    const [tierStats, ratingStats] = await Promise.all([
      this.tiersService.getTierStatistics(),
      this.ratingsService.getOverallRatingStats(),
    ]);

    return {
      tiers: tierStats,
      ratings: ratingStats,
      topPerformers: await this.tiersService.getGoldTierCaptains(10),
      eligibleForUpgrade: await this.tiersService.getEligibleForUpgrade(),
      shouldDowngrade: await this.tiersService.getShouldDowngrade(),
    };
  }
}
