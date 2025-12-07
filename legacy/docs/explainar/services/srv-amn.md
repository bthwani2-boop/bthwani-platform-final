# SRV-AMN - Safe Taxi

**Version**: 1.0.0
**Status**: READY

## 1. Overview

The **AMN** service provides Safe Taxi functionality for passengers and captains. It handles trip management, quotes, offers, SOS handling, and payment processing.

## 2. Core Journeys

### 2.1 Passenger Journey

1. Passenger requests quote via `POST /api/amn/quotes` with pickup and dropoff locations.
2. Passenger creates trip via `POST /api/amn/trips` with quote acceptance.
3. Passenger tracks trip via `GET /api/amn/trips/:trip_id`.
4. Passenger completes trip and processes payment.

### 2.2 Captain Journey

1. Captain receives trip offers via `GET /api/amn/captain/offers`.
2. Captain accepts offer via `POST /api/amn/captain/offers/:offer_id/accept`.
3. Captain updates trip status (arrived, started, completed).
4. Captain processes payment and receives payout.

### 2.3 SOS Handling

1. Passenger or captain triggers SOS via `POST /api/amn/trips/:trip_id/sos`.
2. Emergency services notified.
3. Trip status updated and tracked.

## 3. Guards & Policies

- **Idempotency-Key** enforced on all state-changing calls (quotes, trips, offers).
- **Step-Up** required for critical approvals (payment processing, SOS handling).
- **Privacy**: trip data masked in logs; no raw location data in responses.
- **Webhooks**: all inbound endpoints enforce HMAC signatures with â‰¤300s replay window.
- **Payment**: integration with WLT service for charges and driver payouts.

## 4. Screens / APIs / Interfaces

### 4.1 Representative Screens

| Surface     | screen_id              | Description                   | Source                                 |
| ----------- | ---------------------- | ----------------------------- | -------------------------------------- |
| APP-USER    | `app_user.amn.quote`   | Request taxi quote            | `apps/app-user/SCREENS_CATALOG.csv`        |
| APP-USER    | `app_user.amn.trip`    | Trip tracking and management  | `apps/app-user/SCREENS_CATALOG.csv`        |
| APP-CAPTAIN | `captain.amn.offers`   | Captain trip offers           | `apps/captain/SCREENS_CATALOG.csv`     |
| APP-CAPTAIN | `captain.amn.trip`     | Captain trip execution        | `apps/captain/SCREENS_CATALOG.csv`     |
| DASH-FLEET  | `fleet.amn.monitoring` | Fleet monitoring and dispatch | `dashboards/dash-fleet/SCREENS_CATALOG.csv` |

_Full catalog available in the generated reference `docs/explainar/generated/amn.generated.md`._

### 4.2 API Surface

The service exposes routes for quotes, trips, offers, captain operations, and SOS handling. Refer to the generated reference `docs/explainar/generated/amn.generated.md`, which updates automatically and includes a SHA checksum at the end.

## 5. Service Classification & Smart Engine

### 5.1 Service Classification

AMN is classified as a **Primary Service** in the Smart Engine system:

- **Primary Services**: Core, high-frequency services prominently displayed
- **Characteristics**:
  - Always visible on home screen
  - Featured in service cards
  - High priority in search results
  - Full feature set enabled by default

### 5.2 Runtime Variables Integration

AMN integrates with the unified `RuntimeVariablesService` for:

- **Service Flags**: `VAR_SVC_AMN_ENABLED` (default: true)
- **Scoped Configuration**: Zone > City > Service > Global precedence
- **Caching Layer**: Performance optimization for frequent lookups
- **Type-Safe Access**: Methods for service flags and configuration

## 6. Integrations & Runtime Variables

