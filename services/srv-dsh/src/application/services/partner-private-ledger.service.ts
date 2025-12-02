import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PartnerPrivateEntryRepository } from '../../../infrastructure/repositories/partner-private-entry.repository';
import {
  PartnerPrivateEntry,
  PartnerEntryType,
  PartnerEntryStatus,
  PartnerEntryTag
} from '../../../infrastructure/entities/partner-private-entry.entity';

export interface CreateEntryDto {
  storeId?: string;
  type: PartnerEntryType;
  counterpartyName: string;
  amount?: number;
  description: string;
  dueDate?: Date;
  tags?: PartnerEntryTag[];
  attachmentUrl?: string;
}

export interface UpdateEntryDto {
  counterpartyName?: string;
  amount?: number;
  description?: string;
  dueDate?: Date;
  tags?: PartnerEntryTag[];
  attachmentUrl?: string;
}

export interface AddPaymentDto {
  amount: number;
  notes?: string;
}

@Injectable()
export class PartnerPrivateLedgerService {
  constructor(
    private readonly entryRepository: PartnerPrivateEntryRepository,
    private readonly configService: ConfigService,
  ) {}

  async createEntry(partnerId: string, userId: string, dto: CreateEntryDto): Promise<PartnerPrivateEntry> {
    // Validate entry
    if (dto.type !== PartnerEntryType.NOTE && !dto.amount) {
      throw new BadRequestException('Amount is required for non-note entries');
    }

    if (dto.amount && dto.amount <= 0) {
      throw new BadRequestException('Amount must be positive');
    }

    return this.entryRepository.create({
      partnerId,
      storeId: dto.storeId,
      type: dto.type,
      status: dto.amount ? PartnerEntryStatus.OPEN : PartnerEntryStatus.CLOSED, // Notes are closed by default
      counterpartyName: dto.counterpartyName,
      amount: dto.amount,
      description: dto.description,
      dueDate: dto.dueDate,
      tags: dto.tags,
      attachmentUrl: dto.attachmentUrl,
      createdByUserId: userId,
      lastModifiedByUserId: userId,
    });
  }

  async updateEntry(partnerId: string, entryId: string, userId: string, dto: UpdateEntryDto): Promise<PartnerPrivateEntry> {
    const entry = await this.entryRepository.findById(entryId);
    if (!entry || entry.partnerId !== partnerId) {
      throw new NotFoundException('Entry not found');
    }

    if (entry.status === PartnerEntryStatus.CLOSED) {
      throw new BadRequestException('Cannot update closed entry');
    }

    // Validate amount if being updated
    if (dto.amount !== undefined) {
      if (dto.amount <= 0) {
        throw new BadRequestException('Amount must be positive');
      }
    }

    return this.entryRepository.update(entryId, {
      ...dto,
      lastModifiedByUserId: userId,
    });
  }

  async deleteEntry(partnerId: string, entryId: string): Promise<void> {
    const entry = await this.entryRepository.findById(entryId);
    if (!entry || entry.partnerId !== partnerId) {
      throw new NotFoundException('Entry not found');
    }

    if (entry.status !== PartnerEntryStatus.OPEN) {
      throw new BadRequestException('Can only delete open entries');
    }

    await this.entryRepository.delete(entryId);
  }

  async addPayment(partnerId: string, entryId: string, userId: string, dto: AddPaymentDto): Promise<PartnerPrivateEntry> {
    const entry = await this.entryRepository.findById(entryId);
    if (!entry || entry.partnerId !== partnerId) {
      throw new NotFoundException('Entry not found');
    }

    if (entry.type === PartnerEntryType.NOTE) {
      throw new BadRequestException('Cannot add payment to note entries');
    }

    if (!entry.amount) {
      throw new BadRequestException('Entry has no amount');
    }

    if (dto.amount <= 0) {
      throw new BadRequestException('Payment amount must be positive');
    }

    if (entry.remainingAmount < dto.amount) {
      throw new BadRequestException('Payment amount exceeds remaining amount');
    }

    return this.entryRepository.addPayment(entryId, dto.amount, dto.notes);
  }

