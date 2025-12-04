# HRMS Biometrics Report — BThwani Platform

**Version:** 1.0.0  
**Last Updated:** 2025-02-17  
**Status:** DRAFT

## Overview

This document defines the HRMS (Human Resources Management System) biometrics integration requirements for employee attendance tracking. This includes check-in/check-out, break tracking, and overtime (OT) management.

---

## Architecture

### HRMS Agent

**Purpose:** Secure agent that interfaces with biometric devices and HRMS systems.

**Requirements:**
- IP Allowlist: Only specific IP addresses can connect
- Certificate-based authentication
- Encrypted communication (TLS 1.3+)
- Audit logging for all operations

**Deployment:**
- Runs on dedicated server with static IP
- Network isolation from main application
- Regular security updates

---

## IP Allowlist

**Allowed IPs:**
- HRMS Server: `10.0.1.100/32`
- Biometric Device 1: `10.0.1.101/32`
- Biometric Device 2: `10.0.1.102/32`
- Biometric Device 3: `10.0.1.103/32`

**Configuration:**
- Managed via `RUNTIME_VARS_CATALOG.csv`: `VAR_HRMS_ALLOWED_IPS`
- Updated through admin dashboard with Step-Up authentication
- Changes logged in audit table

---

## Event Schema

### CHECK_IN

**Event ID:** `hrms.check_in`

**Schema:**
```json
{
  "event_id": "hrms.check_in",
  "employee_id": "string",
  "device_id": "string",
  "timestamp": "datetime",
  "location": {
    "lat": "number",
    "lng": "number",
    "address": "string"
  },
  "biometric_type": "fingerprint|face|iris",
  "confidence_score": "number"
}
```

**Validation:**
- `employee_id` must exist in `employees` table
- `device_id` must be in allowlist
- `timestamp` must be within business hours (configurable)
- `confidence_score` must be ≥ 0.85

---

### CHECK_OUT

**Event ID:** `hrms.check_out`

**Schema:**
```json
{
  "event_id": "hrms.check_out",
  "employee_id": "string",
  "device_id": "string",
  "timestamp": "datetime",
  "location": {
    "lat": "number",
    "lng": "number",
    "address": "string"
  },
  "biometric_type": "fingerprint|face|iris",
  "confidence_score": "number"
}
```

**Validation:**
- `employee_id` must have active `CHECK_IN` event
- `timestamp` must be after corresponding `CHECK_IN`
- `confidence_score` must be ≥ 0.85

---

### BREAK_START

**Event ID:** `hrms.break_start`

**Schema:**
```json
{
  "event_id": "hrms.break_start",
  "employee_id": "string",
  "device_id": "string",
  "timestamp": "datetime",
  "break_type": "lunch|short|prayer",
  "duration_minutes": "number"
}
```

**Validation:**
- `employee_id` must have active `CHECK_IN` event
- `break_type` must be valid (lunch/short/prayer)
- `duration_minutes` must be ≤ max allowed (configurable)

---

### BREAK_END

**Event ID:** `hrms.break_end`

**Schema:**
```json
{
  "event_id": "hrms.break_end",
  "employee_id": "string",
  "device_id": "string",
  "timestamp": "datetime",
  "break_start_event_id": "string"
}
```

**Validation:**
- `employee_id` must have active `BREAK_START` event
- `break_start_event_id` must reference valid `BREAK_START` event
- `timestamp` must be after corresponding `BREAK_START`

---

### OT_START

**Event ID:** `hrms.ot_start`

**Schema:**
```json
{
  "event_id": "hrms.ot_start",
  "employee_id": "string",
  "device_id": "string",
  "timestamp": "datetime",
  "ot_type": "regular|holiday|weekend",
  "approved_by": "string",
  "approval_timestamp": "datetime"
}
```

**Validation:**
- `employee_id` must have active `CHECK_IN` event
- `ot_type` must be valid (regular/holiday/weekend)
- `approved_by` must have `hr_approve_ot` role
- `approval_timestamp` must be before `timestamp`

---

### OT_END

