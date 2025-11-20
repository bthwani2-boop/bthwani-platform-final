# Routes Orphans Report - DSH + AMN Services

**Generated:** 2025-11-20T09:55:38.718Z
**Total Orphans:** 62

## Frontend-Only Routes (Need Backend Implementation or Migration)

These routes exist in frontend code but are not found in OpenAPI:

### GET /dls/partners/me/analytics/heatmap
- **Service:** DSH
- **Path:** /dls/partners/me/analytics/heatmap
- **Method:** GET
- **Surfaces:** N/A
- **TRACE_TABLE:** dls_partner_analytics_heatmap
- **Notes:** Route exists in frontend but not in OpenAPI - needs backend implementation or migration

### GET /amn/captain/trips/{trip_id}
- **Service:** AMN
- **Path:** /amn/captain/trips/{trip_id}
- **Method:** GET
- **Surfaces:** N/A
- **TRACE_TABLE:** amn_captain_trip_get
- **Notes:** Route exists in frontend but not in OpenAPI - needs backend implementation or migration

### PATCH /dls/captain/orders/{order_id}/status
- **Service:** DSH
- **Path:** /dls/captain/orders/{order_id}/status
- **Method:** PATCH
- **Surfaces:** N/A
- **TRACEABILITY:** screen.job_detail_dsh
- **Notes:** Route exists in frontend but not in OpenAPI - needs backend implementation or migration

### UNKNOWN /dls/quotes
- **Service:** DSH
- **Path:** /dls/quotes
- **Method:** UNKNOWN
- **Surfaces:** APP-USER, WEB-WEBAPP
- **Notes:** Route exists in frontend but not in OpenAPI - needs backend implementation or migration

### UNKNOWN /dls/orders
- **Service:** DSH
- **Path:** /dls/orders
- **Method:** UNKNOWN
- **Surfaces:** APP-USER, WEB-WEBAPP
- **Notes:** Route exists in frontend but not in OpenAPI - needs backend implementation or migration

### UNKNOWN /dls/orders/{id}
- **Service:** DSH
- **Path:** /dls/orders/{id}
- **Method:** UNKNOWN
- **Surfaces:** APP-USER, APP-PARTNER, APP-CAPTAIN
- **Notes:** Route exists in frontend but not in OpenAPI - needs backend implementation or migration

### UNKNOWN /dls/orders/{id}/tracking
- **Service:** DSH
- **Path:** /dls/orders/{id}/tracking
- **Method:** UNKNOWN
- **Surfaces:** APP-USER, APP-CAPTAIN
- **Notes:** Route exists in frontend but not in OpenAPI - needs backend implementation or migration

### UNKNOWN /dls/orders/{id}/timeline
- **Service:** DSH
- **Path:** /dls/orders/{id}/timeline
- **Method:** UNKNOWN
- **Surfaces:** APP-USER
- **Notes:** Route exists in frontend but not in OpenAPI - needs backend implementation or migration

### UNKNOWN /dls/orders/{id}/eta
- **Service:** DSH
- **Path:** /dls/orders/{id}/eta
- **Method:** UNKNOWN
- **Surfaces:** APP-USER, APP-CAPTAIN
- **Notes:** Route exists in frontend but not in OpenAPI - needs backend implementation or migration

### UNKNOWN /dls/orders/{id}/cancel
- **Service:** DSH
- **Path:** /dls/orders/{id}/cancel
- **Method:** UNKNOWN
- **Surfaces:** APP-USER, APP-PARTNER
- **Notes:** Route exists in frontend but not in OpenAPI - needs backend implementation or migration

### UNKNOWN /dls/orders/{id}/receipt
- **Service:** DSH
- **Path:** /dls/orders/{id}/receipt
- **Method:** UNKNOWN
- **Surfaces:** APP-USER
- **Notes:** Route exists in frontend but not in OpenAPI - needs backend implementation or migration

### UNKNOWN /dls/orders/{id}/feedback
- **Service:** DSH
- **Path:** /dls/orders/{id}/feedback
- **Method:** UNKNOWN
- **Surfaces:** APP-USER
- **Notes:** Route exists in frontend but not in OpenAPI - needs backend implementation or migration

### UNKNOWN /dls/orders/{id}/chat/messages
- **Service:** DSH
- **Path:** /dls/orders/{id}/chat/messages
- **Method:** UNKNOWN
- **Surfaces:** APP-USER, APP-PARTNER, APP-CAPTAIN
- **Notes:** Route exists in frontend but not in OpenAPI - needs backend implementation or migration

### UNKNOWN /dls/orders/{id}/chat/read-ack
- **Service:** DSH
- **Path:** /dls/orders/{id}/chat/read-ack
- **Method:** UNKNOWN
- **Surfaces:** APP-USER
- **Notes:** Route exists in frontend but not in OpenAPI - needs backend implementation or migration

