# WLT Comprehensive Execution Plan

**Service:** WLT (Wallet / Ledger - المحفظة والدفتر)  
**Date:** 3 December 2025  
**Analysis Score:** 31.7/100  
**Target Score:** 95-100/100  
**Estimated Time:** 2-3 hours

---

## ⚠️ CRITICAL WARNING - FINANCIAL SERVICE

```
┌─────────────────────────────────────────────┐
│      ⚠️  FINANCIAL SERVICE WARNING ⚠️       │
├─────────────────────────────────────────────┤
│  WLT handles ALL platform financial ops     │
│  Extra validation REQUIRED on all changes   │
│                                             │
│  Protected Invariants:                      │
│  - Wallet = Ledger (double-entry)           │
│  - Idempotency-Key (24h TTL)                │
│  - Dual-sign settlements                    │
│  - Immutable audit trail                    │
│  - No secrets in logs                       │
│                                             │
│  Task 1 requires MANUAL REVIEW! ⚠️          │
└─────────────────────────────────────────────┘
```

---

## Worklist Summary

| Task ID | Type | Risk | Priority | Est. Time | Manual Review? |
|---------|------|------|----------|-----------|----------------|
| WLT-OPS-REFINE-001 | REFINE | **Medium** | High | 45 min | ⚠️ **YES** |
| WLT-OPS-ENRICH-002 | ENRICH | Low | Medium | 20 min | No |
| WLT-OAS-ADD-003 | ADD | Low | High | 60 min | No |
| WLT-TRACE-ADD-004 | ADD | Low | High | 60 min | No |

**Total Tasks:** 4  
**Total Estimated Time:** 2.5-3 hours  
**Tasks Requiring Manual Review:** 1 (Task 1)

---

## Task 1: WLT-OPS-REFINE-001 ⚠️

### Details
- **Type:** REFINE
- **Risk Level:** **Medium** (FINANCIAL SERVICE)
- **Priority:** High
- **Estimated Time:** 45 minutes
- **Manual Review:** **REQUIRED** ⚠️

### Description
Fix 43 misclassified operations: Identify operations that should have `WLT:` prefix.

### Target File
`registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv`

### Action
**⚠️ REQUIRES DEEP ANALYSIS:**
1. Identify 43 operations without `WLT:` prefix but with `/wlt/` or `/wallet/` path
2. Verify each operation is truly WLT (not other service)
3. Check for potential misclassification to other services
4. Update `op_uid` and `service_code` carefully

### Affected Rows
- **Count:** ~43 rows
- **Pattern:** Operations with `/wlt/` or `/wallet/` but wrong service_code

### Safety
- ⚠️ **NOT safe for blind automation**
- ⚠️ **Manual review required** (financial service)
- ⚠️ **Verify each operation individually**
- ✅ Reversible (git history)

### Special Notes
**[TBD]** Some operations may be classified under:
- `PAYMENTINTENTS` service_code
- `SETTLEMENTS` service_code
- `PAYMENTCONFIRMATIONS` service_code
- Need to determine if these should be `WLT` or separate services

**[NEEDS_DECISION]** Are PAYMENTINTENTS/SETTLEMENTS/etc. separate services or part of WLT?

---

## Task 2: WLT-OPS-ENRICH-002

### Details
- **Type:** ENRICH
- **Risk Level:** Low
- **Priority:** Medium
- **Estimated Time:** 20 minutes

### Description
Refine surface_id from generic "USER" to specific surfaces.

### Safe for Automation
✅ Yes - Does not affect financial logic

---

## Task 3: WLT-OAS-ADD-003

### Details
- **Type:** ADD
- **Risk Level:** Low
- **Priority:** High
- **Estimated Time:** 60 minutes

### Description
Generate OpenAPI + sync to Master_OAS.

### Safe for Automation
✅ Yes - Documentation only, no financial logic affected

---

## Task 4: WLT-TRACE-ADD-004

### Details
- **Type:** ADD
- **Risk Level:** Low
- **Priority:** High
- **Estimated Time:** 60 minutes

### Description
Create 85 traces for untraced operations.

### Safe for Automation
✅ Yes - Traceability only, no financial logic affected

---

## Expected Outcomes

### After Task 1 (with manual review):
- ✅ All 90 operations correctly classified
- ✅ All have appropriate service_code
- ✅ Score: ~32/100 (data fixed)

### After Tasks 2-4:
- ✅ Score: 95-100/100 🏆
- ✅ All metrics: 100%
- ✅ Production ready

---

## Risk Assessment

### Overall Risk: **MEDIUM** ⚠️

**Why Medium Risk:**
1. **Financial Service** - Critical business operations
2. **Misclassification** - 48% needs verification
3. **Large Service** - 90 operations (most complex)
4. **Trace Gap** - 85 untraced (94.4%)

### Mitigation:
- Manual review of Task 1
- Extra validation on all changes
- Test financial invariants after changes
- Backup before all operations

---

## Validation Checklist

After execution, verify:

- [ ] All operations have correct service_code
- [ ] All financial operations have WLT: prefix
- [ ] No operations break Wallet=Ledger invariant
- [ ] All payment operations have Idempotency-Key
- [ ] All settlement operations have dual-sign
- [ ] OpenAPI parity = 100%
- [ ] Trace coverage = 100%
- [ ] Final score = 95-100/100

---

**Status:** Ready for Execution WITH CAUTION ⚠️  
**Awaiting:** "ابدأ تنفيذ جميع مهام WLT بدقة 100%"  
**Note:** Task 1 requires manual review before execution!

