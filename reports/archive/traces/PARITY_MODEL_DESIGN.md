# Routes Parity Model Design
## Single Source of Truth (SSoT) Data Model

**Version:** 2025-01-XX.initial  
**Maintainer:** Routes Parity & Guards Orchestrator  
**Purpose:** Define the canonical data model for routes parity tracking across all surfaces (Apps + Dashboards + Web)

---

## Overview

This document defines the data model for tracking parity between:
- **Backend:** `Master_OpenAPI.yaml` operations
- **Backend Trace:** `TRACE_TABLE.csv` entries
- **Frontend Declared:** `TRACEABILITY.json` files
- **Frontend Actual:** API calls discovered in code

---

## Core Data Structures

### 1. Parity Report CSV Schema: `reports/routes_parity.csv`

**Purpose:** Unified report showing parity status for every operation across all sources.

**CSV Columns:**

```csv
operation_key,surface,method,path,source,classification,status,backend_present,backend_traced,frontend_declared,frontend_actual,exemption_reason,notes
```

**Field Descriptions:**

| Field | Type | Description | Example |
|-------|------|-------------|---------|
| `operation_key` | string | Canonical identifier: `{service}_{method}_{normalized_path}` | `dls_GET_/api/dls/orders` |
| `surface` | string | Target surface identifier | `APP-USER`, `DASH-OPS`, `WEB-DASHBOARDS` |
| `method` | string | HTTP method | `GET`, `POST`, `PATCH`, `DELETE` |
| `path` | string | Normalized path (preserve variable names) | `/api/dls/orders/{order_id}` |
| `source` | string | Where first discovered: `openapi`, `trace_table`, `traceability`, `frontend-code` | `openapi` |
| `classification` | string | Route type: `ui-facing`, `admin-only`, `webhook`, `internal`, `system` | `ui-facing` |
| `status` | string | Parity status: `matched`, `backend-only`, `frontend-only`, `exempted`, `orphan` | `matched` |
| `backend_present` | boolean | Present in `Master_OpenAPI.yaml` | `true` |
| `backend_traced` | boolean | Present in `TRACE_TABLE.csv` | `true` |
| `frontend_declared` | boolean | Present in relevant `TRACEABILITY.json` | `true` |
| `frontend_actual` | boolean | Found in frontend code scanning | `true` |
| `exemption_reason` | string | If exempted, reason code | `admin-only`, `webhook`, `internal` |
| `notes` | string | Additional context or migration notes | `Legacy route, migration pending` |

**Normalization Rules:**

1. **Operation Key Generation:**
   - Extract service code from path prefix: `/api/dls/...` → `dls`, `/api/ops/dls/...` → `ops_dls`
   - Normalize path: preserve variable names exactly (`{order_id}`, `{trip_id}`, not unified to `{id}`)
   - Format: `{service}_{method}_{path}` with path normalized (remove `/api/` prefix if present in BASE_URL)

2. **Path Normalization:**
   - Remove `/api/` prefix if it's part of `API_BASE_URL` in constants
   - Preserve path parameter names exactly: `/api/dls/orders/{order_id}` not `/api/dls/orders/{id}`
   - Lowercase for comparison but preserve original for display

3. **Surface Mapping:**
   - `APP-USER`, `APP-PARTNER`, `APP-CAPTAIN`, `APP-FIELD` → from `apps/`
   - `DASH-ADMIN`, `DASH-OPS`, `DASH-FINANCE`, etc. (15 dashboards) → from `web/dashboards` (unified hub)
   - `WEB-DASHBOARDS`, `WEB-WEBAPP`, `WEB-WEBSITE`, `WEB-PARTNER-PORTAL` → from `web/`

---

### 2. Orphans Report Markdown: `traces/ROUTES_ORPHANS_REPORT.md`

**Purpose:** Detailed report of orphaned routes requiring product/backend decisions.

**Structure:**

```markdown
# Routes Orphans Report
**Generated:** {timestamp}  
**Status:** {summary_counts}

## Summary
- **Frontend-Only Routes:** {count} (not in OpenAPI, not exempted)
- **Backend-Only UI-Facing:** {count} (in OpenAPI, not traced, user-facing)
- **Requires Product Decision:** {count}
- **Migration Pending:** {count}

## Frontend-Only Routes (Not in OpenAPI)
{section with details}

## Backend-Only UI-Facing (Not Traced)
{section with details}

## Migration Candidates (Legacy Routes)
{section with details from ROUTES_MIGRATION_MAP.yaml}
```

---

### 3. Classification Model

**Route Classifications:**

