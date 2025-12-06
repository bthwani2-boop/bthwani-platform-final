# Universal Target Analysis & Execution Template

**Version:** 1.0.0  
**Date:** 3 December 2025  
**Purpose:** Unified template for analyzing and executing improvements on any target (service/app/surface/dashboard/cross-cutting)

---

## 🎯 Target Context Block (Fill before each use)

```yaml
target_type: service        # service | app | surface | dashboard | cross_cutting
target_code: DSH            # e.g. DSH, AMN, WLT, APP-USER, DASH-FIN, RUNTIME_VARS, UNKNOWN_OPS
target_ref: SRV-DSH-01      # e.g. SRV-DSH-01, APP-USER, HUB-DASH-FIN, GLOBAL-RUNTIME
target_name: Delivery & Shopping
target_description: Vertical service for ordering & delivery flows (user, partner, captain, dashboards)
```

**Use these as primary identifiers for this target in all steps below.**

---

## 📋 Execution Command

You are now working on monorepo:

> **bthwani-platform**

This is the SSoT current version for code and structure (no references to zip files).

### Goal for this round:

1. **Deep Analysis** - Technical/logical/reverse/multi-directional analysis of the specified target
2. **Worklist Generation** - Clear, structured worklists
3. **Safe Automated Execution** - Execute Low-risk tasks of type [ENRICH]/[ADD]/[REFINE]/[CLEANUP] with guards
4. **Update Metrics** - Update numbers/reports for this target

This round **ALLOWS modifications**, but following strict rules below.

---

## 0️⃣ Safety Rules & Invariants (Always Apply)

### 1. Protected Invariants (No modifications except as recommendations):
- **Wallet = Ledger** (double-entry accounting)
- **Dual-sign settlements/payouts** (bank transfers)
- **Idempotency-Key** on all transactional POST/PUT/PATCH
- **Webhook HMAC + replay window ≤ 300s**
- **Privacy/Masking/Traceability guards**
- Any guard documented in `docs/DEC/*` or `SSOT_INDEX/SSOT_STATUS_CURRENT`

### 2. Critical Entity Changes (rename/delete):
**NOT allowed in auto-execution unless:**
- Task classified as [High risk] + [BLOCKING]
- Placed in Worklist with note "manual review required"
- NOT executed automatically this round

Protected entities:
- Services, Apps, Surface IDs, Screen IDs
- op_uids, var_keys (primary keys)

### 3. Auto-modification allowed ONLY in:
- `registry/master-ops/*.csv` (without changing primary keys)
- `contracts/master/Master_OpenAPI.yaml` (ADD/ENRICH operations only, no deletion/breaking)
- `TRACEABILITY/*` (derived files)
- `dashboards/*` (derived files)
- `reports/*` (derived files)
- TypeScript/TSX/JSX code: Only documentation (JSDoc comments, TODO notes) - NO behavior changes

### 4. Uncertain points:
- Mark clearly as **[TBD]** or **[NEEDS_DECISION]**
- Suggest a simple (non-technical) question for human owner to resolve

---

## 1️⃣ Identify SSoT & Core Files

### Primary SSoT:
- `contracts/master/Master_OpenAPI.yaml`
- `registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv`
- `registry/master-ops/Master_OAS_OPERATIONS.csv`
- `registry/master-ops/Master_SCREENS_CATALOG.csv`
- `registry/master-ops/Master_TRACEABILITY.csv`
- `registry/master-ops/Master_RUNTIME_VARS_CATALOG.csv`
- `registry/SSOT_INDEX.json`
- `registry/SSOT_STATUS_CURRENT.md`
- `registry/master/Master_SERVICES_CLASSIFICATION_MATRIX.json`

