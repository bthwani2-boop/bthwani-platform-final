# SRV-MRF - Lost & Found Service

**Service Code:** `SRV-MRF-01`  
**Version:** `2.0.0`  
**Status:** 🟢 **READY**

---

## Overview

**MRF** (مفقودات) is a lost and found items management service for the BThwani platform. It provides report creation, item matching, communication between finders and reporters, and recovery coordination.

## Architecture

### Directory Structure

```
services/srv-mrf/src/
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

- **ReportEntity**: Lost/found item reports
- **MatchEntity**: Matches between lost and found reports
- **ClaimEntity**: Claims for item recovery
- **ChatMessageEntity**: Encrypted chat messages

### Services

- **ReportCommandService**: Create and update reports
- **ReportQueryService**: Query reports
- **MatchingService**: Match lost/found items using similarity algorithms
- **MatchCommandService**: Manage matches
- **ClaimService**: Manage claims
- **ChatService**: Encrypted chat (AES-256-GCM)

### Adapters

- No external service adapters (standalone service)

### Controllers

- **MrfUserController**: User-facing API (`/api/mrf`)
- **MrfAdminController**: Admin API (`/api/mrf/admin`)
- **MrfSupportController**: Support API (`/api/mrf/support`)

## Features

- Lost/found item reporting
- Intelligent matching algorithm (description, location, date)
- Claim management with verification
- Encrypted chat between users
- Idempotency on all operations
- Privacy & Security (AES-256-GCM encryption)

## Bridge Module

The NestJS bridge module is located at `src/modules/mrf/mrf.module.ts` and imports all components from `services/srv-mrf/src/**`.

## API Endpoints

### User Endpoints (`/api/mrf`)

- `POST /reports` - Create report
- `GET /reports` - List reports
- `GET /reports/:id` - Get report
- `GET /reports/:id/matches` - Get matches for report
- `POST /matches/:id/respond` - Respond to match
- `POST /matches/:id/claims` - Create claim
- `POST /matches/:id/messages` - Send message
- `GET /matches/:id/messages` - List messages

### Admin Endpoints (`/api/mrf/admin`)

- `GET /reports` - List all reports
- `POST /claims/:id/verify` - Verify claim
- `POST /claims/:id/approve` - Approve claim
- `POST /claims/:id/reject` - Reject claim

### Support Endpoints (`/api/mrf/support`)

- `GET /reports` - List reports
- `GET /reports/:id` - Get report
- `GET /matches` - List matches
- `GET /claims` - List claims

## Security & Guards

- **Idempotency-Key**: Required for all state-changing operations
- **Privacy**: All chat payloads encrypted (AES-256-GCM)
- **Matching**: Similarity algorithms with configurable thresholds

## Configuration

### Environment Variables

- `VAR_MRF_MATCH_THRESHOLD` - Matching similarity threshold (default: 0.6)
- `VAR_MRF_CHAT_ENCRYPTION_KEY` - Chat encryption key (64 hex chars)

## References

- **OpenAPI**: `oas/services/mrf/openapi.yaml`
- **Documentation**: `docs/explainar/services/srv-mrf.md`
- **Bridge Module**: `src/modules/mrf/mrf.module.ts`

