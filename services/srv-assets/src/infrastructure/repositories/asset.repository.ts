import { EntityRepository, EntityManager } from '@mikro-orm/core';
import { AssetEntity } from '../entities/asset.entity';
import { AssetStatus } from '../../domain';

export class AssetRepository extends EntityRepository<AssetEntity> {
  constructor(em: EntityManager) {
    super(em, AssetEntity);
  }

  async findByAssetCode(assetCode: string): Promise<AssetEntity | null> {
    return this.findOne({ asset_code: assetCode });
  }

  async findByStatus(status: AssetStatus): Promise<AssetEntity[]> {
    return this.find({ status });
  }

  async findActive(): Promise<AssetEntity[]> {
    return this.find({ status: AssetStatus.ACTIVE });
  }
}

