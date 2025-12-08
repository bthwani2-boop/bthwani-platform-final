# Create booking amendment

**Operation ID**: `arb_amendments_create`
**Path**: `POST /api/arb/bookings/{booking_id}/amendments`

## Description

Create a booking amendment (price change or schedule change).

Service Scope: ARB+WLT
Finance Impact: high
Privacy Impact: medium
Surface: app-user:arb/booking-amendments, app-partner:arb/booking-amendments
Guard Tags: G-LEDGER-INVARIANTS, G-IDEMPOTENCY, G-TRACE=1.0, G-NO-SECRETS


## Tags

- `APP-USER`
- `APP-PARTNER`
