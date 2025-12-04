# Dashboards - BThwani Platform Admin

**Version:** 1.0.0  
**Last Updated:** 4 December 2025  
**Purpose:** Official dashboard hubs documentation

---

## 🏗️ Architecture Overview

### Main Admin Shell
Central administrative platform providing access to all dashboard hubs.

**Layout:**
- Sidebar navigation (grouped by section)
- Header with user info & preferences
- Content area for active hub
- RBAC-controlled access

---

## 📊 Dashboard Hubs (13 Main + 4 Sub)

### 🏢 Governance & Platform (1 Hub)

#### Platform & Governance (Composite)
**Hub:** `HUB_DASH_PLATFORM_GOV`  
**Surface:** `DASH-GOV-PLATFORM`  
**Component:** `PlatformDashboard.tsx`

**Sub-Hubs:**
- Security
- SSOT Registry
- Repository
- Observability

---

### ⚙️ Operations (4 Hubs)

#### 1. Operations Hub
**Hub:** `HUB_DASH_OPS`  
**Surface:** `DASH-OPS`  
**Ops:** 1 | **Screens:** 13-18

#### 2. Fleet Management
**Hub:** `HUB_DASH_FLEET`  
**Surface:** `DASH-FLEET`  
**Ops:** 24 | **Screens:** 2

#### 3. Services Registry
**Hub:** `HUB_DASH_SERVICES`  
**Surface:** `DASH-SERVICES`  
**Ops:** 56 | **Screens:** 83

#### 4. Support & CRM
**Hub:** `HUB_DASH_SUPPORT_CRM`  
**Surface:** `DASH-SUPPORT`  
**Ops:** 10 | **Screens:** 44

---

### 💼 Business (5 Hubs)

#### 1. Finance & Ledger ⚠️
**Hub:** `HUB_DASH_FINANCE`  
**Surface:** `DASH-FIN`  
**Ops:** 25+ | **Screens:** 58  
**Services:** FIN, WLT, DSH

**Invariants:**
- Wallet = Ledger
- Dual-Sign required
- Idempotency-Key mandatory

#### 2. Human Resources
**Hub:** `HUB_DASH_HR`  
**Surface:** `DASH-HR`  
**Ops:** 14 | **Screens:** 46

#### 3. Partner Management 🔐
**Hub:** `HUB_DASH_PARTNER`  
**Surface:** `DASH-PARTNER`  
**Ops:** 146 | **Screens:** 35-140

**CRITICAL:**
- ✅ INTERNAL admin dashboard
- ✅ For admins to manage partners
- ❌ NOT partner-facing
- Partners use: **APP-PARTNER** (mobile app)

#### 4. Products & Catalog
**Hub:** `HUB_DASH_PRODUCTS`  
**Surface:** `DASH-PRODUCTS`  
**Ops:** 26

#### 5. Marketing
**Hub:** `HUB_DASH_MARKETING`  
**Surface:** `DASH-MKT`  
**Ops:** 9 | **Screens:** 25

---

### 📊 Data & Technology (2 Hubs)

#### 1. Data & Analytics
**Hub:** `HUB_DASH_DATA_BI`  
**Surface:** `DASH-BI`  
**Ops:** 59 | **Screens:** 84  
**Note:** Merged Data + BI hubs

#### 2. Tech/Developer Experience
**Hub:** `HUB_DASH_TECH_XP`  
**Surface:** `DASH-TECH-XP`  
**Ops:** 23 | **Screens:** 18

---

### 🔧 System (1 Hub)

#### Admin Console
**Hub:** `HUB_DASH_ADMIN`  
**Surface:** `DASH-ADMIN`  
**Ops:** 154 | **Screens:** 149

---

## 📁 File Structure

```
dashboards/
├─ DASHBOARDS_IA_MAP.json (master IA)
├─ README.md (this file)
│
├─ hub-admin/
│  ├─ HUB_DASH_ADMIN_SCREENS_CATALOG.csv
│  ├─ HUB_DASH_ADMIN_TRACEABILITY.csv
│  └─ README.md
│
├─ hub-ops/
├─ hub-finance/
├─ hub-fleet/
├─ hub-hr/
├─ hub-partner/
├─ hub-marketing/
├─ hub-data-bi/
├─ hub-tech-xp/
├─ hub-products/
├─ hub-services/
├─ hub-support-crm/
│
└─ hub-platform-gov/ (composite)
   ├─ sub-security/
   ├─ sub-ssot/
   ├─ sub-repository/
   └─ sub-observability/
```

---

## 🎯 Naming Standards

### Pattern:
```
Code:     {lowercase}Dashboard.tsx
CSV:      HUB_DASH_{UPPERCASE}
Surface:  DASH-{UPPERCASE-HYPHEN}
Hook:     use{PascalCase}
```

### Examples:
```
Hub:      Partner Management
Code:     partner/PartnerDashboard.tsx
CSV:      HUB_DASH_PARTNER
Surface:  DASH-PARTNER
Hook:     usePartner
```

---

## ⚠️ Critical Rules

### Partner Hub:
✅ DASH-PARTNER = Internal admin dashboard  
❌ NOT "Partner Portal"  
❌ NOT partner-facing  
✅ Partners use APP-PARTNER mobile app

### Financial Hub:
⚠️ Must respect invariants:
- Wallet = Ledger
- Dual-Sign for transfers
- Idempotency-Key on POSTs

### Platform Hub:
ℹ️ Composite hub containing:
- Security, SSOT, Repository, Observability

---

**Status:** ✅ OFFICIAL ARCHITECTURE  
**Version:** 1.0.0  
**Date:** 4 December 2025
