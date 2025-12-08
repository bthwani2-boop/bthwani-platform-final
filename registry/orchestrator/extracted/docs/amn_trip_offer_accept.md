# Accept captain's offer (passenger)

**Operation ID**: `amn_trip_offer_accept`
**Path**: `POST /api/amn/trips/{trip_id}/offers/{offer_id}/accept`

## Description

Accept a counter offer from captain.

Service Scope: AMN+WLT
Finance Impact: high
Privacy Impact: medium
Surface: app-user:amn/trip-offers, web-app:amn/trip-offers
Guard Tags: G-LEDGER-INVARIANTS, G-IDEMPOTENCY, G-TRACE=1.0, G-NO-SECRETS


## Tags

- `Passenger`