- **Dependent services**: `WLT` (ride charges and driver payouts), `NOTIFICATIONS` (trip updates, SOS alerts).
- **Shared services**: `RuntimeVariablesService`.
- **Applications**: `APP-USER`, `APP-CAPTAIN`, dashboards (`fleet`, `ops`).
- **Runtime examples**:
  - `VAR_AMN_BASE_FARE_YER` â€” base fare in YER.
  - `VAR_AMN_PER_KM_RATE_YER` â€” per kilometer rate.
  - `VAR_AMN_MIN_FARE_YER` â€” minimum fare.
  - `VAR_SVC_AMN_ENABLED` â€” enable/disable AMN service globally.
  - `VAR_WEBAPP_FEATURE_AMN_MODE` â€” AMN mode for web-app (default: "info_only").
  - Runtime keys managed through the control panel and documented in `runtime/RUNTIME_VARS_CATALOG.csv`.

## 7. Trip Management

### Quote Calculation

- Base fare + distance-based pricing.
- Time-based surcharges (peak hours, night).
- Configurable via runtime variables.

### Trip States

- `PENDING` â€” Quote accepted, waiting for captain.
- `ASSIGNED` â€” Captain assigned.
- `ARRIVED` â€” Captain arrived at pickup.
- `STARTED` â€” Trip in progress.
- `COMPLETED` â€” Trip completed.
- `CANCELLED` â€” Trip cancelled.
- `SOS` â€” Emergency situation.

## 8. Database Migrations & Seeders

### 8.1 Migrations

The AMN service includes database migrations for core entities:

#### Migration: `amn_trips` Table

- **File**: `migrations/Migration20250201000022_CreateAmnTripsTable.ts`
- **Purpose**: Creates trip records table
- **Key Fields**:
  - `trip_id` (unique): Trip identifier
  - `passenger_id`: Passenger identifier
  - `captain_id`: Captain identifier
  - `quote_id`: Quote reference
  - `pickup_location`: Pickup location (lat/lng)
  - `dropoff_location`: Dropoff location (lat/lng)
  - `status`: Trip status (PENDING, ASSIGNED, ARRIVED, STARTED, COMPLETED, CANCELLED, SOS)
  - `fare_yer`: Final fare in YER minor units
  - `metadata`: JSONB for additional metadata

#### Migration: `amn_quotes` Table

- **File**: `migrations/Migration20250201000023_CreateAmnQuotesTable.ts`
- **Purpose**: Creates price quotes table
- **Key Fields**:
  - `quote_id` (unique): Quote identifier
  - `pickup_location`: Pickup location
  - `dropoff_location`: Dropoff location
  - `estimated_distance_km`: Estimated distance
  - `estimated_fare_yer`: Estimated fare
  - `expires_at`: Quote expiration timestamp
  - `metadata`: JSONB for additional metadata

#### Migration: `amn_offers` Table

- **File**: `migrations/Migration20250201000024_CreateAmnOffersTable.ts`
- **Purpose**: Creates captain trip offers table
- **Key Fields**:
  - `offer_id` (unique): Offer identifier
  - `trip_id`: Trip reference
  - `captain_id`: Captain identifier
  - `status`: Offer status (pending, accepted, rejected)
  - `metadata`: JSONB for additional metadata

#### Migration: `amn_sos_events` Table

- **File**: `migrations/Migration20250201000025_CreateAmnSosEventsTable.ts`
- **Purpose**: Creates SOS event records table
- **Key Fields**:
  - `sos_id` (unique): SOS event identifier
  - `trip_id`: Trip reference
  - `triggered_by`: User who triggered SOS
  - `location`: SOS location (lat/lng)
  - `status`: SOS status (active, resolved)
  - `metadata`: JSONB for additional metadata

#### Migration: `amn_audit_logs` Table

- **File**: `migrations/Migration20250201000026_CreateAmnAuditLogsTable.ts`
- **Purpose**: Creates immutable audit trail table
- **Key Fields**:
  - `log_id` (unique): Log identifier
  - `event_type`: Event type
  - `trip_id`: Trip reference
  - `user_id`: User who triggered the event
  - `payload_hash`: SHA256 hash of payload
  - `metadata`: JSONB for additional metadata
  - `created_at`: Timestamp (immutable)

### 8.2 Seeders

Seeders for initial configuration and test data (dev environment only).

### 8.3 Migration Execution

**To run migrations:**

```bash
# Run all pending migrations
npm run migration:up

# Or via MikroORM CLI
npx mikro-orm migration:up
```