  async getEntries(partnerId: string, filters?: {
    storeId?: string;
    type?: PartnerEntryType;
    status?: PartnerEntryStatus;
    tags?: PartnerEntryTag[];
    limit?: number;
    offset?: number;
  }): Promise<PartnerPrivateEntry[]> {
    let entries: PartnerPrivateEntry[];

    if (filters?.storeId) {
      entries = await this.entryRepository.findByStoreId(filters.storeId, filters.limit, filters.offset);
    } else {
      entries = await this.entryRepository.findByPartnerId(partnerId, filters?.limit, filters.offset);
    }

    // Apply filters
    if (filters?.type) {
      entries = entries.filter(e => e.type === filters.type);
    }

    if (filters?.status) {
      entries = entries.filter(e => e.status === filters.status);
    }

    if (filters?.tags && filters.tags.length > 0) {
      entries = entries.filter(e => e.tags?.some(tag => filters.tags!.includes(tag)));
    }

    return entries;
  }

  async getBalanceSummary(partnerId: string): Promise<{
    totalReceivables: number;
    totalPayables: number;
    netBalance: number;
    overdueReceivables: number;
    overduePayables: number;
  }> {
    return this.entryRepository.getPartnerBalanceSummary(partnerId);
  }

  async getMonthlySummary(partnerId: string, year: number, month: number): Promise<{
    expenses: number;
    income: number;
    netCashFlow: number;
  }> {
    const [expenses, income] = await Promise.all([
      this.entryRepository.getMonthlyExpenses(partnerId, year, month),
      this.entryRepository.getMonthlyIncome(partnerId, year, month),
    ]);

    return {
      expenses,
      income,
      netCashFlow: income - expenses,
    };
  }

  async getOverdueEntries(partnerId: string, daysOverdue: number = 30): Promise<PartnerPrivateEntry[]> {
    return this.entryRepository.findOverdueEntries(partnerId, daysOverdue);
  }

  async getEntriesByTags(partnerId: string, tags: PartnerEntryTag[]): Promise<PartnerPrivateEntry[]> {
    return this.entryRepository.findByTags(partnerId, tags);
  }

  // Helper methods for Yemen-specific use cases
  async getCustomerDebts(partnerId: string): Promise<PartnerPrivateEntry[]> {
    return this.entryRepository.findOpenReceivables(partnerId);
  }

  async getSupplierDebts(partnerId: string): Promise<PartnerPrivateEntry[]> {
    return this.entryRepository.findOpenPayables(partnerId);
  }

  async getRentAndUtilities(partnerId: string): Promise<PartnerPrivateEntry[]> {
    return this.getEntriesByTags(partnerId, [PartnerEntryTag.RENT, PartnerEntryTag.UTILITIES]);
  }

  async getSalaryPayments(partnerId: string): Promise<PartnerPrivateEntry[]> {
    return this.getEntriesByTags(partnerId, [PartnerEntryTag.SALARY]);
  }

  // Quick stats for dashboard
  async getQuickStats(partnerId: string): Promise<{
    whatIOwe: number;        // Payables
    whatTheyOweMe: number;   // Receivables
    monthlyExpenses: number;
    monthlyIncome: number;
    overdueDebts: number;
  }> {
    const now = new Date();
    const [balanceSummary, monthlySummary, overdueEntries] = await Promise.all([
      this.getBalanceSummary(partnerId),
      this.getMonthlySummary(partnerId, now.getFullYear(), now.getMonth() + 1),
      this.getOverdueEntries(partnerId),
    ]);

    return {
      whatIOwe: balanceSummary.totalPayables,
      whatTheyOweMe: balanceSummary.totalReceivables,
      monthlyExpenses: monthlySummary.expenses,
      monthlyIncome: monthlySummary.income,
      overdueDebts: overdueEntries.length,
    };
  }
}
