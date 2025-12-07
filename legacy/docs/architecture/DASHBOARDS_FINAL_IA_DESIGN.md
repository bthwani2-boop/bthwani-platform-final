# 🏗️ Dashboards Final IA Design - Official Architecture

**Date:** 4 December 2025  
**Status:** 🎯 EVIDENCE-BASED DESIGN  
**Scope:** Main Admin Shell + All Dashboard Hubs  
**Decision Authority:** Complete redesign based on code reality

---

## 📊 CURRENT STATE ANALYSIS (Evidence from 3 Sources)

### Source 1: Code Reality (17 Components)
```
✅ admin, data, developer, finance, fleet, hr, marketing,
✅ observability, ops, partner, platform, products, 
✅ repository, security, services, ssot, support
```

### Source 2: CSV Files (16 Hubs)
```
✅ HUB_DASH_ADMIN, HUB_DASH_BI, HUB_DASH_DATA, HUB_DASH_FINANCE,
✅ HUB_DASH_FLEET, HUB_DASH_GOV_PLATFORM, HUB_DASH_HR,
✅ HUB_DASH_MARKETING, HUB_DASH_OBSERVABILITY, HUB_DASH_OPS,
✅ HUB_DASH_PARTNER, HUB_DASH_PLATFORM, HUB_DASH_PRODUCTS,
✅ HUB_DASH_SERVICES, HUB_DASH_SUPPORT_AND_CRM, HUB_DASH_TECH_XP
```

### Source 3: SSOT Surfaces (13 Active)
```
✅ DASH-ADMIN, DASH-BI, DASH-FIN, DASH-FLEET, DASH-GOV-PLATFORM,
✅ DASH-HR, DASH-MKT, DASH-OPS, DASH-PARTNER, DASH-PRODUCTS,
✅ DASH-SERVICES, DASH-SUPPORT, DASH-TECH-XP
```

---

## 🔍 CONFLICTS & NAMING ISSUES IDENTIFIED

### 1. Data vs BI Duplication:
```
Code: "data" component (DataDashboard.tsx)
CSV:  HUB_DASH_DATA (3 screens) + HUB_DASH_BI (81 screens)
SSOT: DASH-BI (59 ops, 40 screens)
```
**Issue:** Overlap between Data and BI hubs  
**Decision:** MERGE into single "HUB_DASH_DATA_BI"

### 2. Platform vs Gov Platform Confusion:
```
Code: "platform" (PlatformDashboard.tsx - composite hub)
CSV:  HUB_DASH_PLATFORM (0 screens) + HUB_DASH_GOV_PLATFORM (21 screens)
SSOT: DASH-GOV-PLATFORM (31 ops, 21 screens)
```
**Issue:** "Platform" used as composite container AND as separate hub  
**Decision:** PLATFORM = Governance/Platform hub (single entity)

### 3. Developer vs TECH_XP Mismatch:
```
Code: "developer" (DeveloperDashboard.tsx)
CSV:  HUB_DASH_TECH_XP
SSOT: DASH-TECH-XP (23 ops, 18 screens)
```
**Issue:** Different names for same hub  
**Decision:** Standardize on "HUB_DASH_TECH_XP" (Tech/Developer hub)

### 4. Missing CSV for 3 Code Hubs:
```
Code: repository, security, ssot
CSV:  NOT FOUND
SSOT: Not separate surfaces
```
**Issue:** Code exists but no CSV files  
**Decision:** These are SUB-HUBS inside PLATFORM composite hub

### 5. Finance Surfaces Split:
```
Code: finance (FinanceDashboard.tsx)
CSV:  HUB_DASH_FINANCE
SSOT: DASH-FIN (25 ops) + DASH-ADMIN (154 ops with WLT/FIN)
```
**Issue:** Financial ops distributed  
**Decision:** FINANCE hub remains, aggregates from multiple sources

### 6. Partner Portal Confusion (CRITICAL):
```
Current State:
- DASH-PARTNER in SSOT: 146 ops (INTERNAL admin dashboard)
- APP-PARTNER: Partner mobile app (EXTERNAL)
- WEB-PARTNER: CANCELLED ✅
```
**Decision:** ✅ DASH-PARTNER = Internal admin hub for partner management (confirmed)