### Other files:
- `services/**` - [CODE]
- `apps/**` - [CODE]
- `web/**` - [CODE]
- `TRACEABILITY/**` - [DERIVED]
- `traces/**` - [DERIVED]
- `dashboards/**` - [DERIVED]
- `runtime/**` - [DERIVED]
- `contracts/**` - [LEGACY]/[ENRICH_SOURCE]
- `reports/**` - [DERIVED]
- `scripts/**` - [CONTROL]
- `docs/**` - [DOCS]

---

## 2️⃣ Deep Analysis of Target (Multi-dimensional)

Execute deep analysis covering:

### 1. Universe Slice
Extract from `Master_OPERATIONS_UNIVERSE_normalized.csv`:
- All rows where:
  - `service_code = target_code` (if target_type=service)
  - OR `surface_id = target_code` (if target_type=surface/app)
  - OR dashboard hub/role match (if target_type=dashboard)
  - OR appropriate logic (if target_type=cross_cutting)

Calculate:
- `total_operations_for_target`
- Operations with `oas_key` filled
- Operations with `trace_key` filled
- Distribution by `surface_id`

### 2. OpenAPI Alignment
Extract operations from `Master_OAS_OPERATIONS` + `Master_OpenAPI.yaml` belonging to target:
- Based on: `x-service-code`, `tags`, `path` prefixes, or prior mapping

Classify operations:
- **[UNIVERSE+OAS]** - In both
- **[UNIVERSE_ONLY]** - Only in Universe
- **[OAS_ONLY]** - Only in OpenAPI

### 3. Backend Mapping
Extract controllers & endpoints from:
- `services/srv-*/**` for target_code (if service)
- OR services related to this target (if surface/app/dashboard)

Link:
- `method + path + controller → operation_key/op_uid`

Classify backend endpoints:
- **[BACK+UNIVERSE+OAS]** - Covered in all three
- **[BACK+UNIVERSE_ONLY]**
- **[BACK+OAS_ONLY]**
- **[BACK_ONLY]** - Not documented in Universe or OAS

### 4. Frontend & Dashboards Mapping
Extract screens from `Master_SCREENS_CATALOG` related to target.

Link via `Master_TRACEABILITY` + `TRACEABILITY/**` + code in:
- `apps/**`
- `web/**`
- `dashboards/**`

Classify operations:
- **[FULL_TRACE]** - Back + OAS + Screen + Surface
- **[PARTIAL_TRACE]** - Some links missing
- **[BACK_ONLY_OR_INTERNAL]** - No frontend presence

### 5. Runtime Vars
Extract vars from `Master_RUNTIME_VARS_CATALOG` related to target.

Monitor:
- Vars without `default_value`
- Vars without `service/domain`
- Link vars to code usage

### 6. Governance Status
Use `Master_SERVICES_CLASSIFICATION_MATRIX` + `SSOT_STATUS_CURRENT`:
- Maturity level for target
- Scores: `open_api_compliance`, `traceability_score`, `runtime_vars_coverage`

**Output:** Clear numerical summary for this target.

---

## 3️⃣ Build Smart Worklists (Risk-Classified)

Based on analysis, create structured worklists:

### Task Categories:
- **[ENRICH]** - Fill gaps only (surface_id, oas_key, trace_key, etc.)
- **[ADD]** - Add new rows/operations/links without changing existing keys
- **[REFINE]** - Improve names/descriptions without changing keys/behavior
- **[CLEANUP]** - Remove clear duplicates or mark legacy (with caution)

### For each task, specify:

```yaml
task_id: T-{target_code}-OPS-ENRICH-001
type: ENRICH | ADD | REFINE | CLEANUP
risk_level: Low | Medium | High
target_files: [full paths]
affected_keys: [operation_key, op_uid, screen_id, var_key, ...]
truth_source: SSoT | Code | Derived
safe_for_auto_apply: true | false
needs_manual_review: true | false
```

### NOT safe_for_auto_apply:
- Rename/delete of primary key
- Changes to invariants
- Unresolved CONFLICT
- TBD/NEEDS_DECISION items

---

## 4️⃣ Safe Automated Execution

After building Worklists:

