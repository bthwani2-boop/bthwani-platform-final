# Respond to passenger offer (captain)

**Operation ID**: `amn_trip_offer_respond`
**Path**: `POST /api/amn/captain/trips/{trip_id}/offers/{offer_id}/respond`

## Description

Accept, reject, or counter passenger's offer.

Service Scope: AMN+WLT
Finance Impact: high
Privacy Impact: medium
Surface: app-captain:amn/trip-offers
Guard Tags: G-LEDGER-INVARIANTS, G-IDEMPOTENCY, G-TRACE=1.0, G-NO-SECRETS


## Tags

- `Captain`
