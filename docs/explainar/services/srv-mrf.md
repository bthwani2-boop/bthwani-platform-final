# SRV-MRF - Lost & Found

**Version**: 2.0.0
**Status**: READY

## 1. Overview

The **MRF** service (معروف) handles lost and found items management for the BThwani platform. It provides report creation, item matching using similarity algorithms, encrypted chat between finders and reporters, claim management with verification, and recovery coordination.

## 2. Core Journeys

### 2.1 Lost Item Report Journey

1. User creates lost item report via `POST /api/mrf/reports` with:
   - Item description (required)
   - Detailed description (optional)
   - Item images (optional)
   - Location where item was lost (optional)
   - Date when item was lost (optional)
   - Contact phone (optional)
2. System automatically finds matches with found item reports using similarity algorithm.
3. User receives match notifications for potential matches.
4. User can view matches via `GET /api/mrf/reports/:id/matches`.
5. User can accept/decline matches via `POST /api/mrf/matches/:id/respond`.
6. If match is accepted, user can create a claim via `POST /api/mrf/matches/:id/claims`.
7. User communicates with finder via encrypted chat (`POST /api/mrf/matches/:id/messages`).
8. After claim approval, recovery is coordinated and item is returned.
9. Report status is updated to `RECOVERED` when item is successfully returned.

### 2.2 Found Item Report Journey

1. User creates found item report via `POST /api/mrf/reports` with:
   - Item description (required)
   - Detailed description (optional)
   - Item images (optional)
   - Location where item was found (optional)
   - Date when item was found (optional)
   - Contact phone (optional)
2. System automatically finds matches with lost item reports using similarity algorithm.
3. User receives match notifications for potential matches.
4. User can view matches via `GET /api/mrf/reports/:id/matches`.
5. User can accept/decline matches via `POST /api/mrf/matches/:id/respond`.
6. If match is accepted, user can communicate with reporter via encrypted chat.
7. User receives notification when reporter creates a claim.
8. After claim approval, recovery is coordinated and item is returned.
9. Report status is updated to `RECOVERED` when item is successfully returned.

### 2.3 Matching Journey

1. When a new report is created, the matching engine automatically runs.
2. Matching algorithm calculates similarity score based on:
   - Description similarity (40% weight)
   - Location proximity (30% weight)
   - Date proximity (30% weight)
3. Only matches with similarity score ≥ `VAR_MRF_MATCH_THRESHOLD` (default: 0.6) are created.
4. Matches are created within `VAR_MRF_MAX_MATCH_AGE_DAYS` (default: 90 days).
5. Maximum `VAR_MRF_MAX_MATCH_CANDIDATES` (default: 50) candidates are evaluated.
6. Both parties receive notifications when a match is created.
7. Match status transitions: `PENDING` → `ACCEPTED`/`DECLINED`/`EXPIRED`.

### 2.4 Claim Journey

1. After a match is accepted, the lost item reporter can create a claim via `POST /api/mrf/matches/:id/claims`.
2. Claim includes:
   - Verification proof (text description)
   - Verification images (optional)
3. Claim status starts as `PENDING`.
4. Admin reviews claim and can:
   - Verify claim (`VERIFIED` status)
   - Approve claim (`APPROVED` status) - requires Step-Up authentication
   - Reject claim (`REJECTED` status) - requires Step-Up authentication
5. Claimant receives notification when claim status changes.
6. After approval, recovery is coordinated.
7. Claim status is updated to `COMPLETED` when item is successfully returned.

### 2.5 Recovery Coordination

1. After claim approval, both parties are notified.
2. Recovery coordination options:
   - **Direct Meeting**: Parties coordinate meeting point via encrypted chat
   - **DSH Delivery** (optional): Item can be delivered via DSH service if both parties agree
   - **AMN Taxi** (optional): Parties can use AMN service for transportation if needed
3. Handover process:
   - Finder verifies claimant identity
   - Item is handed over
   - Both parties confirm handover
4. Report status is updated to `RECOVERED`.
5. Claim status is updated to `COMPLETED`.

## 3. Guards & Policies

- **Idempotency-Key**: Enforced on all state-changing calls (POST/PATCH/DELETE).
- **Step-Up**: Required for critical approvals (claim approval/rejection, report status updates).
- **Privacy**: PII masking and encryption applied:
  - Chat messages encrypted with AES-256-GCM
  - Phone numbers masked in logs and responses (for regular users)
  - Addresses masked in logs
- **Webhooks**: All inbound endpoints enforce HMAC signatures with ≤300s replay window (to be implemented).
- **Rate Limiting**: Applied to prevent abuse:
  - Reports: `VAR_MRF_RATE_LIMIT_REPORTS_PER_DAY` per user
  - Messages: `VAR_MRF_RATE_LIMIT_MESSAGES_PER_HOUR` per user

## 4. Screens / APIs / Interfaces

### 4.1 Representative Screens

