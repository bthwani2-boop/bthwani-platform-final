# SRV-KWD - Jobs Platform Service (KoWADER)

**Service Code:** `SRV-KWD-01`  
**Version:** `1.0.0`  
**Status:** READY

---

## Overview

**KWD** (KoWADER) is a free job board platform connecting job seekers with employers. It provides job posting, job search & filters, admin approval workflow, support moderation, and skills catalog management.

**Note:** Application management and employer profiles are planned features for future releases. Current implementation focuses on job listings, search, moderation, and reporting.

## Architecture

### Directory Structure

```
services/srv-kwd/src/
├── domain/              # Domain models and business rules
├── application/         # Application services (use cases)
│   └── services/
├── infrastructure/      # Data access and external integrations
│   ├── entities/        # MikroORM entities
│   └── repositories/    # Data repositories
├── interfaces/          # API layer
│   ├── controllers/    # HTTP controllers
│   └── dto/            # Data Transfer Objects
├── config/              # Service-specific configuration
└── tests/               # Service-specific tests
```

### Entities

- **ListingEntity**: Job listings
- **ReportEntity**: Abuse/fraud reports
- **SkillCatalogEntity**: Skills catalog
- **RankingConfigEntity**: Ranking configuration
- **ModerationLogEntity**: Moderation logs
- **AuditLogEntity**: Audit logs

### Services

- **ListingCommandService**: Listing CRUD operations
- **ListingQueryService**: Listing queries and search
- **RankingEngineService**: Ranking algorithm (Sponsored > Freshness > Proximity > TextScore)
- **ModerationService**: Approval/rejection workflow
- **ReportService**: Abuse/fraud reporting
- **CatalogService**: Skills catalog management

### Adapters

- Bridge adapters in `src/modules/kwd/adapters/` (SearchIndexAdapter, AnalyticsAdapter, AuditLoggerAdapter)

### Controllers

- **KwdPublicController**: Public API (`/api/kawader`)
- **KwdAdminController**: Admin API (`/api/kawader/admin`)
- **KwdSupportController**: Support API (`/api/kawader/support`)

## Features

- Free job listings (no payments, no booking)
- Full CRUD via APP-USER mobile app
- Read-only search via public web
- Admin approval workflow with moderation
- Support moderation for abuse/fraud reporting
- Skills catalog with synonyms
- Configurable ranking: Sponsored > Freshness > Proximity > TextScore

## Bridge Module

The NestJS bridge module is located at `src/modules/kwd/kwd.module.ts` and imports all components from `services/srv-kwd/src/**`.

## Adapters & Integrations

### SearchIndexAdapter

**Location:** `src/modules/kwd/adapters/search-index.adapter.ts`

**Purpose:** Abstracts search index operations (Elasticsearch/OpenSearch) for full-text search and filtering.

**Key Methods:**
- `indexListing(listing)`: Index a new listing when created or published
- `updateIndexedListing(listing)`: Update index when listing is modified
- `removeFromIndex(listing_id)`: Remove listing from index when deleted/hidden
- `searchListings(params)`: Full-text search with filters (keyword, region, city, skills, experience, entity_type, status)
- `rebuildIndex(listings)`: Admin operation to rebuild entire index
- `aggregateSkills()`: Aggregate skills for filter suggestions

**Index Structure:**
- Index name: `kwd_listings`
- Fields indexed: `id`, `title`, `description`, `skills`, `location`, `experience_years`, `is_sponsored`, `boost_score`, `status`, `created_at`
- Search fields: `title^2` (boosted), `description`
- Filter fields: `location.region`, `location.city`, `skills`, `status`, `entity_type`
- Sort fields: `is_sponsored`, `created_at`

**Indexing Triggers:**
- On listing creation (when status becomes `published`)
- On listing update (if status is `published`)
- On listing deletion/hide (remove from index)
- On admin approval (index if approved)

**Error Handling:**
- Indexing failures are logged but don't block listing operations
- Failed indexes are retried via background job
- Search falls back to database query if index is unavailable

**Status:** Placeholder implementation. Replace with actual Elasticsearch/OpenSearch client in production.

---

### AnalyticsAdapter

**Location:** `src/modules/kwd/adapters/analytics.adapter.ts`

**Purpose:** Emits events for analytics and KPIs tracking.

