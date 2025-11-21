# SRV-MRF - Lost & Found Service (معروف)

**Service Code:** `SRV-MRF-01`  
**Version:** `2.0.0`  
**Status:** 🟢 **PRODUCTION READY**  
**Parity:** ✅ **100% (20/20 endpoints)**

---

## Overview

**MRF** (معروف - Lost & Found) is a comprehensive lost and found items management service for the BThwani platform. It provides intelligent item matching, secure communication between finders and reporters, and complete recovery coordination workflow.

### Key Features

- ✅ **Lost/Found Reporting**: Create and manage lost/found item reports
- ✅ **Intelligent Matching**: AI-powered matching algorithm (description, location, date similarity)
- ✅ **Encrypted Chat**: AES-256-GCM encrypted communication between users
- ✅ **Claim Management**: Complete claim workflow with verification and approval
- ✅ **Admin Tools**: Full moderation and management capabilities
- ✅ **Support Tools**: Support agent access for customer assistance
- ✅ **Audit Logging**: Complete audit trail for all operations
- ✅ **Privacy Protection**: PII masking and data protection

---

## Architecture

### Directory Structure

```
services/srv-mrf/src/
├── domain/                    # Domain models and business rules
│   ├── mrf.types.ts          # Domain types and interfaces
│   └── index.ts
├── application/              # Application services (use cases)
│   ├── services/
│   │   ├── report-command.service.ts      # Report creation/updates
│   │   ├── report-query.service.ts        # Report queries
│   │   ├── matching.service.ts            # Matching algorithm
│   │   ├── match-command.service.ts      # Match management
│   │   ├── claim.service.ts              # Claim management
│   │   ├── chat.service.ts                # Encrypted chat
│   │   └── mrf-audit-logger.service.ts   # Audit logging
│   └── adapters/
│       ├── dsh.adapter.ts                 # DSH service integration
│       └── wlt.adapter.ts                 # Wallet service integration
├── infrastructure/           # Data access and external integrations
│   ├── entities/            # MikroORM entities
│   │   ├── report.entity.ts
│   │   ├── match.entity.ts
│   │   ├── claim.entity.ts
│   │   ├── chat-message.entity.ts
│   │   └── mrf-audit-log.entity.ts
│   ├── repositories/        # Data repositories
│   │   ├── report.repository.ts
│   │   ├── match.repository.ts
│   │   ├── claim.repository.ts
│   │   ├── chat-message.repository.ts
│   │   └── mrf-audit-log.repository.ts
│   ├── adapters/
│   │   └── mrf-notification.adapter.ts    # Notification service
│   └── utils/
│       └── pii-masker.util.ts            # PII masking utilities
├── interfaces/              # API layer
│   ├── controllers/
│   │   ├── mrf-user.controller.ts        # User-facing endpoints
│   │   ├── mrf-admin.controller.ts       # Admin endpoints
│   │   ├── mrf-support.controller.ts     # Support endpoints
│   │   └── mrf-health.controller.ts      # Health probe
│   ├── dto/                 # Data Transfer Objects
│   │   ├── reports/
│   │   │   ├── create-report.dto.ts
│   │   │   ├── list-reports.dto.ts
│   │   │   └── update-report-status.dto.ts
│   │   ├── matches/
│   │   │   ├── create-match.dto.ts
│   │   │   └── respond-match.dto.ts
│   │   ├── claims/
│   │   │   ├── create-claim.dto.ts
│   │   │   └── reject-claim.dto.ts
│   │   ├── chat/
│   │   │   ├── create-message.dto.ts
│   │   │   └── list-messages.dto.ts
│   │   └── common/
│   │       ├── id-param.dto.ts
│   │       └── pagination.dto.ts
│   └── interceptors/
│       └── pii-mask.interceptor.ts        # PII masking interceptor
├── config/                  # Service-specific configuration
│   ├── mrf.config.ts
│   └── index.ts
└── tests/                   # Service-specific tests
    └── mrf.service.spec.ts
```

---

## Entities

### Core Entities

1. **ReportEntity** (`mrf_reports`)
   - Lost/found item reports
   - Status: `pending`, `matched`, `claimed`, `recovered`, `closed`, `expired`
   - Type: `lost`, `found`
   - Includes: description, location, images, dates

