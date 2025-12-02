# 🔗 Traceability Mappings - December 2, 2025

## 📋 Overview

This directory contains screen-to-operation mapping files extracted from external intake sources. These mappings are ready to be merged into `contracts/trace/Master_TRACEABILITY.csv` to improve traceability coverage.

---

## 📁 Files in This Directory

### **Individual Category Files:**

| File | Screens | Priority | Status |
|------|---------|----------|--------|
| `TRACEABILITY_HR_SCREENS_MAPPING_20251202.csv` | 44 | HIGH | ✅ Ready |
| `TRACEABILITY_SUPPORT_CRM_MAPPING_20251202.csv` | 14 | HIGH | ✅ Ready |
| `TRACEABILITY_FIELD_AGENT_MAPPING_20251202.csv` | 16 | MEDIUM | ✅ Ready |
| `TRACEABILITY_KNZ_APP_MAPPING_20251202.csv` | 27 | MEDIUM | ✅ Ready |
| `TRACEABILITY_KNZ_SUPPORT_MAPPING_20251202.csv` | 11 | MEDIUM | ✅ Ready |
| `TRACEABILITY_ARABIC_SCREENS_MAPPING_20251202.csv` | 18 | MEDIUM | ✅ Ready |
| `TRACEABILITY_UI_ONLY_SCREENS_20251202.csv` | 22 | LOW | ✅ Ready |

### **Master File:**

| File | Screens | Description |
|------|---------|-------------|
| `TRACEABILITY_ALL_SCREENS_COMPLETE_MAPPING_20251202.csv` | 151 | All mappings combined |

---

## 🎯 Usage

### **Option 1: Apply All Mappings at Once**

```powershell
# Backup current TRACEABILITY
Copy-Item "contracts/trace/Master_TRACEABILITY.csv" "contracts/trace/Master_TRACEABILITY.csv.backup_$(Get-Date -Format 'yyyyMMdd_HHmmss')"

# Append all mappings (skip header)
Get-Content "traces/patches/TRACEABILITY_ALL_SCREENS_COMPLETE_MAPPING_20251202.csv" | 
    Select-Object -Skip 1 | 
    Add-Content "contracts/trace/Master_TRACEABILITY.csv"

# Run parity check
pnpm run check:parity
```

### **Option 2: Apply by Priority (Recommended)**

**Phase 1: High Priority (58 screens)**
```powershell
# Apply HR mappings
Get-Content "traces/patches/TRACEABILITY_HR_SCREENS_MAPPING_20251202.csv" | 
    Select-Object -Skip 1 | 
    Add-Content "contracts/trace/Master_TRACEABILITY.csv"

# Apply Support/CRM mappings
Get-Content "traces/patches/TRACEABILITY_SUPPORT_CRM_MAPPING_20251202.csv" | 
    Select-Object -Skip 1 | 
    Add-Content "contracts/trace/Master_TRACEABILITY.csv"

# Check improvement
pnpm run check:parity
```

**Phase 2: Medium Priority (51 screens)**
```powershell
# Apply Field Agent mappings
Get-Content "traces/patches/TRACEABILITY_FIELD_AGENT_MAPPING_20251202.csv" | 
    Select-Object -Skip 1 | 
    Add-Content "contracts/trace/Master_TRACEABILITY.csv"

# Apply KNZ mappings
Get-Content "traces/patches/TRACEABILITY_KNZ_APP_MAPPING_20251202.csv" | 
    Select-Object -Skip 1 | 
    Add-Content "contracts/trace/Master_TRACEABILITY.csv"

# Apply Arabic mappings
Get-Content "traces/patches/TRACEABILITY_ARABIC_SCREENS_MAPPING_20251202.csv" | 
    Select-Object -Skip 1 | 
    Add-Content "contracts/trace/Master_TRACEABILITY.csv"

# Check improvement
pnpm run check:parity
```

**Phase 3: Low Priority (22 screens)**
```powershell
# Apply UI-Only mappings
Get-Content "traces/patches/TRACEABILITY_UI_ONLY_SCREENS_20251202.csv" | 
    Select-Object -Skip 1 | 
    Add-Content "contracts/trace/Master_TRACEABILITY.csv"

# Final check
pnpm run check:parity
```

