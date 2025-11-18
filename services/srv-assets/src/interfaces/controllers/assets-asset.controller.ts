import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { AssetRepository } from '../../infrastructure/repositories/asset.repository';
import { CreateAssetDto } from '../dto/create-asset.dto';
import { AssetEntity } from '../../infrastructure/entities/asset.entity';
import { InjectRepository, InjectEntityManager } from '@mikro-orm/nestjs';
import { EntityRepository, EntityManager } from '@mikro-orm/core';

@ApiTags('Assets')
@Controller('assets')
@ApiBearerAuth()
export class AssetsAssetController {
  constructor(
    @InjectRepository(AssetEntity)
    private readonly assetRepo: EntityRepository<AssetEntity>,
    @InjectEntityManager('default')
    private readonly em: EntityManager,
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create asset' })
  @ApiResponse({ status: 201, description: 'Asset created' })
  async createAsset(@Body() dto: CreateAssetDto) {
    const asset = new AssetEntity();
    asset.asset_code = dto.asset_code;
    asset.name = dto.name;
    asset.category = dto.category;
    asset.purchase_date = new Date(dto.purchase_date);
    asset.purchase_cost = dto.purchase_cost;
    asset.useful_life_months = dto.useful_life_months;
    asset.residual_value = dto.residual_value || 0;
    if (dto.ledger_account_cost_id !== undefined) {
      asset.ledger_account_cost_id = dto.ledger_account_cost_id;
    }
    if (dto.ledger_account_depr_id !== undefined) {
      asset.ledger_account_depr_id = dto.ledger_account_depr_id;
    }
    if (dto.description !== undefined) {
      asset.description = dto.description;
    }

    this.em.persist(asset);
    await this.em.flush();

    return asset;
  }

  @Get()
  @ApiOperation({ summary: 'List assets' })
  @ApiResponse({ status: 200, description: 'Assets list' })
  async listAssets() {
    return this.assetRepo.find({});
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get asset by ID' })
  @ApiResponse({ status: 200, description: 'Asset found' })
  async getAsset(@Param('id') id: string) {
    const asset = await this.assetRepo.findOne({ id });
    if (!asset) {
      throw new Error('Asset not found');
    }
    return asset;
  }
}

