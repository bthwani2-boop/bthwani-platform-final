# Get audit chat messages

**Operation ID**: `arb_chat_audit_get`
**Path**: `GET /api/arb/bookings/{booking_id}/chat/audit`

## Description

Get unencrypted chat messages for compliance (support/admin only, step-up required).

Service Scope: ARB
Finance Impact: none
Privacy Impact: high
Surface: dash-support:arb/chat-audit, dash-admin:arb/chat-audit
Guard Tags: G-PRIVACY-EXPORT, G-STEPUP-GUARD, G-BAR-RBAC/ABAC, G-TRACE=1.0


## Tags

- `DASH-SUPPORT`
- `DASH-ADMIN`
