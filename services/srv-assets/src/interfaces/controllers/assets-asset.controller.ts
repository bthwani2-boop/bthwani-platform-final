import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  Query,
  HttpCode,
  HttpStatus,
  NotFoundException,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { AssetRepository } from '../../infrastructure/repositories/asset.repository';
import { CreateAssetDto } from '../dto/create-asset.dto';
import { AssetEntity } from '../../infrastructure/entities/asset.entity';
import { InjectRepository, InjectEntityManager } from '@mikro-orm/nestjs';
import { EntityRepository, EntityManager } from '@mikro-orm/core';
import { CursorPaginationDto } from '../dto/common/pagination.dto';
import { JwtAuthGuard } from '@core/guards/jwt-auth.guard';
import { IdempotencyGuard } from '@core/guards/idempotency.guard';
import { RbacGuard, Roles } from '@core/guards/rbac.guard';

@ApiTags('DASH-FIN')
@Controller('assets/assets')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RbacGuard)
export class AssetsAssetController {
  constructor(
    @InjectRepository(AssetEntity)
    private readonly assetRepo: EntityRepository<AssetEntity>,
    @InjectEntityManager('default')
    private readonly em: EntityManager,
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @UseGuards(IdempotencyGuard)
  @Roles('admin')
  @ApiOperation({ summary: 'Create asset', operationId: 'assets_create_asset' })
  @ApiResponse({ status: 201, description: 'Asset created successfully', type: AssetEntity })
  @ApiResponse({ status: 400, description: 'Error response' })
  async createAsset(@Body() dto: CreateAssetDto): Promise<AssetEntity> {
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
  @Roles('admin')
  @ApiOperation({ summary: 'List assets', operationId: 'assets_list_assets' })
  @ApiResponse({ status: 200, description: 'Assets list', type: [AssetEntity] })
  @ApiResponse({ status: 400, description: 'Error response' })
  async listAssets(@Query() query: CursorPaginationDto): Promise<AssetEntity[]> {
    const limit = query.limit || 20;
    const cursor = query.cursor;

    const where: Record<string, unknown> = {};
    if (cursor) {
      where.id = { $gt: cursor };
    }

    return this.assetRepo.find(where, {
      limit,
      orderBy: { id: 'ASC' },
    });
  }

  @Get(':id')
  @Roles('admin')
  @ApiOperation({ summary: 'Get asset by ID', operationId: 'assets_get_asset' })
  @ApiResponse({ status: 200, description: 'Asset found', type: AssetEntity })
  @ApiResponse({ status: 404, description: 'Asset not found' })
  @ApiResponse({ status: 400, description: 'Error response' })
  async getAsset(@Param('id') id: string): Promise<AssetEntity> {
    const asset = await this.assetRepo.findOne({ id });
    if (!asset) {
      throw new NotFoundException({
        type: 'https://errors.bthwani.com/assets/asset_not_found',
        title: 'Asset Not Found',
        status: 404,
        code: 'ASSETS-404-ASSET-NOT-FOUND',
        detail: `Asset with id ${id} not found`,
      });
    }
    return asset;
  }
}
