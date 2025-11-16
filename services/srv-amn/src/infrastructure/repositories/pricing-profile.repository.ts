import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@mikro-orm/nestjs';
import { EntityRepository } from '@mikro-orm/core';
import { PricingProfileEntity, PricingScope } from '../entities/pricing-profile.entity';

@Injectable()
export class PricingProfileRepository {
  constructor(
    @InjectRepository(PricingProfileEntity)
    private readonly repository: EntityRepository<PricingProfileEntity>,
  ) {}

  async findOne(id: string): Promise<PricingProfileEntity | null> {
    return this.repository.findOne({ id });
  }

  async findGlobal(): Promise<PricingProfileEntity | null> {
    return this.repository.findOne({ scope: PricingScope.GLOBAL });
  }

  async findByZone(zoneId: string): Promise<PricingProfileEntity | null> {
    return this.repository.findOne({ zone_id: zoneId });
  }
}

