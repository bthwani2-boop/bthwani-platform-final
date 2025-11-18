import { EntityRepository, EntityManager } from '@mikro-orm/core';
import { DepreciationEntryEntity } from '../entities/depreciation-entry.entity';

export class DepreciationEntryRepository extends EntityRepository<DepreciationEntryEntity> {
  constructor(em: EntityManager) {
    super(em, DepreciationEntryEntity);
  }

  async findByAssetId(assetId: string): Promise<DepreciationEntryEntity[]> {
    return this.find({ asset_id: assetId });
  }

  async findByPeriod(period: string): Promise<DepreciationEntryEntity[]> {
    return this.find({ period });
  }

  async findByAssetAndPeriod(
    assetId: string,
    period: string,
  ): Promise<DepreciationEntryEntity | null> {
    return this.findOne({ asset_id: assetId, period });
  }
}