**Tracked Events:**
1. **listing_view**: When a listing is viewed
   - Parameters: `listing_id`, `user_id?`, `metadata?`
2. **listing_click**: When a listing is clicked in search results
   - Parameters: `listing_id`, `user_id?`, `source?`
3. **listing_created**: When a new listing is created
   - Parameters: `listing_id`, `owner_id`, `metadata?`
4. **listing_reported**: When a listing is reported
   - Parameters: `listing_id`, `reporter_id`, `reason`
5. **search_query**: When a search is performed
   - Parameters: `query`, `filters`, `results_count`, `user_id?`
6. **admin_approval**: When admin approves/rejects listing
   - Parameters: `listing_id`, `admin_id`, `decision`
7. **support_action**: When support takes moderation action
   - Parameters: `listing_id`, `support_id`, `action`

**KPI Methods:**
- `calculateCTR(listing_id, startDate, endDate)`: Calculate Click-Through Rate for a listing
- `getWeeklyNewListings()`: Get count of new listings in last 7 days
- `getSearchCTR(days)`: Get overall search CTR for specified days

**Event Format:**
```typescript
{
  event: string,
  listing_id?: string,
  user_id?: string,
  timestamp: Date,
  metadata?: Record<string, unknown>
}
```

**Error Handling:**
- Analytics failures are logged but don't block operations
- Events are queued for retry if analytics service is unavailable
- Graceful degradation: service continues if analytics fails

**Status:** Placeholder implementation. Replace with actual analytics client (time-series DB, data warehouse) in production.

---

### AuditLoggerAdapter

**Location:** `src/modules/kwd/adapters/audit-logger.adapter.ts`

**Purpose:** Provides immutable audit logging for admin/support actions.

**Key Methods:**
- `log(params)`: Log audit entry with before/after states
- `getAuditTrail(entity_type, entity_id)`: Get full audit trail for an entity
- `getByUser(user_id, limit)`: Get audit logs by user
- `getRecent(limit)`: Get recent audit logs
- `cleanupOldLogs(daysOld)`: Cleanup logs older than retention period

**Audit Log Structure:**
```typescript
{
  entity_type: string,      // e.g., 'listing', 'report', 'catalog'
  entity_id: string,        // UUID of entity
  action: string,            // e.g., 'approve', 'reject', 'update', 'delete'
  user_id: string,          // User who performed action
  user_role: string,        // 'admin', 'support', 'user'
  before_state?: object,    // State before action (sanitized)
  after_state?: object,     // State after action (sanitized)
  metadata?: object,         // Additional context (sanitized)
  trace_id?: string,         // Request trace ID
  ip_address?: string,       // IP address (optional)
  created_at: Date          // Timestamp
}
```

**Data Sanitization:**
- Automatically removes sensitive fields: `password`, `token`, `secret`, `api_key`, `access_token`, `refresh_token`, `ssn`, `card_number`
- Sensitive values are replaced with `[REDACTED]`
- No PII or secrets stored in audit logs

**Retention:**
- Default: 365 days
- Configurable via `VAR_KWD_AUDIT_RETENTION_DAYS`
- Cleanup runs via scheduled job

**Query Methods:**
- Query by entity (entity_type + entity_id)
- Query by user (user_id)
- Query recent logs (sorted by created_at DESC)

**Status:** Fully implemented. Uses `AuditLogRepository` for persistence.

---

## Ranking Algorithm

**Service:** `RankingEngineService`  
**Location:** `services/srv-kwd/src/application/services/ranking-engine.service.ts`

### Formula

**Overall Score:**
```
totalScore = (sponsored_weight × sponsoredScore) +
             (freshness_weight × freshnessScore) +
             (proximity_weight × proximityScore) +
             (text_score_weight × textScore)
```

### Component Details

#### 1. Sponsored Score (Weight: 0.4 default)
- **Value:** `1` if `is_sponsored = true`, else `0`
- **Purpose:** Boost sponsored listings to top
- **Configurable:** Via admin API (`/api/kawader/admin/ranking/config`)

#### 2. Freshness Score (Weight: 0.3 default)
- **Formula:** Exponential decay: `e^(-ageDays / halfLifeDays)`
- **Half-life:** 15 days
- **Calculation:**
  ```typescript
  ageDays = (now - createdAt) / (1000 * 60 * 60 * 24)
  freshnessScore = Math.exp(-ageDays / 15)
  ```