---

## ⚠️ **Important Notes**

### **Before Applying:**
1. ✅ **Backup Master_TRACEABILITY.csv** - Always backup before merging
2. ✅ **Verify operations exist** - Check OpenAPI for operation IDs
3. ✅ **Review financial operations** - 13 operations flagged
4. ✅ **Review privacy operations** - 2 operations flagged
5. ✅ **Review webhook operations** - 1 operation flagged

### **Financial Operations (13):**
```
⚠️ These operations require special handling:
- Idempotency-Key mandatory
- Wallet=Ledger invariant
- Dual-sign approval for payouts
- Lock operations are irreversible
```

### **Privacy Operations (2):**
```
⚠️ These operations involve PII:
- crm_ticket_chat_redact (permanent deletion)
- crm_unmask_approve (temporary exposure)
```

### **Webhook Operations (1):**
```
⚠️ This operation requires:
- HMAC validation (≤300s)
- Idempotency-Key
- Robust error handling
```

---

## 📊 **Expected Impact**

### **Current State:**
- Traceability Coverage: 66.27%

### **After Phase 1 (HIGH Priority - 58 screens):**
- Expected Coverage: ~70-71%
- Improvement: +4-5%

### **After Phase 2 (MEDIUM Priority - 51 screens):**
- Expected Coverage: ~72-74%
- Improvement: +2-3%

### **After Phase 3 (LOW Priority - 22 screens):**
- Expected Coverage: ~73-75%
- Improvement: +0.5-1%

### **Total Potential:**
- Final Coverage: ~75-80%
- Total Improvement: +8-14%

---

## 🔍 **Verification**

### **After Applying Mappings:**

```bash
# 1. Check line count increase
wc -l contracts/trace/Master_TRACEABILITY.csv

# 2. Run parity check
pnpm run check:parity

# 3. Verify no duplicates
awk -F',' 'NR>1 {print $3}' contracts/trace/Master_TRACEABILITY.csv | sort | uniq -d

# 4. Check for TODO operations (should be 0)
grep "TODO_OP_FOR" contracts/trace/Master_TRACEABILITY.csv
```

---

## 📝 **File Format**

All mapping files follow this format:

```csv
"surfaceId","screenId","opId","flowType","status","note","category","priority"
```

**Columns:**
- `surfaceId`: Surface identifier (e.g., "dash-hr:payroll/build")
- `screenId`: Screen identifier (e.g., "DASH_HR_PAYROLL_BUILD")
- `opId`: Operation ID (e.g., "hr_payroll_build")
- `flowType`: "API_CALL", "WEBHOOK", or "UI_FLOW"
- `status`: "READY", "UI_ONLY", or "DUPLICATE"
- `note`: Description and warnings
- `category`: Category name (e.g., "HR_PAYROLL")
- `priority`: "HIGH", "MEDIUM", or "LOW"

---

## 🏆 **Quality Assurance**

### **Mapping Quality:**
- ✅ RESTful naming conventions
- ✅ Consistent operation ID format
- ✅ Proper surface ID structure
- ✅ Financial operations flagged
- ✅ Privacy operations flagged
- ✅ Webhook operations flagged

### **Documentation Quality:**
- ✅ Comprehensive analysis
- ✅ Clear implementation steps
- ✅ Risk assessment included
- ✅ Expected impact documented

---

## 📞 **References**

- **Source:** `master-opsزززززززززززززززززز/patches/TRACEABILITY_missing_screens_patch_20251127_213133.csv`
- **Analysis:** `docs/traceability/MISSING_SCREENS_ANALYSIS_20251202.md`
- **Report:** `reports/MASTER_OPS_INTAKE_COMPLETE_EXTRACTION_20251202.md`

---

**📅 Created:** December 2, 2025  
**👤 By:** API Parity & Traceability Guardian  
**🔒 Status:** Ready for Implementation  
**📊 Coverage:** 151 screens (66.5% of 227 total)