---

## 🏗️ FINAL IA DESIGN - Main Admin Shell + Hubs

### Main Admin Shell (Dashboard Home)

**Purpose:** Central entry point for all administrative functions  
**Layout:** Sidebar navigation + Header + Content area  
**Components:**
- Authentication & RBAC
- Hub switcher/navigation
- Global search
- Notifications/alerts
- User preferences

**Main Sections (Sidebar Groups):**

```
1. 🏢 GOVERNANCE & PLATFORM
   ├─ Platform/Gov (composite: platform + gov + security + ssot + repository)
   
2. ⚙️ OPERATIONS
   ├─ Operations (OPS)
   ├─ Fleet Management
   ├─ Services Registry
   ├─ Support & CRM
   
3. 💼 BUSINESS
   ├─ Finance & Ledger
   ├─ Human Resources
   ├─ Partner Management (INTERNAL)
   ├─ Products & Catalog
   ├─ Marketing
   
4. 📊 DATA & TECHNOLOGY
   ├─ Data & BI (merged)
   ├─ Tech/Developer
   ├─ Observability
   
5. 🔧 ADMIN TOOLS
   ├─ Admin Console
```

---

## 📋 OFFICIAL HUB REGISTRY (14 Final Hubs)

### 1. HUB_DASH_ADMIN (Admin Console)
**Code:** `admin/AdminDashboard.tsx`  
**Surface:** `DASH-ADMIN`  
**Purpose:** System administration, configs, audit  
**Operations:** 154 ops  
**Screens:** 149 (CSV) / 1 (SSOT) ← needs reconciliation  
**Services:** CONTROLPLANE, WLT, KWD

### 2. HUB_DASH_OPS (Operations Hub)
**Code:** `ops/OpsDashboard.tsx`  
**Surface:** `DASH-OPS`  
**Purpose:** Live operations, orders, fleet coordination  
**Operations:** 1 op (low - mostly widgets)  
**Screens:** 18 (CSV) / 13 (SSOT)  
**Services:** CONTROLPLANE

**Tabs:**
- Live Operations
- Orders Overview
- Fleet Status
- Service Health

### 3. HUB_DASH_FINANCE (Finance & Ledger)
**Code:** `finance/FinanceDashboard.tsx`  
**Surface:** `DASH-FIN` + `DASH-ADMIN` (financial ops)  
**Purpose:** Wallet, ledger, settlements, COD, reconciliation  
**Operations:** 25 (DASH-FIN) + ~50 financial in DASH-ADMIN  
**Screens:** 58 (CSV)  
**Services:** FIN, WLT, DSH (COD)

**Tabs:**
- Finance Overview
- Ledger & Journal
- Settlements & Payouts
- COD Management
- Reconciliation

### 4. HUB_DASH_FLEET (Fleet Management)
**Code:** `fleet/FleetDashboard.tsx`  
**Surface:** `DASH-FLEET`  
**Purpose:** Vehicle/captain fleet operations  
**Operations:** 24 ops  
**Screens:** 0 (CSV) / 2 (SSOT) ← needs screens  
**Services:** DSH

### 5. HUB_DASH_HR (Human Resources)
**Code:** `hr/HRDashboard.tsx`  
**Surface:** `DASH-HR`  
**Purpose:** HRMS, payroll, attendance, performance  
**Operations:** 14 ops  
**Screens:** 46 (CSV matches)  
**Services:** HR

**Tabs:**
- Employee Directory
- Attendance
- Payroll
- Performance Reviews
- Leave Management

### 6. HUB_DASH_PARTNER (Partner Management - INTERNAL)
**Code:** `partner/PartnerDashboard.tsx`  
**Surface:** `DASH-PARTNER`  
**Purpose:** 🔐 INTERNAL admin tool for managing partners  
**Operations:** 146 ops  
**Screens:** 35 (CSV) / 140 (SSOT) ← needs reconciliation  
**Services:** CONTROLPLANE, DASH-PARTNER, DSH

