# SRV-SND - On-demand Services Service (سند)

**Service Code:** `SRV-SND-01`  
**Version:** `1.0.0`  
**Status:** DRAFT

---

## Overview

**SND** (سند) is a service for instant help requests and specialized services. It provides request creation, pricing engine, routing engine, chat service, proof-of-close, and wallet integration.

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

- **SndRequestEntity**: Service requests
- **SndCategoryEntity**: Service categories
- **SndPricingProfileEntity**: Pricing profiles
- **SndChatMessageEntity**: Chat messages
- **SndProofCloseEntity**: Proof-of-close with 6-digit codes
- **SndConfigEntity**: Service configuration
- **SndAuditLogEntity**: Audit logs

### Services

- **SndRequestCommandService**: Request commands
- **SndRequestQueryService**: Request queries
- **PricingEngineService**: Pricing calculation
- **RoutingEngineService**: Request routing (captain/specialized/manual)
- **SndChatService**: Chat service with phone masking
- **SndProofCloseService**: Proof-of-close with 6-digit code
- **SndAuditLogger**: Audit logging
- **SndMetricsCollectorService**: Metrics collection

### Adapters

- Bridge adapters in `src/modules/snd/adapters/` (wallet, notification, identity adapters)

### Controllers

- **SndUserController**: User API (`/api/snd`)
- **SndCaptainController**: Captain API (`/api/snd/captain`)
- **SndAdminController**: Admin API (`/api/snd/admin`)
- **SndSupportController**: Support API (`/api/snd/support`)

## Features

- Request creation (instant|specialized)
- Pricing engine (instant only)
- Routing engine (captain/specialized/manual)
- Chat service with phone masking
- Proof-of-close with 6-digit code
- Wallet integration (ledger entries only, no bank payouts)
- Admin/Support dashboards
- Audit logging

## Bridge Module

The NestJS bridge module is located at `src/modules/snd/snd.module.ts` and imports all components from `services/srv-snd/src/**`.

## References

- **OpenAPI**: `oas/services/snd/openapi.yaml`
- **Documentation**: `docs/explainar/services/srv-snd.md`
- **Bridge Module**: `src/modules/snd/snd.module.ts`