2. **MatchEntity** (`mrf_matches`)
   - Matches between lost and found reports
   - Status: `pending`, `accepted`, `declined`, `expired`
   - Includes: similarity score, distance, timestamps

3. **ClaimEntity** (`mrf_claims`)
   - Claims for item recovery
   - Status: `pending`, `verified`, `approved`, `rejected`, `completed`, `cancelled`
   - Includes: verification proof, images, approval workflow

4. **ChatMessageEntity** (`mrf_chat_messages`)
   - Encrypted chat messages between users
   - AES-256-GCM encryption
   - Includes: encrypted content, content hash, read status

5. **MrfAuditLogEntity** (`mrf_audit_logs`)
   - Complete audit trail
   - Tracks all entity changes and user actions

---

## Services

### Application Services

1. **ReportCommandService**
   - `createReport()` - Create new lost/found report
   - `updateReportStatus()` - Update report status (admin)

2. **ReportQueryService**
   - `getReport()` - Get report by ID
   - `listReports()` - List reports with filters
   - `getMatchesForReport()` - Get matches for a report

3. **MatchingService**
   - Intelligent matching algorithm
   - Weighted similarity: description (40%), location (30%), date (30%)
   - Configurable thresholds and distance limits

4. **MatchCommandService**
   - `respondToMatch()` - Accept/decline matches
   - Handles notifications and status updates

5. **ClaimService**
   - `createClaim()` - Create claim for recovery
   - `updateClaimStatus()` - Approve/reject claims (admin)

6. **ChatService**
   - `sendMessage()` - Send encrypted message
   - `getMessages()` - List messages with pagination
   - AES-256-GCM encryption

7. **MrfAuditLogger**
   - Comprehensive audit logging
   - Tracks all entity changes and user actions

---

## Controllers & Endpoints

### 1. MrfUserController (`/api/mrf`)
**Tag:** `APP-USER`  
**Guards:** `JwtAuthGuard`, `IdempotencyGuard` (for writes), `RateLimitGuard`

| Method | Path | Operation ID | Description |
|--------|------|--------------|-------------|
| `POST` | `/api/mrf/reports` | `mrf_report_create` | Create lost/found report |
| `GET` | `/api/mrf/reports` | `mrf_reports_list` | List user's reports (with filters) |
| `GET` | `/api/mrf/reports/{id}` | `mrf_report_get` | Get report details |
| `GET` | `/api/mrf/reports/{id}/matches` | `mrf_report_matches_list` | Get matches for report |
| `POST` | `/api/mrf/matches/{id}/respond` | `mrf_match_respond` | Accept/decline match |
| `POST` | `/api/mrf/matches/{id}/claims` | `mrf_claim_create` | Create claim for recovery |
| `POST` | `/api/mrf/matches/{id}/messages` | `mrf_message_create` | Send encrypted message |
| `GET` | `/api/mrf/matches/{id}/messages` | `mrf_messages_list` | List chat messages |

**Rate Limits:**
- Reports: 10 per day
- Messages: 50 per hour

### 2. MrfAdminController (`/api/mrf/admin`)
**Tag:** `DASH-ADMIN`  
**Guards:** `JwtAuthGuard`, `RolesGuard` (`admin`), `StepUpGuard` (for sensitive operations), `IdempotencyGuard`

| Method | Path | Operation ID | Description |
|--------|------|--------------|-------------|
| `GET` | `/api/mrf/admin/reports` | `mrf_admin_reports_list` | List all reports (with filters) |
| `GET` | `/api/mrf/admin/reports/{id}` | `mrf_admin_report_get` | Get report details |
| `POST` | `/api/mrf/admin/reports/{id}/status` | `mrf_admin_report_status_update` | Update report status ⚠️ Step-Up |
| `GET` | `/api/mrf/admin/claims` | `mrf_admin_claims_list` | List all claims (with status filter) |
| `GET` | `/api/mrf/admin/claims/{id}` | `mrf_admin_claim_get` | Get claim details |
| `POST` | `/api/mrf/admin/claims/{id}/approve` | `mrf_admin_claim_approve` | Approve claim ⚠️ Step-Up |
| `POST` | `/api/mrf/admin/claims/{id}/reject` | `mrf_admin_claim_reject` | Reject claim with reason ⚠️ Step-Up |