**Note**: See `docs/MIGRATION_DEPLOYMENT.md` for detailed deployment instructions.

## 9. API Endpoints Summary

### Quotes

- `POST /api/amn/quotes` - Request quote (Idempotency-Key required)
- `GET /api/amn/quotes/:quote_id` - Get quote details

### Trips

- `POST /api/amn/trips` - Create trip (Idempotency-Key required)
- `GET /api/amn/trips/:trip_id` - Get trip details
- `GET /api/amn/trips` - List trips (cursor pagination)
- `POST /api/amn/trips/:trip_id/status` - Update trip status (Idempotency-Key required)

### Captain Operations

- `GET /api/amn/captain/offers` - List trip offers (cursor pagination)
- `POST /api/amn/captain/offers/:offer_id/accept` - Accept offer (Idempotency-Key required)
- `POST /api/amn/captain/trips/:trip_id/status` - Update trip status (Idempotency-Key required)

### SOS

- `POST /api/amn/trips/:trip_id/sos` - Trigger SOS (Idempotency-Key required)
- `GET /api/amn/sos/:sos_id` - Get SOS event details

## 10. Finance Invariants & WLT Integration

### 10.1 Payment Methods

AMN supports the following payment methods (v1):
- **Cash**: Direct cash payment to captain (no WLT transaction)
- **Wallet**: Payment via passenger wallet balance (WLT integration required)

**SSOT Requirements**:
- Payment methods: **cash + wallet** only (v1)
- Provider: `kuraimi_epay` primary (runtime-switchable via `VAR_WLT_PROVIDER_PRIMARY`)
- No escrow/COD in AMN v1 (unlike ARB/DSH)

### 10.2 Finance Invariants

AMN must respect the following global Finance Invariants:

1. **Wallet=Ledger** (`G-LEDGER-INVARIANTS`):
   - All wallet operations must go through WLT service
   - Internal ledger is single source of truth
   - Wallet balances must match ledger totals

2. **Dual-Sign Bank Payouts**:
   - Captain payouts require dual-sign approval (two distinct accounts)
   - Enforced via WLT settlement batches

3. **Idempotency-Key** (`G-IDEMPOTENCY`):
   - Required on all POST/PATCH/DELETE operations
   - TTL: 24 hours (configurable via `VAR_IDEMPOTENCY_TTL_HOURS`)

4. **Webhook HMAC** (`G-WEBHOOK-HMAC≤300s`):
   - All webhooks must be HMAC-signed
   - Replay window ≤300 seconds (configurable via `VAR_WEBHOOK_REPLAY_WINDOW_SEC`)

5. **AML Toggle**:
   - AML checks can be toggled via runtime variables
   - Applied to high-value transactions

### 10.3 WLT Integration Flow

#### Passenger Payment (Wallet)
1. Trip completed → `AmnWalletAdapter.chargePassenger()`
2. Create payment intent via WLT: `POST /api/wlt/intents`
3. Confirm payment: `POST /api/wlt/intents/{intent_id}/confirm`
4. WLT creates ledger entry (debit passenger, credit platform)
5. Trip status updated to `COMPLETED`

#### Captain Payout
1. Trip completed → `AmnWalletAdapter.payoutCaptain()`
2. Create settlement batch via WLT: `POST /wallet/settlements`
3. Dual-sign approval required: `POST /wallet/settlements/{batch_id}/approve`
4. WLT creates ledger entry (debit platform, credit captain)
5. Payout processed via bank transfer

#### Cash Payment
- No WLT transaction required
- Captain confirms payment receipt via `POST /api/amn/captain/trips/{trip_id}/payment-confirm`
- Platform records cash transaction for accounting only

### 10.4 Payment Method Validation

AMN enforces payment method restrictions:
- Only `cash` and `wallet` allowed in `CreateTripRequest`
- Invalid payment methods rejected with `AMN-400-INVALID-PAYMENT-METHOD`
- Payment method stored in trip metadata for audit

**Guard**: `G-AMN-PAYMENT-METHODS` (enforced in `PassengerCommandService.createTrip()`)

