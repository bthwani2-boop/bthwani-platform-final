# SRV-ESF - Blood Donation Service (اسعِفني)

**Service Code:** `SRV-ESF-01`  
**Version:** `1.2.0`  
**Status:** READY

---

## Overview

**ESF** (اسعِفني) is an emergency blood donation matching service that connects blood requesters with donors. It provides request creation, donor matching, communication workflows, and emergency escalation.

## Architecture

### Directory Structure

```
services/srv-esf/src/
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

- **EsfRequestEntity**: Blood donation requests
- **EsfDonorProfileEntity**: Donor profiles
- **EsfMatchEntity**: Matches between requests and donors
- **EsfChatMessageEntity**: Encrypted chat messages
- **EsfConfigEntity**: Service configuration
- **EsfAuditLogEntity**: Audit logs

### Services

- **EsfRequestService**: Request management
- **EsfDonorProfileService**: Donor profile management
- **EsfMatchingService**: Match requests with donors
- **EsfChatService**: Encrypted chat
- **EsfMetricsCollector**: Metrics collection
- **EsfAuditLogger**: Audit logging

### Adapters

- **EsfNotificationAdapter**: Notification integration (`application/services/`)
- **EsfIdentityAdapter**: Identity service integration (`application/services/`)

### Controllers

- **EsfUserController**: User API (`/api/esf`)
- **EsfAdminController**: Admin API (`/api/esf/admin`)
- **EsfSupportController**: Support API (`/api/esf/support`)
- **EsfHealthController**: Health endpoints

## Features

- Blood donation requests
- Donor matching by blood type & location
- Emergency notifications
- Donation history tracking
- Encrypted chat
- Idempotency on all operations

## Bridge Module

The NestJS bridge module is located at `src/modules/esf/esf.module.ts` and imports all components from `services/srv-esf/src/**`.

## References

- **OpenAPI**: `oas/services/esf/openapi.yaml`
- **Documentation**: `docs/explainar/services/srv-esf.md`
- **Bridge Module**: `src/modules/esf/esf.module.ts`

