import { Injectable } from '@nestjs/common';
import { InjectRepository, InjectEntityManager } from '@mikro-orm/nestjs';
import { EntityRepository, EntityManager } from '@mikro-orm/core';
import { PartnerEntity, PartnerStatus } from '../entities/partner.entity';

@Injectable()
export class PartnerRepository {
  constructor(
    @InjectRepository(PartnerEntity)
    private readonly repository: EntityRepository<PartnerEntity>,
    @InjectEntityManager('default')
    private readonly em: EntityManager,
  ) {}

  async findByIdentityUserId(identityUserId: string): Promise<PartnerEntity | null> {
    return this.repository.findOne({ identity_user_id: identityUserId });
  }

  async findByPhone(phone: string): Promise<PartnerEntity | null> {
    return this.repository.findOne({ phone });
  }

  async findActiveByPhone(phone: string): Promise<PartnerEntity | null> {
    return this.repository.findOne({
      phone,
      status: PartnerStatus.ACTIVE,
    });
  }

  async findById(id: string): Promise<PartnerEntity | null> {
    return this.repository.findOne({ id });
  }
}