**Event ID:** `hrms.ot_end`

**Schema:**
```json
{
  "event_id": "hrms.ot_end",
  "employee_id": "string",
  "device_id": "string",
  "timestamp": "datetime",
  "ot_start_event_id": "string"
}
```

**Validation:**
- `employee_id` must have active `OT_START` event
- `ot_start_event_id` must reference valid `OT_START` event
- `timestamp` must be after corresponding `OT_START`

---

## Synchronization

### Real-time Sync

**Frequency:** Immediate (within 1 second)

**Process:**
1. HRMS Agent receives event from biometric device
2. Validates event against schema and business rules
3. Sends event to HRMS API endpoint
4. HRMS API processes and stores event
5. Returns acknowledgment to HRMS Agent

**Error Handling:**
- Retry with exponential backoff (max 3 attempts)
- Dead letter queue for failed events
- Alert to HR team if sync fails > 5 times in 10 minutes

---

### Batch Sync

**Frequency:** Every 15 minutes (fallback)

**Process:**
1. HRMS Agent queries biometric device for unprocessed events
2. Batches events (max 100 per batch)
3. Sends batch to HRMS API
4. Processes acknowledgments

**Use Case:** Network connectivity issues or device offline

---

## Signing & Verification

### Event Signing

**Algorithm:** HMAC-SHA256

**Process:**
1. HRMS Agent signs each event with shared secret
2. Signature included in `X-HRMS-Signature` header
3. Format: `t=<timestamp>,v1=<signature>`

**Secret Management:**
- Stored in Vault (not in code)
- Rotated every 90 days
- Old secrets valid for 7 days after rotation

---

### Event Verification

**Process:**
1. HRMS API receives event with signature
2. Validates timestamp (within 300 seconds)
3. Computes HMAC-SHA256 with shared secret
4. Compares computed signature with received signature
5. Rejects if mismatch or timestamp expired

**Security:**
- Replay protection via timestamp validation
- Nonce tracking for duplicate detection
- IP allowlist validation

---

## Data Retention

| Event Type | Retention Period | Reason |
|------------|------------------|--------|
| CHECK_IN/OUT | 7 years | Legal compliance |
| BREAK_START/END | 2 years | Operational |
| OT_START/END | 7 years | Payroll records |
| Audit Logs | 1 year | Security |

---

## Privacy & Compliance

### PII Handling

**Sensitive Fields:**
- `employee_id`: Hash in exports (default masked)
- `location`: Geohash in exports (default masked)
- `biometric_type`: Redacted in exports

**Export Policy:**
- Default: All PII masked
- Unmasking requires: Step-Up + HR approval
- Audit trail for all exports

---

### Compliance

**Regulations:**
- Local labor laws
- Data protection regulations
- Biometric data privacy laws

**Requirements:**
- Employee consent for biometric data collection
- Secure storage of biometric templates
- Right to access and deletion

---

## Monitoring & Alerts

### Key Metrics

- **Sync Success Rate:** ≥99.5%
- **Event Processing Latency:** p95 ≤ 1 second
- **Device Uptime:** ≥99.9%
- **Authentication Failures:** ≤0.1%

### Alerts

**Critical:**
- Sync failure > 5 times in 10 minutes
- Authentication failure > 10 times in 1 hour
- Device offline > 30 minutes

**Warning:**
- Sync latency > 5 seconds
- Event validation failures > 1% in 1 hour

---

## Testing

**Test Coverage:**
- Unit tests: Event validation, signing, verification
- Integration tests: HRMS Agent ↔ HRMS API
- E2E tests: Full check-in/check-out flow

**Test Files:**
- `test/unit/hrms-events.spec.ts`
- `test/integration/hrms-sync.spec.ts`
- `test/e2e/hrms-biometrics.e2e-spec.ts`

---

## Related Documents

- `EVENTS_CATALOG.json` — Event schema definitions
- `RBAC_MATRIX.csv` — HR role permissions
- `PII_MATRIX.csv` — PII handling policies
- `RUNTIME_VARS_CATALOG.csv` — HRMS configuration variables