| Surface      | screen_id                | Description                   | Source                                   |
| ------------ | ------------------------ | ----------------------------- | ---------------------------------------- |
| APP-USER     | `app_user.mrf.report.create` | Create lost/found report | `apps/app-user/SCREENS_CATALOG.csv`          |
| APP-USER     | `app_user.mrf.reports.list` | List user's reports            | `apps/app-user/SCREENS_CATALOG.csv`          |
| APP-USER     | `app_user.mrf.report.details` | View report details            | `apps/app-user/SCREENS_CATALOG.csv`          |
| APP-USER     | `app_user.mrf.matches.list` | View matches for report        | `apps/app-user/SCREENS_CATALOG.csv`          |
| APP-USER     | `app_user.mrf.match.details` | View match details             | `apps/app-user/SCREENS_CATALOG.csv`          |
| APP-USER     | `app_user.mrf.claim.create` | Create claim for item          | `apps/app-user/SCREENS_CATALOG.csv`          |
| APP-USER     | `app_user.mrf.chat`      | Chat with other party          | `apps/app-user/SCREENS_CATALOG.csv`          |
| DASH-ADMIN   | `admin.mrf.reports`      | Admin list all reports         | `dashboards/dash-admin/SCREENS_CATALOG.csv`   |
| DASH-ADMIN   | `admin.mrf.claims`       | Admin review and approve claims | `dashboards/dash-admin/SCREENS_CATALOG.csv`   |
| DASH-SUPPORT | `support.mrf.reports`    | Support view reports           | `dashboards/dash-support/SCREENS_CATALOG.csv` |
| DASH-SUPPORT | `support.mrf.matches`   | Support view matches            | `dashboards/dash-support/SCREENS_CATALOG.csv` |
| DASH-SUPPORT | `support.mrf.claims`    | Support view claims             | `dashboards/dash-support/SCREENS_CATALOG.csv` |

### 4.2 API Surface

The service API specification is complete. Refer to `oas/services/mrf/openapi.yaml` for full details.

**User Endpoints** (`/api/mrf`):
- `POST /reports` - Create lost/found report
- `GET /reports` - List user's reports
- `GET /reports/:id` - Get report details
- `GET /reports/:id/matches` - Get matches for report
- `POST /matches/:id/respond` - Accept/decline match
- `POST /matches/:id/claims` - Create claim
- `POST /matches/:id/messages` - Send chat message
- `GET /matches/:id/messages` - List chat messages

**Admin Endpoints** (`/api/mrf/admin`):
- `GET /reports` - List all reports
- `GET /reports/:id` - Get report details
- `POST /reports/:id/status` - Update report status (Step-Up required)
- `GET /claims` - List all claims
- `GET /claims/:id` - Get claim details
- `POST /claims/:id/approve` - Approve claim (Step-Up required)
- `POST /claims/:id/reject` - Reject claim (Step-Up required)

**Support Endpoints** (`/api/mrf/support`):
- `GET /reports` - List reports
- `GET /reports/:id` - Get report details
- `GET /matches/:id` - Get match details
- `GET /claims/:id` - Get claim details

## 5. Service Classification & Smart Engine

### 5.1 Service Classification

MRF is classified as a **Rare Service** in the Smart Engine system:

- **Rare Services**: Specialized services accessible via search or direct navigation
- **Characteristics**:
  - Not always visible on home screen
  - Lower priority in search results
  - Full feature set enabled by default when accessed

### 5.2 Runtime Variables Integration

MRF integrates with the unified `RuntimeVariablesService` for:

- **Service Flags**: `VAR_SVC_MRF_ENABLED` (default: true)
- **Scoped Configuration**: Zone > City > Service > Global precedence
- **Caching Layer**: Performance optimization for frequent lookups
- **Type-Safe Access**: Methods for service flags and configuration

## 6. Integrations & Runtime Variables

- **Dependent services**: 
  - `IDENTITY` (user authentication, profile management)
  - `NOTIFICATIONS` (push notifications for matches, claims, messages)
- **Shared services**: `RuntimeVariablesService`.
- **Applications**: `APP-USER`, `DASH-ADMIN`, `DASH-SUPPORT`.
- **Runtime examples**:
  - `VAR_SVC_MRF_ENABLED` — enable/disable MRF service globally (default: true).
  - `VAR_WEBAPP_FEATURE_MRF_MODE` — MRF mode for web-app (default: "full").
  - `VAR_MRF_MATCH_THRESHOLD` — matching similarity threshold (default: 0.6).
  - `VAR_MRF_CHAT_ENCRYPTION_KEY` — chat encryption key (64 hex chars, vault reference).
  - `VAR_MRF_MAX_MATCH_AGE_DAYS` — maximum age of reports for matching (default: 90 days).
  - `VAR_MRF_MAX_MATCH_CANDIDATES` — maximum candidates per match (default: 50).
  - `VAR_MRF_REPORT_EXPIRY_DAYS` — report expiry days (default: 90 days).
  - `VAR_MRF_CHAT_RETENTION_DAYS` — chat message retention (default: 30 days).
  - `VAR_MRF_RATE_LIMIT_REPORTS_PER_DAY` — rate limit for reports (default: 10/day).
  - `VAR_MRF_RATE_LIMIT_MESSAGES_PER_HOUR` — rate limit for messages (default: 50/hour).
  - Runtime keys managed through the control panel and documented in `runtime/RUNTIME_VARS_CATALOG.csv`.

