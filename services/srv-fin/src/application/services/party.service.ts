import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectRepository, InjectEntityManager } from '@mikro-orm/nestjs';
import { EntityRepository, EntityManager } from '@mikro-orm/core';
import { PartyEntity } from '../../infrastructure/entities/party.entity';
import { PartyType } from '../../domain';

export interface CreatePartyInput {
  type: PartyType;
  name: string;
  name_ar?: string;
  external_ref?: string;
  default_ledger_account_id?: string;
  contact_info?: {
    email?: string;
    phone?: string;
    address?: string;
  };
  bank_details?: {
    bank_name?: string;
    account_number?: string;
    iban?: string;
    swift?: string;
  };
}

@Injectable()
export class PartyService {
  constructor(
    @InjectRepository(PartyEntity)
    private readonly partyRepo: EntityRepository<PartyEntity>,
    @InjectEntityManager('default')
    private readonly em: EntityManager,
  ) {}

  async create(input: CreatePartyInput): Promise<PartyEntity> {
    // Check if external_ref already exists
    if (input.external_ref) {
      const existing = await this.partyRepo.findByExternalRef(
        input.external_ref,
      );
      if (existing) {
        throw new BadRequestException(
          `Party with external_ref ${input.external_ref} already exists`,
        );
      }
    }

    const party = new PartyEntity();
    party.type = input.type;
    party.name = input.name;
    if (input.name_ar !== undefined) {
      party.name_ar = input.name_ar;
    }
    if (input.external_ref !== undefined) {
      party.external_ref = input.external_ref;
    }
    if (input.default_ledger_account_id !== undefined) {
      party.default_ledger_account_id = input.default_ledger_account_id;
    }
    if (input.contact_info !== undefined) {
      party.contact_info = input.contact_info;
    }
    if (input.bank_details !== undefined) {
      party.bank_details = input.bank_details;
    }

    this.em.persist(party);
    await this.em.flush();

    return party;
  }

  async findOne(id: string): Promise<PartyEntity> {
    const party = await this.partyRepo.findOne({ id });
    if (!party) {
      throw new NotFoundException(`Party not found: ${id}`);
    }
    return party;
  }

  async findByType(type: PartyType): Promise<PartyEntity[]> {
    return this.partyRepo.findByType(type);
  }

  async findByExternalRef(externalRef: string): Promise<PartyEntity> {
    const party = await this.partyRepo.findByExternalRef(externalRef);
    if (!party) {
      throw new NotFoundException(
        `Party not found with external_ref: ${externalRef}`,
      );
    }
    return party;
  }

  async search(query: string): Promise<PartyEntity[]> {
    return this.partyRepo.findByName(query);
  }

  async update(
    id: string,
    updates: Partial<CreatePartyInput>,
  ): Promise<PartyEntity> {
    const party = await this.findOne(id);

    if (updates.type) party.type = updates.type;
    if (updates.name) party.name = updates.name;
    if (updates.name_ar !== undefined) party.name_ar = updates.name_ar;
    if (updates.external_ref !== undefined)
      party.external_ref = updates.external_ref;
    if (updates.default_ledger_account_id !== undefined)
      party.default_ledger_account_id = updates.default_ledger_account_id;
    if (updates.contact_info) party.contact_info = updates.contact_info;
    if (updates.bank_details) party.bank_details = updates.bank_details;

    await this.em.flush();

    return party;
  }

  async deactivate(id: string): Promise<PartyEntity> {
    const party = await this.findOne(id);
    party.is_active = false;
    await this.em.flush();
    return party;
  }
}

