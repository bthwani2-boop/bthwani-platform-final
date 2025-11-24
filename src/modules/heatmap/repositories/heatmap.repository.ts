import { Injectable, Logger } from '@nestjs/common';
import { InjectEntityManager } from '@mikro-orm/nestjs';
import { EntityManager } from '@mikro-orm/core';
import { HeatmapType, ServiceFilter } from '../dto/heatmap-query.dto';
import { HeatmapTileDto, CustomerOriginDto } from '../dto/heatmap-response.dto';

export interface GetTilesParams {
  type: HeatmapType;
  service: ServiceFilter;
  timeRange: { from: Date; to: Date };
  cityCode?: string;
  bounds?: { north: number; south: number; east: number; west: number };
  maxTiles: number;
  minPoints: number;
  tileSize: number;
}

export interface GetPartnerCustomerOriginsParams {
  partnerId: string;
  timeRange: { from: Date; to: Date };
  minPoints: number;
  tileSize: number;
}

@Injectable()
export class HeatmapRepository {
  private readonly logger = new Logger(HeatmapRepository.name);

  constructor(
    @InjectEntityManager('default')
    private readonly em: EntityManager,
  ) {}

  /**
   * Get heatmap tiles from Materialized View
   */
  async getTiles(params: GetTilesParams): Promise<HeatmapTileDto[]> {
    this.logger.log(`Getting tiles: type=${params.type}, service=${params.service}`);

    try {
      let query: string;
      const queryParams: any[] = [];
      let paramIndex = 1;

      // Build WHERE clause
      const whereConditions: string[] = [];

      // Time range filter
      whereConditions.push(`time_bucket >= $${paramIndex}`);
      queryParams.push(params.timeRange.from);
      paramIndex++;

      whereConditions.push(`time_bucket <= $${paramIndex}`);
      queryParams.push(params.timeRange.to);
      paramIndex++;

      // Service filter
      if (params.service !== ServiceFilter.ALL) {
        whereConditions.push(`service_code = $${paramIndex}`);
        queryParams.push(params.service.toUpperCase());
        paramIndex++;
      }

      // Bounds filter (if provided)
      if (params.bounds) {
        // Note: This is a simplified bounds check
        // In production, you'd need to calculate which tiles fall within bounds
        // For now, we'll filter after fetching
      }

      // Select appropriate Materialized View based on type
      if (params.type === HeatmapType.DEMAND) {
        query = `
          SELECT 
            tile_id,
            time_bucket,
            service_code,
            total_orders,
            pending_orders,
            in_progress_orders,
            completed_orders,
            dsh_orders,
            amn_orders
          FROM heatmap_tiles_demand
          WHERE ${whereConditions.join(' AND ')}
            AND total_orders >= $${paramIndex}
          ORDER BY total_orders DESC
          LIMIT $${paramIndex + 1}
        `;
        queryParams.push(params.minPoints);
        queryParams.push(params.maxTiles);
      } else if (params.type === HeatmapType.SUPPLY) {
        query = `
          SELECT 
            tile_id,
            time_bucket,
            service_code,
            total_captains,
            available_captains,
            busy_captains,
            dsh_captains,
            amn_captains
          FROM heatmap_tiles_supply
          WHERE ${whereConditions.join(' AND ')}
            AND total_captains >= $${paramIndex}
          ORDER BY total_captains DESC
          LIMIT $${paramIndex + 1}
        `;
        queryParams.push(params.minPoints);
        queryParams.push(params.maxTiles);
      } else {
        // BALANCE: Join demand and supply
        query = `
          SELECT 
            COALESCE(d.tile_id, s.tile_id) AS tile_id,
            COALESCE(d.time_bucket, s.time_bucket) AS time_bucket,
            COALESCE(d.service_code, s.service_code) AS service_code,
            COALESCE(d.total_orders, 0) AS total_orders,
            COALESCE(s.total_captains, 0) AS total_captains,
            COALESCE(s.available_captains, 0) AS available_captains,
            COALESCE(s.busy_captains, 0) AS busy_captains
          FROM heatmap_tiles_demand d
          FULL OUTER JOIN heatmap_tiles_supply s
            ON d.tile_id = s.tile_id 
            AND d.time_bucket = s.time_bucket 
            AND d.service_code = s.service_code
          WHERE (d.time_bucket >= $1 AND d.time_bucket <= $2)
             OR (s.time_bucket >= $1 AND s.time_bucket <= $2)
            ${params.service !== ServiceFilter.ALL ? `AND COALESCE(d.service_code, s.service_code) = $${paramIndex}` : ''}
            AND (COALESCE(d.total_orders, 0) + COALESCE(s.total_captains, 0)) >= $${paramIndex + (params.service !== ServiceFilter.ALL ? 1 : 0)}
          ORDER BY COALESCE(d.total_orders, 0) DESC
          LIMIT $${paramIndex + (params.service !== ServiceFilter.ALL ? 2 : 1)}
        `;
        if (params.service !== ServiceFilter.ALL) {
          queryParams.splice(2, 0, params.service.toUpperCase());
        }
        queryParams.push(params.minPoints);
        queryParams.push(params.maxTiles);
      }

      const result = await this.em.getConnection().execute(query, queryParams);

      // Transform results to DTOs
      const tiles: HeatmapTileDto[] = result.rows
        .map((row: any) => {
          const tile: HeatmapTileDto = {
            tile_id: row.tile_id,
            bounds: this.calculateBoundsFromTileId(row.tile_id, params.tileSize),
            timestamp: row.time_bucket?.toISOString() || new Date().toISOString(),
          };

          if (params.type === HeatmapType.DEMAND || params.type === HeatmapType.BALANCE) {
            tile.demand = {
              total_orders: parseInt(row.total_orders) || 0,
              pending_orders: parseInt(row.pending_orders) || 0,
              in_progress_orders: parseInt(row.in_progress_orders) || 0,
              completed_orders: parseInt(row.completed_orders) || 0,
              dsh_orders: parseInt(row.dsh_orders) || 0,
              amn_orders: parseInt(row.amn_orders) || 0,
            };
          }

          if (params.type === HeatmapType.SUPPLY || params.type === HeatmapType.BALANCE) {
            tile.supply = {
              total_captains: parseInt(row.total_captains) || 0,
              available_captains: parseInt(row.available_captains) || 0,
              busy_captains: parseInt(row.busy_captains) || 0,
              dsh_captains: parseInt(row.dsh_captains) || 0,
              amn_captains: parseInt(row.amn_captains) || 0,
            };
          }

          if (params.type === HeatmapType.BALANCE && tile.demand && tile.supply) {
            const ratio =
              tile.supply.total_captains > 0
                ? tile.demand.total_orders / tile.supply.total_captains
                : tile.demand.total_orders > 0
                  ? 999
                  : 0;

            tile.balance = {
              ratio,
              status: ratio >= 1.5 ? 'hot' : ratio <= 0.7 ? 'cold' : 'balanced',
            };
          }

          // Filter by bounds if provided
          if (params.bounds && tile.bounds) {
            if (
              tile.bounds.north > params.bounds.north ||
              tile.bounds.south < params.bounds.south ||
              tile.bounds.east > params.bounds.east ||
              tile.bounds.west < params.bounds.west
            ) {
              return null;
            }
          }

          return tile;
        })
        .filter(
          (tile: HeatmapTileDto | null): tile is HeatmapTileDto => tile !== null,
        );

      return tiles;
    } catch (error) {
      this.logger.error(`Error getting tiles: ${error.message}`, error.stack);
      // Return empty array on error (graceful degradation)
      return [];
    }
  }

