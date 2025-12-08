# Start fare negotiation (passenger)

**Operation ID**: `amn_negotiation_start`
**Path**: `POST /api/amn/negotiations`

## Description

Start a fare negotiation session for an offer. SSOT: 2 rounds max, 90s timeout per round, 80-120% range.

Service Scope: AMN
Finance Impact: medium
Privacy Impact: medium
Surface: app-user:amn/negotiation, web-app:amn/negotiation
Guard Tags: G-TRACE=1.0, G-NO-SECRETS


## Tags

- `Passenger`
