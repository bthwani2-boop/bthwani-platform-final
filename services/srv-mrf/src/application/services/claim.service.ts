import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { LoggerService } from '../../../core/services/logger.service';
import { MatchRepository } from '../../infrastructure/repositories/match.repository';
import { ClaimRepository } from '../../infrastructure/repositories/claim.repository';
import { ReportRepository } from '../../infrastructure/repositories/report.repository';
import { ClaimEntity, ClaimStatus } from '../../infrastructure/entities/claim.entity';
import { MatchStatus } from '../../infrastructure/entities/match.entity';
import { CreateClaimDto } from '../../interfaces/dto/claims/create-claim.dto';
import { MrfNotificationAdapter } from '../../infrastructure/adapters/mrf-notification.adapter';
import { MrfAuditLogger } from './mrf-audit-logger.service';
import { MrfAuditEntityType, MrfAuditAction } from '../../infrastructure/entities/mrf-audit-log.entity';

@Injectable()
export class ClaimService {
  constructor(
    private readonly matchRepository: MatchRepository,
    private readonly claimRepository: ClaimRepository,
    private readonly reportRepository: ReportRepository,
    private readonly logger: LoggerService,
    private readonly notificationAdapter: MrfNotificationAdapter,
    private readonly auditLogger: MrfAuditLogger,
  ) {}

  async createClaim(
    matchId: string,
    userId: string,
    createDto: CreateClaimDto,
  ): Promise<ClaimEntity> {
    // Check idempotency
    const existing = await this.claimRepository.findByMatch(matchId);
    if (existing) {
      return existing;
    }

    // Get match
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

    // Verify match is accepted
    if (match.status !== MatchStatus.ACCEPTED) {
      throw new BadRequestException({
        type: 'https://errors.bthwani.com/mrf/match_not_accepted',
        title: 'Match Not Accepted',
        status: 400,
        code: 'MRF-400-MATCH-NOT-ACCEPTED',
        detail: 'Match must be accepted before creating a claim',
      });
    }

    // Create claim
    const claim = new ClaimEntity();
    claim.match_id = matchId;
    claim.claimant_id = userId;
    claim.status = ClaimStatus.PENDING;
    if (createDto.verification_proof) {
      claim.verification_proof = createDto.verification_proof;
    }
    if (createDto.verification_images) {
      claim.verification_images = createDto.verification_images;
    }

    const savedClaim = await this.claimRepository.create(claim);

    // Audit log
    this.auditLogger
      .log({
        entityType: MrfAuditEntityType.CLAIM,
        entityId: savedClaim.id,
        action: MrfAuditAction.CREATE_CLAIM,
        userId,
        newValues: {
          match_id: savedClaim.match_id,
          status: savedClaim.status,
        },
      })
      .catch((error) => {
        this.logger.error('Error logging audit', { error, claimId: savedClaim.id });
      });

    // Get reports to find the other party
    const lostReport = await this.reportRepository.findOne(match.lost_report_id);
    const foundReport = await this.reportRepository.findOne(match.found_report_id);
    if (lostReport && foundReport) {
      const otherPartyId = lostReport.user_id === userId ? foundReport.user_id : lostReport.user_id;
      this.notificationAdapter
        .notifyClaimCreated(otherPartyId, savedClaim.id, matchId)
        .catch((error) => {
          this.logger.error('Error sending claim created notification', {
            error: error instanceof Error ? error.message : String(error),
            claimId: savedClaim.id,
          });
        });
    }

    this.logger.log('Claim created', {
      claimId: savedClaim.id,
      matchId,
      userId,
    });

    return savedClaim;
  }

  async updateClaimStatus(
    claimId: string,
    status: ClaimStatus,
    adminId: string,
    reason?: string,
  ): Promise<ClaimEntity> {
    const claim = await this.claimRepository.findOne(claimId);
    if (!claim) {
      throw new NotFoundException({
        type: 'https://errors.bthwani.com/mrf/claim_not_found',
        title: 'Claim Not Found',
        status: 404,
        code: 'MRF-404-CLAIM-NOT-FOUND',
        detail: `Claim ${claimId} not found`,
      });
    }

    const oldStatus = claim.status;
    claim.status = status;
    if (status === ClaimStatus.VERIFIED) {
      claim.verified_by = adminId;
      claim.verified_at = new Date();

      // Audit log for verification
      this.auditLogger
        .log({
          entityType: MrfAuditEntityType.CLAIM,
          entityId: claimId,
          action: MrfAuditAction.VERIFY_CLAIM,
          userId: adminId,
          oldValues: { status: oldStatus },
          newValues: { status, verified_by: adminId, verified_at: claim.verified_at },
        })
        .catch((error) => {
          this.logger.error('Error logging audit', { error, claimId });
        });
    } else if (status === ClaimStatus.APPROVED) {
      claim.approved_at = new Date();

      // Audit log
      this.auditLogger
        .log({
          entityType: MrfAuditEntityType.CLAIM,
          entityId: claimId,
          action: MrfAuditAction.APPROVE_CLAIM,
          userId: adminId,
          oldValues: { status: oldStatus },
          newValues: { status, approved_at: claim.approved_at },
        })
        .catch((error) => {
          this.logger.error('Error logging audit', { error, claimId });
        });

      // Notify claimant
      this.notificationAdapter
        .notifyClaimApproved(claim.claimant_id, claimId, claim.match_id)
        .catch((error) => {
          this.logger.error('Error sending claim approved notification', {
            error: error instanceof Error ? error.message : String(error),
            claimId,
          });
        });
    } else if (status === ClaimStatus.REJECTED) {
      if (reason) {
        claim.metadata = { ...claim.metadata, rejection_reason: reason };
      }

      // Audit log
      this.auditLogger
        .log({
          entityType: MrfAuditEntityType.CLAIM,
          entityId: claimId,
          action: MrfAuditAction.REJECT_CLAIM,
          userId: adminId,
          oldValues: { status: oldStatus },
          newValues: { status },
          reason,
        })
        .catch((error) => {
          this.logger.error('Error logging audit', { error, claimId });
        });

      // Notify claimant
      this.notificationAdapter
        .notifyClaimRejected(claim.claimant_id, claimId, claim.match_id, reason)
        .catch((error) => {
          this.logger.error('Error sending claim rejected notification', {
            error: error instanceof Error ? error.message : String(error),
            claimId,
          });
        });
    } else if (status === ClaimStatus.COMPLETED) {
      claim.completed_at = new Date();

      // Audit log
      this.auditLogger
        .log({
          entityType: MrfAuditEntityType.CLAIM,
          entityId: claimId,
          action: MrfAuditAction.COMPLETE_CLAIM,
          userId: adminId,
          oldValues: { status: oldStatus },
          newValues: { status, completed_at: claim.completed_at },
        })
        .catch((error) => {
          this.logger.error('Error logging audit', { error, claimId });
        });
    }

    await this.claimRepository.update(claim);

    this.logger.log('Claim status updated', {
      claimId,
      status,
      adminId,
      reason,
    });

    return claim;
  }
}

