import { Injectable } from '@nestjs/common';
import { InjectRepository, InjectEntityManager } from '@mikro-orm/nestjs';
import { EntityRepository, EntityManager } from '@mikro-orm/core';
import { ReportEntity, ReportType, ReportStatus } from '../entities/report.entity';

@Injectable()
export class ReportRepository {
  constructor(
    @InjectRepository(ReportEntity)
    private readonly repository: EntityRepository<ReportEntity>,
    @InjectEntityManager('default')
    private readonly em: EntityManager,
  ) {}

  async create(report: ReportEntity): Promise<ReportEntity> {
    this.em.persist(report);
    await this.em.flush();
    return report;
  }

  async findOne(id: string): Promise<ReportEntity | null> {
    return this.repository.findOne({ id });
  }

  async findByIdempotencyKey(idempotencyKey: string): Promise<ReportEntity | null> {
    return this.repository.findOne({ idempotency_key: idempotencyKey });
  }

  async findByUser(
    userId: string | undefined,
    options?: {
      type?: ReportType;
      status?: ReportStatus;
      cursor?: string;
      limit?: number;
    },
  ): Promise<ReportEntity[]> {
    const where: Record<string, unknown> = {};
    if (userId) {
      where.user_id = userId;
    }
    if (options?.type) {
      where.type = options.type;
    }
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

  async findForMatching(
    type: ReportType,
    options?: {
      excludeReportIds?: string[];
      maxAgeDays?: number;
      limit?: number;
    },
  ): Promise<ReportEntity[]> {
    const where: Record<string, unknown> = {
      type,
      status: { $in: [ReportStatus.PENDING, ReportStatus.MATCHED] },
    };

    if (options?.excludeReportIds && options.excludeReportIds.length > 0) {
      where.id = { $nin: options.excludeReportIds };
    }

    if (options?.maxAgeDays) {
      const maxDate = new Date();
      maxDate.setDate(maxDate.getDate() - options.maxAgeDays);
      where.created_at = { $gte: maxDate };
    }

    return this.repository.find(where, {
      orderBy: { created_at: 'DESC' },
      ...(options?.limit !== undefined && { limit: options.limit }),
    });
  }

  async update(report: ReportEntity): Promise<ReportEntity> {
    await this.em.flush();
    return report;
  }
}

