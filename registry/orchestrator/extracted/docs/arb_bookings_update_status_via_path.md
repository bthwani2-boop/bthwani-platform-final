# Update booking status via status endpoint

**Operation ID**: `arb_bookings_update_status_via_path`
**Path**: `POST /api/arb/bookings/{booking_id}/status`

## Description

Update booking status using the status endpoint (customer or partner).

Service Scope: ARB+WLT
Finance Impact: medium
Privacy Impact: medium
Surface: app-user:arb/booking-details, app-partner:arb/booking-details
Guard Tags: G-LEDGER-INVARIANTS, G-IDEMPOTENCY, G-TRACE=1.0, G-NO-SECRETS


## Tags

- `APP-USER`
- `APP-PARTNER`
