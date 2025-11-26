# SRV-KWD - Jobs Platform (KoWADER)

**Version**: 1.0.0
**Status**: READY

## 1. Overview

The **KWD** service (KoWADER) is a free job board platform for Yemen, connecting job seekers with employers. It provides free job listings (no payments, no booking), full CRUD via APP-USER mobile app, read-only search via public web, admin approval workflow with moderation, support moderation for abuse/fraud reporting, skills catalog with synonyms, and configurable ranking (Sponsored > Freshness > Proximity > TextScore).

## 2. Core Journeys

### 2.1 Job Seeker Journey

1. Job seeker searches listings via `GET /api/kawader/search` (public, optional auth).
2. Job seeker views listing details via `GET /api/kawader/{id}` (public).
3. Job seeker reports suspicious listing via `POST /api/kawader/{id}/report` (Idempotency-Key required).

### 2.2 Employer Journey

1. Employer creates listing via `POST /api/kawader` (User JWT, Idempotency-Key required).
2. Listing enters `pending_review` status.
3. Admin reviews and approves/rejects.
4. Employer updates listing via `PATCH /api/kawader/{id}` (User JWT).
5. Employer closes listing via `DELETE /api/kawader/{id}` (User JWT).

### 2.3 Admin Journey

1. Admin views review queue via `GET /api/kawader/admin/listings`.
2. Admin approves/rejects listing via `POST /api/kawader/admin/listings/{id}/decision` (Step-Up required).
3. Admin manages skills catalog via `GET/PATCH /api/kawader/admin/catalog/skills` (Step-Up for updates).
4. Admin configures ranking weights via `GET/PATCH /api/kawader/admin/ranking/config` (Step-Up for updates).

### 2.4 Support Journey

1. Support views reports inbox via `GET /api/kawader/support/reports`.
2. Support views listing detail with full history via `GET /api/kawader/support/listings/{id}`.
3. Support applies moderation action via `POST /api/kawader/support/actions` (Step-Up required).

## 3. Guards & Policies

- **Idempotency-Key** enforced on all transactional POST operations (create, report, decision, action).
- **Step-Up** required for sensitive admin/support actions (approvals, catalog updates, ranking config, moderation).
- **Privacy**: Posts retention 180 days; logs/reports retention 365 days; no secrets in logs; no financial data.
- **RBAC**: Role-based access control (User, Admin, Support).
- **Audit Trail**: Immutable audit logs for all admin/support actions.

## 4. Screens / APIs / Interfaces

### 4.1 Representative Screens

| Surface      | screen_id              | Description               | Source                                   |
| ------------ | ---------------------- | ------------------------- | ---------------------------------------- |
| APP-USER     | `app_user.kwd.search`  | Search job listings       | `apps/app-user/SCREENS_CATALOG.csv`          |
| APP-USER     | `app_user.kwd.create`  | Create job listing        | `apps/app-user/SCREENS_CATALOG.csv`          |
| APP-USER     | `app_user.kwd.details` | View listing details      | `apps/app-user/SCREENS_CATALOG.csv`          |
| DASH-ADMIN   | `admin.kwd.review`     | Admin review queue        | `dashboards/dash-admin/SCREENS_CATALOG.csv`   |
| DASH-ADMIN   | `admin.kwd.catalog`    | Skills catalog management | `dashboards/dash-admin/SCREENS_CATALOG.csv`   |
| DASH-SUPPORT | `support.kwd.reports`  | Support reports inbox     | `dashboards/dash-support/SCREENS_CATALOG.csv` |

_Full catalog available in the generated reference `docs/explainar/generated/kwd.generated.md`._

### 4.2 API Surface

The service exposes routes for public listings (search, CRUD, report), admin (review, catalog, ranking), and support (reports, moderation). Refer to the generated reference `docs/explainar/generated/kwd.generated.md`, which updates automatically and includes a SHA checksum at the end.

## 5. Service Classification & Smart Engine

### 5.1 Service Classification

KWD is classified as a **Secondary Service** in the Smart Engine system:

- **Secondary Services**: Important services displayed in service tabs
- **Characteristics**:
  - Visible in service tabs
  - Medium priority in search results
  - Full feature set enabled by default

### 5.2 Runtime Variables Integration

KWD integrates with the unified `RuntimeVariablesService` for:

- **Service Flags**: `VAR_SVC_KWD_ENABLED` (default: true)
- **Scoped Configuration**: Zone > City > Service > Global precedence
- **Caching Layer**: Performance optimization for frequent lookups
- **Type-Safe Access**: Methods for service flags and configuration

