# Heatmap Module

## Overview

The Heatmap Module provides heatmap visualization for orders and captains across the platform. It supports three main use cases:

1. **DASH-OPS/FLEET**: Full heatmap with demand, supply, and balance layers
2. **APP-CAPTAIN**: Simplified hot zones guidance
3. **APP-PARTNER Pro**: Customer origin analysis

## Architecture

```
heatmap/
  controllers/     # HTTP request handlers
    heatmap.controller.ts
  services/        # Business logic
    heatmap.service.ts
  repositories/    # Data access layer
    heatmap.repository.ts
  dto/             # Data Transfer Objects
    heatmap-query.dto.ts
    heatmap-response.dto.ts
```

## API Endpoints

### GET /api/ops/heatmap
**Roles**: `ops`, `fleet`

Get full heatmap data for dashboards.

**Query Parameters**:
- `type`: `demand` | `supply` | `balance` (required)
- `service`: `dsh` | `amn` | `all` (default: `all`)
- `time_bucket`: `now` | `15m` | `1h` | `today` | `week` (default: `now`)
- `city_code`: string (optional)
- `bounds`: `north,south,east,west` (optional)
- `max_tiles`: number (default: 1000)

### GET /api/captain/heatmap
**Roles**: `captain`

Get simplified hot zones for captain guidance.

**Query Parameters**:
- `service`: `dsh` | `amn` | `all` (default: `all`)
- `bounds`: `north,south,east,west` (required)

### GET /api/partner/heatmap/pro
**Roles**: `partner` (with Pro subscription)

Get customer origin zones and peak hours/days.

**Query Parameters**:
- `time_bucket`: `today` | `week` | `month` (default: `week`)

## Guards & Policies

- **G-BAR-PERF≤150ms**: Optimized queries with Materialized Views and caching
- **G-PRIVACY-EXPORT**: Aggregated data only, no PII
- **G-NO-SECRETS**: No phone numbers or names in responses
- **G-RBAC/ABAC**: Role-based access control

## Runtime Variables

- `VAR_HEATMAP_ENABLED`: Enable/disable heatmap (default: `true`)
- `VAR_HEATMAP_TILE_SIZE_M`: Tile size in meters (default: `500`)
- `VAR_HEATMAP_REFRESH_SEC`: Refresh interval for dashboards/captain (default: `60`)
- `VAR_HEATMAP_REFRESH_SEC_PRO`: Refresh interval for partner (default: `300`)
- `VAR_HEATMAP_PRIVACY_MIN_POINTS`: Minimum points to show tile (default: `5`)
- `VAR_HEATMAP_MAX_TILES`: Maximum tiles per query (default: `1000`)
- `VAR_HEATMAP_CACHE_TTL_SEC`: Cache TTL (default: `30`)
- `VAR_HEATMAP_MATERIALIZED_VIEW_REFRESH_MIN`: MV refresh interval (default: `5`)

## Database

### Materialized Views

1. **heatmap_tiles_demand**: Aggregated order data by tile
2. **heatmap_tiles_supply**: Aggregated captain data by tile

These views are refreshed every 5 minutes (configurable) to ensure performance.

### Migration

Run migration `Migration20250115000000_HeatmapMaterializedViews` to create:
- Materialized views
- Indexes
- Helper functions
- Refresh function

## Performance

- **Materialized Views**: Pre-aggregated data for fast queries
- **Redis Cache**: 30-second TTL for frequently accessed data
- **Query Optimization**: Indexes on tile_id, time_bucket, service_code
- **Privacy Filtering**: Applied at database level (minPoints)

## Testing

```bash
# Unit tests
npm test -- heatmap.service.spec.ts
npm test -- heatmap.controller.spec.ts

# Integration tests
npm test -- heatmap.e2e-spec.ts
```

## Future Enhancements

- WebSocket support for real-time updates
- Predictive heatmap (forecast hot zones)
- Alert system for balance imbalances
- CDN caching for static map tiles

