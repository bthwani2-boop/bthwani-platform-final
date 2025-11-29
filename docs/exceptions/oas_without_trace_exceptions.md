# OAS Operations Without TRACE - Approved Exceptions

This document lists OAS operations that are approved to remain without TRACE records.

**Total Exceptions:** 10

## Exception List

| Operation ID | Method | Path | Surface Exposure | Justification |
|--------------|--------|------|------------------|---------------|
| GENERAL:POST:/pay/providers/:provider_code/webhook | POST | /pay/providers/:provider_code/webhook | internal_only | Internal/callback operation - TRACE not required for user experience tracking |
| MKT:POST:/api/mkt/webhooks/inbound/sms | POST | /api/mkt/webhooks/inbound/sms | internal_only | Internal/callback operation - TRACE not required for user experience tracking |
| MKT:POST:/api/mkt/webhooks/inbound/whatsapp | POST | /api/mkt/webhooks/inbound/whatsapp | internal_only | Internal/callback operation - TRACE not required for user experience tracking |
| GENERAL:POST:/dash/qa/webhooks/ci | POST | /dash/qa/webhooks/ci | internal_only | Internal/callback operation - TRACE not required for user experience tracking |
| GENERAL:POST:/pay/providers/{provider_code}/webhook | POST | /pay/providers/:provider_code/webhook | internal_only | Internal/callback operation - TRACE not required for user experience tracking |
| PORTAL:GET:/api/portal/system/maintenance | GET | /api/portal/system/maintenance | internal_only | Internal/callback operation - TRACE not required for user experience tracking |
| PORTAL:GET:/api/portal/integrations/webhooks | GET | /api/portal/integrations/webhooks | internal_only | Internal/callback operation - TRACE not required for user experience tracking |
| PORTAL:GET:/api/portal/system/health | GET | /api/portal/system/health | internal_only | Internal/callback operation - TRACE not required for user experience tracking |
| SERVICES:PATCH:/api/services/wlt/webhooks | PATCH | /api/services/wlt/webhooks | internal_only | Internal/callback operation - TRACE not required for user experience tracking |
| SERVICES:GET:/api/services/wlt/webhooks | GET | /api/services/wlt/webhooks | internal_only | Internal/callback operation - TRACE not required for user experience tracking |