**CRITICAL NOTE:**
- ✅ This is an INTERNAL admin dashboard
- ✅ NOT partner-facing (partners use APP-PARTNER)
- ✅ For admin to manage/approve/monitor partners

**Tabs:**
- Partners Directory
- Approval Queue
- Partner Analytics
- Partner Performance
- Compliance & KYC

### 7. HUB_DASH_MARKETING (Marketing & Campaigns)
**Code:** `marketing/MarketingDashboard.tsx`  
**Surface:** `DASH-MKT`  
**Purpose:** Campaigns, promotions, experiments  
**Operations:** 9 ops  
**Screens:** 25 (CSV matches)  
**Services:** CONTROLPLANE

### 8. HUB_DASH_DATA_BI (Data & Analytics) - MERGED
**Code:** `data/DataDashboard.tsx`  
**CSV:** HUB_DASH_DATA + HUB_DASH_BI (merged)  
**Surface:** `DASH-BI`  
**Purpose:** BI, analytics, reports, data governance  
**Operations:** 59 ops  
**Screens:** 3 (DATA) + 81 (BI) = 84 total  
**Services:** CONTROLPLANE

**Decision:** Merge DATA and BI into single hub (overlapping purpose)

**Tabs:**
- Business Intelligence
- Reports & Exports
- Data Entities
- Data Governance
- Queries & Analysis

### 9. HUB_DASH_TECH_XP (Tech/Developer Experience)
**Code:** `developer/DeveloperDashboard.tsx`  
**CSV:** HUB_DASH_TECH_XP  
**Surface:** `DASH-TECH-XP`  
**Purpose:** API specs, developer tools, tech docs  
**Operations:** 23 ops  
**Screens:** 18 (CSV matches)  
**Services:** CONTROLPLANE

**Name Decision:** Use "TECH_XP" (Technical Experience) as official name

### 10. HUB_DASH_PRODUCTS (Products & Catalog)
**Code:** `products/ProductsDashboard.tsx`  
**Surface:** `DASH-PRODUCTS`  
**Purpose:** Product catalog, inventory oversight  
**Operations:** 26 ops  
**Screens:** 0 (CSV) ← needs screens  
**Services:** CONTROLPLANE

### 11. HUB_DASH_SERVICES (Services Registry)
**Code:** `services/ServicesDashboard.tsx`  
**Surface:** `DASH-SERVICES`  
**Purpose:** Service registry, health, config  
**Operations:** 56 ops  
**Screens:** 83 (CSV) / 0 (SSOT) ← needs reconciliation  
**Services:** CONTROLPLANE, WLT

### 12. HUB_DASH_SUPPORT_CRM (Support & CRM)
**Code:** `support/SupportDashboard.tsx`  
**CSV:** HUB_DASH_SUPPORT_AND_CRM  
**Surface:** `DASH-SUPPORT`  
**Purpose:** Tickets, disputes, customer support  
**Operations:** 10 ops  
**Screens:** 44 (CSV) / 1 (SSOT) ← needs reconciliation  
**Services:** ARB, KWD, SND

### 13. HUB_DASH_PLATFORM_GOV (Platform & Governance) - COMPOSITE
**Code:** `platform/PlatformDashboard.tsx` (composite container)  
**CSV:** HUB_DASH_PLATFORM + HUB_DASH_GOV_PLATFORM  
**Surface:** `DASH-GOV-PLATFORM`  
**Purpose:** Platform governance, policies, SSOT, security  
**Operations:** 31 ops  
**Screens:** 21 (GOV_PLATFORM)  
**Services:** CONTROLPLANE

**Sub-Hubs (Inside Platform composite):**
- Security (security/SecurityDashboard.tsx)
- SSOT (ssot/SSOTDashboard.tsx)
- Repository (repository/RepositoryDashboard.tsx)
- Admin tools (admin/AdminDashboard.tsx)
- Observability (observability/ObservabilityDashboard.tsx)
- Developer (developer/DeveloperDashboard.tsx)

**Decision:** Platform is a COMPOSITE hub containing governance sub-hubs

