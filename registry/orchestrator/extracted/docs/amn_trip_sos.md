# Create SOS event (passenger)

**Operation ID**: `amn_trip_sos`
**Path**: `POST /api/amn/trips/{trip_id}/sos`

## Description

Trigger an SOS event for an in-progress trip.

Service Scope: AMN+SND
Finance Impact: none
Privacy Impact: high
Surface: app-user:amn/trip-sos, web-app:amn/trip-sos
Guard Tags: G-PRIVACY-EXPORT, G-NO-SECRETS, G-TRACE=1.0


## Tags

- `Passenger`
