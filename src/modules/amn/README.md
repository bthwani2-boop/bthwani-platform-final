# AMN Module - Bridge Module

**Service Code:** `SRV-AMN-01`  
**Version:** `1.0.0`  
**Status:** Active

---

## Overview

This is the **NestJS bridge module** for the AMN (Safe Taxi) service. The actual implementation is located in `services/srv-amn/src/**`.

This module serves as a bridge between the NestJS application structure and the service implementation, providing:
- Module registration and dependency injection
- Adapter implementations for external service integrations
- Integration with shared services (RuntimeVariablesService, CaptainIdentityAdapter)

---

## Architecture

### Module Structure

```
src/modules/amn/
├── amn.module.ts              # Main NestJS module (bridge)
├── adapters/                  # Service integration adapters
│   ├── wallet.adapter.ts     # WLT service integration
│   ├── maps.adapter.ts       # Maps service integration
│   ├── notifications.adapter.ts  # Notifications service integration
│   └── audit-logger.adapter.ts   # Audit logging adapter
└── [deprecated folders]      # Old duplicate files (not used)
```

### Service Implementation

The actual service implementation is in `services/srv-amn/src/**`:
- Controllers: `services/srv-amn/src/interfaces/controllers/`
- Services: `services/srv-amn/src/application/services/`
- Entities: `services/srv-amn/src/infrastructure/entities/`
- Repositories: `services/srv-amn/src/infrastructure/repositories/`
- DTOs: `services/srv-amn/src/interfaces/dto/`

---

## Module Registration

The `AmnModule` registers:

### Controllers
- `AmnPassengerController` - Passenger API (`/api/amn`)
- `AmnCaptainController` - Captain API (`/api/amn/captain`)
- `AmnDriverController` - Driver API (`/api/amn/driver`)

### Services
- `PassengerCommandService`
- `CaptainCommandService`
- `PricingEngineService`
- `TripMatchingService`
- `TripLifecycleManagerService`
- `SosHandlerService`
- `FamilyMahramValidatorService`
- `NegotiationService`

### Repositories
- `TripRepository`
- `QuoteRepository`
- `OfferRepository`
- `CaptainAvailabilityRepository`
- `PricingProfileRepository`
- `SosEventRepository`
- `ZoneRepository`
- `NegotiationSessionRepository`

### Adapters
- `AmnWalletAdapter` - WLT service integration
- `AmnMapsAdapter` - Maps service integration
- `AmnNotificationAdapter` - Notifications service integration
- `AmnAuditLoggerAdapter` - Audit logging

### Guards
- `FemaleCaptainGuard` - Ensures only female captains can access AMN
- `RegionRestrictionGuard` - Enforces regional restrictions

---

## Adapters

### AmnWalletAdapter
Integrates with WLT service for:
- Charging passengers for trips
- Payouts to captains
- Payment processing

**Status:** TODO - Integration pending

### AmnMapsAdapter
Integrates with maps service for:
- Distance calculation (currently uses Haversine formula)
- Geocoding addresses
- Reverse geocoding coordinates

**Status:** TODO - Integration pending (currently returns Haversine calculations)

### AmnNotificationAdapter
Integrates with notifications service for:
- Trip status updates
- SOS alerts
- Offer notifications

**Status:** TODO - Integration pending

### AmnAuditLoggerAdapter
Handles audit logging for:
- Trip creation and updates
- Offer management
- Payment transactions
- SOS events

**Status:** Implemented

---

## Features

- ✅ Trip quotes with pricing
- ✅ Trip creation and matching
- ✅ Captain offer management with counter offers
- ✅ Trip status tracking
- ✅ SOS event handling
- ✅ Fare negotiation (2 rounds max, 90s timeout, 80-120% range)
- ⚠️ Places autocomplete (integration pending - currently returns empty results)
- ✅ Idempotency on all operations

---

## Integration Status

### Completed ✅
- Core trip management
- Offer management with counter offers
- Negotiation system
- SOS handling
- Payment confirmation
- Idempotency support

### Pending Integration ⚠️
- Maps service integration (places autocomplete)
- Wallet service integration (charge/payout)
- Notifications service integration

---

## References

- **Service Implementation**: `services/srv-amn/`
- **OpenAPI Specification**: `oas/services/amn/openapi.yaml`
- **Service README**: `services/srv-amn/README.md`

---

## Notes

- This module is a **bridge only** - actual implementation is in `services/srv-amn/`
- Controllers, services, entities, and repositories are imported from the service directory
- Adapters in this module handle external service integrations
- Old duplicate folders (`controllers/`, `services/`, `dto/`, `entities/`, `repositories/`) are deprecated and not used