| Classification | Description | Exempt from Frontend Traceability | Example |
|----------------|-------------|----------------------------------|---------|
| `ui-facing` | User-facing routes accessed by apps/web | ❌ Must be traced | `GET /api/dls/orders` |
| `admin-only` | Admin dashboard routes only | ✅ Exempt | `POST /api/ops/dls/orders/{id}/dispatch/assign` |
| `webhook` | Webhook endpoints for external systems | ✅ Exempt | `POST /api/dls/inbound/messages` |
| `internal` | Service-to-service internal routes | ✅ Exempt | `POST /api/internal/notifications/send` |
| `system` | System endpoints (health, metrics) | ✅ Exempt | `GET /health/live` |

**Classification Sources (Priority Order):**

1. **Explicit in OpenAPI tags:** `tags: [APP-USER]` → `ui-facing`, `tags: [DASH-OPS]` → `admin-only`
2. **TRACE_EXCEPTIONS.yaml:** Override classification if explicitly listed
3. **Path patterns:** `/api/webhooks/`, `/api/internal/`, `/health/` → auto-classify
4. **Default:** If tagged with surface code → `ui-facing`, else → `admin-only`

---

### 4. Status Determination Logic

**Parity Status Calculation:**

```
IF backend_present AND (frontend_declared OR frontend_actual):
    status = "matched"
ELSE IF backend_present AND classification IN ["admin-only", "webhook", "internal", "system"]:
    status = "exempted"
ELSE IF backend_present AND classification == "ui-facing" AND NOT (backend_traced OR frontend_declared):
    status = "backend-only" (⚠️ requires attention)
ELSE IF NOT backend_present AND (frontend_declared OR frontend_actual):
    IF in ROUTES_MIGRATION_MAP.yaml.orphans:
        status = "orphan" (requires product decision)
    ELSE:
        status = "frontend-only" (⚠️ requires attention)
ELSE:
    status = "unknown" (⚠️ data quality issue)
```

---

### 5. Data Sources & Extraction

#### Source 1: Master_OpenAPI.yaml
- **Parser:** Use `yaml` library (already in devDependencies)
- **Extract:**
  - All `paths` entries → `method` + `path`
  - Tags → determine `classification` and `surface`
  - Operation IDs → use as `operation_id`
- **Normalization:** Apply operation key generation rules

#### Source 2: TRACE_TABLE.csv
- **Parser:** CSV reader
- **Extract:** All rows → `surface_id`, `method`, `path`, `operation_id`
- **Map:** `trace_link_ok == TRUE` → `backend_traced = true`

#### Source 3: TRACEABILITY.json (All surfaces)
- **Locations:**
  - `apps/app-user/TRACEABILITY.json`
  - `apps/app-partner/TRACEABILITY.json`
  - `apps/app-captain/TRACEABILITY.json`
  - `apps/app-field/TRACEABILITY.json`
  - `web/dashboards/TRACEABILITY.json`
  - `web/webapp/TRACEABILITY.json`
  - `web/website/TRACEABILITY.json`
  - `web/partner-portal/TRACEABILITY.json`
- **Extract:** All `traceability_map[].endpoints[]` entries
- **Parse:** `METHOD /path` → extract `method` and `path`

#### Source 4: Frontend Code Scanning
- **Patterns:** Search for domain patterns (not just `/api/`):
  - `/dls/`, `/amn/`, `/wlt/`, `/arb/`, `/esf/`, `/mrf/`, `/knz/`, `/kwd/`, `/snd/`
  - `/identity/`, `/ops/`, `/admin/`
- **Locations:**
  - `apps/**/src/constants/api.ts`
  - `apps/**/src/services/**/*Service.ts`
  - `web/dashboards/src/**/*.ts`, `web/dashboards/src/**/*.tsx`
  - `web/webapp/src/**/*.ts`, `web/webapp/src/**/*.tsx`
  - `web/website/src/**/*.ts`, `web/website/src/**/*.tsx`
  - `web/partner-portal/src/**/*.ts`, `web/partner-portal/src/**/*.tsx`
- **Method:** Use regex patterns or AST parsing (if needed for complex cases)

---

### 6. Exemption Model: TRACE_EXCEPTIONS.yaml

**Structure (already defined):**

```yaml
exceptions:
  admin_only: [...]
  webhook: [...]
  internal: [...]
  system: [...]
```

**Entry Format:**
```yaml
- path: "/api/ops/dls/orders/{order_id}/dispatch/assign"
  method: "POST"
  service: "ops_dls"
  reason: "Admin-only action, not accessible from user apps"
  surfaces: ["DASH-OPS"]  # Optional: which surfaces use this
```

---

### 7. Migration Model: ROUTES_MIGRATION_MAP.yaml

**Structure (already defined):**

```yaml
migrations: [...]
orphans: [...]
```

**Migration Entry:**
```yaml
- old_path: "/api/dls/jobs/offers"
  new_path: "/api/dls/captain/orders"
  method: "GET"
  confidence: "high"  # high | medium | low
  notes: "Unified captain routes under /captain/orders"
  affected_surfaces: ["APP-CAPTAIN"]
  status: "pending"  # pending | in_progress | completed | blocked
```

