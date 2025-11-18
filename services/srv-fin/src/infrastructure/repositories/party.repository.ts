import { EntityRepository, EntityManager } from '@mikro-orm/core';
import { PartyEntity } from '../entities/party.entity';
import { PartyType } from '../../domain';

export class PartyRepository extends EntityRepository<PartyEntity> {
  constructor(em: EntityManager) {
    super(em, PartyEntity);
  }

  async findByType(type: PartyType): Promise<PartyEntity[]> {
    return this.find({ type, is_active: true });
  }

  async findByExternalRef(
    externalRef: string,
  ): Promise<PartyEntity | null> {
    return this.findOne({ external_ref: externalRef });
  }

  async findByName(name: string): Promise<PartyEntity[]> {
    return this.find({
      $or: [{ name: { $ilike: `%${name}%` } }, { name_ar: { $ilike: `%${name}%` } }],
      is_active: true,
    });
  }
}