  /**
   * Get customer origin data for partner
   */
  async getPartnerCustomerOrigins(
    params: GetPartnerCustomerOriginsParams,
  ): Promise<CustomerOriginDto[]> {
    this.logger.log(`Getting partner customer origins: partnerId=${params.partnerId}`);

    try {
      const query = `
        SELECT 
          calculate_tile_id(o.delivery_lat, o.delivery_lng, $1) AS tile_id,
          COUNT(*) AS order_count,
          ARRAY_AGG(DISTINCT TO_CHAR(o.created_at, 'HH24:MI')) AS peak_hours,
          ARRAY_AGG(DISTINCT TO_CHAR(o.created_at, 'Day')) AS peak_days,
          AVG(o.total_amount) AS average_order_value
        FROM orders o
        WHERE o.partner_id = $2
          AND o.created_at >= $3
          AND o.created_at <= $4
          AND o.delivery_lat IS NOT NULL
          AND o.delivery_lng IS NOT NULL
        GROUP BY tile_id
        HAVING COUNT(*) >= $5
        ORDER BY order_count DESC
        LIMIT 100
      `;

      const result = await this.em
        .getConnection()
        .execute(query, [
          params.tileSize,
          params.partnerId,
          params.timeRange.from,
          params.timeRange.to,
          params.minPoints,
        ]);

      return result.rows.map((row: any) => ({
        tile_id: row.tile_id,
        bounds: this.calculateBoundsFromTileId(row.tile_id, params.tileSize),
        order_count: parseInt(row.order_count),
        peak_hours: row.peak_hours || [],
        peak_days: row.peak_days || [],
        average_order_value: parseFloat(row.average_order_value) || 0,
      }));
    } catch (error) {
      this.logger.error(`Error getting partner customer origins: ${error.message}`, error.stack);
      return [];
    }
  }

  /**
   * Calculate bounds from tile_id
   * tile_id format: tile_{lat_index}_{lng_index}
   */
  private calculateBoundsFromTileId(
    tileId: string,
    tileSize: number,
  ): {
    north: number;
    south: number;
    east: number;
    west: number;
  } {
    // Parse tile_id: tile_123_456
    const parts = tileId.replace('tile_', '').split('_');
    if (parts.length !== 2) {
      // Fallback: return default bounds
      return { north: 0, south: 0, east: 0, west: 0 };
    }

    const latPart = parts[0];
    const lngPart = parts[1];
    if (!latPart || !lngPart) {
      // Fallback: return default bounds
      return { north: 0, south: 0, east: 0, west: 0 };
    }

    const latIndex = parseInt(latPart, 10);
    const lngIndex = parseInt(lngPart, 10);

    // Approximate meters per degree
    const metersPerDegreeLat = 111320.0;
    const metersPerDegreeLng = 111320.0 * Math.cos(Math.PI / 4); // Approximate for Yemen

    const tileSizeDegLat = tileSize / metersPerDegreeLat;
    const tileSizeDegLng = tileSize / metersPerDegreeLng;

    return {
      north: (latIndex + 1) * tileSizeDegLat,
      south: latIndex * tileSizeDegLat,
      east: (lngIndex + 1) * tileSizeDegLng,
      west: lngIndex * tileSizeDegLng,
    };
  }
}
