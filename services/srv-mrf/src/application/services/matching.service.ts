import { Injectable } from '@nestjs/common';
import { LoggerService } from '../../../core/services/logger.service';
import { ReportRepository } from '../../infrastructure/repositories/report.repository';
import { MatchRepository } from '../../infrastructure/repositories/match.repository';
import { ReportEntity, ReportType } from '../../infrastructure/entities/report.entity';
import { MatchEntity, MatchStatus } from '../../infrastructure/entities/match.entity';
import { MrfNotificationAdapter } from '../../infrastructure/adapters/mrf-notification.adapter';
import { MRF_CONFIG } from '../../config/mrf.config';
import { MrfAuditLogger } from './mrf-audit-logger.service';
import { MrfAuditEntityType, MrfAuditAction } from '../../infrastructure/entities/mrf-audit-log.entity';

@Injectable()
export class MatchingService {
  constructor(
    private readonly reportRepository: ReportRepository,
    private readonly matchRepository: MatchRepository,
    private readonly logger: LoggerService,
    private readonly notificationAdapter: MrfNotificationAdapter,
    private readonly auditLogger: MrfAuditLogger,
  ) {}

  async findMatches(reportId: string): Promise<MatchEntity[]> {
    const report = await this.reportRepository.findOne(reportId);
    if (!report) {
      return [];
    }

    // Find opposite type reports
    const oppositeType = report.type === ReportType.LOST ? ReportType.FOUND : ReportType.LOST;
    const candidateReports = await this.reportRepository.findForMatching(oppositeType, {
      excludeReportIds: [reportId],
      maxAgeDays: MRF_CONFIG.MAX_MATCH_AGE_DAYS,
      limit: MRF_CONFIG.MAX_MATCH_CANDIDATES,
    });

    const matches: MatchEntity[] = [];

    for (const candidate of candidateReports) {
      // Check if match already exists
      const existingMatch =
        report.type === ReportType.LOST
          ? await this.matchRepository.findByReports(reportId, candidate.id)
          : await this.matchRepository.findByReports(candidate.id, reportId);

      if (existingMatch) {
        continue;
      }

      // Calculate similarity score
      const similarityScore = this.calculateSimilarity(report, candidate);

      // Only create match if similarity is above threshold
      if (similarityScore >= MRF_CONFIG.MATCH_THRESHOLD) {
        const match = new MatchEntity();
        if (report.type === ReportType.LOST) {
          match.lost_report_id = reportId;
          match.found_report_id = candidate.id;
        } else {
          match.lost_report_id = candidate.id;
          match.found_report_id = reportId;
        }
        match.status = MatchStatus.PENDING;
        match.similarity_score = similarityScore;

        // Calculate distance if locations available
        if (report.location && candidate.location) {
          match.distance_km = this.calculateDistance(
            report.location.lat,
            report.location.lng,
            candidate.location.lat,
            candidate.location.lng,
          );
        }

        const savedMatch = await this.matchRepository.create(match);
        matches.push(savedMatch);

        // Audit log
        this.auditLogger
          .log({
            entityType: MrfAuditEntityType.MATCH,
            entityId: savedMatch.id,
            action: MrfAuditAction.CREATE_MATCH,
            newValues: {
              lost_report_id: savedMatch.lost_report_id,
              found_report_id: savedMatch.found_report_id,
              similarity_score: savedMatch.similarity_score,
              distance_km: savedMatch.distance_km,
            },
          })
          .catch((error) => {
            this.logger.error('Error logging audit', { error, matchId: savedMatch.id });
          });

        // Send notifications to both parties
        const lostReport = report.type === ReportType.LOST ? report : candidate;
        const foundReport = report.type === ReportType.FOUND ? report : candidate;

        this.notificationAdapter
          .notifyMatchCreated(
            lostReport.user_id,
            foundReport.user_id,
            savedMatch.id,
            reportId,
          )
          .catch((error) => {
            this.logger.error('Error sending match notification', {
              error: error instanceof Error ? error.message : String(error),
              matchId: savedMatch.id,
            });
          });
      }
    }

    this.logger.log('Matches found', {
      reportId,
      matchCount: matches.length,
    });

    return matches;
  }

  private calculateSimilarity(report1: ReportEntity, report2: ReportEntity): number {
    let score = 0;
    let factors = 0;

    // Description similarity (simple keyword matching)
    if (report1.item_description && report2.item_description) {
      const desc1 = report1.item_description.toLowerCase();
      const desc2 = report2.item_description.toLowerCase();
      const words1 = desc1.split(/\s+/);
      const words2 = desc2.split(/\s+/);
      const commonWords = words1.filter((w) => words2.includes(w));
      const similarity = commonWords.length / Math.max(words1.length, words2.length);
      score += similarity * 0.4;
      factors += 0.4;
    }

    // Location similarity
    if (report1.location && report2.location) {
      const distanceKm = this.calculateDistance(
        report1.location.lat,
        report1.location.lng,
        report2.location.lat,
        report2.location.lng,
      );
      // Closer = higher score (max 50km)
      const locationScore = Math.max(0, 1 - distanceKm / 50);
      score += locationScore * 0.3;
      factors += 0.3;
    }

    // Date similarity
    if (report1.lost_or_found_date && report2.lost_or_found_date) {
      const date1 = new Date(report1.lost_or_found_date);
      const date2 = new Date(report2.lost_or_found_date);
      const daysDiff = Math.abs((date1.getTime() - date2.getTime()) / (1000 * 60 * 60 * 24));
      const dateScore = Math.max(0, 1 - daysDiff / 30); // Within 30 days
      score += dateScore * 0.3;
      factors += 0.3;
    }

    return factors > 0 ? score / factors : 0;
  }

  private calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371; // Earth's radius in km
    const dLat = this.toRad(lat2 - lat1);
    const dLon = this.toRad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRad(lat1)) *
        Math.cos(this.toRad(lat2)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  private toRad(degrees: number): number {
    return degrees * (Math.PI / 180);
  }
}

