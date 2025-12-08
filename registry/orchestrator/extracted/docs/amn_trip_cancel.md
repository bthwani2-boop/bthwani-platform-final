# Cancel trip (passenger)

**Operation ID**: `amn_trip_cancel`
**Path**: `POST /api/amn/trips/{trip_id}/cancel`

## Description

Cancel a pending or in-progress trip.

Service Scope: AMN+WLT
Finance Impact: high
Privacy Impact: medium
Surface: app-user:amn/trip-details, web-app:amn/trip-details
Guard Tags: G-LEDGER-INVARIANTS, G-IDEMPOTENCY, G-TRACE=1.0, G-NO-SECRETS


## Tags

- `Passenger`