## 11. Error Handling

### 11.1 Error Catalog

AMN uses standardized error responses following RFC 7807 format:

| Code | Type | Status | Description |
|------|------|--------|-------------|
| `AMN-400-QUOTE-EXPIRED` | `https://errors.bthwani.com/amn/quote_expired` | 400 | Quote has expired |
| `AMN-400-REGION-NOT-ALLOWED` | `https://errors.bthwani.com/amn/region_not_allowed` | 400 | Service not available in this region |
| `AMN-400-NEGOTIATION-RANGE-EXCEEDED` | `https://errors.bthwani.com/amn/negotiation_range_exceeded` | 400 | Proposed fare outside 80-120% range |
| `AMN-400-NEGOTIATION-MAX-ROUNDS` | `https://errors.bthwani.com/amn/negotiation_max_rounds` | 400 | Maximum negotiation rounds reached |
| `AMN-400-FAMILY-MEMBERS-REQUIRED` | `https://errors.bthwani.com/amn/family_members_required` | 400 | Family members required when family_mode enabled |
| `AMN-400-MALE-AGE-EXCEEDED` | `https://errors.bthwani.com/amn/male_age_exceeded` | 400 | Male age exceeds 14 without mahram |
| `AMN-403-NOT-ELIGIBLE` | `https://errors.bthwani.com/amn/not_eligible` | 403 | Captain not eligible for AMN (female only) |
| `AMN-404-TRIP-NOT-FOUND` | `https://errors.bthwani.com/amn/trip_not_found` | 404 | Trip not found |
| `AMN-404-QUOTE-NOT-FOUND` | `https://errors.bthwani.com/amn/quote_not_found` | 404 | Quote not found |
| `AMN-404-OFFER-NOT-FOUND` | `https://errors.bthwani.com/amn/offer_not_found` | 404 | Offer not found |
| `AMN-404-NEGOTIATION-NOT-FOUND` | `https://errors.bthwani.com/amn/negotiation_not_found` | 404 | Negotiation session not found |

### 11.2 Exception Types

All AMN exceptions follow consistent structure:
- `type`: RFC 7807 URI
- `title`: Human-readable title
- `status`: HTTP status code
- `code`: Service-specific error code (AMN-XXX-YYY-ZZZ)
- `detail`: Detailed error message (Arabic/English)

**Consistency**: All exceptions use `BadRequestException`, `NotFoundException`, `ForbiddenException` with consistent error shape.

## 12. Logging & PII Protection

### 12.1 PII Masking

AMN enforces PII protection per `G-PRIVACY-EXPORT`:
- **Phone numbers**: Masked in logs (e.g., `+967***1234`)
- **Location data**: Coordinates rounded/masked in logs
- **User IDs**: UUIDs only (no names/emails in logs)
- **Trip metadata**: Sensitive fields excluded from logs

### 12.2 Logging Standards

- **No secrets**: Passwords, tokens, API keys never logged (`G-NO-SECRETS`)
- **Structured logging**: All logs use structured format with context
- **Audit trail**: Critical operations logged to `amn_audit_logs` table
- **Log retention**: Configurable via `VAR_AMN_LOG_RETENTION_DAYS` (default: 90 days)

### 12.3 Audit Logging

Critical operations logged to audit table:
- Trip creation/completion
- Payment processing
- SOS events
- Negotiation sessions
- Captain assignments

**Guard**: `G-AMN-AUDIT` (all state-changing operations must have audit log entry)

## 13. References & Review

- Sources: `oas/services/amn/openapi.yaml`, `apps/**/SCREENS_CATALOG.csv`, `dashboards/**/SCREENS_CATALOG.csv`, `registry/SSOT_INDEX.json`, runtime catalog VARs.
- Database: AMN entities and migrations in `services/srv-amn/src/infrastructure/entities/` and `migrations/`.
- Guards: `dashboards/guards/hard_gates.yml` (AMN section), `dist/amn/AMN_GUARDS_REPORT.md`.
- Last human review: 2025-02-16.

**Source SHA256**: `[To be generated]`

