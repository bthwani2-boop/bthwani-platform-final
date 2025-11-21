# ESF Module (اسعِفني)

**Service Code:** `SRV-ESF-01`  
**Version:** `1.2.0`  
**Status:** ✅ **READY - 100% OpenAPI Parity**

Emergency blood donation matching service for the BThwani platform.

## Overview

ESF (اسعِفني) is a service that connects blood donation requesters with compatible donors in real-time. The service handles:

- Blood donation requests with ABO/Rh compatibility matching
- Donor availability management
- Secure encrypted chat between requesters and donors
- Real-time notifications
- Admin monitoring and configuration
- Support moderation tools

## OpenAPI Parity Status

✅ **100% Parity Achieved**

- **Total Endpoints:** 16
- **OK Routes:** 16
- **Implemented-Only:** 0
- **Documented-Only:** 0
- **Mismatch Routes:** 0
- **Parity Score:** 1.0000 (100%)

All endpoints are fully implemented and match the OpenAPI specification exactly.

**OpenAPI Specification:** `oas/services/esf/openapi.yaml` (version 2025-01-15)

## Architecture

### Entities

- **EsfRequestEntity**: Blood donation requests
- **EsfDonorProfileEntity**: Donor profiles and availability
- **EsfChatMessageEntity**: Encrypted chat messages
- **EsfMatchEntity**: Matches between requests and donors
- **EsfConfigEntity**: Runtime configuration
- **EsfAuditLogEntity**: Audit trail

### Services

- **EsfRequestService**: Request creation and management
- **EsfMatchingService**: ABO/Rh compatibility matching engine
- **EsfDonorProfileService**: Donor profile and availability management
- **EsfChatService**: Encrypted chat with phone masking
- **EsfNotificationAdapter**: Push notifications with quiet hours
- **EsfIdentityAdapter**: Integration with Identity service for blood type
- **EsfMetricsCollector**: KPIs and SLA monitoring
- **EsfAuditLogger**: Immutable audit logging
- **EsfExpiryService**: Expiry and cleanup jobs

### Controllers

- **EsfHealthController**: Health endpoint (`/esf/health`) - Tag: `SYSTEM`
- **EsfUserController**: User-facing endpoints (`/esf/*`) - Tag: `APP-USER`
- **EsfAdminController**: Admin endpoints (`/esf/admin/*`) - Tag: `DASH-ADMIN`
- **EsfSupportController**: Support endpoints (`/esf/support/*`) - Tag: `DASH-SUPPORT`

## API Endpoints

### System Endpoints (`SYSTEM`)

| Method | Path | Operation ID | Description |
|--------|------|--------------|-------------|
| `GET` | `/esf/health` | `esf_health` | Service health probe |

### User Endpoints (`APP-USER`)

| Method | Path | Operation ID | Description | Idempotency-Key |
|--------|------|--------------|-------------|----------------|
| `POST` | `/esf/requests` | `esf_request_create` | Create blood donation request | ✅ Required |
| `GET` | `/esf/requests` | `esf_requests_list` | List my requests | - |
| `GET` | `/esf/requests/{request_id}` | `esf_request_get` | Get request details | - |
| `GET` | `/esf/matches/inbox` | `esf_donor_matches_inbox` | Get donor matches inbox | - |
| `PATCH` | `/esf/me/availability` | `esf_donor_availability_update` | Update donor availability | ✅ Required |
| `GET` | `/esf/me/profile` | `esf_me_profile_get` | Get ESF donor profile | - |
| `GET` | `/esf/requests/{request_id}/messages` | `esf_request_messages_list` | List chat messages | - |
| `POST` | `/esf/requests/{request_id}/messages` | `esf_request_message_create` | Send chat message | ✅ Required |
| `PATCH` | `/esf/matches/{match_id}/accept` | `esf_match_accept` | Accept match | - |
| `PATCH` | `/esf/matches/{match_id}/decline` | `esf_match_decline` | Decline match | - |

**Total:** 10 endpoints

### Admin Endpoints (`DASH-ADMIN`)

| Method | Path | Operation ID | Description | Step-Up | Idempotency-Key |
|--------|------|--------------|-------------|---------|----------------|
| `GET` | `/esf/admin/requests` | `esf_admin_requests_search` | Search requests | ✅ Required | - |
| `GET` | `/esf/admin/config` | `esf_admin_config_get` | Get runtime config | ✅ Required | - |
| `PATCH` | `/esf/admin/config` | `esf_admin_config_update` | Update runtime config | ✅ Required | ✅ Required |
| `GET` | `/esf/admin/metrics` | `esf_admin_metrics_get` | Get metrics | ✅ Required | - |
| `GET` | `/esf/admin/alerts` | `esf_admin_alerts_get` | Get alerts | ✅ Required | - |

