import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { LoggerService } from '../../../core/services/logger.service';
import { MatchRepository } from '../../infrastructure/repositories/match.repository';
import { ClaimRepository } from '../../infrastructure/repositories/claim.repository';
import { ClaimEntity, ClaimStatus } from '../../infrastructure/entities/claim.entity';
import { MatchStatus } from '../../infrastructure/entities/match.entity';
import { CreateClaimDto } from '../../interfaces/dto/claims/create-claim.dto';

@Injectable()
export class ClaimService {
  constructor(
    private readonly matchRepository: MatchRepository,
    private readonly claimRepository: ClaimRepository,
    private readonly logger: LoggerService,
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

    claim.status = status;
    if (status === ClaimStatus.VERIFIED) {
      claim.verified_by = adminId;
      claim.verified_at = new Date();
    } else if (status === ClaimStatus.APPROVED) {
      claim.approved_at = new Date();
    } else if (status === ClaimStatus.REJECTED) {
      if (reason) {
        claim.metadata = { ...claim.metadata, rejection_reason: reason };
      }
    } else if (status === ClaimStatus.COMPLETED) {
      claim.completed_at = new Date();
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