### 14. HUB_DASH_OBSERVABILITY (Monitoring & Observability)
**Code:** `observability/ObservabilityDashboard.tsx`  
**CSV:** HUB_DASH_OBSERVABILITY (0 screens)  
**Purpose:** System monitoring, health, metrics  
**Operations:** TBD  
**Services:** CONTROLPLANE

**Note:** Sub-hub inside Platform composite

---

## 🎯 FINAL HUB STRUCTURE (14 Main Hubs)

### Independent Hubs (9):
```
1.  OPS (Operations)
2.  FINANCE (Finance & Ledger)
3.  FLEET (Fleet Management)
4.  HR (Human Resources)
5.  PARTNER (Partner Management - INTERNAL)
6.  MARKETING (Marketing & Campaigns)
7.  DATA_BI (Data & Analytics - merged)
8.  TECH_XP (Technical Experience)
9.  PRODUCTS (Products & Catalog)
10. SERVICES (Services Registry)
11. SUPPORT_CRM (Support & CRM)
```

### Composite Hub (1):
```
12. PLATFORM_GOV (Platform & Governance)
    ├─ Security
    ├─ SSOT
    ├─ Repository
    ├─ Admin Tools
    ├─ Observability
    └─ Developer Tools
```

### Special Hub (1):
```
13. ADMIN (Admin Console)
    - System-level administration
    - Config management
    - Audit trails
```

---

## 🔧 NAMING STANDARDIZATION (Official)

### Standard Pattern:
```
Code Component:     {name}Dashboard.tsx (lowercase)
CSV Files:          HUB_DASH_{NAME} (uppercase with underscores)
SSOT Surface:       DASH-{NAME} (uppercase with hyphens)
Hook:               use{Name} (PascalCase)
```

### Official Naming Table:

| Code Name | CSV Name | SSOT Surface | Official Display Name |
|-----------|----------|--------------|----------------------|
| admin | HUB_DASH_ADMIN | DASH-ADMIN | Admin Console |
| ops | HUB_DASH_OPS | DASH-OPS | Operations |
| finance | HUB_DASH_FINANCE | DASH-FIN | Finance & Ledger |
| fleet | HUB_DASH_FLEET | DASH-FLEET | Fleet Management |
| hr | HUB_DASH_HR | DASH-HR | Human Resources |
| partner | HUB_DASH_PARTNER | DASH-PARTNER | Partner Management |
| marketing | HUB_DASH_MARKETING | DASH-MKT | Marketing |
| data | HUB_DASH_DATA_BI | DASH-BI | Data & Analytics |
| developer | HUB_DASH_TECH_XP | DASH-TECH-XP | Tech/Developer |
| products | HUB_DASH_PRODUCTS | DASH-PRODUCTS | Products |
| services | HUB_DASH_SERVICES | DASH-SERVICES | Services |
| support | HUB_DASH_SUPPORT_CRM | DASH-SUPPORT | Support & CRM |
| platform | HUB_DASH_PLATFORM_GOV | DASH-GOV-PLATFORM | Platform & Governance |
| security | (sub-hub) | (merged into PLATFORM) | Security |
| ssot | (sub-hub) | (merged into PLATFORM) | SSOT |
| repository | (sub-hub) | (merged into PLATFORM) | Repository |
| observability | (sub-hub) | (merged into PLATFORM) | Observability |

---

## 📊 MAIN SHELL NAVIGATION (Sidebar Structure)

```
┌─ MAIN DASHBOARD SHELL
│
├─ 🏢 GOVERNANCE & PLATFORM
│  └─ Platform & Governance (composite)
│     ├─ Security
│     ├─ SSOT Registry
│     ├─ Repository
│     ├─ Admin Tools
│     ├─ Observability
│     └─ Developer
│
├─ ⚙️ OPERATIONS
│  ├─ Operations Hub
│  ├─ Fleet Management
│  ├─ Services Registry
│  └─ Support & CRM
│
├─ 💼 BUSINESS
│  ├─ Finance & Ledger
│  ├─ Human Resources
│  ├─ Partner Management (INTERNAL)
│  ├─ Products & Catalog
│  └─ Marketing
│
├─ 📊 DATA & INSIGHTS
│  ├─ Data & BI (merged)
│  └─ Tech/Developer
│
└─ 🔧 SYSTEM
   └─ Admin Console
```