## 6. Integrations & Runtime Variables

### Dependent Services

- **Search Index**: Elasticsearch/OpenSearch (via `SearchIndexAdapter`)
  - Index name: `kwd_listings`
  - Indexing triggers: On listing creation/update/deletion
  - Fallback: Database query if index unavailable
  - Status: Placeholder implementation (replace in production)

- **Analytics Platform**: Time-series DB, data warehouse (via `AnalyticsAdapter`)
  - Tracks: views, clicks, searches, reports, approvals, support actions
  - KPIs: CTR, weekly new listings, search CTR
  - Status: Placeholder implementation (replace in production)

### Shared Services

- **RuntimeVariablesService**: Service flags and scoped configuration
- **AuditLoggerAdapter**: Immutable audit logging (fully implemented)

### Applications

- **APP-USER**: Full CRUD + search/details
- **Dashboards**: `admin` (approvals, catalogs, ranking), `support` (reports, moderation)

### Runtime Variables

- `VAR_SVC_KWD_ENABLED` — enable/disable KWD service globally (default: true)
- `VAR_WEBAPP_FEATURE_KWD_MODE` — KWD mode for web-app (default: "search_details_only")
- `VAR_KWD_LISTING_RETENTION_DAYS` — Listing retention period (default: 180)
- `VAR_KWD_AUDIT_RETENTION_DAYS` — Audit log retention period (default: 365)
- `VAR_KWD_RANKING_SPONSORED_WEIGHT` — Ranking weight for sponsored (default: 0.4)
- `VAR_KWD_RANKING_FRESHNESS_WEIGHT` — Ranking weight for freshness (default: 0.3)
- `VAR_KWD_RANKING_PROXIMITY_WEIGHT` — Ranking weight for proximity (default: 0.2)
- `VAR_KWD_RANKING_TEXT_SCORE_WEIGHT` — Ranking weight for text score (default: 0.1)
- `VAR_KWD_MAX_LISTING_ATTACHMENTS` — Max attachments per listing (default: 5)
- `VAR_KWD_MODERATION_RESPONSE_HOURS` — Target moderation response time (default: 24)

Runtime keys managed through the control panel and documented in `runtime/RUNTIME_VARS_CATALOG.csv`.

## 7. Ranking Algorithm

### Formula

**Overall Score:**
```
totalScore = (sponsored_weight × sponsoredScore) +
             (freshness_weight × freshnessScore) +
             (proximity_weight × proximityScore) +
             (text_score_weight × textScore)
```

### Weights (Configurable via Admin)

- `sponsored`: 0.4 (default) - Binary: 1 if sponsored, 0 otherwise
- `freshness`: 0.3 (default) - Exponential decay with 15-day half-life: `e^(-ageDays / 15)`
- `proximity`: 0.2 (default) - Haversine distance: `max(0, 1 - distanceKm / 1000)`
- `text_score`: 0.1 (default) - Normalized boost: `boost_score / 100`

**Total must equal 1.0** (enforced in admin API validation)

### Component Details

#### Freshness Score
- **Formula:** `e^(-ageDays / 15)` where `ageDays = (now - createdAt) / (1000 * 60 * 60 * 24)`
- **Half-life:** 15 days (not 30 days as previously mentioned)
- **Range:** 0 to 1 (1 = brand new, ~0.5 at 15 days, ~0.37 at 30 days)

#### Proximity Score
- **Formula:** `max(0, 1 - distanceKm / 1000)` where distance is calculated via Haversine formula
- **Max Distance:** 1000 km
- **Haversine:** Uses Earth radius R = 6371 km
- **Returns 0** if user location not provided or listing has no geo coordinates

#### Text Score
- **Formula:** `boost_score / 100`
- **Range:** 0 to 1 (based on boost_score 0-100)
- **Purpose:** Manual boost for specific listings

### Sorting Logic

1. **Primary:** Sponsored listings first (if `is_sponsored = true`)
2. **Secondary:** By `totalScore` (descending)
3. **Tertiary:** By `created_at` (descending) - tiebreaker

### Configuration

- Stored in `kwd_ranking_config` table (single-row pattern)
- Updated via `PATCH /api/kawader/admin/ranking/config` (Step-Up required)
- Changes take effect immediately (no cache invalidation needed)
- Falls back to default weights if config missing

## 8. Database Migrations & Seeders

### 8.1 Migrations

The KWD service includes database migrations for core entities:

#### Core Tables

