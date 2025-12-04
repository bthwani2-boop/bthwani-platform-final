# 📋 Dashboards Implementation Worklist

**Date:** 4 December 2025  
**Source:** Evidence-based deep analysis  
**Scope:** Dashboards ONLY (Main Shell + All Hubs)

---

## 🎯 WORKLIST SUMMARY

```
[LOW] Tasks:     15 (Safe for auto-apply)
[MEDIUM] Tasks:  8 (Need review)
[HIGH] Tasks:    3 (Need business decision)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Total:           26 tasks
```

---

## ✅ [LOW] RISK TASKS - SAFE AUTO-APPLY

### L-001: Create Missing CSV Screens for DASH-FLEET
**Type:** ADD  
**Risk:** LOW  
**Files:** `dashboards/hub-fleet/HUB_DASH_FLEET_SCREENS_CATALOG.csv`  
**Action:** Add missing screens (SSOT has 2, CSV has 0)  
**Rationale:** SSOT is source of truth  
**Safe:** Yes - additive only

### L-002: Create Missing CSV Screens for DASH-PRODUCTS
**Type:** ADD  
**Risk:** LOW  
**Files:** `dashboards/hub-products/HUB_DASH_PRODUCTS_SCREENS_CATALOG.csv`  
**Rationale:** SSOT has screens, CSV missing  
**Safe:** Yes - additive only

### L-003: Create CSV Files for Repository Hub
**Type:** ADD  
**Risk:** LOW  
**Files:**  
- `dashboards/hub-platform-gov/sub-repository/SCREENS_CATALOG.csv`  
- `dashboards/hub-platform-gov/sub-repository/TRACEABILITY.csv`  
**Rationale:** Code exists, needs CSV documentation  
**Safe:** Yes - new files, no modifications

### L-004: Create CSV Files for Security Hub
**Type:** ADD  
**Risk:** LOW  
**Files:**  
- `dashboards/hub-platform-gov/sub-security/SCREENS_CATALOG.csv`  
- `dashboards/hub-platform-gov/sub-security/TRACEABILITY.csv`  
**Rationale:** Code exists, needs CSV documentation  
**Safe:** Yes - new files

### L-005: Create CSV Files for SSOT Hub
**Type:** ADD  
**Risk:** LOW  
**Files:**  
- `dashboards/hub-platform-gov/sub-ssot/SCREENS_CATALOG.csv`  
- `dashboards/hub-platform-gov/sub-ssot/TRACEABILITY.csv`  
**Rationale:** Code exists, needs CSV documentation  
**Safe:** Yes - new files

### L-006: Create DASHBOARDS_IA_MAP.json (Master IA File)
**Type:** ADD  
**Risk:** LOW  
**File:** `dashboards/DASHBOARDS_IA_MAP.json`  
**Content:** Complete hub registry, mappings, relationships  
**Safe:** Yes - documentation file

### L-007: Create Hub README files
**Type:** ADD  
**Risk:** LOW  
**Files:** `dashboards/hub-*/README.md` for each hub  
**Content:** Hub purpose, tabs, operations, services  
**Safe:** Yes - documentation only

### L-008: Standardize CSV File Locations
**Type:** MOVE  
**Risk:** LOW  
**Action:** Move loose CSV files into hub-specific folders  
**Example:**  
- `dashboards/HUB_DASH_OPS_*` → `dashboards/hub-ops/`  
- `dashboards/dash-services/HUB_DASH_SERVICES_*` → `dashboards/hub-services/`  
**Safe:** Yes - organizational only, keep copies

### L-009: Add Missing Operations to Master_OAS
**Type:** ENRICH  
**Risk:** LOW  
**Action:** Add OAS descriptions for dashboard operations  
**Scope:** Dashboards only (no service API changes)  
**Safe:** Yes - documentation in OAS

