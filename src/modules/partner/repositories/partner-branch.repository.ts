import { Injectable } from '@nestjs/common';
import { InjectRepository, InjectEntityManager } from '@mikro-orm/nestjs';
import { EntityRepository, EntityManager } from '@mikro-orm/core';
import { PartnerBranchEntity } from '../entities/partner-branch.entity';

@Injectable()
export class PartnerBranchRepository {
  constructor(
    @InjectRepository(PartnerBranchEntity)
    private readonly repository: EntityRepository<PartnerBranchEntity>,
    @InjectEntityManager('default')
    private readonly em: EntityManager,
  ) {}

  async findByPartnerId(partnerId: string): Promise<PartnerBranchEntity[]> {
    return this.repository.find({ partner_id: partnerId });
  }

  async findActiveByPartnerId(partnerId: string): Promise<PartnerBranchEntity[]> {
    return this.repository.find({
      partner_id: partnerId,
      is_active: true,
    });
  }

  async findById(id: string): Promise<PartnerBranchEntity | null> {
    return this.repository.findOne({ id });
  }
}

