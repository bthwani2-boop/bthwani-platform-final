import {
  Controller,
  Post,
  Get,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  HttpCode,
  HttpStatus,
  NotFoundException,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { AssetService } from '../../application/services/asset.service';
import { CreateAssetDto } from '../dto/create-asset.dto';
import { AssetEntity } from '../../infrastructure/entities/asset.entity';
import { CursorPaginationDto } from '../dto/common/pagination.dto';
import { JwtAuthGuard } from '@core/guards/jwt-auth.guard';
import { IdempotencyGuard } from '@core/guards/idempotency.guard';
import { RbacGuard, Roles } from '@core/guards/rbac.guard';

@ApiTags('DASH-FIN')
@Controller('assets/assets')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RbacGuard)
export class AssetsAssetController {
  constructor(private readonly assetService: AssetService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @UseGuards(IdempotencyGuard)
  @Roles('admin')
  @ApiOperation({ summary: 'Create asset', operationId: 'assets_create_asset' })
  @ApiResponse({ status: 201, description: 'Asset created successfully', type: AssetEntity })
  @ApiResponse({ status: 400, description: 'Error response' })
  async createAsset(@Body() dto: CreateAssetDto): Promise<AssetEntity> {
    return this.assetService.createAsset(dto);
  }

  @Get()
  @Roles('admin')
  @ApiOperation({ summary: 'List assets', operationId: 'assets_list_assets' })
  @ApiResponse({ status: 200, description: 'Assets list', type: [AssetEntity] })
  @ApiResponse({ status: 400, description: 'Error response' })
  async listAssets(@Query() query: CursorPaginationDto): Promise<AssetEntity[]> {
    return this.assetService.listAssets({
      limit: query.limit,
      cursor: query.cursor,
    });
  }

  @Get('search')
  @Roles('admin')
  @ApiOperation({ summary: 'Search assets', operationId: 'assets_search_assets' })
  @ApiResponse({ status: 200, description: 'Assets search results', type: [AssetEntity] })
  async searchAssets(
    @Query('category') category?: string,
    @Query('status') status?: string,
    @Query('dateFrom') dateFrom?: string,
    @Query('dateTo') dateTo?: string,
    @Query() pagination?: CursorPaginationDto,
  ): Promise<AssetEntity[]> {
    return this.assetService.searchAssets({
      category: category as any,
      status: status as any,
      dateFrom: dateFrom ? new Date(dateFrom) : undefined,
      dateTo: dateTo ? new Date(dateTo) : undefined,
      limit: pagination?.limit,
      cursor: pagination?.cursor,
    });
  }

  @Get(':id')
  @Roles('admin')
  @ApiOperation({ summary: 'Get asset by ID', operationId: 'assets_get_asset' })
  @ApiResponse({ status: 200, description: 'Asset found', type: AssetEntity })
  @ApiResponse({ status: 404, description: 'Asset not found' })
  @ApiResponse({ status: 400, description: 'Error response' })
  async getAsset(@Param('id') id: string): Promise<AssetEntity> {
    return this.assetService.getAsset(id);
  }

  @Patch(':id')
  @Roles('admin')
  @UseGuards(IdempotencyGuard)
  @ApiOperation({ summary: 'Update asset', operationId: 'assets_update_asset' })
  @ApiResponse({ status: 200, description: 'Asset updated', type: AssetEntity })
  @ApiResponse({ status: 404, description: 'Asset not found' })
  async updateAsset(
    @Param('id') id: string,
    @Body() body: { name?: string; category?: string; description?: string; status?: string; residual_value?: number },
  ): Promise<AssetEntity> {
    return this.assetService.updateAsset(id, body);
  }

  @Delete(':id/archive')
  @Roles('admin')
  @UseGuards(IdempotencyGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Archive asset', operationId: 'assets_archive_asset' })
  @ApiResponse({ status: 200, description: 'Asset archived', type: AssetEntity })
  async archiveAsset(@Param('id') id: string, @Body('reason') reason?: string): Promise<AssetEntity> {
    return this.assetService.archiveAsset(id, reason);
  }

  @Delete(':id/dispose')
  @Roles('admin')
  @UseGuards(IdempotencyGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Dispose asset', operationId: 'assets_dispose_asset' })
  @ApiResponse({ status: 200, description: 'Asset disposed', type: AssetEntity })
  async disposeAsset(
    @Param('id') id: string,
    @Body() body: { disposal_date: string; reason?: string },
  ): Promise<AssetEntity> {
    return this.assetService.disposeAsset(id, new Date(body.disposal_date), body.reason);
  }
}
