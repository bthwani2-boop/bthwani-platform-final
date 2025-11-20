# SRV-ARB - Escrow & Bookings Service

**Service Code:** `SRV-ARB-01`  
**Version:** `2.0.0`  
**Status:** 🟢 **READY**

---

## Overview

**ARB** (عربون) is a booking and escrow service for high-value transactions. It provides booking lifecycle management, escrow payment holding, multi-party chat, booking amendments, and dispute resolution.

## Architecture

### Directory Structure

```
services/srv-arb/src/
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

- **BookingEntity**: Bookings
- **OfferEntity**: Booking offers
- **BookingAmendmentEntity**: Booking amendments
- **BookingChatMessageEntity**: Chat messages
- **ArbConfigEntity**: Service configuration
- **ArbAuditLogEntity**: Audit logs

### Services

- **BookingCommandService**: Booking commands
- **BookingQueryService**: Booking queries
- **OfferService**: Offer management
- **EscrowEngineService**: Escrow engine
- **ArbChatService**: Chat service
- **ArbAuditLogger**: Audit logging
- **ArbMetricsCollectorService**: Metrics collection

### Controllers

- **ArbBookingsController**: Bookings API (`/api/arb/bookings`)
- **ArbOffersController**: Offers API (`/api/arb/offers`)
- **ArbChatController**: Chat API (`/api/arb/chat`)
- **ArbAdminController**: Admin API (`/api/arb/admin`)
- **ArbSupportController**: Support API (`/api/arb/support`)

## Features

- Booking lifecycle management
- Escrow payment holding
- Multi-party chat
- Booking amendments
- Dispute resolution
- Idempotency on all operations

## Bridge Module

The NestJS bridge module is located at `src/modules/arb/arb.module.ts` and imports all components from `services/srv-arb/src/**`.

## References

- **OpenAPI**: `oas/services/arb/openapi.yaml`
- **Documentation**: `docs/explainar/services/srv-arb.md`
- **Bridge Module**: `src/modules/arb/arb.module.ts`