### UNKNOWN /dls/orders/{id}/pod/verify
- **Service:** DSH
- **Path:** /dls/orders/{id}/pod/verify
- **Method:** UNKNOWN
- **Surfaces:** APP-USER, APP-CAPTAIN
- **Notes:** Route exists in frontend but not in OpenAPI - needs backend implementation or migration

### UNKNOWN /dls/orders/{id}/pickup/close
- **Service:** DSH
- **Path:** /dls/orders/{id}/pickup/close
- **Method:** UNKNOWN
- **Surfaces:** APP-USER
- **Notes:** Route exists in frontend but not in OpenAPI - needs backend implementation or migration

### UNKNOWN /dls/orders/{id}/notes
- **Service:** DSH
- **Path:** /dls/orders/{id}/notes
- **Method:** UNKNOWN
- **Surfaces:** APP-USER
- **Notes:** Route exists in frontend but not in OpenAPI - needs backend implementation or migration

### UNKNOWN /dls/orders/{id}/reorder
- **Service:** DSH
- **Path:** /dls/orders/{id}/reorder
- **Method:** UNKNOWN
- **Surfaces:** APP-USER
- **Notes:** Route exists in frontend but not in OpenAPI - needs backend implementation or migration

### UNKNOWN /dls/slots
- **Service:** DSH
- **Path:** /dls/slots
- **Method:** UNKNOWN
- **Surfaces:** APP-USER, APP-PARTNER
- **Notes:** Route exists in frontend but not in OpenAPI - needs backend implementation or migration

### UNKNOWN /dls/cancel-reasons
- **Service:** DSH
- **Path:** /dls/cancel-reasons
- **Method:** UNKNOWN
- **Surfaces:** APP-USER
- **Notes:** Route exists in frontend but not in OpenAPI - needs backend implementation or migration

### UNKNOWN /dls/partners/{id}/policies
- **Service:** DSH
- **Path:** /dls/partners/{id}/policies
- **Method:** UNKNOWN
- **Surfaces:** APP-USER
- **Notes:** Route exists in frontend but not in OpenAPI - needs backend implementation or migration

### UNKNOWN /dls/partners/{id}/zones
- **Service:** DSH
- **Path:** /dls/partners/{id}/zones
- **Method:** UNKNOWN
- **Surfaces:** APP-USER
- **Notes:** Route exists in frontend but not in OpenAPI - needs backend implementation or migration

### UNKNOWN /dls/categories
- **Service:** DSH
- **Path:** /dls/categories
- **Method:** UNKNOWN
- **Surfaces:** APP-USER, APP-PARTNER
- **Notes:** Route exists in frontend but not in OpenAPI - needs backend implementation or migration

### UNKNOWN /dls/categories/{code}
- **Service:** DSH
- **Path:** /dls/categories/{code}
- **Method:** UNKNOWN
- **Surfaces:** APP-USER
- **Notes:** Route exists in frontend but not in OpenAPI - needs backend implementation or migration

### UNKNOWN /dls/partners
- **Service:** DSH
- **Path:** /dls/partners
- **Method:** UNKNOWN
- **Surfaces:** APP-USER
- **Notes:** Route exists in frontend but not in OpenAPI - needs backend implementation or migration

### UNKNOWN /dls/partners/{id}
- **Service:** DSH
- **Path:** /dls/partners/{id}
- **Method:** UNKNOWN
- **Surfaces:** APP-USER
- **Notes:** Route exists in frontend but not in OpenAPI - needs backend implementation or migration

### UNKNOWN /dls/products
- **Service:** DSH
- **Path:** /dls/products
- **Method:** UNKNOWN
- **Surfaces:** APP-USER, APP-PARTNER
- **Notes:** Route exists in frontend but not in OpenAPI - needs backend implementation or migration

### UNKNOWN /dls/products/{id}
- **Service:** DSH
- **Path:** /dls/products/{id}
- **Method:** UNKNOWN
- **Surfaces:** APP-USER, APP-PARTNER
- **Notes:** Route exists in frontend but not in OpenAPI - needs backend implementation or migration

### UNKNOWN /amn/quotes
- **Service:** AMN
- **Path:** /amn/quotes
- **Method:** UNKNOWN
- **Surfaces:** APP-USER, APP-CAPTAIN
- **Notes:** Route exists in frontend but not in OpenAPI - needs backend implementation or migration

### UNKNOWN /amn/trips
- **Service:** AMN
- **Path:** /amn/trips
- **Method:** UNKNOWN
- **Surfaces:** APP-USER
- **Notes:** Route exists in frontend but not in OpenAPI - needs backend implementation or migration

