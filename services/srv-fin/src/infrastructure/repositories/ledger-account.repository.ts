import { EntityRepository, EntityManager } from '@mikro-orm/core';
import { LedgerAccountEntity } from '../entities/ledger-account.entity';
import { LedgerAccountType } from '../../domain';

export class LedgerAccountRepository extends EntityRepository<LedgerAccountEntity> {
  constructor(em: EntityManager) {
    super(em, LedgerAccountEntity);
  }

  async findByCode(code: string): Promise<LedgerAccountEntity | null> {
    return this.findOne({ code });
  }

  async findByType(type: LedgerAccountType): Promise<LedgerAccountEntity[]> {
    return this.find({ type, is_active: true });
  }

  async findChildren(parentId: string): Promise<LedgerAccountEntity[]> {
    return this.find({ parent_id: parentId, is_active: true });
  }

  async findRootAccounts(): Promise<LedgerAccountEntity[]> {
    return this.find({ parent_id: null, is_active: true });
  }

  async findPostableAccounts(): Promise<LedgerAccountEntity[]> {
    return this.find({ is_postable: true, is_active: true });
  }
}

