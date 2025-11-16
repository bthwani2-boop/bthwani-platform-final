import { Injectable } from '@nestjs/common';
import { InjectRepository, InjectEntityManager } from '@mikro-orm/nestjs';
import { EntityRepository, EntityManager } from '@mikro-orm/core';
import { ClaimEntity, ClaimStatus } from '../entities/claim.entity';

@Injectable()
export class ClaimRepository {
  constructor(
    @InjectRepository(ClaimEntity)
    private readonly repository: EntityRepository<ClaimEntity>,
    @InjectEntityManager('default')
    private readonly em: EntityManager,
  ) {}

  async create(claim: ClaimEntity): Promise<ClaimEntity> {
    this.em.persist(claim);
    await this.em.flush();
    return claim;
  }

  async findOne(id: string): Promise<ClaimEntity | null> {
    return this.repository.findOne({ id });
  }

  async findByMatch(matchId: string): Promise<ClaimEntity | null> {
    return this.repository.findOne({ match_id: matchId });
  }

  async findByClaimant(
    claimantId: string,
    options?: {
      status?: ClaimStatus;
      cursor?: string;
      limit?: number;
    },
  ): Promise<ClaimEntity[]> {
    const where: Record<string, unknown> = { claimant_id: claimantId };
    if (options?.status) {
      where.status = options.status;
    }
    if (options?.cursor) {
      where.created_at = { $lt: new Date(options.cursor) };
    }

    return this.repository.find(where, {
      orderBy: { created_at: 'DESC' },
      ...(options?.limit !== undefined && { limit: options.limit }),
    });
  }

  async find(options?: { status?: ClaimStatus; limit?: number }): Promise<ClaimEntity[]> {
    const where: Record<string, unknown> = {};
    if (options?.status) {
      where.status = options.status;
    }

    return this.repository.find(where, {
      orderBy: { created_at: 'DESC' },
      ...(options?.limit !== undefined && { limit: options.limit }),
    });
  }

  async update(claim: ClaimEntity): Promise<ClaimEntity> {
    await this.em.flush();
    return claim;
  }
}

