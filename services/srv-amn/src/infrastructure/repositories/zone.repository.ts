import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@mikro-orm/nestjs';
import { EntityRepository } from '@mikro-orm/core';
import { ZoneEntity } from '../entities/zone.entity';

@Injectable()
export class ZoneRepository {
  constructor(
    @InjectRepository(ZoneEntity)
    private readonly repository: EntityRepository<ZoneEntity>,
  ) {}

  async findOne(id: string): Promise<ZoneEntity | null> {
    return this.repository.findOne({ id });
  }

  async findAll(): Promise<ZoneEntity[]> {
    return this.repository.findAll();
  }
}

