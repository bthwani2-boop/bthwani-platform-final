# ESF Comprehensive Execution Plan

**Service:** ESF (Blood Donation - اسعِفني)  
**Date:** 3 December 2025  
**Analysis Score:** 30.0/100  
**Target Score:** 95-100/100  
**Estimated Time:** 1.5-2 hours

---

## Worklist Summary

| Task ID | Type | Risk | Priority | Est. Time | Status |
|---------|------|------|----------|-----------|--------|
| ESF-OPS-REFINE-003 | REFINE | Low | High | 30 min | Pending |
| ESF-OAS-ADD-001 | ADD | Low | High | 60 min | Pending |
| ESF-TRACE-ADD-002 | ADD | Low | High | 45 min | Pending |

**Total Tasks:** 3  
**Total Estimated Time:** 2.25 hours  
**All Tasks:** Low Risk ✅

---

## Task 1: ESF-OPS-REFINE-003

### Details
- **Type:** REFINE
- **Risk Level:** Low
- **Priority:** High (blocks other tasks)
- **Estimated Time:** 30 minutes

### Description
Fix 26 misclassified operations: Change `GENERAL:` prefix to `ESF:` prefix for all operations that have `/esf/` in their path.

### Target File
`registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv`

### Action
Update `op_uid` column for 26 rows:
- From: `GENERAL:GET:/esf/...`
- To: `ESF:GET:/esf/...`

### Affected Rows
- **Count:** 26 rows
- **Pattern:** All operations with `op_uid` starting with `GENERAL:` and path containing `/esf/`

### Example Changes
```csv
# Before
GENERAL:GET:/esf/health,api,ESF,GET,/esf/health,...

# After
ESF:GET:/esf/health,api,ESF,GET,/esf/health,...
```

### Validation
- ✅ All 36 operations should have `ESF:` prefix
- ✅ No operations with `GENERAL:` prefix remain
- ✅ All operations still have valid paths

### Safety
- ✅ Safe for automation (clear pattern)
- ✅ No side effects
- ✅ Reversible (git history)

---

## Task 2: ESF-OAS-ADD-001

### Details
- **Type:** ADD
- **Risk Level:** Low
- **Priority:** High
- **Estimated Time:** 60 minutes

### Description
Add Universe operations to OpenAPI specification and sync to Master_OAS_OPERATIONS.csv.

### Target Files
1. `oas/services/esf/openapi_generated.yaml` (generate new if needed)
2. `registry/master-ops/Master_OAS_OPERATIONS.csv` (add rows)

### Action
1. Extract all 36 ESF operations from Universe
2. Generate OpenAPI spec entries (if not already in openapi.yaml)
3. Add to Master_OAS_OPERATIONS.csv with correct service_code

### Affected Rows
- **Count:** ~36 new rows in Master_OAS_OPERATIONS.csv
- **Service Code:** ESF

### Operations to Add
All 36 ESF operations from Universe:
- 10 operations already with ESF: prefix
- 26 operations (after fixing prefix in Task 1)

### Validation
- ✅ All 36 operations in Master_OAS_OPERATIONS.csv
- ✅ All have service_code = 'ESF'
- ✅ Paths match Universe paths
- ✅ Methods match Universe methods

### Safety
- ✅ Safe for automation
- ✅ No duplicates (check before adding)
- ✅ Can merge with existing OpenAPI file

---

## Task 3: ESF-TRACE-ADD-002

### Details
- **Type:** ADD
- **Risk Level:** Low
- **Priority:** High
- **Estimated Time:** 45 minutes

### Description
Create traces for all 36 untraced ESF operations, mapping them to appropriate screens.

### Target File
`registry/master-ops/Master_TRACEABILITY.csv`

### Action
1. For each of 36 ESF operations:
   - Find appropriate screen from 46 ESF screens
   - Map operation to screen based on:
     - Surface match (APP-USER operations → APP-USER screens)
     - Path/action match (e.g., `/esf/requests` → request-related screen)
     - Logical mapping
2. Create trace rows with:
   - OperationId: `ESF:METHOD:/path`
   - ScreenId: appropriate screen ID
   - SurfaceId: from operation

### Affected Rows
- **Count:** ~36-50 new rows
- **Note:** Some operations may map to multiple screens

### Available Screens
- APP-USER: 22 screens
- WEBAPP: 18 screens
- WEBSITE: 2 screens
- APP-FIELD: 1 screen

### Mapping Strategy
1. **User Operations (APP-USER):** Map to APP-USER screens
2. **Admin Operations:** Map to DASH-ADMIN screens (may need to create)
3. **Support Operations:** Map to DASH-SUPPORT screens (may need to create)
4. **Pattern Matching:**
   - `/esf/requests` → request-related screens
   - `/esf/matches` → match-related screens
   - `/esf/admin/...` → admin dashboard screens

### Validation
- ✅ All 36 operations have at least 1 trace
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
1. **Task 1 (REFINE)** - Fix misclassification first
   - Ensures correct prefixes for all operations
   - Required for correct operation IDs in subsequent tasks

2. **Task 2 (OAS)** - Add to OpenAPI
   - Can run after Task 1
   - Creates OpenAPI parity

3. **Task 3 (Traces)** - Create traces
   - Can run after Task 1 (needs correct operation IDs)
   - Creates trace coverage

### Dependencies:
- Task 2 depends on Task 1 (needs correct operation IDs)
- Task 3 depends on Task 1 (needs correct operation IDs)
- Tasks 2 and 3 can run in parallel after Task 1

---

## Expected Outcomes

### After Task 1:
- ✅ All 36 operations have `ESF:` prefix
- ✅ Data quality: Perfect
- ✅ Score: 30/100 (unchanged, but data fixed)

### After Task 2:
- ✅ All 36 operations in OpenAPI
- ✅ OpenAPI Parity: 100%
- ✅ Score: ~60/100 (+30 points)

### After Task 3:
- ✅ All 36 operations have traces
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
5. Proven methodology (from MRF, KNZ, AMN)

### Potential Issues:
1. **Screen Mapping:** May need to create new screens for admin/support operations
   - **Mitigation:** Create screens if needed (low risk)

2. **Path Variations:** Some paths use `:id` vs `{id}` syntax
   - **Mitigation:** Normalize paths (can handle both)

3. **OpenAPI Sync:** May need to merge with existing openapi.yaml
   - **Mitigation:** Generate new file or merge carefully

---

## Validation Checklist

After execution, verify:

- [ ] All 36 operations have `ESF:` prefix
- [ ] All 36 operations in Master_OAS_OPERATIONS.csv
- [ ] All 36 operations have traces
- [ ] No duplicate traces
- [ ] All traces reference valid screens
- [ ] OpenAPI parity = 100%
- [ ] Trace coverage = 100%
- [ ] Surface coverage = 100% (already achieved)
- [ ] Final score = 95-100/100

---

## Notes

### Special Considerations:
1. **Admin/Support Operations:** Some operations (like `/esf/admin/...`) may need dashboard screens created
2. **Path Normalization:** Handle both `:id` and `{id}` path parameter formats
3. **OpenAPI File:** Check if openapi.yaml already has operations (may need merge vs generate)

### Success Criteria:
- All tasks completed
- Score ≥ 95/100
- Zero errors
- All validations passed

---

**Status:** Ready for Execution  
**Awaiting:** Explicit approval from user  
**Next Step:** Wait for approval message: "ابدأ تنفيذ جميع مهام ESF بدقة 100%"

