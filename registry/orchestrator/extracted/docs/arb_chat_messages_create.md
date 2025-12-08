# Send chat message

**Operation ID**: `arb_chat_messages_create`
**Path**: `POST /api/arb/bookings/{booking_id}/chat/messages`

## Description

Send a chat message (encrypted, phone/link masked).

Service Scope: ARB
Finance Impact: none
Privacy Impact: high
Surface: app-user:arb/booking-chat, app-partner:arb/booking-chat
Guard Tags: G-PRIVACY-EXPORT, G-NO-SECRETS, G-TRACE=1.0


## Tags

- `APP-USER`
- `APP-PARTNER`
