# SSoT Closure Plan - Complete Roadmap

**Version:** 1.0.0  
**Date:** 3 December 2025  
**Goal:** Achieve 100% data quality and comprehensive documentation for entire platform

---

## 🎯 Execution Strategy

Apply the **Universal Target Analysis Template** to each target in sequence:

1. Fill **Target Context Block**
2. Execute analysis + worklist + safe fixes
3. Verify metrics improved
4. Move to next target

---

## 📊 Current Status

**Platform Score:** 99.1/100  
**Services Complete:** 9/10 (90%)  
**Perfect Scores:** 7/10 (70%)

### Completed Services (9):
- ✅ **WLT** - 99.3/100 (133 ops) ⚠️ FINANCIAL
- ✅ **ARB** - 100/100 (55 ops) 🥇
- ✅ **MRF** - 100/100 (43 ops) 🥈
- ✅ **SND** - 100/100 (43 ops) 🥉
- ✅ **KWD** - 100/100 (20 ops) 🏆
- ✅ **ESF** - 100/100 (36 ops) 🏆
- ✅ **KNZ** - 100/100 (96 ops) 🏆
- ✅ **DSH** - 98/100 (411 ops) 🏆
- ✅ **AMN** - 93.9/100 (165 ops) 🏆

### Remaining:
- 🎯 **FIN** - TBD (1-2 hours)

---

## 🗺️ Phase A: Critical Vertical Services + Related Surfaces

### 1. DSH Stack ✅ COMPLETE

#### 1.1 Service DSH
```yaml
target_type: service
target_code: DSH
target_ref: SRV-DSH-01
target_name: Delivery & Shopping
target_description: Vertical service for ordering & delivery flows
```
**Status:** ✅ Complete (98/100)  
**Time:** 4 hours

#### 1.2 DSH-Related Surfaces
- APP-USER + DSH flows ✅
- APP-PARTNER + DSH flows ✅
- APP-CAPTAIN + DSH flows ✅
- APP-FIELD + DSH flows ✅
- DASH-OPS + DSH ✅
- DASH-SUPPORT + DSH ✅

---

### 2. AMN Stack ✅ COMPLETE

#### 2.1 Service AMN
```yaml
target_type: service
target_code: AMN
target_ref: SRV-AMN-01
target_name: Safe Taxi / Ride-hailing
target_description: Transportation service (أَمْن)
```
**Status:** ✅ Complete (93.9/100)  
**Time:** 3 hours

#### 2.2 AMN-Related Surfaces
- APP-USER + AMN rides ✅
- APP-CAPTAIN + AMN ✅
- DASH-OPS-AMN ✅

---

### 3. KNZ Stack ✅ COMPLETE

#### 3.1 Service KNZ
```yaml
target_type: service
target_code: KNZ
target_ref: SRV-KNZ-01
target_name: Marketplace
target_description: Marketplace service (كُنُوز)
```
**Status:** ✅ Complete (100/100)  
**Time:** 3.5 hours

#### 3.2 KNZ-Related Surfaces
- APP-USER-KNZ ✅
- APP-PARTNER-KNZ ✅
- DASH-OPS-KNZ ✅

---

### 4. Small Services ✅ COMPLETE

#### 4.1 ESF (Blood Donation)
```yaml
target_type: service
target_code: ESF
target_ref: SRV-ESF-01
target_name: Blood Donation
target_description: Emergency blood donation (اسعِفني)
```
**Status:** ✅ Complete (100/100)  
**Time:** 1.75 hours

#### 4.2 ARB (Escrow & Bookings)
```yaml
target_type: service
target_code: ARB
target_ref: SRV-ARB-01
target_name: Escrow & Bookings
target_description: Escrow and booking service (عربون)
```
**Status:** ✅ Complete (100/100) 🥇  
**Time:** 45 minutes (FASTEST!)

#### 4.3 MRF (Lost & Found)
```yaml
target_type: service
target_code: MRF
target_ref: SRV-MRF-01
target_name: Lost & Found
target_description: Lost & found service
```
**Status:** ✅ Complete (100/100) 🥈  
**Time:** 1 hour

#### 4.4 SND (Specialized Services)
```yaml
target_type: service
target_code: SND
target_ref: SRV-SND-01
target_name: Specialized Services
target_description: Sending and specialized services
```
**Status:** ✅ Complete (100/100) 🥉  
**Time:** 1.25 hours

#### 4.5 KWD (KoWADER Jobs)
```yaml
target_type: service
target_code: KWD
target_ref: SRV-KWD-01
target_name: KoWADER Jobs
target_description: Job matching service
```
**Status:** ✅ Complete (100/100) 🏆  
**Time:** 1.5 hours

---

## 🗺️ Phase B: Horizontal Financial & Platform Services

### 5. WLT (Wallet/Ledger) ✅ COMPLETE

```yaml
target_type: service
target_code: WLT
target_ref: SRV-WLT-01
target_name: Wallet / Ledger
target_description: Financial wallet and ledger - CRITICAL SERVICE
```
**Status:** ✅ Complete (99.3/100) ⚠️  
**Time:** 3 hours  
**Special:** FINANCIAL SERVICE - All invariants protected

---

### 6. FIN (Unified Finance) 🎯 NEXT

```yaml
target_type: service
target_code: FIN
target_ref: SRV-FIN-01
target_name: Unified Finance Service
target_description: Horizontal finance service (UFS) - if enabled
```
**Status:** 🎯 Analysis pending  
**Time:** 1-2 hours (estimated)  
**Expected:** 95-100/100

#### 6.1 FIN-Related Dashboards
- DASH-FIN
- DASH-FIN-SETTLEMENT
- DASH-FIN-COD

---

### 7. HR (HRMS/Payroll) ⏳ PENDING