### UNKNOWN /amn/trips/{id}
- **Service:** AMN
- **Path:** /amn/trips/{id}
- **Method:** UNKNOWN
- **Surfaces:** APP-USER, APP-CAPTAIN
- **Notes:** Route exists in frontend but not in OpenAPI - needs backend implementation or migration

### UNKNOWN /amn/trips/{id}/tracking
- **Service:** AMN
- **Path:** /amn/trips/{id}/tracking
- **Method:** UNKNOWN
- **Surfaces:** APP-USER, APP-CAPTAIN
- **Notes:** Route exists in frontend but not in OpenAPI - needs backend implementation or migration

### UNKNOWN /amn/trips/{id}/rating
- **Service:** AMN
- **Path:** /amn/trips/{id}/rating
- **Method:** UNKNOWN
- **Surfaces:** APP-USER
- **Notes:** Route exists in frontend but not in OpenAPI - needs backend implementation or migration

### UNKNOWN /amn/trips/{id}/sos
- **Service:** AMN
- **Path:** /amn/trips/{id}/sos
- **Method:** UNKNOWN
- **Surfaces:** APP-USER, APP-CAPTAIN
- **Notes:** Route exists in frontend but not in OpenAPI - needs backend implementation or migration

### UNKNOWN /amn/rides
- **Service:** AMN
- **Path:** /amn/rides
- **Method:** UNKNOWN
- **Surfaces:** APP-USER
- **Notes:** Route exists in frontend but not in OpenAPI - needs backend implementation or migration

### UNKNOWN /amn/places/suggestions
- **Service:** AMN
- **Path:** /amn/places/suggestions
- **Method:** UNKNOWN
- **Surfaces:** APP-USER
- **Notes:** Route exists in frontend but not in OpenAPI - needs backend implementation or migration

### UNKNOWN /dls/orders/partner
- **Service:** DSH
- **Path:** /dls/orders/partner
- **Method:** UNKNOWN
- **Surfaces:** APP-PARTNER
- **Notes:** Route exists in frontend but not in OpenAPI - needs backend implementation or migration

### UNKNOWN /dls/orders/{id}/accept
- **Service:** DSH
- **Path:** /dls/orders/{id}/accept
- **Method:** UNKNOWN
- **Surfaces:** APP-PARTNER, APP-CAPTAIN
- **Notes:** Route exists in frontend but not in OpenAPI - needs backend implementation or migration

### UNKNOWN /dls/orders/{id}/reject
- **Service:** DSH
- **Path:** /dls/orders/{id}/reject
- **Method:** UNKNOWN
- **Surfaces:** APP-PARTNER, APP-CAPTAIN
- **Notes:** Route exists in frontend but not in OpenAPI - needs backend implementation or migration

### UNKNOWN /dls/orders/{id}/prepare
- **Service:** DSH
- **Path:** /dls/orders/{id}/prepare
- **Method:** UNKNOWN
- **Surfaces:** APP-PARTNER
- **Notes:** Route exists in frontend but not in OpenAPI - needs backend implementation or migration

### UNKNOWN /dls/orders/{id}/ready
- **Service:** DSH
- **Path:** /dls/orders/{id}/ready
- **Method:** UNKNOWN
- **Surfaces:** APP-PARTNER
- **Notes:** Route exists in frontend but not in OpenAPI - needs backend implementation or migration

### UNKNOWN /dls/orders/{id}/dispatch
- **Service:** DSH
- **Path:** /dls/orders/{id}/dispatch
- **Method:** UNKNOWN
- **Surfaces:** APP-PARTNER
- **Notes:** Route exists in frontend but not in OpenAPI - needs backend implementation or migration

### UNKNOWN /dls/products/partner
- **Service:** DSH
- **Path:** /dls/products/partner
- **Method:** UNKNOWN
- **Surfaces:** APP-PARTNER
- **Notes:** Route exists in frontend but not in OpenAPI - needs backend implementation or migration

### UNKNOWN /dls/inventory
- **Service:** DSH
- **Path:** /dls/inventory
- **Method:** UNKNOWN
- **Surfaces:** APP-PARTNER
- **Notes:** Route exists in frontend but not in OpenAPI - needs backend implementation or migration

### UNKNOWN /dls/inventory/{id}
- **Service:** DSH
- **Path:** /dls/inventory/{id}
- **Method:** UNKNOWN
- **Surfaces:** APP-PARTNER
- **Notes:** Route exists in frontend but not in OpenAPI - needs backend implementation or migration

### UNKNOWN /dls/zones
- **Service:** DSH
- **Path:** /dls/zones
- **Method:** UNKNOWN
- **Surfaces:** APP-PARTNER
- **Notes:** Route exists in frontend but not in OpenAPI - needs backend implementation or migration

