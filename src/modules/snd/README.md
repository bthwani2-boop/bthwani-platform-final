# SND Module (سند)

Service for specialized services on the BThwani platform.

## Overview

SND (سند) provides specialized services (خدمات متخصصة) with chat-only tracking and external payment processing.

**Note**: Instant Help requests have been migrated to DSH Thwani submodule.

## Architecture

### Entities

- **SndRequestEntity**: Main request entity for specialized services only
- **SndCategoryEntity**: Request categories (specialized-only)
- **SndProviderEntity**: Specialized service providers
- **SndChatMessageEntity**: Encrypted chat messages with phone masking
- **SndConfigEntity**: Service configuration by scope
- **SndAuditLogEntity**: Immutable audit trail

### Services

- **SndRequestCommandService**: Request creation and status updates
- **SndRequestQueryService**: Request queries and listings
- **RoutingEngineService**: Request routing (specialized provider or manual queue)
- **SndChatService**: Encrypted chat with phone masking and content filtering
- **SndProviderService**: Provider management (create, update, list, assign)
- **SndCompletionService**: Specialized services completion workflow
- **SndAuditLogger**: Immutable audit logging
- **SndMetricsCollectorService**: KPIs and metrics collection
- **SndScheduledJobsService**: Background jobs (chat retention, request expiry)

### Adapters

- **SndNotificationAdapter**: Push notifications with quiet hours
- **SndIdentityAdapter**: Masked contact information for chat

### Controllers

- **SndUserController**: User endpoints (`/api/snd/requests`)
- **SndProviderController**: Provider endpoints (`/api/snd/provider`)
- **SndAdminController**: Admin endpoints (`/api/snd/admin`)
- **SndSupportController**: Support endpoints (`/api/snd/support`)

## Features

### Request Creation

- **Specialized Requests**: Chat-only tracking with external payment processing
- **Idempotency**: All write operations require `Idempotency-Key` header
- **Provider Assignment**: Automatic or manual assignment to specialized providers

### Routing

- **Specialized Provider**: Auto-routing to available specialized providers based on category
- **Manual Queue**: Admin-controlled assignment when auto-routing is disabled
- **Provider Validation**: Only active and verified providers can be assigned

### Chat

- AES-256-GCM encryption for message bodies
- Phone number masking (`XX***XX` format)
- Link masking in messages
- Content filtering (phone numbers, payment terms)
- Urgent message flagging

### Completion Workflow

- Provider can mark request as `IN_PROGRESS` when starting work
- Provider or requester can complete request (status `COMPLETED`)
- Provider can complete from `ACCEPTED` or `IN_PROGRESS` status
- Requester can complete only from `IN_PROGRESS` status
- Payment handled externally (no in-app payment integration)

### Provider Management

- Provider registration and onboarding
- Category-based provider assignment
- Provider verification and activation
- Admin provider management endpoints

### Audit & Metrics

- Immutable audit logs for all sensitive operations
- KPIs: SLA compliance, cancellation rate, dispute rate, reroute count, avg resolution time
- Request status and type breakdowns

## API Endpoints

### User Endpoints (`/api/snd/requests`)

- `POST /` - Create specialized service request
- `GET /` - List user requests
- `GET /:request_id` - Get request details
- `POST /:request_id/status` - Update request status
- `GET /:request_id/messages` - List chat messages
- `POST /:request_id/messages` - Send chat message

### Provider Endpoints (`/api/snd/provider`)

- `GET /requests` - List available specialized requests
- `GET /requests/:request_id` - Get request details
- `POST /requests/:request_id/accept` - Accept specialized request
- `POST /requests/:request_id/status` - Update request status
- `POST /requests/:request_id/complete` - Complete request (Provider)
- `GET /requests/:request_id/messages` - List chat messages
- `POST /requests/:request_id/messages` - Send chat message

### Admin Endpoints (`/api/snd/admin`)

- `GET /config` - Get SND configuration
- `PATCH /config` - Update configuration (Step-Up required)
- `GET /kpis` - Get KPIs and metrics
- `GET /providers` - List all providers
- `GET /providers/:provider_id` - Get provider details
- `POST /providers` - Create new provider
- `PATCH /providers/:provider_id` - Update provider
- `POST /providers/:provider_id/assign` - Assign provider to request
- `DELETE /providers/:provider_id` - Delete provider

### Support Endpoints (`/api/snd/support`)

- `GET /cases` - List support cases
- `GET /cases/:case_id` - Get case details
- `POST /actions` - Apply support action (Step-Up required for sensitive operations)

## Security

- **RBAC/ABAC**: Role-based access control for all endpoints
- **Idempotency**: Required for all POST/PATCH/DELETE operations
- **Phone Masking**: All phone numbers masked in chat
- **Encryption**: AES-256-GCM for chat messages
- **Audit Logging**: Immutable logs for all sensitive operations
- **Step-Up Auth**: Required for admin config changes and support actions

## Configuration

### Environment Variables

- `VAR_SND_CHAT_ENCRYPTION_KEY` - Chat encryption key (hex)
- `VAR_SND_CHAT_RETENTION_DAYS` - Chat message retention (default: 30)
- `VAR_SND_REQUEST_EXPIRY_HOURS` - Request expiry timeout (default: 48 hours)
- `NOTIFICATIONS_API_URL` - Notifications service URL
- `IDENTITY_API_URL` - Identity service URL

## Service Code

**SRV-SND-01**

## References

- C4 Model: `C4_SND_ALL_SURFACES` (version 2025-11-15)
- SSOT Ref: SRV-SND-01 (approved 2025-10-30)
- Decisions: DEC-DASH-20251104-A1 (guards/global)
- Finance Invariants: Wallet=Ledger, Bank payouts dual-sign, Idempotency + HMAC

