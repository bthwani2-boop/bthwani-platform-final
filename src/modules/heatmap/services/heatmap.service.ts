import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { RuntimeVariablesService } from '../../../shared/services/runtime-variables.service';
import { HeatmapQueryDto, HeatmapType, TimeBucket, ServiceFilter } from '../dto/heatmap-query.dto';
import {
  HeatmapResponseDto,
  HeatmapTileDto,
  CaptainHeatmapResponseDto,
  HotZoneDto,
  PartnerHeatmapResponseDto,
  CustomerOriginDto,
} from '../dto/heatmap-response.dto';
import { HeatmapRepository } from '../repositories/heatmap.repository';

@Injectable()
export class HeatmapService {
  private readonly logger = new Logger(HeatmapService.name);

  constructor(
    private readonly repository: HeatmapRepository,
    private readonly configService: ConfigService,
    private readonly runtimeVars: RuntimeVariablesService,
  ) {}

  /**
   * Get heatmap data for Ops/Fleet dashboards
   */
  async getHeatmap(query: HeatmapQueryDto): Promise<HeatmapResponseDto> {
    this.logger.log(
      `Getting heatmap: type=${query.type}, service=${query.service}, time_bucket=${query.time_bucket}`,
    );

    // Check if heatmap is enabled
    const enabled = await this.runtimeVars.getVar('VAR_HEATMAP_ENABLED', { defaultValue: true });
    if (!enabled) {
      throw new NotFoundException('Heatmap feature is disabled');
    }

    // Get configuration
    const tileSize = await this.runtimeVars.getVar('VAR_HEATMAP_TILE_SIZE_M', {
      defaultValue: 500,
    });
    const maxTiles =
      query.max_tiles ||
      ((await this.runtimeVars.getVar('VAR_HEATMAP_MAX_TILES', { defaultValue: 1000 })) as number);
    const minPoints = (await this.runtimeVars.getVar('VAR_HEATMAP_PRIVACY_MIN_POINTS', {
      defaultValue: 5,
    })) as number;

    // Parse bounds if provided
    let bounds: { north: number; south: number; east: number; west: number } | undefined;
    if (query.bounds) {
      const [north, south, east, west] = query.bounds.split(',').map(Number);
      if (
        north !== undefined &&
        south !== undefined &&
        east !== undefined &&
        west !== undefined
      ) {
        bounds = { north, south, east, west };
      } else {
        bounds = undefined;
      }
    }

    // Calculate time range from time bucket
    const timeRange = this.calculateTimeRange(query.time_bucket || TimeBucket.NOW);

    // Get tiles from repository
    const tiles = await this.repository.getTiles({
      type: query.type,
      service: query.service || ServiceFilter.ALL,
      timeRange,
      cityCode: query.city_code,
      bounds,
      maxTiles,
      minPoints,
      tileSize: tileSize as number,
    });

    return {
      tiles,
      metadata: {
        total_tiles: tiles.length,
        time_bucket: query.time_bucket || TimeBucket.NOW,
        service: query.service || ServiceFilter.ALL,
        generated_at: new Date().toISOString(),
      },
    };
  }