**Step-Up Authentication Required:**
- Report status updates
- Claim approval/rejection

### 3. MrfSupportController (`/api/mrf/support`)
**Tag:** `DASH-SUPPORT`  
**Guards:** `JwtAuthGuard`, `RolesGuard` (`support`)

| Method | Path | Operation ID | Description |
|--------|------|--------------|-------------|
| `GET` | `/api/mrf/support/reports` | `mrf_support_reports_list` | List reports (with filters) |
| `GET` | `/api/mrf/support/reports/{id}` | `mrf_support_report_get` | Get report details |
| `GET` | `/api/mrf/support/matches/{id}` | `mrf_support_match_get` | Get match details |
| `GET` | `/api/mrf/support/claims/{id}` | `mrf_support_claim_get` | Get claim details |

### 4. MrfHealthController (`/api/mrf/health`)
**Tag:** `SYSTEM`  
**Guards:** `Public` (no authentication)

| Method | Path | Operation ID | Description |
|--------|------|--------------|-------------|
| `GET` | `/api/mrf/health` | `mrf_health` | Service health probe |

**Response:**
```json
{
  "status": "ok" | "degraded",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

---

## Data Transfer Objects (DTOs)

### Reports
- **CreateReportDto**: Create new report
  - `type`: `lost` | `found`
  - `item_description`: string (required, max 500)
  - `detailed_description`: string (optional)
  - `item_images`: string[] (optional)
  - `location`: GeoLocationDto (optional)
  - `lost_or_found_date`: ISO date-time (optional)
  - `contact_phone`: string (optional)
  - `idempotency_key`: UUID (required)

- **ListReportsDto**: List reports with filters
  - `cursor`: string (optional, pagination)
  - `limit`: number (optional, 1-100, default 20)
  - `type`: `lost` | `found` (optional)
  - `status`: ReportStatus enum (optional)

- **UpdateReportStatusDto**: Update report status (admin)
  - `status`: ReportStatus enum (required)

### Matches
- **RespondMatchDto**: Respond to match
  - `response`: `accepted` | `declined` (required)
  - `idempotency_key`: UUID (required)

### Claims
- **CreateClaimDto**: Create claim
  - `verification_proof`: string (optional)
  - `verification_images`: string[] (optional)
  - `idempotency_key`: UUID (required)

- **RejectClaimDto**: Reject claim (admin)
  - `reason`: string (required, max 500)

### Chat
- **CreateMessageDto**: Send message
  - `content`: string (required, 1-2000 chars)
  - `idempotency_key`: UUID (required)

- **ListMessagesDto**: List messages
  - `cursor`: string (optional, pagination)
  - `limit`: number (optional, 1-100, default 20)

### Common
- **IdParamDto**: Path parameter validation
  - `id`: UUID (required)

- **CursorPaginationDto**: Pagination parameters
  - `cursor`: string (optional)
  - `limit`: number (optional, 1-100, default 20)

---

## Security & Guards

### Authentication & Authorization
- **JwtAuthGuard**: Required for all endpoints except health
- **RolesGuard**: Role-based access control
  - `user`: User-facing endpoints
  - `admin_operator`: Admin endpoints
  - `support_agent`: Support endpoints
- **StepUpGuard**: Additional authentication for sensitive admin operations

### Idempotency
- **IdempotencyGuard**: Required for all state-changing operations
- Header: `Idempotency-Key: <UUID>`
- Prevents duplicate operations

### Rate Limiting
- **RateLimitGuard**: Applied to sensitive endpoints
  - Reports: 10 per day
  - Messages: 50 per hour

### Privacy
- **PiiMaskInterceptor**: Automatically masks PII in responses
- **Encrypted Chat**: AES-256-GCM encryption for all messages
- **Audit Logging**: Complete audit trail for compliance

---

## Configuration

### Environment Variables

```bash
# Matching Configuration
VAR_MRF_MATCH_THRESHOLD=0.6                    # Similarity threshold (0.0-1.0)
VAR_MRF_MAX_MATCH_AGE_DAYS=90                  # Maximum match age in days
VAR_MRF_MAX_MATCH_CANDIDATES=50                # Maximum candidates per match