### Execute automatically ONLY tasks where:
- `safe_for_auto_apply = true`
- `risk_level = Low`
- Type: [ENRICH] or [ADD] or [REFINE] or simple [CLEANUP]

### Examples of allowed auto-modifications:

#### In Master_OPERATIONS_UNIVERSE_normalized:
- Fill `surface_id` for operations clearly appearing in apps/web/dashboards
- Fill `oas_key` when path+method+service matches `Master_OAS_OPERATIONS`
- Tag operations as "INTERNAL"/"NON_HTTP" in category/notes column (no key changes)

#### In Master_SCREENS_CATALOG:
- Fill `SurfaceId` for screens where surface is clear from path/folder
- Fill `MainEndpoint` when clearly visible from API calls in code

#### In Master_TRACEABILITY:
- Add rows linking OperationId ↔ ScreenId ↔ SurfaceId when linking is clear
- Remove 100% duplicate rows (identical keys)

#### In Master_RUNTIME_VARS_CATALOG:
- Fill `service/domain/description/default_value` when safely inferred from code/docs

#### In Master_OAS_OPERATIONS + Master_OpenAPI.yaml:
- Add missing operations [ADD_TO_OAS] when path+method+service clear and used in code
- Maintain back-compat, no deletion of existing operations

### After each application:
Record in this round's summary:
- File names modified
- Number of rows changed/added/removed
- Examples of changes (logical diff, not raw diff)

---

## 5️⃣ Update Metrics & Scores

After execution:

### 1. Recalculate snapshot for target:
- `total_operations_for_target`
- `ops_with_oas_key / ops_without_oas_key`
- `ops_with_trace_key / ops_without_trace_key`
- Number of related screens + how many have SurfaceId + MainEndpoint
- Number of related vars + how many have default_value + service

### 2. Update (if possible):
- Target entry in `Master_SERVICES_CLASSIFICATION_MATRIX.json` (or derived version)
- Reflect: `open_api_compliance_for_target`, `traceability_score_for_target`, `runtime_vars_coverage_for_target`

### 3. Output before/after numerical summary:
```
OAS parity: X% → Y%
Trace coverage: A% → B%
Vars coverage: M% → N%
```

---

## 6️⃣ What NOT to Do This Round

- ❌ No major folder restructuring (apps, web, services, libs, registry)
- ❌ No renaming/deleting Services, Apps, Surfaces, Dashboards, Master_* files
- ❌ No changing invariants (Wallet=Ledger, Dual-sign, Idempotency, HMAC, Privacy)
- ❌ No large refactors in code (services/apps/web) - only minor documentation touches
- ❌ No modifications to live TypeScript behavior without explicit approval

---

## 7️⃣ Final Outputs for This Round

At end of response:

### 1. Clear numerical summary (before/after)
### 2. Display Worklists (marked safe_for_auto_apply or manual_only)
### 3. List any [TBD]/[NEEDS_DECISION] points + simple questions
### 4. Indicate if target is ready for next target in roadmap, or needs additional round

---

## 🛡️ Guards & Safety Checks

### Before Execution:
- ✅ Create backup of Master_* files
- ✅ Verify no active imports for files to be moved
- ✅ Check invariants remain intact
- ✅ Validate no primary key changes

### After Execution:
- ✅ Verify data integrity (no duplicates)
- ✅ Validate consistency across Master_* tables
- ✅ Check scores improved or maintained
- ✅ Document all changes

---

## 📝 Usage Instructions

### For each target:

1. **Fill Target Context Block** with specific target details
2. **Paste this template** into Cursor
3. **Let Cursor execute:**
   - Deep analysis
   - Worklist generation
   - Safe auto-fixes (Low-risk only)
   - Metrics update
4. **Review outputs** and proceed to next target

### Iteration:
- One target per round
- Follow roadmap sequence
- Verify before moving to next

---

**Template Version:** 1.0.0  
**Last Updated:** 3 December 2025  
**Status:** Ready for Production Use ✅

