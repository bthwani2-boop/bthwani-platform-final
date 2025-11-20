import { Injectable } from '@nestjs/common';
import { ListingRepository } from '../../infrastructure/repositories/listing.repository';
import { KnzOrderRepository } from '../../infrastructure/repositories/knz-order.repository';
import { AbuseReportRepository } from '../../infrastructure/repositories/abuse-report.repository';
import { ListingStatus } from '../../infrastructure/entities/listing.entity';
import { KnzOrderStatus } from '../../infrastructure/entities/knz-order.entity';
import { AbuseReportStatus } from '../../infrastructure/entities/abuse-report.entity';

export interface KnzKpis {
  total_listings: number;
  active_listings: number;
  pending_listings: number;
  total_orders: number;
  pending_orders: number;
  completed_orders: number;
  cancelled_orders: number;
  total_abuse_reports: number;
  pending_reports: number;
  resolved_reports: number;
}

@Injectable()
export class KnzMetricsCollectorService {
  constructor(
    private readonly listingRepository: ListingRepository,
    private readonly orderRepository: KnzOrderRepository,
    private readonly abuseReportRepository: AbuseReportRepository,
  ) {}

  /**
   * Collect KPIs for KNZ service
   */
  async getKpis(): Promise<KnzKpis> {
    const [
      totalListings,
      activeListings,
      pendingListings,
      totalOrders,
      pendingOrders,
      completedOrders,
      cancelledOrders,
      totalReports,
      pendingReports,
      resolvedReports,
    ] = await Promise.all([
      this.listingRepository.count({}),
      this.listingRepository.count({ status: ListingStatus.ACTIVE }),
      this.listingRepository.count({ status: ListingStatus.PENDING }),
      this.orderRepository.count({}),
      this.orderRepository.count({ status: KnzOrderStatus.PENDING }),
      this.orderRepository.count({ status: KnzOrderStatus.COMPLETED }),
      this.orderRepository.count({ status: KnzOrderStatus.CANCELLED }),
      this.abuseReportRepository.count({}),
      this.abuseReportRepository.count({ status: AbuseReportStatus.PENDING }),
      this.abuseReportRepository.count({ status: AbuseReportStatus.RESOLVED }),
    ]);

    return {
      total_listings: totalListings,
      active_listings: activeListings,
      pending_listings: pendingListings,
      total_orders: totalOrders,
      pending_orders: pendingOrders,
      completed_orders: completedOrders,
      cancelled_orders: cancelledOrders,
      total_abuse_reports: totalReports,
      pending_reports: pendingReports,
      resolved_reports: resolvedReports,
    };
  }
}