**Total:** 5 endpoints  
**RBAC Role:** `admin_operator`

### Support Endpoints (`DASH-SUPPORT`)

| Method | Path | Operation ID | Description | Step-Up | Idempotency-Key |
|--------|------|--------------|-------------|---------|----------------|
| `GET` | `/esf/support/requests/{request_id}` | `esf_support_request_detail` | Get request (masked) | - | - |
| `GET` | `/esf/support/requests/{request_id}/messages` | `esf_support_messages_list` | Get messages (masked) | - | - |
| `POST` | `/esf/support/actions` | `esf_support_action_apply` | Apply moderation action | ✅ Required | ✅ Required |

**Total:** 3 endpoints  
**RBAC Role:** `support_agent`

**Grand Total:** 16 endpoints (1 system + 10 user + 5 admin + 3 support)

## Features

### Matching Engine

- Strict ABO/Rh compatibility matching
- City-based and radius-based matching
- Cooldown period enforcement (default 90 days)
- Batch size control (default 10 matches)
- SLA target tracking (default 30 minutes)

### Privacy & Security

- AES-256-GCM encryption for chat messages
- Phone number masking
- No raw phone numbers in logs
- RBAC/ABAC for admin and support access
- Step-Up authentication for sensitive operations
- Idempotency keys for all POST/PATCH operations

### Notifications

- Push notifications via Notifications service
- Quiet hours: 22:00-08:00 (Asia/Aden) with urgent override
- 24-hour deduplication window

### Metrics & Alerts

- Match time tracking
- No-show rate monitoring
- Closure time tracking
- Yellow/Red alert thresholds

## Runtime Variables

- `VAR_ESF_MAX_RADIUS_KM` - Maximum matching radius in km (default: 50)
- `VAR_ESF_MATCH_BATCH_SIZE` - Number of matches per request (default: 10)
- `VAR_ESF_DONOR_COOLDOWN_DAYS` - Cooldown period after donation (default: 90)
- `VAR_ESF_SLA_MATCH_MINUTES` - SLA target for matching (default: 30)
- `VAR_ESF_QUIET_HOURS` - Quiet hours format: "HH:MM-HH:MM" (default: "22:00-08:00")
- `VAR_CHAT_RETENTION_DAYS` - Chat message retention (default: 30)
- `VAR_MSG_FIELD_ENCRYPTION_KEY` - AES-GCM encryption key (hex format)
- `NOTIFICATIONS_SERVICE_URL` - Notifications service endpoint
- `IDENTITY_SERVICE_URL` - Identity service endpoint

## Database

All tables are prefixed with `esf_`:

- `esf_requests`
- `esf_donor_profiles`
- `esf_chat_messages`
- `esf_matches`
- `esf_config`
- `esf_audit_logs`

## RBAC Roles

- `user_requester` - Create and manage requests
- `user_donor` - Set availability and respond to matches
- `admin_operator` - Configure and monitor (Step-Up required)
- `support_agent` - Investigate and moderate (Step-Up for actions)

## Governance

- Namespace: `/esf/*`
- Aliases: `/es3afni`, `/blood` (redirect 308 until 2025-12-15, then 410)
- Timezone: Asia/Aden
- Idempotency: Required for all POST/PATCH
- Pagination: Cursor-based with limit

## OpenAPI Integration

All endpoints are fully documented with:
- ✅ Operation IDs matching OpenAPI spec exactly
- ✅ Swagger decorators (`@ApiOperation`, `@ApiResponse`, `@ApiTags`, etc.)
- ✅ Request/response schemas matching OpenAPI
- ✅ DTO validation matching OpenAPI constraints
- ✅ Guards and security matching OpenAPI `x-guards`
- ✅ Error responses following RFC7807 Problem Details format

## Module Registration

The module is registered in `src/app.module.ts`:

```typescript
import { EsfModule } from './modules/esf/esf.module';

@Module({
  imports: [
    // ...
    EsfModule,
    // ...
  ],
})
export class AppModule {}
```

## Service Implementation

All controllers, services, and repositories are located in:
- **Service Directory:** `services/srv-esf/src/`
- **Bridge Module:** `src/modules/esf/esf.module.ts`
- **OpenAPI Spec:** `oas/services/esf/openapi.yaml`

## References

- **OpenAPI Specification:** `oas/services/esf/openapi.yaml`
- **Service README:** `services/srv-esf/README.md`
- **Parity Report:** `services/srv-esf/ESF_PARITY_FINAL.md`
- **Documentation:** `docs/explainar/services/srv-esf.md`

