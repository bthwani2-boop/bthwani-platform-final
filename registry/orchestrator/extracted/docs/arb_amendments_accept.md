# Accept amendment

**Operation ID**: `arb_amendments_accept`
**Path**: `POST /api/arb/bookings/{booking_id}/amendments/{amendment_id}/accept`

## Description

Accept a booking amendment (counterparty only).

Service Scope: ARB+WLT
Finance Impact: high
Privacy Impact: medium
Surface: app-user:arb/booking-amendments, app-partner:arb/booking-amendments
Guard Tags: G-LEDGER-INVARIANTS, G-IDEMPOTENCY, G-TRACE=1.0, G-NO-SECRETS


## Tags

- `APP-USER`
- `APP-PARTNER`
