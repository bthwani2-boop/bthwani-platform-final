import { Injectable } from '@nestjs/common';
import { InjectRepository, InjectEntityManager } from '@mikro-orm/nestjs';
import { EntityRepository, EntityManager } from '@mikro-orm/core';
import { MatchEntity, MatchStatus } from '../entities/match.entity';

@Injectable()
export class MatchRepository {
  constructor(
    @InjectRepository(MatchEntity)
    private readonly repository: EntityRepository<MatchEntity>,
    @InjectEntityManager('default')
    private readonly em: EntityManager,
  ) {}

  async create(match: MatchEntity): Promise<MatchEntity> {
    this.em.persist(match);
    await this.em.flush();
    return match;
  }

  async findOne(id: string): Promise<MatchEntity | null> {
    return this.repository.findOne({ id });
  }

  async findByLostReport(lostReportId: string): Promise<MatchEntity[]> {
    return this.repository.find(
      { lost_report_id: lostReportId },
      { orderBy: { created_at: 'DESC' } },
    );
  }

  async findByFoundReport(foundReportId: string): Promise<MatchEntity[]> {
    return this.repository.find(
      { found_report_id: foundReportId },
      { orderBy: { created_at: 'DESC' } },
    );
  }

  async findByReports(lostReportId: string, foundReportId: string): Promise<MatchEntity | null> {
    return this.repository.findOne({
      lost_report_id: lostReportId,
      found_report_id: foundReportId,
    });
  }

  async findPendingByUser(userId: string, reportIds: string[]): Promise<MatchEntity[]> {
    return this.repository.find(
      {
        $or: [{ lost_report_id: { $in: reportIds } }, { found_report_id: { $in: reportIds } }],
        status: MatchStatus.PENDING,
      },
      { orderBy: { created_at: 'DESC' } },
    );
  }

  async update(match: MatchEntity): Promise<MatchEntity> {
    await this.em.flush();
    return match;
  }
}
