import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { EsfRequestRepository } from '../repositories/esf-request.repository';
import { EsfMatchRepository } from '../repositories/esf-match.repository';
import { EsfMatchingService } from './esf-matching.service';
import { EsfRequestStatus } from '../entities/esf-request.entity';
import { EsfMatchStatus } from '../entities/esf-match.entity';
import { EsfAuditLogger } from './esf-audit-logger.service';
import { LoggerService } from '../../../core/services/logger.service';

@Injectable()
export class EsfExpiryService {
  private readonly requestExpiryHours: number;
  private readonly matchExpiryHours: number;
  private readonly maxRematchAttempts: number;
  private readonly logger: Logger;

  constructor(
    private readonly requestRepository: EsfRequestRepository,
    private readonly matchRepository: EsfMatchRepository,
    private readonly matchingService: EsfMatchingService,
    private readonly auditLogger: EsfAuditLogger,
    private readonly loggerService: LoggerService,
  ) {
    this.requestExpiryHours = parseInt(process.env.VAR_ESF_REQUEST_EXPIRY_HOURS || '24', 10);
    this.matchExpiryHours = parseInt(process.env.VAR_ESF_MATCH_EXPIRY_HOURS || '24', 10);
    this.maxRematchAttempts = parseInt(process.env.VAR_ESF_REMATCH_MAX_ATTEMPTS || '3', 10);
    this.logger = new Logger(EsfExpiryService.name);
  }

  /**
   * Process expired requests every 30 minutes
   * Closes requests that are older than REQUEST_EXPIRY_HOURS
   */
  @Cron(CronExpression.EVERY_30_MINUTES)
  async processExpiredRequests(): Promise<void> {
    this.logger.log('Starting expired requests processing...');

    try {
      const expiredRequests = await this.requestRepository.findExpiredRequests(
        this.requestExpiryHours,
      );

      this.logger.log(`Found ${expiredRequests.length} expired requests`);

      for (const request of expiredRequests) {
        await this.requestRepository.closeRequest(request.id);

        await this.auditLogger.log({
          entityType: 'request',
          entityId: request.id,
          action: 'close_expired_request',
          userId: 'system',
          oldValues: { status: request.status },
          newValues: { status: EsfRequestStatus.CLOSED, closed_at: new Date() },
        });

        this.logger.log(`Closed expired request: ${request.id}`);
      }

      this.logger.log(`Completed expired requests processing. Closed ${expiredRequests.length} requests`);
    } catch (error) {
      this.logger.error('Error processing expired requests', error);
      this.loggerService.error('Error processing expired requests', { error });
    }
  }

  /**
   * Process expired matches every 30 minutes
   * Expires matches that are older than MATCH_EXPIRY_HOURS
   * Triggers re-matching if all matches are expired/declined
   */
  @Cron(CronExpression.EVERY_30_MINUTES)
  async processExpiredMatches(): Promise<void> {
    this.logger.log('Starting expired matches processing...');

    try {
      const expiredMatches = await this.matchRepository.findExpiredMatches(
        this.matchExpiryHours,
      );

      this.logger.log(`Found ${expiredMatches.length} expired matches`);

      const processedRequests = new Set<string>();

      for (const match of expiredMatches) {
        await this.matchRepository.expireMatch(match.id);

        await this.auditLogger.log({
          entityType: 'match',
          entityId: match.id,
          action: 'expire_match',
          userId: 'system',
          oldValues: { status: match.status },
          newValues: { status: EsfMatchStatus.EXPIRED, expired_at: new Date() },
        });

        // Track request for potential re-matching
        if (!processedRequests.has(match.request_id)) {
          processedRequests.add(match.request_id);
        }

        this.logger.log(`Expired match: ${match.id} for request: ${match.request_id}`);
      }

      // Check if requests need re-matching
      for (const requestId of processedRequests) {
        await this.checkAndRematchRequest(requestId);
      }

      this.logger.log(
        `Completed expired matches processing. Expired ${expiredMatches.length} matches`,
      );
    } catch (error) {
      this.logger.error('Error processing expired matches', error);
      this.loggerService.error('Error processing expired matches', { error });
    }
  }

  /**
   * Check if a request needs re-matching and trigger it if conditions are met
   */
  private async checkAndRematchRequest(requestId: string): Promise<void> {
    const request = await this.requestRepository.findOne(requestId);
    if (!request || request.status !== EsfRequestStatus.MATCHED) {
      return;
    }

    // Get all matches for this request
    const matches = await this.matchRepository.findByRequest(requestId);

    // Check if all matches are either DECLINED or EXPIRED
    const allMatchesExpiredOrDeclined = matches.every(
      (m) => m.status === EsfMatchStatus.DECLINED || m.status === EsfMatchStatus.EXPIRED,
    );

    if (!allMatchesExpiredOrDeclined || matches.length === 0) {
      return;
    }

    // Check rematch attempts (stored in metadata)
    const rematchAttempts = ((request.metadata?.rematchAttempts as number) || 0) + 1;

    if (rematchAttempts > this.maxRematchAttempts) {
      this.logger.log(
        `Request ${requestId} exceeded max rematch attempts (${this.maxRematchAttempts}). Closing request.`,
      );

      await this.requestRepository.closeRequest(requestId);

      await this.auditLogger.log({
        entityType: 'request',
        entityId: requestId,
        action: 'close_request_max_rematch_attempts',
        userId: 'system',
        oldValues: { status: request.status, rematchAttempts },
        newValues: { status: EsfRequestStatus.CLOSED, closed_at: new Date() },
      });

      return;
    }

    // Reset request to PENDING and trigger re-matching
    this.logger.log(
      `Re-matching request ${requestId} (attempt ${rematchAttempts}/${this.maxRematchAttempts})`,
    );

    request.status = EsfRequestStatus.PENDING;
    request.matched_at = undefined;
    request.match_time_minutes = undefined;

    if (!request.metadata) {
      request.metadata = {};
    }
    request.metadata.rematchAttempts = rematchAttempts;

    await this.requestRepository.create(request);

    await this.auditLogger.log({
      entityType: 'request',
      entityId: requestId,
      action: 'rematch_request',
      userId: 'system',
      oldValues: { status: EsfRequestStatus.MATCHED },
      newValues: { status: EsfRequestStatus.PENDING, rematchAttempts },
    });

    // Trigger matching
    await this.matchingService.matchRequest(requestId);
  }
}