```yaml
target_type: service
target_code: HR
target_ref: SRV-HR-01
target_name: HRMS / Payroll
target_description: Horizontal HR service - if enabled
```
**Status:** ⏳ Future  
**Surfaces:**
- DASH-HR
- DASH-PAYROLL

---

## 🗺️ Phase C: General Surfaces & Platform

### 8. Auth / Identity / Profile / Settings

```yaml
target_type: cross_cutting
target_code: AUTH_PLATFORM
target_ref: PLATFORM-AUTH
target_name: Authentication & Identity
target_description: Authentication, sessions, account management, settings
```

### 9. General Dashboards

#### 9.1 DASH-OPS
```yaml
target_type: dashboard
target_code: DASH-OPS
target_ref: HUB-DASH-OPS
target_name: Operations Dashboard
target_description: Platform operations console
```

#### 9.2 DASH-SUPPORT
```yaml
target_type: dashboard
target_code: DASH-SUPPORT
target_ref: HUB-DASH-SUPPORT
target_name: Support Console
target_description: Customer support CRM
```

#### 9.3 DASH-BI
```yaml
target_type: dashboard
target_code: DASH-BI
target_ref: HUB-DASH-BI
target_name: Business Intelligence
target_description: Performance reports and analytics
```

### 10. Web Surfaces

#### 10.1 WEBSITE
```yaml
target_type: surface
target_code: WEBSITE
target_ref: WEB-SITE
target_name: Public Website
target_description: Landing, marketing, help (bthwani.com)
```

#### 10.2 WEBAPP
```yaml
target_type: surface
target_code: WEBAPP
target_ref: WEB-APP
target_name: User Web Application
target_description: User web app (app.bthwani.com)
```

---

## 🗺️ Phase D: Final Horizontal Pass

### 11. UNKNOWN_OPS

```yaml
target_type: cross_cutting
target_code: UNKNOWN_OPS
target_ref: GLOBAL-UNKNOWN
target_name: Unclassified Operations
target_description: 247+ operations without service_code - classify or archive
```

**Goal:** Classify into:
- Vertical service
- Platform general (PLATFORM/AUTH/CONTROLPLANE)
- OR move to legacy/internal with clear tag

---

### 12. RUNTIME_VARS_GLOBAL

```yaml
target_type: cross_cutting
target_code: RUNTIME_VARS
target_ref: GLOBAL-RUNTIME
target_name: Runtime Variables
target_description: Close vars gaps (148 missing default_value, ~70 without service)
```

---

### 13. TRACE_GAPS_GLOBAL

```yaml
target_type: cross_cutting
target_code: TRACE_GAPS
target_ref: GLOBAL-TRACES
target_name: Trace Gaps
target_description: Identify user-facing operations still outside trace or exceptions
```

**Goal:** Close or document exceptions

---

### 14. OAS_GAPS_GLOBAL

```yaml
target_type: cross_cutting
target_code: OAS_GAPS
target_ref: GLOBAL-OAS
target_name: OpenAPI Gaps
target_description: Handle 504 operations without oas_key
```

**Goal:** ADD_TO_OAS or mark NON_HTTP_INTERNAL with clear tag

---

## 📈 Progress Tracking

### Completion Criteria:
```
✅ All services analyzed & executed (10/10)
✅ All surfaces covered (9+ surfaces)
✅ All dashboards documented
✅ All cross-cutting concerns addressed
✅ Platform score: 99.5-100/100
✅ Zero UNKNOWN_OPS remaining
✅ All gaps closed or documented
```

### Current Progress:
```
Services:       9/10 (90%) ✅
Surfaces:       80% (estimated)
Dashboards:     60% (estimated)
Cross-cutting:  40% (estimated)
Overall:        75% complete
```

---

## ⏱️ Time Estimates

### Completed:
- Phase A (Services 1-4): 19 hours ✅

### Remaining:
- Phase B (FIN): 1-2 hours
- Phase C (Surfaces/Dashboards): 4-6 hours
- Phase D (Horizontal pass): 3-5 hours

**Total Remaining:** 8-13 hours  
**Total Project:** 27-32 hours

---

## 🎯 Execution Order (Priority)

### High Priority (Now):
1. ✅ WLT (DONE - 99.3/100)
2. 🎯 **FIN** (Next - 1-2h)

### Medium Priority (Soon):
3. UNKNOWN_OPS classification
4. Main dashboards (DASH-OPS, DASH-SUPPORT, DASH-BI)
5. HR service (if enabled)

### Lower Priority (Later):
6. Individual surfaces refinement
7. Runtime vars global cleanup
8. Trace gaps global closure
9. OAS gaps global resolution

---

## 🏆 Success Criteria

### Platform Level:
- ✅ Platform score: 99.5-100/100
- ✅ All services: 95+/100
- ✅ Zero UNKNOWN_OPS
- ✅ 100% trace coverage
- ✅ 95%+ OpenAPI parity

### Data Quality:
- ✅ Zero duplicates
- ✅ Zero conflicts
- ✅ 100% consistency
- ✅ All gaps documented or closed

### Documentation:
- ✅ All services documented
- ✅ All surfaces cataloged
- ✅ All traces mapped
- ✅ All vars documented

---

## 📝 Notes

### Use with Universal Template:
1. Pick target from this roadmap
2. Fill Target Context Block
3. Apply Universal Analysis Template
4. Execute safe auto-fixes
5. Verify and move to next

### Safety First:
- Always respect invariants
- Create backups
- Execute Low-risk only
- Manual review for High-risk

---

**Roadmap Status:** Active  
**Current Phase:** B (Horizontal Services)  
**Next Target:** FIN Service 🎯  
**Progress:** 75% Complete