**Orphan Entry:**
```yaml
- path: "/api/partner/heatmap/pro"
  method: "GET"
  status: "requires_product_decision"
  suggested_path: "/api/dls/partners/me/analytics/heatmap"
  notes: "Pro feature - needs product decision"
  affected_surfaces: ["APP-PARTNER"]
  discovered_in:
    - "apps/app-partner/src/constants/api.ts"
```

---

## Gate Rules (CI/CD)

### Gate Failure Conditions

The parity gate (`scripts/routes/check_parity.ts`) should **FAIL** (exit non-zero) if:

1. **Frontend-Only Routes (Critical):**
   - Any route found in `frontend_actual = true` AND `backend_present = false`
   - AND route is NOT in `ROUTES_MIGRATION_MAP.yaml.orphans` with status `requires_product_decision`
   - **Rationale:** Frontend calling non-existent backend endpoints will fail

2. **Backend-Only UI-Facing (Warning → Error in strict mode):**
   - Any route with `backend_present = true` AND `classification = ui-facing`
   - AND `backend_traced = false` AND `frontend_declared = false` AND `frontend_actual = false`
   - AND route is NOT in `TRACE_EXCEPTIONS.yaml`
   - **Rationale:** User-facing routes should be accessible from frontend

3. **Data Quality Issues (Error):**
   - Missing required fields in parity report
   - Duplicate `operation_key` entries
   - Invalid classification values

### Gate Warning Conditions

The gate should **WARN** (but not fail) if:

1. **Backend-Only Admin Routes:**
   - Routes with `classification = admin-only` but not in `TRACE_TABLE.csv`
   - **Rationale:** Should be documented but not blocking

2. **Migration Pending:**
   - Routes in `ROUTES_MIGRATION_MAP.yaml` with `status = pending` or `in_progress`
   - **Rationale:** Migration in progress, track but don't block

---

## Output Files

### Primary Outputs

1. **`reports/routes_parity.csv`**
   - One row per `operation_key` + `surface` combination
   - Updated on each parity check run
   - Human-readable CSV for review

2. **`traces/ROUTES_ORPHANS_REPORT.md`**
   - Detailed markdown report of orphaned routes
   - Generated on each parity check run
   - Includes summary counts and detailed sections

### Intermediate Files (Optional)

1. **`reports/frontend_calls.csv`** (optional, for caching)
   - Pre-generated list of all frontend API calls discovered
   - Can be regenerated on demand
   - Format: `surface,method,path,file,line_number`

2. **`reports/openapi_operations.csv`** (optional, for caching)
   - Pre-generated list of all OpenAPI operations
   - Can be regenerated on demand
   - Format: `service,method,path,operation_id,tags,classification`

---

## Implementation Notes

### Normalization Challenges

1. **Path Parameter Names:**
   - Preserve exact names: `{order_id}`, `{trip_id}`, `{captain_id}`
   - Do NOT unify to `{id}` as this causes false matches
   - Use regex pattern `\{([^}]+)\}` to extract and compare

2. **API Base URL Handling:**
   - Frontend code may have: `API_BASE_URL = 'https://api.bthwani.com/api'`
   - And endpoints: `API_ENDPOINTS.DSH.ORDERS = '/dls/orders'`
   - Result: `/api/dls/orders` (need to normalize)

3. **Service Code Extraction:**
   - `/api/dls/...` → `dls`
   - `/api/ops/dls/...` → `ops_dls`
   - `/api/admin/...` → `admin`
   - Extract from path prefix, not from service directory structure

### Performance Considerations

1. **Caching:** Generate intermediate CSV files for large datasets
2. **Incremental:** Only re-scan changed surfaces if possible
3. **Parallel:** Process multiple surfaces in parallel (if Node.js)

---

## Validation Rules

### CSV Validation

- All required columns present
- No duplicate `operation_key` + `surface` combinations
- `status` values must be in allowed set
- `classification` values must be in allowed set
- Boolean fields: `true`/`false` or `1`/`0`

### Cross-Reference Validation

- All `operation_key` values should map to valid OpenAPI operations (if `backend_present = true`)
- All `frontend_declared` entries should exist in relevant `TRACEABILITY.json`
- All `frontend_actual` entries should be found in code scanning
- All exempted routes should be in `TRACE_EXCEPTIONS.yaml`

---

## Version History

- **2025-01-XX.initial:** Initial design based on REVIEW_REPORT_PRE_EXECUTION.md

---

## References

- `traces/REVIEW_REPORT_PRE_EXECUTION.md` - Comprehensive plan and requirements
- `traces/TRACE_TABLE.csv` - Backend trace table format
- `apps/app-captain/TRACEABILITY.json` - Frontend traceability format example
- `traces/TRACE_EXCEPTIONS.yaml` - Exemption definitions
- `traces/ROUTES_MIGRATION_MAP.yaml` - Migration mapping format