### L-010: Complete Traces for DASH-HR
**Type:** ADD  
**Risk:** LOW  
**Action:** Create 14 traces (DASH-HR has 14 ops, 0 traces in initial check)  
**Safe:** Yes - additive traceability

### L-011: Complete Traces for DASH-SUPPORT
**Type:** ADD  
**Risk:** LOW  
**Action:** Ensure all 10 ops have traces  
**Safe:** Yes - additive

### L-012: Update Partner Hub Documentation
**Type:** DOC  
**Risk:** LOW  
**Action:** Add clear note in all DASH-PARTNER docs:  
"INTERNAL ADMIN DASHBOARD for managing partners. Partners use APP-PARTNER."  
**Safe:** Yes - clarification only

### L-013: Create Dashboard Operations Summary
**Type:** DOC  
**Risk:** LOW  
**File:** `dashboards/OPERATIONS_SUMMARY.md`  
**Content:** All dashboard ops by hub, services used, endpoints  
**Safe:** Yes - documentation

### L-014: Link Dashboard Vars to Hubs
**Type:** ENRICH  
**Risk:** LOW  
**Action:** Tag dashboard vars with hub_code in Master_RUNTIME_VARS  
**Safe:** Yes - additive metadata

### L-015: Create Hub Health Check Script
**Type:** ADD  
**Risk:** LOW  
**File:** `scripts/validation/dashboard_hubs_health_check.py`  
**Content:** Validate all hubs have screens, ops, traces  
**Safe:** Yes - validation tool

---

## ⚠️ [MEDIUM] RISK TASKS - NEED REVIEW

### M-001: Reconcile DASH-ADMIN Screens (149 vs 1)
**Type:** RECONCILE  
**Risk:** MEDIUM  
**Issue:** CSV has 149 screens, SSOT Master has 1  
**Action:** Compare both, merge unique screens into Master_SCREENS_CATALOG  
**Why Medium:** Large difference needs careful review  
**Affected:** Master_SCREENS_CATALOG.csv

### M-002: Reconcile DASH-PARTNER Screens (35 vs 140)
**Type:** RECONCILE  
**Risk:** MEDIUM  
**Issue:** CSV has 35, SSOT has 140  
**Action:** Determine authoritative source, merge  
**Why Medium:** Partner hub is critical  
**Affected:** Master_SCREENS_CATALOG.csv, HUB_DASH_PARTNER_SCREENS_CATALOG.csv

### M-003: Reconcile DASH-SERVICES Screens (83 vs 0)
**Type:** RECONCILE  
**Risk:** MEDIUM  
**Issue:** CSV has 83 screens, SSOT has 0  
**Action:** Import CSV screens into Master_SCREENS_CATALOG  
**Affected:** Master_SCREENS_CATALOG.csv

### M-004: Reconcile DASH-SUPPORT Screens (44 vs 1)
**Type:** RECONCILE  
**Risk:** MEDIUM  
**Issue:** CSV has 44, SSOT has 1  
**Action:** Merge screens  
**Affected:** Master_SCREENS_CATALOG.csv

### M-005: Merge Data + BI Hubs
**Type:** MERGE  
**Risk:** MEDIUM  
**Action:**  
- Combine HUB_DASH_DATA + HUB_DASH_BI → HUB_DASH_DATA_BI  
- Update DataDashboard.tsx to include BI tabs  
- Update CSV files  
**Why Medium:** Affects code structure  
**Affected:** DataDashboard.tsx, CSV files

### M-006: Standardize TECH_XP vs Developer Naming
**Type:** RENAME  
**Risk:** MEDIUM  
**Decision Needed:** Keep "developer" (code) or "tech-xp" (CSV/SSOT)?  
**Recommendation:** Use "tech-xp" as official (matches SSOT)  
**Action:** Rename DeveloperDashboard → TechXPDashboard  
**Why Medium:** Code renaming  
**Affected:** Component files, hooks, imports

