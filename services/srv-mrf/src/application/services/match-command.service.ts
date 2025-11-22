import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { LoggerService } from '@core/services/logger.service';
import { ReportRepository } from '../../infrastructure/repositories/report.repository';
import { MatchRepository } from '../../infrastructure/repositories/match.repository';
import { MatchEntity, MatchStatus } from '../../infrastructure/entities/match.entity';
import { ReportStatus } from '../../infrastructure/entities/report.entity';
import { RespondMatchDto, MatchResponse } from '../../interfaces/dto/matches/respond-match.dto';
import { MrfNotificationAdapter } from '../../infrastructure/adapters/mrf-notification.adapter';
import { MrfAuditLogger } from './mrf-audit-logger.service';
import {
  MrfAuditEntityType,
  MrfAuditAction,
} from '../../infrastructure/entities/mrf-audit-log.entity';

@Injectable()
export class MatchCommandService {
  constructor(
    private readonly reportRepository: ReportRepository,
    private readonly matchRepository: MatchRepository,
    private readonly logger: LoggerService,
    private readonly notificationAdapter: MrfNotificationAdapter,
    private readonly auditLogger: MrfAuditLogger,
  ) {}

  async respondToMatch(
    matchId: string,
    userId: string,
    respondDto: RespondMatchDto,
  ): Promise<MatchEntity> {
    // Check idempotency
    const existing = await this.matchRepository.findOne(matchId);
    if (existing && existing.status !== MatchStatus.PENDING) {
      return existing;
    }

    const match = await this.matchRepository.findOne(matchId);
    if (!match) {
      throw new NotFoundException({
        type: 'https://errors.bthwani.com/mrf/match_not_found',
        title: 'Match Not Found',
        status: 404,
        code: 'MRF-404-MATCH-NOT-FOUND',
        detail: `Match ${matchId} not found`,
      });
    }

    // Get reports to verify ownership
    const lostReport = await this.reportRepository.findOne(match.lost_report_id);
    const foundReport = await this.reportRepository.findOne(match.found_report_id);

    if (!lostReport || !foundReport) {
      throw new NotFoundException({
        type: 'https://errors.bthwani.com/mrf/match_not_found',
        title: 'Match Not Found',
        status: 404,
        code: 'MRF-404-MATCH-NOT-FOUND',
      });
    }

    // Verify user owns one of the reports
    if (lostReport.user_id !== userId && foundReport.user_id !== userId) {
      throw new BadRequestException({
        type: 'https://errors.bthwani.com/mrf/match_not_owned',
        title: 'Match Not Owned',
        status: 400,
        code: 'MRF-400-MATCH-NOT-OWNED',
        detail: 'Match does not belong to this user',
      });
    }

    // Update match status
    const oldStatus = match.status;
    const matchStatus =
      respondDto.response === MatchResponse.ACCEPTED
        ? MatchStatus.ACCEPTED
        : MatchStatus.DECLINED;
    match.status = matchStatus;
    if (respondDto.response === MatchResponse.ACCEPTED) {
      match.accepted_at = new Date();
      // Update report statuses
      lostReport.status = ReportStatus.MATCHED;
      foundReport.status = ReportStatus.MATCHED;
      lostReport.matched_at = new Date();
      foundReport.matched_at = new Date();
      await this.reportRepository.update(lostReport);
      await this.reportRepository.update(foundReport);

      // Audit log
      this.auditLogger
        .log({
          entityType: MrfAuditEntityType.MATCH,
          entityId: matchId,
          action: MrfAuditAction.ACCEPT_MATCH,
          userId,
          oldValues: { status: oldStatus },
          newValues: { status: match.status, accepted_at: match.accepted_at },
        })
        .catch((error) => {
          this.logger.error('Error logging audit', { error, matchId });
        });

      // Notify the other party
      const otherPartyId = lostReport.user_id === userId ? foundReport.user_id : lostReport.user_id;
      this.notificationAdapter
        .notifyMatchAccepted(otherPartyId, matchId, lostReport.id)
        .catch((error) => {
          this.logger.error('Error sending match accepted notification', {
            error: error instanceof Error ? error.message : String(error),
            matchId,
          });
        });
    } else if (respondDto.response === MatchResponse.DECLINED) {
      match.declined_at = new Date();

      // Audit log
      this.auditLogger
        .log({
          entityType: MrfAuditEntityType.MATCH,
          entityId: matchId,
          action: MrfAuditAction.DECLINE_MATCH,
          userId,
          oldValues: { status: oldStatus },
          newValues: { status: match.status, declined_at: match.declined_at },
        })
        .catch((error) => {
          this.logger.error('Error logging audit', { error, matchId });
        });

      // Notify the other party
      const otherPartyId = lostReport.user_id === userId ? foundReport.user_id : lostReport.user_id;
      this.notificationAdapter
        .notifyMatchDeclined(otherPartyId, matchId, lostReport.id)
        .catch((error) => {
          this.logger.error('Error sending match declined notification', {
            error: error instanceof Error ? error.message : String(error),
            matchId,
          });
        });
    }

    await this.matchRepository.update(match);

    this.logger.log('Match responded', {
      matchId,
      userId,
      response: respondDto.response,
    });

    return match;
  }
}
