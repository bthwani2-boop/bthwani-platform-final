import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { CaptainRating, RatingType } from '../entities/captain-rating.entity';

@Injectable()
export class CaptainRatingRepository {
  constructor(
    @InjectRepository(CaptainRating)
    private readonly repository: Repository<CaptainRating>,
  ) {}

  async create(rating: Partial<CaptainRating>): Promise<CaptainRating> {
    const entity = this.repository.create(rating);
    return this.repository.save(entity);
  }

  async findByCaptainId(captainId: string, limit: number = 50): Promise<CaptainRating[]> {
    return this.repository.find({
      where: { captainId },
      order: { createdAt: 'DESC' },
      take: limit,
    });
  }

  async findByOrderId(orderId: string): Promise<CaptainRating | null> {
    return this.repository.findOne({
      where: { orderId },
    });
  }

  async findRecentRatings(captainId: string, days: number = 30): Promise<CaptainRating[]> {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    return this.repository.find({
      where: {
        captainId,
        createdAt: Between(startDate, new Date()),
      },
      order: { createdAt: 'DESC' },
    });
  }

  async getCaptainRatingStats(captainId: string, days: number = 30): Promise<{
    totalRatings: number;
    averageRating: number;
    ratingDistribution: { [key: number]: number };
    lowRatingsCount: number; // 1-2 stars
    highRatingsCount: number; // 4-5 stars
    recentAverageRating: number; // last 50 ratings
  }> {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    // إحصائيات الفترة المحددة
    const periodRatings = await this.repository.find({
      where: {
        captainId,
        createdAt: Between(startDate, new Date()),
      },
    });

    // آخر 50 تقييم
    const recentRatings = await this.repository.find({
      where: { captainId },
      order: { createdAt: 'DESC' },
      take: 50,
    });

    const totalRatings = periodRatings.length;
    const averageRating = totalRatings > 0
      ? periodRatings.reduce((sum, r) => sum + r.rating, 0) / totalRatings
      : 0;

    const recentAverageRating = recentRatings.length > 0
      ? recentRatings.reduce((sum, r) => sum + r.rating, 0) / recentRatings.length
      : 0;

    const ratingDistribution = periodRatings.reduce((dist, rating) => {
      dist[rating.rating] = (dist[rating.rating] || 0) + 1;
      return dist;
    }, {} as { [key: number]: number });

    const lowRatingsCount = periodRatings.filter(r => r.rating <= 2).length;
    const highRatingsCount = periodRatings.filter(r => r.rating >= 4).length;

    return {
      totalRatings,
      averageRating: Math.round(averageRating * 100) / 100,
      ratingDistribution,
      lowRatingsCount,
      highRatingsCount,
      recentAverageRating: Math.round(recentAverageRating * 100) / 100,
    };
  }

  async getWeightedAverageRating(captainId: string): Promise<number> {
    // وزن: آخر أسبوع = 40%, آخر شهر = 35%, ما قبل شهر = 25%
    const now = new Date();
    const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const oneMonthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const [weekRatings, monthRatings, olderRatings] = await Promise.all([
      this.repository.find({
        where: { captainId, createdAt: Between(oneWeekAgo, now) },
      }),
      this.repository.find({
        where: { captainId, createdAt: Between(oneMonthAgo, oneWeekAgo) },
      }),
      this.repository.find({
        where: { captainId, createdAt: MoreThanOrEqual(oneMonthAgo) },
        order: { createdAt: 'DESC' },
        take: 100, // آخر 100 تقييم قديم
      }),
    ]);

    const weekAvg = weekRatings.length > 0
      ? weekRatings.reduce((sum, r) => sum + r.rating, 0) / weekRatings.length
      : 0;

    const monthAvg = monthRatings.length > 0
      ? monthRatings.reduce((sum, r) => sum + r.rating, 0) / monthRatings.length
      : 0;

    const olderAvg = olderRatings.length > 0
      ? olderRatings.reduce((sum, r) => sum + r.rating, 0) / olderRatings.length
      : 0;

    const weightedAvg = (weekAvg * 0.4) + (monthAvg * 0.35) + (olderAvg * 0.25);

    return Math.round(weightedAvg * 100) / 100;
  }

  async findNegativeRatings(captainId: string, days: number = 30): Promise<CaptainRating[]> {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    return this.repository.find({
      where: {
        captainId,
        rating: 2, // 1-2 stars are considered negative
        createdAt: Between(startDate, new Date()),
      },
      order: { createdAt: 'DESC' },
    });
  }

  async findUnreviewedNegativeRatings(): Promise<CaptainRating[]> {
    return this.repository.find({
      where: {
        rating: 2,
        requiresFollowup: true,
        reviewedAt: null,
      },
      order: { createdAt: 'ASC' },
    });
  }

  async markAsReviewed(ratingId: string, reviewerId: string, notes?: string): Promise<CaptainRating> {
    const rating = await this.repository.findOne({ where: { ratingId } });
    if (!rating) {
      throw new Error(`Rating with id ${ratingId} not found`);
    }

    rating.reviewedByUserId = reviewerId;
    rating.reviewedAt = new Date();
    if (notes) {
      rating.followupNotes = notes;
    }

    return this.repository.save(rating);
  }

  async getOverallRatingStats(): Promise<{
    totalRatings: number;
    averageRating: number;
    ratingDistribution: { [key: number]: number };
    captainsWithHighRatings: number; // captains with avg >= 4.5
    captainsWithLowRatings: number; // captains with avg < 3.0
  }> {
    const [totalResult, avgResult, distributionResult, highRatedCaptains, lowRatedCaptains] = await Promise.all([
      this.repository.count(),
      this.repository
        .createQueryBuilder('rating')
        .select('AVG(rating.rating)', 'avg')
        .getRawOne(),
      this.repository
        .createQueryBuilder('rating')
        .select('rating.rating', 'stars')
        .addSelect('COUNT(*)', 'count')
        .groupBy('rating.rating')
        .getRawMany(),
      this.repository
        .createQueryBuilder('rating')
        .select('rating.captain_id')
        .groupBy('rating.captain_id')
        .having('AVG(rating.rating) >= 4.5')
        .getRawMany(),
      this.repository
        .createQueryBuilder('rating')
        .select('rating.captain_id')
        .groupBy('rating.captain_id')
        .having('AVG(rating.rating) < 3.0')
        .getRawMany(),
    ]);

    const ratingDistribution = distributionResult.reduce((dist, row) => {
      dist[parseInt(row.stars)] = parseInt(row.count);
      return dist;
    }, {} as { [key: number]: number });

    return {
      totalRatings: totalResult,
      averageRating: parseFloat(avgResult?.avg || '0'),
      ratingDistribution,
      captainsWithHighRatings: highRatedCaptains.length,
      captainsWithLowRatings: lowRatedCaptains.length,
    };
  }

  async bulkCreate(ratings: Partial<CaptainRating>[]): Promise<CaptainRating[]> {
    const entities = this.repository.create(ratings);
    return this.repository.save(entities);
  }
}