### M-007: Document Platform as Composite Hub
**Type:** RESTRUCTURE  
**Risk:** MEDIUM  
**Action:**  
- Update PlatformDashboard.tsx documentation  
- Clarify it's a composite container  
- Document all sub-hubs  
**Why Medium:** Architectural documentation  
**Affected:** PlatformDashboard.tsx, docs

### M-008: Create Hub-to-Service Mapping
**Type:** ADD  
**Risk:** MEDIUM  
**File:** `dashboards/HUB_SERVICES_MAPPING.json`  
**Content:** Which services each hub consumes  
**Example:**  
```json
{
  "HUB_DASH_FINANCE": {
    "primary_services": ["FIN", "WLT"],
    "secondary_services": ["DSH"],
    "operations_count": 75
  }
}
```
**Why Medium:** Needs accurate service analysis

---

## 🔴 [HIGH] RISK TASKS - NEED BUSINESS DECISION

### H-001: Resolve Data vs BI Strategy
**Type:** DECISION  
**Risk:** HIGH  
**Question:** Should Data and BI be:  
- Option A: Merged into single hub (HUB_DASH_DATA_BI)  
- Option B: Kept separate (Data for governance, BI for analytics)  
**Current:** Code has "data" component, CSV has both DATA + BI (84 screens), SSOT has DASH-BI (59 ops)  
**Recommendation:** MERGE (overlapping purpose)  
**Business Decision Needed:** Yes - affects hub count and navigation

### H-002: Resolve Platform vs Gov Platform
**Type:** DECISION  
**Risk:** HIGH  
**Question:** Should Platform and Gov Platform be:  
- Option A: Platform = Composite container (current)  
- Option B: Separate Platform and Gov hubs  
- Option C: Single "Platform & Governance" hub  
**Current:** Code has composite PlatformDashboard, CSV has both, SSOT has GOV_PLATFORM  
**Recommendation:** Option C - Single hub "Platform & Governance"  
**Business Decision Needed:** Yes - affects governance structure

### H-003: Finalize Hub Count (13, 14, or 15?)
**Type:** DECISION  
**Risk:** HIGH  
**Question:** Final official hub count?  
**Options:**  
- 13 hubs (if Data+BI merged, Platform+Gov merged)  
- 14 hubs (current recommendation)  
- 15+ hubs (if everything separate)  
**Recommendation:** 13 hubs (cleaner, less duplication)  
**Business Decision Needed:** Yes - affects entire IA

---

## 🔧 IMPLEMENTATION PLAN

### Phase 1: Safe Tasks (AUTO-APPLY - This Session)
**Execute:** L-001 through L-015  
**Time:** ~30 minutes  
**Impact:** Documentation, missing files, additive changes  
**Risk:** None - all safe

### Phase 2: Medium Tasks (NEXT SESSION)
**Execute:** M-001 through M-008  
**Time:** ~1 hour  
**Impact:** Reconciliations, minor restructuring  
**Risk:** Medium - needs review

### Phase 3: High Tasks (BUSINESS SESSION)
**Execute:** H-001 through H-003  
**Time:** ~2 hours  
**Impact:** Strategic decisions, major restructuring  
**Risk:** High - needs business approval

---

## 📊 EXPECTED OUTCOMES

### After Phase 1 (LOW tasks):
```
✅ All hubs have CSV files
✅ All hubs have README
✅ Missing screens added
✅ Missing traces created
✅ Documentation complete
✅ Clear file structure
```

### After Phase 2 (MEDIUM tasks):
```
✅ All screen mismatches resolved
✅ Naming standardized
✅ Hub-service mappings clear
✅ Data/BI decision implemented
```

### After Phase 3 (HIGH tasks):
```
✅ Final hub count determined
✅ Platform/Gov strategy finalized
✅ Complete IA locked in
✅ Ready for production
```

---

**Status:** WORKLIST COMPLETE - READY FOR EXECUTION  
**Recommendation:** Execute Phase 1 (LOW) immediately  
**Date:** 4 December 2025

