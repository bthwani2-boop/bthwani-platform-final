# KWD Comprehensive Execution Plan

**Service:** KWD (Jobs Platform - كود)  
**Date:** 3 December 2025  
**Analysis Score:** 52.1/100  
**Target Score:** 95-100/100  
**Estimated Time:** 1.5-2 hours

---

## Worklist Summary

| Task ID | Type | Risk | Priority | Est. Time | Status |
|---------|------|------|----------|-----------|--------|
| KWD-OPS-REFINE-001 | REFINE | Low | High | 15 min | Pending |
| KWD-OPS-REFINE-002 | REFINE+MERGE | Low | High | 30 min | Pending |
| KWD-OAS-ADD-003 | ADD | Low | High | 45 min | Pending |
| KWD-TRACE-ADD-004 | ADD | Low | High | 20 min | Pending |

**Total Tasks:** 4  
**Total Estimated Time:** 1.5-2 hours  
**All Tasks:** Low Risk ✅

---

## Task 1: KWD-OPS-REFINE-001

### Details
- **Type:** REFINE
- **Risk Level:** Low
- **Priority:** High (blocks other tasks)
- **Estimated Time:** 15 minutes

### Description
Fix 5 misclassified operations: Change `KAWADER:` prefix to `KWD:` prefix for operations with `service_code=KWD`.

### Target File
`registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv`

### Action
Update `op_uid` column for 5 rows:
- From: `KAWADER:METHOD:/api/kawader/...`
- To: `KWD:METHOD:/api/kawader/...`

### Affected Rows
- **Count:** 5 rows
- **Pattern:** All operations with `service_code=KWD` and `op_uid` starting with `KAWADER:`

### Example Changes
```csv
# Before
KAWADER:POST:/api/kawader,api,KWD,POST,/api/kawader,...

# After
KWD:POST:/api/kawader,api,KWD,POST,/api/kawader,...
```

### Validation
- ✅ All operations with service_code=KWD should have `KWD:` prefix
- ✅ No operations with `KAWADER:` prefix remain (for service_code=KWD)

### Safety
- ✅ Safe for automation (clear pattern)
- ✅ No side effects
- ✅ Reversible (git history)

---

## Task 2: KWD-OPS-REFINE-002

### Details
- **Type:** REFINE + MERGE
- **Risk Level:** Low
- **Priority:** High
- **Estimated Time:** 30 minutes

### Description
Fix 7 operations with `service_code=UNKNOWN` and `KAWADER:` prefix, then merge duplicates.

### Target File
`registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv`

### Action
1. **Reclassify:** Change `service_code` from `UNKNOWN` to `KWD` for 7 operations
2. **Fix Prefix:** Change `op_uid` from `KAWADER:...` to `KWD:...`
3. **Merge Duplicates:**
   - `KAWADER:PATCH:/api/kawader/{id}` (UNKNOWN) + `KWD:PATCH:/api/kawader/:id` (KWD) → Keep KWD version
   - `KAWADER:DELETE:/api/kawader/{id}` (UNKNOWN) + `KWD:DELETE:/api/kawader/:id` (KWD) → Keep KWD version

### Affected Operations
- `KAWADER:GET:/api/kawader/applications` → `KWD:GET:/api/kawader/applications`
- `KAWADER:POST:/api/kawader/applications` → `KWD:POST:/api/kawader/applications`
- `KAWADER:GET:/api/kawader/applications/{application_id}` → `KWD:GET:/api/kawader/applications/{application_id}`
- `KAWADER:GET:/api/kawader/favorites` → `KWD:GET:/api/kawader/favorites`
- `KAWADER:POST:/api/kawader/{id}/favorite` → `KWD:POST:/api/kawader/{id}/favorite`
- `KAWADER:PATCH:/api/kawader/{id}` → DELETE (duplicate)
- `KAWADER:DELETE:/api/kawader/{id}` → DELETE (duplicate)

### Expected Result
- 5 operations moved to KWD
- 2 duplicates removed
- **Total KWD operations:** 19 + 5 = 24

### Affected Rows
- **Reclassified:** 5 rows
- **Deleted:** 2 rows (duplicates)
- **Net:** +5 KWD operations

### Validation
- ✅ No operations with `service_code=UNKNOWN` and `/api/kawader/` path
- ✅ No duplicate path+method combinations
- ✅ All KWD operations have `KWD:` prefix

### Safety
- ✅ Safe for automation (clear duplicates)
- ✅ Duplicates can be safely removed
- ✅ Reversible (git history)

---

## Task 3: KWD-OAS-ADD-003

### Details
- **Type:** ADD
- **Risk Level:** Low
- **Priority:** High
- **Estimated Time:** 45 minutes

### Description
Add Universe operations to OpenAPI specification and sync to Master_OAS_OPERATIONS.csv.

### Target Files
1. `oas/services/kwd/openapi_generated.yaml` (generate new)
2. `registry/master-ops/Master_OAS_OPERATIONS.csv` (add rows)

### Action
1. Extract all 24 KWD operations from Universe (after Tasks 1 & 2)
2. Generate OpenAPI spec entries
3. Add to Master_OAS_OPERATIONS.csv with correct service_code

### Affected Rows
- **Count:** ~24 new rows in Master_OAS_OPERATIONS.csv
- **Service Code:** KWD

### Operations to Add
All 24 KWD operations from Universe:
- 14 operations already with KWD: prefix
- 5 operations (after fixing in Task 1)
- 5 operations (after reclassifying in Task 2)

