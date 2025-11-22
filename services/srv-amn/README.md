# SRV-AMN - Safe Taxi Service

**Service Code:** `SRV-AMN-01`  
**Version:** `1.0.0`  
**Status:** DRAFT

---

## Overview

**AMN** (أمن) is a safe taxi/ride-hailing service for the BThwani platform. It provides trip quotes, trip creation, captain matching, trip lifecycle management, and SOS handling.

## Architecture

### Directory Structure

```
services/srv-amn/src/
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

- **TripEntity**: Trip information
- **QuoteEntity**: Trip quotes
- **AmnOfferEntity**: Captain and passenger offers (supports counter offers)
- **NegotiationSessionEntity**: Fare negotiation sessions
- **CaptainAvailabilityEntity**: Captain availability
- **PricingProfileEntity**: Pricing profiles
- **SosEventEntity**: SOS events
- **ZoneEntity**: Geographical zones

### Services

- **PassengerCommandService**: Passenger-initiated commands
- **CaptainCommandService**: Captain-initiated commands (accept/reject/counter offers)
- **PricingEngineService**: Calculate trip pricing (Haversine distance)
- **TripMatchingService**: Match trips with available captains
- **TripLifecycleManagerService**: Manage trip lifecycle
- **SosHandlerService**: Handle SOS events
- **NegotiationService**: Manage fare negotiations between passengers and captains

### Adapters

- **AmnWalletAdapter**: WLT service integration (bridge adapter in `src/modules/amn/adapters/`)
- **AmnMapsAdapter**: Maps service integration (bridge adapter in `src/modules/amn/adapters/`)
- **AmnNotificationAdapter**: Notifications service integration (bridge adapter in `src/modules/amn/adapters/`)
- **AmnAuditLoggerAdapter**: Audit logging (bridge adapter in `src/modules/amn/adapters/`)

### Controllers

- **AmnPassengerController**: Passenger API (`/api/amn`)
- **AmnCaptainController**: Captain API (`/api/amn/captain`)
- **AmnDriverController**: Driver API (`/api/amn/driver`)

## Features

- Trip quotes with pricing
- Trip creation and matching
- Captain offer management with counter offers
- Trip status tracking
- SOS event handling
- Fare negotiation (2 rounds max, 90s timeout, 80-120% range)
- Places autocomplete (integration pending - currently returns empty results)
- Idempotency on all operations

## Bridge Module

The NestJS bridge module is located at `src/modules/amn/amn.module.ts` and imports all components from `services/srv-amn/src/**`.

## References

- **OpenAPI**: `oas/services/amn/openapi.yaml`
- **Documentation**: `docs/explainar/services/srv-amn.md`
- **Bridge Module**: `src/modules/amn/amn.module.ts`

