# Confirm payment (captain)

**Operation ID**: `amn_trip_confirm_payment`
**Path**: `POST /api/amn/captain/trips/{trip_id}/payment-confirm`

## Description

Confirm payment receipt (cash) or verify wallet payment.

Service Scope: AMN+WLT
Finance Impact: high
Privacy Impact: medium
Surface: app-captain:amn/payment-confirm
Guard Tags: G-LEDGER-INVARIANTS, G-IDEMPOTENCY, G-TRACE=1.0, G-NO-SECRETS


## Tags

- `Captain`