### Validation
- ✅ All 24 operations in Master_OAS_OPERATIONS.csv
- ✅ All have service_code = 'KWD'
- ✅ Paths match Universe paths
- ✅ Methods match Universe methods

### Safety
- ✅ Safe for automation
- ✅ No duplicates (check before adding)
- ✅ Can merge with existing OpenAPI file

---

## Task 4: KWD-TRACE-ADD-004

### Details
- **Type:** ADD
- **Risk Level:** Low
- **Priority:** High
- **Estimated Time:** 20 minutes

### Description
Create traces for 5 untraced KWD operations.

### Target File
`registry/master-ops/Master_TRACEABILITY.csv`

### Action
1. Identify 5 untraced operations (from analysis)
2. Map each to appropriate screen from 36 KWD screens
3. Create trace rows

### Affected Rows
- **Count:** ~5-10 new rows
- **Note:** Some operations may map to multiple screens

### Available Screens
- APP-USER: 16 screens
- WEBAPP: 10 screens
- WEBSITE: 1 screen

### Mapping Strategy
1. **Public Operations:** Map to APP-USER/WEBAPP screens
2. **Admin Operations:** Map to DASH-ADMIN screens
3. **Support Operations:** Map to DASH-SUPPORT screens
4. **Pattern Matching:**
   - `/api/kawader/search` → search screens
   - `/api/kawader/:id` → listing detail screens
   - `/api/kawader/admin/...` → admin dashboard screens
   - `/api/kawader/support/...` → support console screens

### Validation
- ✅ All 24 operations have at least 1 trace
- ✅ Traces reference valid screen IDs
- ✅ Traces reference valid surface IDs
- ✅ No duplicate traces

### Safety
- ✅ Safe for automation (pattern-based)
- ✅ Can create new screens if needed
- ✅ Reversible

---

## Execution Order

### Recommended Sequence:
1. **Task 1 (REFINE)** - Fix misclassification (service_code=KWD)
   - Quick fix for 5 operations
   - Ensures correct prefixes

2. **Task 2 (REFINE+MERGE)** - Fix UNKNOWN + merge duplicates
   - Reclassify 7 operations
   - Merge 2 duplicates
   - Final operation count: 24

3. **Task 3 (OAS)** - Add to OpenAPI
   - Can run after Tasks 1 & 2
   - Creates OpenAPI parity

4. **Task 4 (Traces)** - Create traces
   - Can run after Tasks 1 & 2 (needs correct operation IDs)
   - Creates trace coverage

### Dependencies:
- Task 2 should run after Task 1 (logical order)
- Task 3 depends on Tasks 1 & 2 (needs final operation list)
- Task 4 depends on Tasks 1 & 2 (needs correct operation IDs)
- Tasks 3 and 4 can run in parallel after Tasks 1 & 2

---

## Expected Outcomes

### After Task 1:
- ✅ 5 operations have `KWD:` prefix (instead of KAWADER:)
- ✅ Score: 52.1/100 (unchanged, but data cleaner)

### After Task 2:
- ✅ 7 operations moved from UNKNOWN to KWD
- ✅ 2 duplicates merged
- ✅ Total: 24 KWD operations
- ✅ Score: 52.1/100 (unchanged, but data perfect)

### After Task 3:
- ✅ All 24 operations in OpenAPI
- ✅ OpenAPI Parity: 100%
- ✅ Score: ~82/100 (+30 points)

### After Task 4:
- ✅ All 24 operations have traces
- ✅ Trace Coverage: 100%
- ✅ Score: 95-100/100 🏆

---

## Risk Assessment

### Overall Risk: **LOW** ✅

**Why Low Risk:**
1. All tasks are additive/refinitive (no destructive changes)
2. Clear patterns for automation
3. All changes reversible via git
4. No financial/privacy invariants affected
5. Proven methodology (from MRF, ESF, KNZ, AMN)
6. Small service (24 operations only)

### Potential Issues:
1. **Duplicate Merge:** Need to verify which duplicate to keep
   - **Mitigation:** Keep KWD: version (has correct service_code)

2. **Path Variations:** Some paths use `:id` vs `{id}` syntax
   - **Mitigation:** Normalize paths (can handle both)

3. **Applications/Favorites:** May be planned features (not yet implemented)
   - **Mitigation:** Keep in Universe, mark as planned in OpenAPI

---

## Validation Checklist

After execution, verify:

- [ ] All operations have `KWD:` prefix (no KAWADER:)
- [ ] All operations have `service_code=KWD` (no UNKNOWN)
- [ ] No duplicate path+method combinations
- [ ] All 24 operations in Master_OAS_OPERATIONS.csv
- [ ] All 24 operations have traces
- [ ] No duplicate traces
- [ ] All traces reference valid screens
- [ ] OpenAPI parity = 100%
- [ ] Trace coverage = 100%
- [ ] Surface coverage = 100% (already achieved)
- [ ] Final score = 95-100/100

---

## Notes

### Special Considerations:
1. **KAWADER vs KWD:** Standardize to KWD: prefix
2. **UNKNOWN Operations:** Reclassify to KWD (clear from path)
3. **Duplicates:** Merge carefully (keep KWD: version)
4. **Applications/Favorites:** Planned features (keep in data)

### Success Criteria:
- All tasks completed
- Score ≥ 95/100
- Zero errors
- All validations passed

---

**Status:** Ready for Execution  
**Awaiting:** Explicit approval from user  
**Next Step:** Wait for approval message: "ابدأ تنفيذ جميع مهام KWD بدقة 100%"