- **ListingEntity** (`kwd_listings`): Job listings with status, location, skills, experience.
- **ReportEntity** (`kwd_reports`): Abuse/fraud reports for listings.
- **SkillCatalogEntity** (`kwd_skill_catalog`): Skills with synonyms for search/filter.
- **RankingConfigEntity** (`kwd_ranking_config`): Configurable ranking weights (single-row pattern).
- **ModerationLogEntity** (`kwd_moderation_logs`): Immutable moderation audit.
- **AuditLogEntity** (`kwd_audit_logs`): Immutable admin/support audit trail.

### 8.2 Seeders

Seeders for initial configuration and test data (dev environment only).

### 8.3 Migration Execution

**To run migrations:**

```bash
# Run all pending migrations
npm run migration:up

# Or via MikroORM CLI
npx mikro-orm migration:up
```

**Note**: See `docs/MIGRATION_DEPLOYMENT.md` for detailed deployment instructions.

## 8.4 Retention Policy

### Overview

KWD implements data retention policies to comply with privacy regulations and manage storage efficiently.

### Retention Periods

- **Listings**: 180 days from `created_at` (configurable via `VAR_KWD_LISTING_RETENTION_DAYS`)
  - Cleanup: Daily scheduled job (soft-delete), 30-day grace period before hard-delete
  - Recovery: Soft-deleted listings can be restored within grace period

- **Reports**: 365 days from `created_at`
  - Cleanup: Weekly scheduled job (hard-delete)
  - Recovery: Not recoverable after deletion

- **Audit Logs**: 365 days from `created_at` (configurable via `VAR_KWD_AUDIT_RETENTION_DAYS`)
  - Cleanup: Monthly scheduled job (hard-delete)
  - Recovery: Not recoverable after deletion

- **Moderation Logs**: 365 days from `created_at`
  - Cleanup: Monthly scheduled job (hard-delete)
  - Recovery: Not recoverable after deletion

### Cleanup Implementation

Repository methods: `findForRetention(daysOld)` for each entity type.
Scheduled jobs run automatically (daily/weekly/monthly).
Cleanup is idempotent and retries on failure.

## 9. KPIs & Monitoring

### Primary KPIs

1. **active_listings**: Count of published listings
2. **admin_approval_time**: Average time to approve/reject (hours)
3. **rejection_rate**: Rejected / (Approved + Rejected)
4. **reports_per_100_listings**: (Total Reports / Active Listings) × 100
5. **weekly_new_listings**: New listings created in last 7 days
6. **search_CTR**: Click-Through Rate on search results

### Error Scenarios & Handling

- **Search Index Failures**: Falls back to database query, retries indexing in background
- **Analytics Failures**: Events queued for retry, operations continue normally
- **Ranking Config Missing**: Falls back to default weights, logs warning
- **Skill Catalog Empty**: Search still works, filter suggestions may be empty
- **Race Conditions**: Database transactions and idempotency-keys prevent conflicts
- **Retention Cleanup Failures**: Retries on next scheduled run, no data loss
- **Concurrent Updates**: Optimistic locking via `updated_at`, conflict errors returned

See `services/srv-kwd/README.md` for detailed error handling scenarios.

## 10. Testing

### Test Structure

- **Unit Tests**: Service and repository logic
- **Integration Tests**: API endpoints with test database
- **E2E Tests**: Full workflow scenarios

### Running Tests

```bash
npm run test:kwd              # Unit tests
npm run test:kwd:integration  # Integration tests
npm run test:kwd:e2e          # E2E tests
npm run test:kwd:coverage     # Coverage report
```

### Test Coverage

Target: 80%+ for services and repositories.

Key scenarios: Listing CRUD, Ranking calculations, Moderation workflows, Catalog management, Error handling.

See `services/srv-kwd/README.md` for detailed testing documentation.

## 11. References & Review

- **OpenAPI**: `oas/services/kwd/openapi.yaml`
- **Service README**: `services/srv-kwd/README.md` (comprehensive technical documentation)
- **Module README**: `src/modules/kwd/README.md`
- **Analysis Report**: `docs/explainar/KWD_ANALYSIS_REPORT.md`
- **Sources**: `apps/**/SCREENS_CATALOG.csv`, `dashboards/**/SCREENS_CATALOG.csv`, `registry/SSOT_INDEX.json`, runtime catalog VARs
- **Database**: KWD entities and migrations in `services/srv-kwd/src/infrastructure/entities/` and `migrations/`
- **Service Code**: SRV-KWD-01 v1.0 (LOCKED)
- **Last Review**: 2025-01-15
- **Last Update**: 2025-01-15 (comprehensive documentation update)

---

**Source SHA256**: `[To be generated]`

