# Reject booking

**Operation ID**: `arb_bookings_reject`
**Path**: `POST /api/arb/bookings/{booking_id}/reject`

## Description

Reject a booking (customer or partner).

Service Scope: ARB+WLT
Finance Impact: high
Privacy Impact: medium
Surface: app-user:arb/booking-details, app-partner:arb/booking-details
Guard Tags: G-LEDGER-INVARIANTS, G-IDEMPOTENCY, G-TRACE=1.0, G-NO-SECRETS


## Tags

- `APP-USER`
- `APP-PARTNER`