  /**
   * Get simplified heatmap for Captain app
   */
  async getCaptainHeatmap(query: {
    service?: ServiceFilter;
    bounds: string;
  }): Promise<CaptainHeatmapResponseDto> {
    this.logger.log(`Getting captain heatmap: service=${query.service}, bounds=${query.bounds}`);

    // Check if heatmap is enabled
    const enabled = await this.runtimeVars.getVar('VAR_HEATMAP_ENABLED', { defaultValue: true });
    if (!enabled) {
      return {
        hot_zones: [],
        generated_at: new Date().toISOString(),
        refresh_in_sec: 60,
      };
    }

    // Parse bounds
    const [north, south, east, west] = query.bounds.split(',').map(Number);
    const bounds = { north, south, east, west };

    // Get configuration
    const tileSize = await this.runtimeVars.getVar('VAR_HEATMAP_TILE_SIZE_M', {
      defaultValue: 500,
    });
    const minPoints = (await this.runtimeVars.getVar('VAR_HEATMAP_PRIVACY_MIN_POINTS', {
      defaultValue: 5,
    })) as number;
    const refreshSec = (await this.runtimeVars.getVar('VAR_HEATMAP_REFRESH_SEC', {
      defaultValue: 60,
    })) as number;

    // Get balance tiles (hot zones = demand > supply)
    const timeRange = this.calculateTimeRange(TimeBucket.NOW);
    const tiles = await this.repository.getTiles({
      type: HeatmapType.BALANCE,
      service: query.service || ServiceFilter.ALL,
      timeRange,
      bounds,
      maxTiles: 100, // Limit for captain app
      minPoints,
      tileSize: tileSize as number,
    });

    // Filter and transform to hot zones
    const hotZones: HotZoneDto[] = tiles
      .filter((tile) => tile.balance && tile.balance.status === 'hot')
      .map((tile) => ({
        tile_id: tile.tile_id,
        bounds: tile.bounds,
        heat_level: this.calculateHeatLevel(tile.balance!.ratio),
        opportunity_score: this.calculateOpportunityScore(tile.balance!.ratio),
        message: 'هذه المنطقة فيها فرص أعلى',
      }))
      .slice(0, 20); // Limit to top 20 hot zones

    return {
      hot_zones: hotZones,
      generated_at: new Date().toISOString(),
      refresh_in_sec: refreshSec,
    };
  }

  /**
   * Get heatmap for Partner Pro
   */
  async getPartnerHeatmap(
    partnerId: string,
    query: { time_bucket?: TimeBucket },
  ): Promise<PartnerHeatmapResponseDto> {
    this.logger.log(
      `Getting partner heatmap: partnerId=${partnerId}, time_bucket=${query.time_bucket}`,
    );

    // Check if heatmap is enabled
    const enabled = await this.runtimeVars.getVar('VAR_HEATMAP_ENABLED', { defaultValue: true });
    if (!enabled) {
      throw new NotFoundException('Heatmap feature is disabled');
    }

    // Get configuration
    const tileSize = await this.runtimeVars.getVar('VAR_HEATMAP_TILE_SIZE_M', {
      defaultValue: 500,
    });
    const minPoints = (await this.runtimeVars.getVar('VAR_HEATMAP_PRIVACY_MIN_POINTS', {
      defaultValue: 5,
    })) as number;

    // Calculate time range
    const timeRange = this.calculateTimeRange(query.time_bucket || TimeBucket.WEEK);

    // Get customer origin data for this partner
    const customerOrigins = await this.repository.getPartnerCustomerOrigins({
      partnerId,
      timeRange,
      minPoints,
      tileSize: tileSize as number,
    });

    return {
      customer_origins: customerOrigins,
      partner_id: partnerId,
      time_bucket: query.time_bucket || TimeBucket.WEEK,
      generated_at: new Date().toISOString(),
    };
  }

  /**
   * Calculate time range from time bucket
   */
  private calculateTimeRange(timeBucket: TimeBucket): { from: Date; to: Date } {
    const now = new Date();
    let from: Date;

    switch (timeBucket) {
      case TimeBucket.NOW:
        from = new Date(now.getTime() - 5 * 60 * 1000); // Last 5 minutes
        break;
      case TimeBucket.LAST_15M:
        from = new Date(now.getTime() - 15 * 60 * 1000);
        break;
      case TimeBucket.LAST_1H:
        from = new Date(now.getTime() - 60 * 60 * 1000);
        break;
      case TimeBucket.TODAY:
        from = new Date(now.setHours(0, 0, 0, 0));
        break;
      case TimeBucket.WEEK:
        from = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      default:
        from = new Date(now.getTime() - 5 * 60 * 1000);
    }

    return { from, to: now };
  }

  /**
   * Calculate heat level from ratio
   */
  private calculateHeatLevel(ratio: number): 'low' | 'medium' | 'high' {
    if (ratio >= 2.0) return 'high';
    if (ratio >= 1.5) return 'medium';
    return 'low';
  }

  /**
   * Calculate opportunity score (0-1)
   */
  private calculateOpportunityScore(ratio: number): number {
    // Normalize ratio to 0-1 scale (assuming max ratio of 5.0)
    return Math.min(ratio / 5.0, 1.0);
  }
}