### UNKNOWN /dls/zones/{id}
- **Service:** DSH
- **Path:** /dls/zones/{id}
- **Method:** UNKNOWN
- **Surfaces:** APP-PARTNER
- **Notes:** Route exists in frontend but not in OpenAPI - needs backend implementation or migration

### UNKNOWN /dls/policies
- **Service:** DSH
- **Path:** /dls/policies
- **Method:** UNKNOWN
- **Surfaces:** APP-PARTNER
- **Notes:** Route exists in frontend but not in OpenAPI - needs backend implementation or migration

### UNKNOWN /dls/policies/{id}
- **Service:** DSH
- **Path:** /dls/policies/{id}
- **Method:** UNKNOWN
- **Surfaces:** APP-PARTNER
- **Notes:** Route exists in frontend but not in OpenAPI - needs backend implementation or migration

### UNKNOWN /dls/slots/{id}
- **Service:** DSH
- **Path:** /dls/slots/{id}
- **Method:** UNKNOWN
- **Surfaces:** APP-PARTNER
- **Notes:** Route exists in frontend but not in OpenAPI - needs backend implementation or migration

### UNKNOWN /dls/analytics
- **Service:** DSH
- **Path:** /dls/analytics
- **Method:** UNKNOWN
- **Surfaces:** APP-PARTNER
- **Notes:** Route exists in frontend but not in OpenAPI - needs backend implementation or migration

### UNKNOWN /dls/settlements
- **Service:** DSH
- **Path:** /dls/settlements
- **Method:** UNKNOWN
- **Surfaces:** APP-PARTNER
- **Notes:** Route exists in frontend but not in OpenAPI - needs backend implementation or migration

### UNKNOWN /dls/settlements/{id}
- **Service:** DSH
- **Path:** /dls/settlements/{id}
- **Method:** UNKNOWN
- **Surfaces:** APP-PARTNER
- **Notes:** Route exists in frontend but not in OpenAPI - needs backend implementation or migration

### UNKNOWN /dls/orders/captain
- **Service:** DSH
- **Path:** /dls/orders/captain
- **Method:** UNKNOWN
- **Surfaces:** APP-CAPTAIN
- **Notes:** Route exists in frontend but not in OpenAPI - needs backend implementation or migration

### UNKNOWN /dls/orders/{id}/pickup
- **Service:** DSH
- **Path:** /dls/orders/{id}/pickup
- **Method:** UNKNOWN
- **Surfaces:** APP-CAPTAIN
- **Notes:** Route exists in frontend but not in OpenAPI - needs backend implementation or migration

### UNKNOWN /dls/orders/{id}/deliver
- **Service:** DSH
- **Path:** /dls/orders/{id}/deliver
- **Method:** UNKNOWN
- **Surfaces:** APP-CAPTAIN
- **Notes:** Route exists in frontend but not in OpenAPI - needs backend implementation or migration

### UNKNOWN /amn/trips/captain
- **Service:** AMN
- **Path:** /amn/trips/captain
- **Method:** UNKNOWN
- **Surfaces:** APP-CAPTAIN
- **Notes:** Route exists in frontend but not in OpenAPI - needs backend implementation or migration

### UNKNOWN /amn/trips/{id}/accept
- **Service:** AMN
- **Path:** /amn/trips/{id}/accept
- **Method:** UNKNOWN
- **Surfaces:** APP-CAPTAIN
- **Notes:** Route exists in frontend but not in OpenAPI - needs backend implementation or migration

### UNKNOWN /amn/trips/{id}/reject
- **Service:** AMN
- **Path:** /amn/trips/{id}/reject
- **Method:** UNKNOWN
- **Surfaces:** APP-CAPTAIN
- **Notes:** Route exists in frontend but not in OpenAPI - needs backend implementation or migration

### UNKNOWN /amn/trips/{id}/start
- **Service:** AMN
- **Path:** /amn/trips/{id}/start
- **Method:** UNKNOWN
- **Surfaces:** APP-CAPTAIN
- **Notes:** Route exists in frontend but not in OpenAPI - needs backend implementation or migration

### UNKNOWN /amn/trips/{id}/complete
- **Service:** AMN
- **Path:** /amn/trips/{id}/complete
- **Method:** UNKNOWN
- **Surfaces:** APP-CAPTAIN
- **Notes:** Route exists in frontend but not in OpenAPI - needs backend implementation or migration

### UNKNOWN /dls/orders/{orderId}
- **Service:** DSH
- **Path:** /dls/orders/{orderId}
- **Method:** UNKNOWN
- **Surfaces:** WEB-WEBAPP
- **Notes:** Route exists in frontend but not in OpenAPI - needs backend implementation or migration
