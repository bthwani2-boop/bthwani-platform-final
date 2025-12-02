# SRV-SND - On-demand Services (Ø³Ù†Ø¯)

**Version**: 1.0.0
**Status**: READY

## 1. Overview

The **SND** service (Ø³Ù†Ø¯) provides specialized services (Ø®Ø¯Ù…Ø§Øª Ù…ØªØ®ØµØµØ©) with chat-only tracking. **Note**: Instant Help requests have been migrated to DSH Thwani submodule.

## 2. Core Journeys

### 2.1 Specialized Service Request (User)

1. User creates specialized request via `POST /api/snd/requests` with type `specialized`.
2. Request routed to specialized provider or manual queue.
3. Provider accepts request via `POST /api/snd/provider/requests/:request_id/accept`.
4. Provider updates status to `IN_PROGRESS` when starting work.
5. User and provider communicate via encrypted chat.
6. Provider or user completes request (status `COMPLETED`).
7. Payment handled externally (no in-app payment integration).

### 2.2 Provider Journey

1. Provider receives available requests via `GET /api/snd/provider/requests`.
2. Provider accepts request via `POST /api/snd/provider/requests/:request_id/accept`.
3. Provider updates status to `IN_PROGRESS` when starting work.
4. Provider communicates via encrypted chat.
5. Provider completes request via `POST /api/snd/provider/requests/:request_id/complete`.

## 3. Guards & Policies

- **Idempotency-Key** enforced on all state-changing calls (requests, status updates).
- **Step-Up** required for critical approvals (admin config changes, support actions).
- **Privacy**: chat payloads encrypted (AES-256-GCM); phone numbers masked; no raw phones in logs.
- **Webhooks**: all inbound endpoints enforce HMAC signatures with ≤300s replay window.
- **Payment**: External payment processing only (no in-app payment integration).

## 4. Screens / APIs / Interfaces

### 4.1 Representative Screens

| Surface      | screen_id               | Description                | Source                                   |
| ------------ | ----------------------- | -------------------------- | ---------------------------------------- |
| APP-USER     | `app_user.snd.request`  | Create specialized service request | `apps/app-user/SCREENS_CATALOG.csv`          |
| APP-USER     | `app_user.snd.tracking` | Track request status       | `apps/app-user/SCREENS_CATALOG.csv`          |
| APP-PROVIDER | `provider.snd.requests` | Provider request management | `apps/provider/SCREENS_CATALOG.csv`       |
| DASH-ADMIN   | `admin.snd.config`      | SND configuration and KPIs | `dashboards/dash-admin/SCREENS_CATALOG.csv`   |
| DASH-SUPPORT | `support.snd.cases`     | Support case management    | `dashboards/dash-support/SCREENS_CATALOG.csv` |

_Full catalog available in the generated reference `docs/explainar/generated/snd.generated.md`._

### 4.2 API Surface

The service exposes routes for requests, captain operations, admin configuration, and support. Refer to the generated reference `docs/explainar/generated/snd.generated.md`, which updates automatically and includes a SHA checksum at the end.

## 5. Service Classification & Smart Engine

### 5.1 Service Classification

SND is classified as a **Secondary Service** in the Smart Engine system:

- **Secondary Services**: Important services displayed in service tabs
- **Characteristics**:
  - Visible in service tabs
  - Medium priority in search results
  - Full feature set enabled by default

### 5.2 Runtime Variables Integration

SND integrates with the unified `RuntimeVariablesService` for:

- **Service Flags**: `VAR_SVC_SND_ENABLED` (default: true)
- **Scoped Configuration**: Zone > City > Service > Global precedence
- **Caching Layer**: Performance optimization for frequent lookups
- **Type-Safe Access**: Methods for service flags and configuration

## 6. Integrations & Runtime Variables

- **Dependent services**: `NOTIFICATIONS` (push notifications), `IDENTITY` (masked contacts).
- **Shared services**: `RuntimeVariablesService`.
- **Applications**: `APP-USER`, `APP-PROVIDER`, dashboards (`admin`, `support`).
- **Runtime examples**:
  - `VAR_SND_CHAT_ENCRYPTION_KEY` — chat encryption key (hex).
  - `VAR_SND_CHAT_RETENTION_DAYS` — chat message retention (default: 30).
  - `VAR_SND_REQUEST_EXPIRY_HOURS` — request expiry timeout (default: 48 hours).
  - `VAR_SVC_SND_ENABLED` — enable/disable SND service globally.
  - `VAR_WEBAPP_FEATURE_SND_MODE` — SND mode for web-app (default: "full").
  - Runtime keys managed through the control panel and documented in `runtime/RUNTIME_VARS_CATALOG.csv`.

## 7. Routing Engine

### Routing Types

- **Specialized Provider**: Auto-routing to available specialized providers based on category.
- **Manual Queue**: Admin-controlled assignment when auto-routing is disabled.

### Provider Assignment

- Providers can accept requests via `POST /api/snd/provider/requests/:request_id/accept`.
- Admin can manually assign providers via `POST /api/snd/admin/providers/:provider_id/assign`.
- Provider validation ensures active and verified providers only.

## 8. Completion Workflow

### Specialized Services Completion

1. Provider marks request as `IN_PROGRESS` when starting work.
2. Provider or requester can complete request (status `COMPLETED`).
3. Provider can complete from `ACCEPTED` or `IN_PROGRESS` status.
4. Requester can complete only from `IN_PROGRESS` status.
5. Payment handled externally (no in-app payment integration).

## 9. Database Migrations & Seeders

### 8.1 Migrations

The SND service includes database migrations for core entities:

#### Core Tables

- **SndRequestEntity** (`snd_requests`): Main request entity for specialized services only.
- **SndCategoryEntity** (`snd_categories`): Request categories (specialized-only).
- **SndProviderEntity** (`snd_providers`): Specialized service providers.
- **SndChatMessageEntity** (`snd_chat_messages`): Encrypted chat messages with phone masking.
- **SndConfigEntity** (`snd_configs`): Service configuration by scope.
- **SndAuditLogEntity** (`snd_audit_logs`): Immutable audit trail.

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

## 9. References & Review

- Sources: `oas/services/snd/openapi.yaml`, `apps/**/SCREENS_CATALOG.csv`, `dashboards/**/SCREENS_CATALOG.csv`, `registry/SSOT_INDEX.json`, runtime catalog VARs.
- Database: SND entities and migrations in `src/modules/snd/entities/` and `migrations/`.
- Last human review: 2025-01-15.

---

**Source SHA256**: `[To be generated]`

