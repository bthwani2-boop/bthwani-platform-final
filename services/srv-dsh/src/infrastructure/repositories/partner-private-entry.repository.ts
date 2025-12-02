import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { PartnerPrivateEntry, PartnerEntryType, PartnerEntryStatus, PartnerEntryTag } from '../entities/partner-private-entry.entity';

@Injectable()
export class PartnerPrivateEntryRepository {
  constructor(
    @InjectRepository(PartnerPrivateEntry)
    private readonly repository: Repository<PartnerPrivateEntry>,
  ) {}

  async findByPartnerId(partnerId: string, limit: number = 50, offset: number = 0): Promise<PartnerPrivateEntry[]> {
    return this.repository.find({
      where: { partnerId },
      order: { createdAt: 'DESC' },
      take: limit,
      skip: offset,
    });
  }

  async findByStoreId(storeId: string, limit: number = 50, offset: number = 0): Promise<PartnerPrivateEntry[]> {
    return this.repository.find({
      where: { storeId },
      order: { createdAt: 'DESC' },
      take: limit,
      skip: offset,
    });
  }

  async create(entry: Partial<PartnerPrivateEntry>): Promise<PartnerPrivateEntry> {
    const entity = this.repository.create(entry);
    return this.repository.save(entity);
  }

  async update(id: string, updates: Partial<PartnerPrivateEntry>): Promise<PartnerPrivateEntry> {
    await this.repository.update(id, updates);
    const updated = await this.repository.findOne({ where: { id } });
    if (!updated) {
      throw new Error(`PartnerPrivateEntry with id ${id} not found`);
    }
    return updated;
  }

  async delete(id: string): Promise<void> {
    await this.repository.delete(id);
  }

  async findOpenReceivables(partnerId: string): Promise<PartnerPrivateEntry[]> {
    return this.repository.find({
      where: {
        partnerId,
        type: PartnerEntryType.RECEIVABLE,
        status: PartnerEntryStatus.OPEN,
      },
      order: { dueDate: 'ASC', createdAt: 'DESC' },
    });
  }

  async findOpenPayables(partnerId: string): Promise<PartnerPrivateEntry[]> {
    return this.repository.find({
      where: {
        partnerId,
        type: PartnerEntryType.PAYABLE,
        status: PartnerEntryStatus.OPEN,
      },
      order: { dueDate: 'ASC', createdAt: 'DESC' },
    });
  }

  async getPartnerBalanceSummary(partnerId: string): Promise<{
    totalReceivables: number;
    totalPayables: number;
    netBalance: number;
    overdueReceivables: number;
    overduePayables: number;
  }> {
    const receivables = await this.repository
      .createQueryBuilder('entry')
      .select('COALESCE(SUM(entry.amount - entry.paid_amount), 0)', 'total')
      .where('entry.partner_id = :partnerId', { partnerId })
      .andWhere('entry.type = :type', { type: PartnerEntryType.RECEIVABLE })
      .andWhere('entry.status != :status', { status: PartnerEntryStatus.CLOSED })
      .getRawOne();

    const payables = await this.repository
      .createQueryBuilder('entry')
      .select('COALESCE(SUM(entry.amount - entry.paid_amount), 0)', 'total')
      .where('entry.partner_id = :partnerId', { partnerId })
      .andWhere('entry.type = :type', { type: PartnerEntryType.PAYABLE })
      .andWhere('entry.status != :status', { status: PartnerEntryStatus.CLOSED })
      .getRawOne();

    const overdueReceivables = await this.repository
      .createQueryBuilder('entry')
      .select('COALESCE(SUM(entry.amount - entry.paid_amount), 0)', 'total')
      .where('entry.partner_id = :partnerId', { partnerId })
      .andWhere('entry.type = :type', { type: PartnerEntryType.RECEIVABLE })
      .andWhere('entry.due_date IS NOT NULL')
      .andWhere('entry.due_date < :now', { now: new Date() })
      .andWhere('entry.status != :status', { status: PartnerEntryStatus.CLOSED })
      .getRawOne();

    const overduePayables = await this.repository
      .createQueryBuilder('entry')
      .select('COALESCE(SUM(entry.amount - entry.paid_amount), 0)', 'total')
      .where('entry.partner_id = :partnerId', { partnerId })
      .andWhere('entry.type = :type', { type: PartnerEntryType.PAYABLE })
      .andWhere('entry.due_date IS NOT NULL')
      .andWhere('entry.due_date < :now', { now: new Date() })
      .andWhere('entry.status != :status', { status: PartnerEntryStatus.CLOSED })
      .getRawOne();

    const totalReceivables = parseFloat(receivables.total) || 0;
    const totalPayables = parseFloat(payables.total) || 0;
    const overdueRec = parseFloat(overdueReceivables.total) || 0;
    const overduePay = parseFloat(overduePayables.total) || 0;

    return {
      totalReceivables,
      totalPayables,
      netBalance: totalReceivables - totalPayables,
      overdueReceivables: overdueRec,
      overduePayables: overduePay,
    };
  }