---

## ⚠️ PARTNER HUB - CRITICAL CLARIFICATION

### Official Definition:

**HUB_DASH_PARTNER (Partner Management Dashboard)**
```
Type:       INTERNAL ADMIN DASHBOARD
Purpose:    For ADMINS to manage partners
Users:      Admin, Operations, Finance teams
NOT FOR:    Partners themselves

Functions:
- Partner directory and search
- Partner approval/rejection workflow
- Partner KYC verification
- Partner analytics (admin view)
- Partner compliance monitoring
- Partner settlement oversight
- Partner performance tracking
```

**Partners Use (EXTERNAL):**
```
✅ APP-PARTNER (Mobile App) - ONLY partner interface
❌ WEB-PARTNER - CANCELLED
❌ PARTNER-PORTAL - CANCELLED
```

**Rule:** Never call DASH-PARTNER "Partner Portal" - it's "Partner Management Dashboard" (internal admin tool)

---

## 🔄 RECONCILIATION NEEDED

### High Priority:

1. **DASH-ADMIN Screens Mismatch:**
   - CSV: 149 screens
   - SSOT: 1 screen
   - **Action:** Reconcile - likely CSV is more complete

2. **DASH-PARTNER Screens Mismatch:**
   - CSV: 35 screens
   - SSOT: 140 screens
   - **Action:** Reconcile - SSOT seems more complete

3. **DASH-SERVICES Screens Mismatch:**
   - CSV: 83 screens
   - SSOT: 0 screens
   - **Action:** Add screens to SSOT

4. **DASH-SUPPORT Screens Mismatch:**
   - CSV: 44 screens
   - SSOT: 1 screen
   - **Action:** Reconcile

### Medium Priority:

5. **Data/BI Merge:**
   - Combine HUB_DASH_DATA + HUB_DASH_BI
   - Update code component to reflect merge

6. **TECH_XP Naming:**
   - Standardize "developer" → "tech-xp" or vice versa

7. **Missing CSV files:**
   - Create for: repository, security, ssot (if they remain separate)
   - OR document as sub-hubs inside Platform

---

## 📁 PROPOSED FILE STRUCTURE

```
dashboards/
├─ hub-admin/
│  ├─ HUB_DASH_ADMIN_SCREENS_CATALOG.csv
│  ├─ HUB_DASH_ADMIN_TRACEABILITY.csv
│  └─ README.md
├─ hub-ops/
├─ hub-finance/
├─ hub-fleet/
├─ hub-hr/
├─ hub-partner/
├─ hub-marketing/
├─ hub-data-bi/ (merged)
├─ hub-tech-xp/
├─ hub-products/
├─ hub-services/
├─ hub-support-crm/
├─ hub-platform-gov/ (composite)
│  ├─ sub-security/
│  ├─ sub-ssot/
│  ├─ sub-repository/
│  └─ sub-observability/
└─ DASHBOARDS_IA_MAP.json (master IA file)
```

---

## ✅ INVARIANTS & GUARDS (Dashboards Scope)

**Must NOT Change:**
- ❌ API behavior of services (DSH, AMN, KNZ, etc.)
- ❌ Financial invariants (Wallet=Ledger, Dual-Sign, Idempotency)
- ❌ Existing screen_id, surface_id, op_uid in Master tables
- ❌ var_key in Runtime Vars

**Safe to Change (Dashboards only):**
- ✅ Dashboard component organization
- ✅ Hub naming standardization (code ↔ CSV ↔ SSOT)
- ✅ Screen cataloging and reconciliation
- ✅ Trace completion for dashboard ops
- ✅ README/documentation
- ✅ IA mapping files

---

**Status:** 🎯 IA DESIGN COMPLETE - READY FOR WORKLIST  
**Next:** Generate detailed worklist for implementation  
**Date:** 4 December 2025

