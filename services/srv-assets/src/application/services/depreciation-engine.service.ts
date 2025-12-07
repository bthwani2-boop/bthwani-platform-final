import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository, InjectEntityManager } from '@mikro-orm/nestjs';
import { EntityRepository, EntityManager } from '@mikro-orm/core';
import { AssetEntity } from '../../infrastructure/entities/asset.entity';
import { DepreciationEntryEntity } from '../../infrastructure/entities/depreciation-entry.entity';
import { AssetStatus } from '../../domain';
import { ASSETS_CONFIG } from '../../config';
import { AssetRepository } from '../../infrastructure/repositories/asset.repository';
import { DepreciationEntryRepository } from '../../infrastructure/repositories/depreciation-entry.repository';
import { LoggerService } from '@core/services/logger.service';

export interface CalculateDepreciationInput {
  period: string; // YYYY-MM
  assetIds?: string[];
}

@Injectable()
export class DepreciationEngine {
  constructor(
    @InjectRepository(AssetEntity)
    private readonly assetRepo: EntityRepository<AssetEntity>,
    @InjectRepository(DepreciationEntryEntity)
    private readonly depreciationRepo: EntityRepository<DepreciationEntryEntity>,
    @InjectEntityManager('default')
    private readonly em: EntityManager,
    private readonly logger: LoggerService,
  ) {}

  /**
   * Calculate depreciation for a single asset and period
   */
  async calculateDepreciationForAsset(
    assetId: string,
    period: string,
  ): Promise<DepreciationEntryEntity> {
    const asset = await this.assetRepo.findOne({ id: assetId });
    if (!asset) {
      throw new BadRequestException({
        type: 'https://errors.bthwani.com/assets/asset_not_found',
        title: 'Asset Not Found',
        status: 400,
        code: 'ASSETS-400-ASSET-NOT-FOUND',
        detail: `Asset with id ${assetId} not found`,
      });
    }

    // Check if depreciation already calculated for this period
    const existing = await this.depreciationRepo.findOne({
      asset_id: asset.id,
      period: period,
    });
    if (existing) {
      return existing; // Return existing entry
    }

    // Calculate monthly depreciation (straight-line method)
    const depreciableAmount = asset.purchase_cost - asset.residual_value;
    const monthlyDepreciation = Math.round(depreciableAmount / asset.useful_life_months);

    // Check if asset is fully depreciated
    const existingEntries = await this.depreciationRepo.find({
      asset_id: asset.id,
    });
    const totalDepreciated = existingEntries.reduce(
      (sum: number, e: DepreciationEntryEntity) => sum + Number(e.amount),
      0,
    );

    if (totalDepreciated >= depreciableAmount) {
      throw new BadRequestException({
        type: 'https://errors.bthwani.com/assets/asset_fully_depreciated',
        title: 'Asset Fully Depreciated',
        status: 400,
        code: 'ASSETS-400-ASSET-FULLY-DEPRECIATED',
        detail: `Asset ${assetId} is already fully depreciated`,
      });
    }

    // Create depreciation entry
    const entry = new DepreciationEntryEntity();
    entry.asset = asset;
    entry.period = period;
    entry.amount = Math.min(monthlyDepreciation, depreciableAmount - totalDepreciated);

    this.em.persist(entry);
    await this.em.flush();

    this.logger.log('Depreciation calculated', {
      assetId,
      period,
      amount: entry.amount,
    });

    return entry;
  }

  /**
   * Calculate depreciation for a period (batch for multiple assets)
   */
  async calculateDepreciation(
    input: CalculateDepreciationInput,
  ): Promise<DepreciationEntryEntity[]> {
    // Get assets
    let assets: AssetEntity[];
    if (input.assetIds && input.assetIds.length > 0) {
      const foundAssets = await Promise.all(
        input.assetIds.map((id) => this.assetRepo.findOne({ id })),
      );
      assets = foundAssets.filter((a) => a !== null) as AssetEntity[];
    } else {
      assets = await this.assetRepo.find({ status: AssetStatus.ACTIVE });
    }

    const entries: DepreciationEntryEntity[] = [];

    for (const asset of assets) {
      // Check if depreciation already calculated for this period
      const existing = await this.depreciationRepo.findOne({
        asset_id: asset.id,
        period: input.period,
      });
      if (existing) {
        continue; // Skip if already calculated
      }

      // Calculate monthly depreciation (straight-line method)
      const depreciableAmount = asset.purchase_cost - asset.residual_value;
      const monthlyDepreciation = Math.round(depreciableAmount / asset.useful_life_months);

      // Check if asset is fully depreciated
      const existingEntries = await this.depreciationRepo.find({
        asset_id: asset.id,
      });
      const totalDepreciated = existingEntries.reduce(
        (sum: number, e: DepreciationEntryEntity) => sum + Number(e.amount),
        0,
      );

      if (totalDepreciated >= depreciableAmount) {
        continue; // Asset fully depreciated
      }

      // Create depreciation entry
      const entry = new DepreciationEntryEntity();
      entry.asset = asset;
      entry.period = input.period;
      entry.amount = Math.min(monthlyDepreciation, depreciableAmount - totalDepreciated);

      this.em.persist(entry);
      entries.push(entry);
    }

    await this.em.flush();

    return entries;
  }

  /**
   * Get depreciation schedule for an asset
   */
  async getDepreciationSchedule(assetId: string): Promise<DepreciationEntryEntity[]> {
    return this.depreciationRepo.find({ asset_id: assetId });
  }
}