## 7. Database Migrations & Seeders

### 7.1 Migrations

The MRF service includes database migrations for core entities:

#### Core Tables

- **ReportEntity** (`mrf_reports`): Lost/found item reports.
- **MatchEntity** (`mrf_matches`): Matches between lost and found reports.
- **ClaimEntity** (`mrf_claims`): Claims for item recovery.
- **ChatMessageEntity** (`mrf_chat_messages`): Encrypted chat messages.
- **AuditLogEntity** (`mrf_audit_logs`): Audit trail for all actions.

#### Migration File

- `Migration20250215000001_CreateMrfTables.ts` — Creates all MRF tables with indexes and constraints.

### 7.2 Seeders

Seeders will be created for initial configuration and test data (dev environment only).

### 7.3 Migration Execution

**To run migrations:**

```bash
# Run all pending migrations
npm run migration:up

# Or via MikroORM CLI
npx mikro-orm migration:up
```

**Note**: See `docs/MIGRATION_DEPLOYMENT.md` for detailed deployment instructions.

## 8. Claim Verification Process

### 8.1 Verification Requirements

When a user creates a claim, they must provide:
- **Verification Proof**: Text description explaining why they believe the item is theirs
- **Verification Images** (optional): Photos or documents proving ownership

### 8.2 Verification Workflow

1. **Claim Created** (`PENDING` status):
   - User creates claim with verification proof/images
   - Other party is notified

2. **Admin Review** (`VERIFIED` status):
   - Admin reviews verification proof and images
   - Admin can mark claim as `VERIFIED` if proof is sufficient
   - `verified_by` and `verified_at` are recorded

3. **Approval/Rejection** (`APPROVED`/`REJECTED` status):
   - Admin can approve claim (requires Step-Up authentication)
   - Admin can reject claim with reason (requires Step-Up authentication)
   - Claimant is notified of decision

4. **Completion** (`COMPLETED` status):
   - After recovery coordination and successful handover
   - Claim status is updated to `COMPLETED`

### 8.3 Verification Criteria

- **Description Match**: Item description matches report
- **Location Match**: Lost/found locations are compatible
- **Date Match**: Lost/found dates are compatible
- **Additional Proof**: Verification images or documents (if provided)

## 9. Recovery Coordination

### 9.1 Recovery Options

1. **Direct Meeting**:
   - Parties coordinate meeting point via encrypted chat
   - Finder and claimant meet at agreed location
   - Handover is completed in person

2. **DSH Delivery** (Optional):
   - If both parties agree, item can be delivered via DSH service
   - Finder creates DSH order for item delivery
   - Claimant receives item via DSH delivery

3. **AMN Taxi** (Optional):
   - If parties need transportation, they can use AMN service
   - One party can request AMN trip to meeting point

### 9.2 Handover Process

1. **Identity Verification**:
   - Finder verifies claimant identity
   - Claimant provides verification proof if needed

2. **Item Verification**:
   - Claimant verifies item matches their lost item description
   - Both parties confirm item condition

3. **Handover Confirmation**:
   - Both parties confirm successful handover
   - Report status is updated to `RECOVERED`
   - Claim status is updated to `COMPLETED`

### 9.3 Recovery Tracking

- All recovery coordination is tracked in chat messages
- Report timestamps (`recovered_at`) are recorded
- Claim timestamps (`completed_at`) are recorded
- Audit logs record all recovery actions

## 10. Abuse Prevention

### 10.1 Rate Limiting

- **Reports**: Maximum `VAR_MRF_RATE_LIMIT_REPORTS_PER_DAY` reports per user per day (default: 10)
- **Messages**: Maximum `VAR_MRF_RATE_LIMIT_MESSAGES_PER_HOUR` messages per user per hour (default: 50)

### 10.2 Abuse Detection

- Multiple reports with similar descriptions from same user
- Excessive match declines
- Spam messages in chat
- False claims

### 10.3 Abuse Reporting

- Users can report abuse via support channels
- Support team reviews abuse reports
- Admin can block abusive users

## 11. References & Review

- Sources: `oas/services/mrf/openapi.yaml`, `apps/**/SCREENS_CATALOG.csv`, `dashboards/**/SCREENS_CATALOG.csv`, `registry/SSOT_INDEX.json`, runtime catalog VARs.
- Database: MRF entities and migrations (created in `Migration20250215000001_CreateMrfTables.ts`).
- Last human review: 2025-02-15.

**Source SHA256**: `[To be generated]`

