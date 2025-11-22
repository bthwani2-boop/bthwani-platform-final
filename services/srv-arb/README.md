# SRV-ARB - Escrow & Bookings Service

**Service Code:** `SRV-ARB-01`  
**Version:** `2.0.0`  
**Status:** 🟢 **READY - 100% PARITY ACHIEVED**

---

## Overview

**ARB** (عربون) is a booking and escrow service for high-value transactions. It provides booking lifecycle management, escrow payment holding, multi-party chat, booking amendments, and dispute resolution.

## API Parity Status

✅ **100% Parity Achieved** - Complete alignment between code and OpenAPI documentation.

- **Total Endpoints:** 26
- **OK Routes:** 26 ✅
- **Implemented-Only:** 0 ✅
- **Documented-Only:** 0 ✅
- **Mismatch Routes:** 0 ✅

**See:** `PARITY_REPORT.md` for detailed verification report.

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
- **BookingAmendmentService**: Amendment management
- **ArbAuditLogger**: Audit logging
- **ArbMetricsCollectorService**: Metrics collection

### Controllers

- **ArbBookingsController**: Bookings API (`/api/arb/bookings`)
- **ArbPartnerBookingsController**: Partner bookings API (`/api/arb/partner/bookings`)
- **ArbOffersController**: Offers API (`/api/arb/offers`)
- **ArbChatController**: Chat API (`/api/arb/bookings/:booking_id/chat`)
- **ArbChatAuditController**: Chat audit API (`/api/arb/bookings/:booking_id/chat/audit`)
- **ArbAmendmentsController**: Amendments API (`/api/arb/bookings/:booking_id/amendments`)
- **ArbAdminController**: Admin API (`/api/arb/admin`)
- **ArbSupportController**: Support API (`/api/arb/support`)

## Features

- Booking lifecycle management
- Escrow payment holding
- Multi-party chat
- Booking amendments
- Dispute resolution
- Idempotency on all operations

## API Endpoints

### Offers (4 endpoints)
- `GET /arb/offers` - Search offers (public)
- `GET /arb/offers/:offer_id` - Get offer details (public)
- `POST /arb/offers` - Create offer (partner, idempotency required)
- `PATCH /arb/offers/:offer_id` - Update offer (partner, idempotency required)

### Bookings (4 endpoints)
- `POST /arb/bookings` - Create booking + deposit hold (customer, idempotency required)
- `GET /arb/bookings/:booking_id` - Get booking detail (role-aware)
- `GET /arb/bookings` - List customer bookings (customer)
- `POST /arb/bookings/:booking_id/status` - Update status (partner/customer, idempotency required)

### Partner Bookings (4 endpoints)
- `GET /arb/partner/bookings` - List partner bookings (partner)
- `GET /arb/partner/bookings/:booking_id` - Get partner booking details (partner)
- `POST /arb/partner/bookings/:booking_id/confirm` - Confirm booking (partner, idempotency required)
- `POST /arb/partner/bookings/:booking_id/reject` - Reject booking (partner, idempotency required)

### Chat (4 endpoints)
- `GET /arb/bookings/:booking_id/chat/messages` - List chat messages (participants)
- `POST /arb/bookings/:booking_id/chat/messages` - Send chat message (participants, idempotency required)
- `POST /arb/bookings/:booking_id/chat/escalate` - Escalate to support (participants, idempotency required)
- `GET /arb/bookings/:booking_id/chat/audit` - Compliance chat access (support/admin, step-up required)

### Amendments (4 endpoints)
- `GET /arb/bookings/:booking_id/amendments` - List amendments (participants)
- `POST /arb/bookings/:booking_id/amendments` - Create amendment (participants, idempotency required)
- `POST /arb/bookings/:booking_id/amendments/:amendment_id/accept` - Accept amendment (counterparty, idempotency required)
- `POST /arb/bookings/:booking_id/amendments/:amendment_id/reject` - Reject amendment (counterparty, idempotency required)

### Admin (3 endpoints)
- `GET /arb/admin/config` - Get ARB configs (admin)
- `PATCH /arb/admin/config` - Update ARB configs (admin/finance, step-up required, idempotency required)
- `GET /arb/admin/kpis` - Get ARB KPIs (admin)

### Support (3 endpoints)
- `GET /arb/support/disputes` - List disputes (support)
- `GET /arb/support/bookings/:booking_id` - Get booking with audit messages (support)
- `POST /arb/support/resolutions` - Apply dispute resolution (support, step-up required, idempotency required)

## OpenAPI Documentation

**OpenAPI Spec:** `oas/services/arb/openapi.yaml`  
**Version:** 2025-01-15  
**Status:** ✅ Complete and validated

All endpoints are fully documented with:
- Request/response schemas
- Parameter definitions
- Security requirements
- Error responses (RFC7807 Problem format)

## Verification & Certification

✅ **Certified - Production Ready**

- **Parity Score:** 100%
- **Verification Date:** 2025-01-15
- **All endpoints verified and matched**
- **No discrepancies found**

**See:** `PARITY_REPORT.md` for complete verification details.

## Development

### Prerequisites

- Node.js 18+
- PostgreSQL 14+
- Redis (for caching)

### Environment Variables

Required environment variables (see `src/config/arb.config.ts`):
- `VAR_DB_URL` - Database connection string
- `VAR_CACHE_URL` - Redis connection string
- `VAR_JWT_PUBLIC_KEY` - JWT public key for authentication
- `VAR_WLT_SERVICE_URL` - Wallet service URL for escrow operations

### Running the Service

```bash
# Install dependencies
npm install

# Run migrations
npm run migration:run

# Start development server
npm run start:dev

# Run tests
npm run test

# Run linting
npm run lint
```

## Testing

- Unit tests for all services
- Integration tests for controllers
- E2E tests for critical flows

## Security

- JWT authentication on all protected endpoints
- Idempotency keys required for all write operations
- Step-up authentication for sensitive operations (admin config, dispute resolution)
- RBAC/ABAC authorization
- Encrypted chat messages (AES-256-GCM)
- Phone number masking in responses

## Compliance

- RFC7807-compliant error responses
- Audit logging for all sensitive operations
- Data retention policies enforced
- Privacy controls (PII masking)

---

**Last Updated:** 2025-01-15  
**Maintainer:** BThwani Platform Team  
**Status:** ✅ Production Ready - 100% Parity