- **Range:** 0 to 1 (1 = brand new, ~0.5 at 15 days, ~0.37 at 30 days)
- **Purpose:** Prioritize recent listings

#### 3. Proximity Score (Weight: 0.2 default)
- **Formula:** `max(0, 1 - distanceKm / maxDistance)`
- **Distance Calculation:** Haversine formula
- **Max Distance:** 1000 km
- **Haversine Formula:**
  ```typescript
  R = 6371 km (Earth radius)
  dLat = toRadians(lat2 - lat1)
  dLon = toRadians(lon2 - lon1)
  a = sin²(dLat/2) + cos(lat1) × cos(lat2) × sin²(dLon/2)
  c = 2 × atan2(√a, √(1-a))
  distance = R × c
  ```
- **Range:** 0 to 1 (1 = same location, 0 = >1000km away)
- **Purpose:** Prioritize listings near user location
- **Note:** Returns 0 if user location not provided or listing has no geo coordinates

#### 4. Text Score (Weight: 0.1 default)
- **Formula:** `boost_score / 100`
- **Range:** 0 to 1 (based on boost_score 0-100)
- **Purpose:** Manual boost for specific listings
- **Configurable:** Via listing `boost_score` field (admin/manual)

### Sorting Logic

1. **Primary:** Sponsored listings first (if `is_sponsored = true`)
2. **Secondary:** By `totalScore` (descending)
3. **Tertiary:** By `created_at` (descending) - tiebreaker

### Configuration

**Default Weights:**
```typescript
{
  sponsored: 0.4,
  freshness: 0.3,
  proximity: 0.2,
  text_score: 0.1
}
```

**Total must equal 1.0** (enforced in admin API validation)

**Runtime Configuration:**
- Stored in `kwd_ranking_config` table (single-row pattern)
- Updated via `PATCH /api/kawader/admin/ranking/config` (Step-Up required)
- Changes take effect immediately (no cache invalidation needed)

---

## Retention Policy

### Overview

KWD implements data retention policies to comply with privacy regulations and manage storage efficiently.

### Retention Periods

#### Listings (180 days)
- **Entity:** `ListingEntity` (table: `kwd_listings`)
- **Retention:** 180 days from `created_at`
- **Configurable:** Via `VAR_KWD_LISTING_RETENTION_DAYS` (default: 180)
- **Cleanup Process:**
  - Scheduled job runs daily (midnight UTC)
  - Finds listings older than retention period
  - Soft-deletes listings (sets `status = 'closed'`, `closed_at = now()`)
  - Hard-deletes after additional grace period (30 days) if needed
- **Grace Period:** 30 days after soft-delete before hard-delete
- **Recovery:** Soft-deleted listings can be restored within grace period

#### Reports (365 days)
- **Entity:** `ReportEntity` (table: `kwd_reports`)
- **Retention:** 365 days from `created_at`
- **Cleanup Process:**
  - Scheduled job runs weekly
  - Finds reports older than retention period
  - Hard-deletes reports (no soft-delete for reports)
- **Recovery:** Not recoverable after deletion

#### Audit Logs (365 days)
- **Entity:** `AuditLogEntity` (table: `kwd_audit_logs`)
- **Retention:** 365 days from `created_at`
- **Configurable:** Via `VAR_KWD_AUDIT_RETENTION_DAYS` (default: 365)
- **Cleanup Process:**
  - Scheduled job runs monthly
  - Finds logs older than retention period
  - Hard-deletes logs (immutable, no recovery)
- **Recovery:** Not recoverable after deletion

#### Moderation Logs (365 days)
- **Entity:** `ModerationLogEntity` (table: `kwd_moderation_logs`)
- **Retention:** 365 days from `created_at`
- **Cleanup Process:**
  - Same as audit logs (monthly cleanup)
  - Hard-deletes after retention period

### Cleanup Implementation

**Repository Methods:**
- `ListingRepository.findForRetention(daysOld: 180)`: Find listings for cleanup
- `ReportRepository.findForRetention(daysOld: 365)`: Find reports for cleanup
- `AuditLogRepository.findForRetention(daysOld: 365)`: Find audit logs for cleanup

**Scheduled Jobs:**
- Daily: Listing cleanup (soft-delete)
- Weekly: Report cleanup (hard-delete)
- Monthly: Audit/Moderation log cleanup (hard-delete)

