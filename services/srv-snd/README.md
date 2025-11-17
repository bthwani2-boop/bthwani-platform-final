# SRV-SND - On-demand Services Service (سند)

**Service Code:** `SRV-SND-01`  
**Version:** `1.0.0`  
**Status:** DRAFT

---

## Overview

**SND** (سند) is a service for specialized services (خدمات متخصصة) with chat-only tracking and external payment processing.

**Note**: Instant Help requests have been migrated to DSH Thwani submodule.

## Architecture

### Directory Structure

```
services/srv-snd/src/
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

- **SndRequestEntity**: Specialized service requests
- **SndCategoryEntity**: Service categories (specialized-only)
- **SndProviderEntity**: Specialized service providers
- **SndChatMessageEntity**: Chat messages
- **SndConfigEntity**: Service configuration
- **SndAuditLogEntity**: Audit logs

### Services

- **SndRequestCommandService**: Request commands
- **SndRequestQueryService**: Request queries
- **RoutingEngineService**: Request routing (specialized provider/manual queue)
- **SndChatService**: Chat service with phone masking
- **SndProviderService**: Provider management
- **SndCompletionService**: Completion workflow
- **SndScheduledJobsService**: Background jobs (chat retention, request expiry)
- **SndAuditLogger**: Audit logging
- **SndMetricsCollectorService**: Metrics collection

### Adapters

- Bridge adapters in `src/modules/snd/adapters/` (wallet, notification, identity adapters)

### Controllers

- **SndUserController**: User API (`/api/snd/requests`)
- **SndProviderController**: Provider API (`/api/snd/provider`)
- **SndAdminController**: Admin API (`/api/snd/admin`)
- **SndSupportController**: Support API (`/api/snd/support`)

## Features

- Request creation (specialized only)
- Provider management (registration, assignment, verification)
- Routing engine (specialized provider/manual queue)
- Chat service with phone masking
- Completion workflow (provider or requester can complete)
- Scheduled jobs (chat retention, request expiry)
- Admin/Support dashboards
- Audit logging

## Bridge Module

The NestJS bridge module is located at `src/modules/snd/snd.module.ts` and imports all components from `services/srv-snd/src/**`.

## References

- **OpenAPI**: `oas/services/snd/openapi.yaml`
- **Documentation**: `docs/explainar/services/srv-snd.md`
- **Bridge Module**: `src/modules/snd/snd.module.ts`

