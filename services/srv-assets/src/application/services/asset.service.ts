import { Injectable, NotFoundException, BadRequestException, ConflictException } from '@nestjs/common';
import { AssetRepository } from '../../infrastructure/repositories/asset.repository';
import { AssetEntity } from '../../infrastructure/entities/asset.entity';
import { AssetStatus, AssetCategory } from '../../domain';
import { LoggerService } from '@core/services/logger.service';
import { CreateAssetDto } from '../../interfaces/dto/create-asset.dto';

export interface UpdateAssetInput {
  name?: string;
  category?: AssetCategory;
  description?: string;
  status?: AssetStatus;
  residual_value?: number;
}

export interface SearchAssetsFilters {
  category?: AssetCategory;
  status?: AssetStatus;
  dateFrom?: Date;
  dateTo?: Date;
  limit?: number;
  cursor?: string;
}

@Injectable()
export class AssetService {
  constructor(
    private readonly assetRepository: AssetRepository,
    private readonly logger: LoggerService,
  ) {}

  /**
   * Create Asset
   */
  async createAsset(dto: CreateAssetDto): Promise<AssetEntity> {
    // Check if asset_code already exists
    const existing = await this.assetRepository.findByAssetCode(dto.asset_code);
    if (existing) {
      throw new ConflictException({
        type: 'https://errors.bthwani.com/assets/asset_code_exists',
        title: 'Asset Code Already Exists',
        status: 409,
        code: 'ASSETS-409-ASSET-CODE-EXISTS',
        detail: `Asset with code ${dto.asset_code} already exists`,
      });
    }

    // Validate purchase date
    const purchaseDate = new Date(dto.purchase_date);
    if (isNaN(purchaseDate.getTime())) {
      throw new BadRequestException({
        type: 'https://errors.bthwani.com/assets/invalid_purchase_date',
        title: 'Invalid Purchase Date',
        status: 400,
        code: 'ASSETS-400-INVALID-PURCHASE-DATE',
        detail: 'Purchase date must be a valid date',
      });
    }

    // Validate useful life
    if (dto.useful_life_months <= 0) {
      throw new BadRequestException({
        type: 'https://errors.bthwani.com/assets/invalid_useful_life',
        title: 'Invalid Useful Life',
        status: 400,
        code: 'ASSETS-400-INVALID-USEFUL-LIFE',
        detail: 'Useful life must be greater than 0',
      });
    }

    const asset = new AssetEntity();
    asset.asset_code = dto.asset_code;
    asset.name = dto.name;
    asset.category = dto.category;
    asset.purchase_date = purchaseDate;
    asset.purchase_cost = dto.purchase_cost;
    asset.useful_life_months = dto.useful_life_months;
    asset.residual_value = dto.residual_value || 0;
    asset.ledger_account_cost_id = dto.ledger_account_cost_id;
    asset.ledger_account_depr_id = dto.ledger_account_depr_id;
    asset.description = dto.description;
    asset.status = AssetStatus.ACTIVE;

    const saved = await this.assetRepository.create(asset);

    this.logger.log('Asset created', {
      assetId: saved.id,
      assetCode: saved.asset_code,
    });

    return saved;
  }

  /**
   * Update Asset
   */
  async updateAsset(assetId: string, input: UpdateAssetInput): Promise<AssetEntity> {
    const asset = await this.assetRepository.findOne(assetId);
    if (!asset) {
      throw new NotFoundException({
        type: 'https://errors.bthwani.com/assets/asset_not_found',
        title: 'Asset Not Found',
        status: 404,
        code: 'ASSETS-404-ASSET-NOT-FOUND',
        detail: `Asset with id ${assetId} not found`,
      });
    }

    // Validate status transitions
    if (input.status && asset.status !== input.status) {
      // Only allow certain transitions
      if (asset.status === AssetStatus.DISPOSED) {
        throw new BadRequestException({
          type: 'https://errors.bthwani.com/assets/cannot_update_disposed',
          title: 'Cannot Update Disposed Asset',
          status: 400,
          code: 'ASSETS-400-CANNOT-UPDATE-DISPOSED',
          detail: 'Disposed assets cannot be updated',
        });
      }
    }

    // Update fields
    if (input.name !== undefined) {
      asset.name = input.name;
    }
    if (input.category !== undefined) {
      asset.category = input.category;
    }
    if (input.description !== undefined) {
      asset.description = input.description;
    }
    if (input.status !== undefined) {
      asset.status = input.status;
    }
    if (input.residual_value !== undefined) {
      asset.residual_value = input.residual_value;
    }

    const updated = await this.assetRepository.update(asset);

    this.logger.log('Asset updated', {
      assetId: updated.id,
      updatedFields: Object.keys(input),
    });

    return updated;
  }

  /**
   * Get Asset
   */
  async getAsset(assetId: string): Promise<AssetEntity> {
    const asset = await this.assetRepository.findOne(assetId);
    if (!asset) {
      throw new NotFoundException({
        type: 'https://errors.bthwani.com/assets/asset_not_found',
        title: 'Asset Not Found',
        status: 404,
        code: 'ASSETS-404-ASSET-NOT-FOUND',
        detail: `Asset with id ${assetId} not found`,
      });
    }
    return asset;
  }

  /**
   * List Assets
   */
  async listAssets(filters: SearchAssetsFilters): Promise<AssetEntity[]> {
    return this.assetRepository.search(filters);
  }

  /**
   * Archive Asset (Soft Delete)
   */
  async archiveAsset(assetId: string, reason?: string): Promise<AssetEntity> {
    const asset = await this.getAsset(assetId);

    // Check if asset has active assignments
    // TODO: Check with AssignmentRepository when available
    // if (hasActiveAssignments) {
    //   throw new BadRequestException('Cannot archive asset with active assignments');
    // }

    asset.status = AssetStatus.RETIRED;
    if (reason) {
      asset.metadata = { ...asset.metadata, archive_reason: reason };
    }

    const archived = await this.assetRepository.update(asset);

    this.logger.log('Asset archived', {
      assetId: archived.id,
      reason,
    });

    return archived;
  }

  /**
   * Dispose Asset
   */
  async disposeAsset(assetId: string, disposalDate: Date, reason?: string): Promise<AssetEntity> {
    const asset = await this.getAsset(assetId);

    // Validate disposal date
    if (disposalDate < asset.purchase_date) {
      throw new BadRequestException({
        type: 'https://errors.bthwani.com/assets/invalid_disposal_date',
        title: 'Invalid Disposal Date',
        status: 400,
        code: 'ASSETS-400-INVALID-DISPOSAL-DATE',
        detail: 'Disposal date cannot be before purchase date',
      });
    }

    asset.status = AssetStatus.DISPOSED;
    asset.metadata = {
      ...asset.metadata,
      disposal_date: disposalDate.toISOString(),
      disposal_reason: reason,
    };

    const disposed = await this.assetRepository.update(asset);

    this.logger.log('Asset disposed', {
      assetId: disposed.id,
      disposalDate,
      reason,
    });

    return disposed;
  }

  /**
   * Search Assets
   */
  async searchAssets(filters: SearchAssetsFilters): Promise<AssetEntity[]> {
    return this.assetRepository.search(filters);
  }
}