**Error Handling:**
- Cleanup failures are logged
- Failed cleanups are retried on next run
- No data loss: cleanup is idempotent

---

## Error Scenarios & Handling

### Search Index Failures

**Scenario:** Elasticsearch/OpenSearch is unavailable or indexing fails

**Handling:**
- Listing operations continue normally (indexing is async)
- Search falls back to database query
- Failed indexes are queued for retry
- Error logged but doesn't block user operations

**Recovery:**
- Background job retries failed indexes
- Admin can trigger index rebuild via API

### Analytics Failures

**Scenario:** Analytics service is unavailable

**Handling:**
- Events are queued for retry
- Operations continue normally
- KPIs may show stale data until service recovers
- Error logged but doesn't block operations

**Recovery:**
- Queue processor retries failed events
- Manual replay possible via admin tools

### Ranking Config Missing

**Scenario:** `RankingConfigEntity` not found in database

**Handling:**
- Service falls back to default weights:
  ```typescript
  {
    sponsored: 0.4,
    freshness: 0.3,
    proximity: 0.2,
    text_score: 0.1
  }
  ```
- Warning logged
- Admin should create config via API

### Skill Catalog Empty

**Scenario:** No skills in catalog

**Handling:**
- Search by skills still works (matches against listing skills directly)
- Filter suggestions may be empty
- Admin should populate catalog via API

### Race Condition in Approval Workflow

**Scenario:** Multiple admins approve/reject same listing simultaneously

**Handling:**
- Database transaction ensures only one decision is applied
- Idempotency-Key prevents duplicate decisions
- Last write wins (with proper locking)
- Audit log records all attempts

### Retention Cleanup Failures

**Scenario:** Cleanup job fails or database unavailable

**Handling:**
- Job logs error and exits
- Next scheduled run will retry
- No data loss: cleanup is idempotent
- Manual cleanup possible via admin tools

### Concurrent Listing Updates

**Scenario:** Multiple users update same listing simultaneously

**Handling:**
- Optimistic locking via `updated_at` timestamp
- Last write wins
- Conflict error returned if version mismatch
- Client should refresh and retry

---

## Testing

### Test Structure

**Location:** `services/srv-kwd/src/tests/`

**Test Types:**
- **Unit Tests:** Service and repository logic
- **Integration Tests:** API endpoints with test database
- **E2E Tests:** Full workflow scenarios

### Running Tests

```bash
# Unit tests
npm run test:kwd

# Integration tests
npm run test:kwd:integration

# E2E tests
npm run test:kwd:e2e

# Coverage report
npm run test:kwd:coverage
```

### Test Coverage

**Target Coverage:** 80%+ for services and repositories

**Key Test Scenarios:**

1. **Listing CRUD:**
   - Create listing (with validation)
   - Update listing (owner/admin only)
   - Delete listing (soft-delete)
   - Search listings (with filters)
   - Get listing details

2. **Ranking:**
   - Sponsored listings first
   - Freshness decay calculation
   - Proximity calculation (Haversine)
   - Text score normalization
   - Combined ranking with weights

3. **Moderation:**
   - Admin approval workflow
   - Admin rejection with reason
   - Support actions (hide, soft_delete, warn, temp_block)
   - Report creation and resolution

4. **Catalog:**
   - Skills catalog CRUD
   - Synonyms management
   - Search with skill synonyms

5. **Error Handling:**
   - Invalid input validation
   - Unauthorized access
   - Not found scenarios
   - Idempotency violations

### Test Data

**Seed Data:**
- Test listings (various statuses)
- Test reports
- Test skills catalog
- Test ranking config

**Mock Data:**
- Mock Elasticsearch client
- Mock analytics client
- Mock audit logger

### Test Environment

**Setup:**
- Test database (PostgreSQL)
- Test search index (optional, can mock)
- Test analytics (mocked)

**Cleanup:**
- Tests clean up after themselves
- Database reset between test suites
- No side effects on shared resources

---

## References

- **OpenAPI**: `oas/services/kwd/openapi.yaml`
- **Documentation**: `docs/explainar/services/srv-kwd.md`
- **Bridge Module**: `src/modules/kwd/kwd.module.ts`
- **Analysis Report**: `docs/explainar/KWD_ANALYSIS_REPORT.md`

