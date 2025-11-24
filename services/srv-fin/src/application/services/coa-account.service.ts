import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@mikro-orm/nestjs';
import { EntityRepository } from '@mikro-orm/core';
import { LedgerAccountEntity } from '../../infrastructure/entities/ledger-account.entity';

export interface AccountResolutionRequest {
  code?: string;
  nameAr?: string;
  nameEn?: string;
  type?: string;
  category?: string;
}

@Injectable()
export class CoaAccountService {
  constructor(
    @InjectRepository(LedgerAccountEntity)
    private readonly ledgerAccountRepository: EntityRepository<LedgerAccountEntity>,
  ) {}

  /**
   * Get ledger account by COA code
   */
  async getAccountByCode(code: string): Promise<LedgerAccountEntity> {
    const account = await this.ledgerAccountRepository.findOne({ code });
    if (!account) {
      throw new NotFoundException(`Ledger account with code ${code} not found`);
    }
    return account;
  }

  /**
   * Get ledger account by ID
   */
  async getAccountById(id: string): Promise<LedgerAccountEntity> {
    const account = await this.ledgerAccountRepository.findOne({ id });
    if (!account) {
      throw new NotFoundException(`Ledger account with id ${id} not found`);
    }
    return account;
  }

  /**
   * Resolve account by various criteria
   */
  async resolveAccount(request: AccountResolutionRequest): Promise<LedgerAccountEntity> {
    let query: any = {};

    if (request.code) {
      query.code = request.code;
    } else if (request.nameAr) {
      query.name_ar = request.nameAr;
    } else if (request.nameEn) {
      query.name_en = request.nameEn;
    } else if (request.type) {
      query.type = request.type;
    } else if (request.category) {
      // This would require additional logic to map categories to accounts
      throw new Error('Category resolution not implemented yet');
    } else {
      throw new Error('No valid criteria provided for account resolution');
    }

    const account = await this.ledgerAccountRepository.findOne(query);
    if (!account) {
      throw new NotFoundException(`Ledger account not found for criteria: ${JSON.stringify(request)}`);
    }

    return account;
  }

  /**
   * Get all postable accounts (accounts that can have direct entries)
   */
  async getPostableAccounts(): Promise<LedgerAccountEntity[]> {
    return this.ledgerAccountRepository.find({ is_postable: true });
  }

  /**
   * Get accounts by type
   */
  async getAccountsByType(type: string): Promise<LedgerAccountEntity[]> {
    return this.ledgerAccountRepository.find({ type });
  }

  /**
   * Get revenue accounts
   */
  async getRevenueAccounts(): Promise<LedgerAccountEntity[]> {
    return this.getAccountsByType('revenue');
  }

  /**
   * Get expense accounts
   */
  async getExpenseAccounts(): Promise<LedgerAccountEntity[]> {
    return this.getAccountsByType('expense');
  }

  /**
   * Get asset accounts
   */
  async getAssetAccounts(): Promise<LedgerAccountEntity[]> {
    return this.getAccountsByType('asset');
  }

  /**
   * Get liability accounts
   */
  async getLiabilityAccounts(): Promise<LedgerAccountEntity[]> {
    return this.getAccountsByType('liability');
  }

  /**
   * Get equity accounts
   */
  async getEquityAccounts(): Promise<LedgerAccountEntity[]> {
    return this.getAccountsByType('equity');
  }

  /**
   * Get customer wallet liability account (2121)
   */
  async getCustomerWalletAccount(): Promise<LedgerAccountEntity> {
    return this.getAccountByCode('2121');
  }

  /**
   * Get platform revenue account (4100)
   */
  async getPlatformRevenueAccount(): Promise<LedgerAccountEntity> {
    return this.getAccountByCode('4100');
  }

  /**
   * Get delivery service revenue account (4110)
   */
  async getDeliveryRevenueAccount(): Promise<LedgerAccountEntity> {
    return this.getAccountByCode('4110');
  }

  /**
   * Get marketplace revenue account (4130)
   */
  async getMarketplaceRevenueAccount(): Promise<LedgerAccountEntity> {
    return this.getAccountByCode('4130');
  }

  /**
   * Validate account exists and is postable
   */
  async validateAccountForPosting(accountId: string): Promise<boolean> {
    const account = await this.getAccountById(accountId);
    return account.is_postable && account.is_active;
  }

  /**
   * Get account hierarchy (parent-child relationships)
   */
  async getAccountHierarchy(accountId: string): Promise<LedgerAccountEntity[]> {
    const account = await this.getAccountById(accountId);
    const hierarchy: LedgerAccountEntity[] = [account];

    let currentParentId = account.parent_id;
    while (currentParentId) {
      const parent = await this.getAccountById(currentParentId);
      hierarchy.unshift(parent); // Add to beginning
      currentParentId = parent.parent_id;
    }

    return hierarchy;
  }
}