  async getMonthlyExpenses(partnerId: string, year: number, month: number): Promise<number> {
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 1);

    const result = await this.repository
      .createQueryBuilder('entry')
      .select('COALESCE(SUM(entry.amount), 0)', 'total')
      .where('entry.partner_id = :partnerId', { partnerId })
      .andWhere('entry.type = :type', { type: PartnerEntryType.EXPENSE })
      .andWhere('entry.created_at >= :startDate', { startDate })
      .andWhere('entry.created_at < :endDate', { endDate })
      .getRawOne();

    return parseFloat(result.total) || 0;
  }

  async getMonthlyIncome(partnerId: string, year: number, month: number): Promise<number> {
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 1);

    const result = await this.repository
      .createQueryBuilder('entry')
      .select('COALESCE(SUM(entry.amount), 0)', 'total')
      .where('entry.partner_id = :partnerId', { partnerId })
      .andWhere('entry.type = :type', { type: PartnerEntryType.INCOME })
      .andWhere('entry.created_at >= :startDate', { startDate })
      .andWhere('entry.created_at < :endDate', { endDate })
      .getRawOne();

    return parseFloat(result.total) || 0;
  }

  async findOverdueEntries(partnerId: string, daysOverdue: number = 30): Promise<PartnerPrivateEntry[]> {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysOverdue);

    return this.repository
      .createQueryBuilder('entry')
      .where('entry.partner_id = :partnerId', { partnerId })
      .andWhere('entry.due_date IS NOT NULL')
      .andWhere('entry.due_date < :cutoffDate', { cutoffDate })
      .andWhere('entry.status != :status', { status: PartnerEntryStatus.CLOSED })
      .orderBy('entry.due_date', 'ASC')
      .getMany();
  }

  async addPayment(id: string, paymentAmount: number, notes?: string): Promise<PartnerPrivateEntry> {
    const entry = await this.repository.findOne({ where: { id } });
    if (!entry) {
      throw new Error(`PartnerPrivateEntry with id ${id} not found`);
    }

    const newPaidAmount = entry.paidAmount + paymentAmount;
    let newStatus = entry.status;

    if (entry.amount && newPaidAmount >= entry.amount) {
      newStatus = PartnerEntryStatus.CLOSED;
    } else if (newPaidAmount > entry.paidAmount) {
      newStatus = PartnerEntryStatus.PARTIALLY_PAID;
    }

    return this.update(id, {
      paidAmount: newPaidAmount,
      status: newStatus,
      metadata: {
        ...entry.metadata,
        lastPayment: {
          amount: paymentAmount,
          date: new Date(),
          notes,
        },
      },
    });
  }

  async findByTags(partnerId: string, tags: PartnerEntryTag[]): Promise<PartnerPrivateEntry[]> {
    return this.repository
      .createQueryBuilder('entry')
      .where('entry.partner_id = :partnerId', { partnerId })
      .andWhere('entry.tags && ARRAY[:...tags]', { tags })
      .orderBy('entry.created_at', 'DESC')
      .getMany();
  }
}
