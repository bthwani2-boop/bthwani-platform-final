import {
  Controller,
  Get,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiResponse,
  ApiQuery,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../../../core/guards/jwt-auth.guard';
import { Roles } from '../../../core/guards/rbac.guard';
import { CurrentUser } from '../../../core/decorators/current-user.decorator';
import { JwtPayload } from '../../../core/strategies/jwt.strategy';
import { HeatmapService } from '../services/heatmap.service';
import {
  HeatmapQueryDto,
  CaptainHeatmapQueryDto,
  PartnerHeatmapQueryDto,
} from '../dto/heatmap-query.dto';
import {
  HeatmapResponseDto,
  CaptainHeatmapResponseDto,
  PartnerHeatmapResponseDto,
} from '../dto/heatmap-response.dto';

@ApiTags('Heatmap')
@Controller('api')
export class HeatmapController {
  constructor(private readonly heatmapService: HeatmapService) {}

  @Get('ops/heatmap')
  @UseGuards(JwtAuthGuard)
  @Roles('ops', 'fleet')
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Get heatmap data for Ops/Fleet dashboards',
    operationId: 'get_ops_heatmap',
    description: 'Returns heatmap tiles for demand, supply, or balance visualization',
  })
  @ApiResponse({
    status: 200,
    description: 'Heatmap data retrieved successfully',
    type: HeatmapResponseDto,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - ops or fleet role required' })
  @ApiResponse({ status: 404, description: 'Heatmap feature disabled' })
  async getOpsHeatmap(
    @Query() query: HeatmapQueryDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<HeatmapResponseDto> {
    return this.heatmapService.getHeatmap(query);
  }

  @Get('captain/heatmap')
  @UseGuards(JwtAuthGuard)
  @Roles('captain')
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Get simplified heatmap for Captain app',
    operationId: 'get_captain_heatmap',
    description: 'Returns hot zones with opportunity scores for captain guidance',
  })
  @ApiResponse({
    status: 200,
    description: 'Hot zones retrieved successfully',
    type: CaptainHeatmapResponseDto,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - captain role required' })
  async getCaptainHeatmap(
    @Query() query: CaptainHeatmapQueryDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<CaptainHeatmapResponseDto> {
    return this.heatmapService.getCaptainHeatmap(query);
  }

  @Get('partner/heatmap/pro')
  @UseGuards(JwtAuthGuard)
  @Roles('partner')
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Get heatmap for Partner Pro',
    operationId: 'get_partner_heatmap',
    description: 'Returns customer origin zones and peak hours/days (Pro subscription required)',
  })
  @ApiResponse({
    status: 200,
    description: 'Customer origins retrieved successfully',
    type: PartnerHeatmapResponseDto,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - partner role with Pro subscription required' })
  @ApiResponse({ status: 404, description: 'Heatmap feature disabled or Pro subscription not found' })
  async getPartnerHeatmap(
    @Query() query: PartnerHeatmapQueryDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<PartnerHeatmapResponseDto> {
    // TODO: Verify Pro subscription
    // const hasPro = await this.partnerService.hasProSubscription(user.sub);
    // if (!hasPro) {
    //   throw new ForbiddenException('Pro subscription required');
    // }

    return this.heatmapService.getPartnerHeatmap(user.sub, query);
  }
}

