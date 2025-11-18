import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectRepository, InjectEntityManager } from '@mikro-orm/nestjs';
import { EntityRepository, EntityManager } from '@mikro-orm/core';
import { LedgerAccountEntity } from '../../infrastructure/entities/ledger-account.entity';
import { LedgerAccountType } from '../../domain';

export interface CreateLedgerAccountInput {
  code: string;
  name_ar: string;
  name_en: string;
  type: LedgerAccountType;
  parent_id?: string;
  is_postable?: boolean;
  dimension_tags?: Record<string, string>;
  description?: string;
}

@Injectable()
export class LedgerAccountService {
  constructor(
    @InjectRepository(LedgerAccountEntity)
    private readonly ledgerAccountRepo: EntityRepository<LedgerAccountEntity>,
    @InjectEntityManager('default')
    private readonly em: EntityManager,
  ) {}

  async create(input: CreateLedgerAccountInput): Promise<LedgerAccountEntity> {
    // Check if code already exists
    const existing = await this.ledgerAccountRepo.findByCode(input.code);
    if (existing) {
      throw new BadRequestException(
        `Ledger account with code ${input.code} already exists`,
      );
    }

    // Validate parent if provided
    if (input.parent_id) {
      const parent = await this.ledgerAccountRepo.findOne({
        id: input.parent_id,
      });
      if (!parent) {
        throw new NotFoundException(`Parent account not found: ${input.parent_id}`);
      }
    }

    const account = new LedgerAccountEntity();
    account.code = input.code;
    account.name_ar = input.name_ar;
    if (input.name_en !== undefined) {
      account.name_en = input.name_en;
    }
    account.type = input.type;
    if (input.parent_id !== undefined) {
      account.parent_id = input.parent_id;
    }
    account.is_postable = input.is_postable ?? true;
    if (input.dimension_tags !== undefined) {
      account.dimension_tags = input.dimension_tags;
    }
    if (input.description !== undefined) {
      account.description = input.description;
    }

    this.em.persist(account);
    await this.em.flush();

    return account;
  }

  async findOne(id: string): Promise<LedgerAccountEntity> {
    const account = await this.ledgerAccountRepo.findOne({ id });
    if (!account) {
      throw new NotFoundException(`Ledger account not found: ${id}`);
    }
    return account;
  }

  async findByCode(code: string): Promise<LedgerAccountEntity> {
    const account = await this.ledgerAccountRepo.findByCode(code);
    if (!account) {
      throw new NotFoundException(`Ledger account not found: ${code}`);
    }
    return account;
  }

  async findAll(): Promise<LedgerAccountEntity[]> {
    return this.ledgerAccountRepo.find({ is_active: true });
  }

  async findTree(): Promise<LedgerAccountEntity[]> {
    const roots = await this.ledgerAccountRepo.findRootAccounts();
    return roots;
  }

  async update(
    id: string,
    updates: Partial<CreateLedgerAccountInput>,
  ): Promise<LedgerAccountEntity> {
    const account = await this.findOne(id);

    if (updates.code && updates.code !== account.code) {
      const existing = await this.ledgerAccountRepo.findByCode(updates.code);
      if (existing) {
        throw new BadRequestException(
          `Ledger account with code ${updates.code} already exists`,
        );
      }
      account.code = updates.code;
    }

    if (updates.name_ar) account.name_ar = updates.name_ar;
    if (updates.name_en) account.name_en = updates.name_en;
    if (updates.type) account.type = updates.type;
    if (updates.parent_id !== undefined) account.parent_id = updates.parent_id;
    if (updates.is_postable !== undefined)
      account.is_postable = updates.is_postable;
    if (updates.dimension_tags) account.dimension_tags = updates.dimension_tags;
    if (updates.description !== undefined)
      account.description = updates.description;

    await this.em.flush();

    return account;
  }

  async deactivate(id: string): Promise<LedgerAccountEntity> {
    const account = await this.findOne(id);
    account.is_active = false;
    await this.em.flush();
    return account;
  }
}