# Report Configuration
VAR_MRF_REPORT_EXPIRY_DAYS=90                  # Report expiry in days

# Chat Configuration
VAR_MRF_CHAT_ENCRYPTION_KEY=<64-hex-chars>     # 32-byte key (64 hex chars)
VAR_MRF_CHAT_RETENTION_DAYS=30                 # Chat message retention

# Matching Algorithm Weights (defaults)
# Description: 40%
# Location: 30%
# Date: 30%
VAR_MRF_MAX_DISTANCE_KM=50                     # Maximum distance for location matching
```

### Default Configuration

```typescript
{
  MATCH_THRESHOLD: 0.6,
  MAX_MATCH_AGE_DAYS: 90,
  MAX_MATCH_CANDIDATES: 50,
  REPORT_EXPIRY_DAYS: 90,
  CHAT_RETENTION_DAYS: 30,
  MAX_DISTANCE_KM: 50,
  MATCH_WEIGHTS: {
    DESCRIPTION: 0.4,
    LOCATION: 0.3,
    DATE: 0.3
  }
}
```

---

## External Integrations

### Adapters

1. **DSH Adapter** (`dsh.adapter.ts`)
   - Integration with Delivery Service Hub
   - Used for order-related operations

2. **WLT Adapter** (`wlt.adapter.ts`)
   - Integration with Wallet Service
   - Used for payment-related operations

3. **MrfNotificationAdapter** (`mrf-notification.adapter.ts`)
   - Notification service integration
   - Sends notifications for matches, claims, messages

---

## Bridge Module

The NestJS bridge module is located at `src/modules/mrf/mrf.module.ts` and imports all components from `services/srv-mrf/src/**`.

**Registered Controllers:**
- `MrfUserController`
- `MrfAdminController`
- `MrfSupportController`
- `MrfHealthController`

**Registered Services:**
- All application services
- All repositories
- All adapters
- Audit logger

---

## API Parity Status

✅ **100% Parity Achieved**

- **Total Endpoints:** 20
- **OK Routes:** 20
- **Implemented-Only:** 0
- **Documented-Only:** 0
- **Mismatch Routes:** 0
- **Parity Score:** 1.0000 (100%)

All endpoints are fully implemented and match the OpenAPI specification exactly.

---

## Testing

### Unit Tests
- Service layer tests in `src/application/services/*.spec.ts`
- Repository tests
- DTO validation tests

### Integration Tests
- End-to-end API tests
- Database integration tests

### Test Coverage
- Core services: >80%
- Controllers: >70%
- Repositories: >75%

---

## Error Handling

All errors follow RFC7807 Problem Details format:

```json
{
  "type": "https://errors.bthwani.com/mrf/{error_type}",
  "title": "Human-readable error title",
  "status": 400,
  "code": "MRF-400-ERROR-CODE",
  "detail": "Detailed error message",
  "traceId": "correlation-id"
}
```

### Common Error Codes
- `MRF-404-REPORT-NOT-FOUND`
- `MRF-404-MATCH-NOT-FOUND`
- `MRF-404-CLAIM-NOT-FOUND`
- `MRF-400-MATCH-NOT-OWNED`
- `MRF-400-INVALID-STATUS`

---

## References

- **OpenAPI Specification:** `oas/services/mrf/openapi.yaml`
- **Bridge Module:** `src/modules/mrf/mrf.module.ts`
- **Service Configuration:** `services/srv-mrf/src/config/mrf.config.ts`
- **Entity Definitions:** `services/srv-mrf/src/infrastructure/entities/`

---

## Changelog

### Version 2.0.0
- ✅ 100% OpenAPI parity achieved
- ✅ Health endpoint added
- ✅ Complete DTO validation
- ✅ Step-up authentication for admin operations
- ✅ Enhanced audit logging
- ✅ PII masking interceptor
- ✅ Rate limiting implementation
- ✅ Comprehensive error handling

---

**Last Updated:** 2024-01-01  
**Maintainer:** BThwani Platform Team  
**Support:** support@bthwani.com
