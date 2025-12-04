# HUB_DASH_PARTNER - Partner Management Dashboard

**Hub Code:** HUB_DASH_PARTNER  
**Surface:** DASH-PARTNER  
**Component:** PartnerDashboard.tsx  
**Status:** ✅ ACTIVE

---

## 🔐 CRITICAL: INTERNAL ADMIN DASHBOARD

**⚠️ IMPORTANT CLARIFICATION:**

This is an **INTERNAL ADMINISTRATIVE DASHBOARD** for managing partners.

**✅ This Dashboard Is:**
- For **PLATFORM ADMINS** to manage partners
- For **OPERATIONS TEAMS** to monitor partners
- For **FINANCE TEAMS** to handle partner settlements
- **INTERNAL USE ONLY**

**❌ This Dashboard Is NOT:**
- ❌ Partner Portal (that's cancelled)
- ❌ Partner-facing interface
- ❌ For partners to use directly

**Partners Use:**
- ✅ **APP-PARTNER** (Mobile App) - ONLY partner interface
- ❌ WEB-PARTNER - CANCELLED
- ❌ PARTNER-PORTAL - CANCELLED

---

## 📊 Dashboard Statistics

```
Operations:       146
Screens:          35 (CSV) / 140 (SSOT)
Traces:           107
Primary Services: CONTROLPLANE, DASH-PARTNER, DSH
```

---

## 🎯 Purpose & Functions

### Purpose:
Internal admin tool for managing partners on the platform

### Key Functions:
1. **Partner Directory**
   - List all partners
   - Search and filter partners
   - Partner details and profiles

2. **Partner Approval Workflow**
   - Review partner applications
   - KYC verification
   - Approve/Reject partners
   - Onboarding tracking

3. **Partner Analytics (Admin View)**
   - Partner performance metrics
   - Revenue per partner
   - Order/booking statistics
   - Service quality metrics

4. **Partner Compliance**
   - Document verification
   - License/permit tracking
   - Compliance status
   - Violation tracking

5. **Partner Settlements**
   - Settlement oversight
   - Payment scheduling
   - Transaction history
   - Financial reconciliation

6. **Partner Performance**
   - Rating and reviews
   - Response time metrics
   - Customer satisfaction
   - Performance scoring

---

## 📋 Dashboard Tabs

```
1. Directory
   - Partner list and search
   
2. Approval Queue
   - Pending applications
   - KYC verification
   
3. Analytics
   - Partner performance
   - Revenue metrics
   
4. Compliance & KYC
   - Document verification
   - License tracking
   
5. Settlements
   - Payment oversight
   - Financial reconciliation
```

---

## 🔗 Related Operations

**Primary Services:**
- CONTROLPLANE: Admin operations
- DASH-PARTNER: Partner-specific admin ops
- DSH: Order/store management

**Operations:** 146 total
- Partner CRUD operations
- Approval workflows
- Analytics queries
- Settlement management
- Compliance tracking

---

## 📁 Files

```
dashboards/hub-partner/
├─ HUB_DASH_PARTNER_SCREENS_CATALOG.csv (35 screens)
├─ HUB_DASH_PARTNER_TRACEABILITY.csv (46 traces)
└─ README.md (this file)
```

---

## ⚠️ Guards & Invariants

**Protected:**
- Partner data privacy (masking required)
- Settlement operations (financial invariants apply)
- Approval workflows (audit trail required)

**NOT Affected:**
- Wallet = Ledger invariant (dashboard views only)
- Partner app functionality (separate surface)
- Service APIs (dashboard consumes, not modifies)

---

## 🎯 User Roles

**Who Uses This Dashboard:**
- Platform Admins
- Operations Managers
- Finance Team
- Compliance Officers

**Who Does NOT Use This:**
- ❌ Partners (they use APP-PARTNER)
- ❌ End users
- ❌ External parties

---

## 🔄 Integration Points

**Consumes Operations From:**
- CONTROLPLANE (admin functions)
- DSH (partner stores/orders data)
- WLT (partner wallet data)
- FIN (partner settlements)

**Does NOT Provide:**
- ❌ Partner-facing APIs
- ❌ External partner services

---

**Status:** ✅ ACTIVE - Internal Admin Tool  
**Type:** INTERNAL ONLY  
**Date:** 4 December 2025  
**Hub Section:** Business

