# HUB_DASH_FINANCE - Finance & Ledger Dashboard

**Hub Code:** HUB_DASH_FINANCE  
**Surface:** DASH-FIN  
**Component:** FinanceDashboard.tsx  
**Status:** ✅ ACTIVE

---

## ⚠️ CRITICAL: FINANCIAL HUB WITH INVARIANTS

**Financial Invariants (MUST RESPECT):**
```
✅ Wallet = Ledger (internal ledger integrity)
✅ Dual-Sign required for bank transfers
✅ Idempotency-Key mandatory on financial POSTs
✅ No secrets in code (PLACEHOLDER only)
✅ Webhook HMAC with ≤300s replay window
```

---

## 📊 Dashboard Statistics

```
Operations:       25 (DASH-FIN) + ~50 (financial in DASH-ADMIN)
Screens:          58
Traces:           149
Primary Services: FIN, WLT
Secondary:        DSH (COD management)
```

---

## 🎯 Purpose & Functions

### Purpose:
Unified financial management for the entire platform

### Key Functions:
1. **Ledger Management**
   - Journal entries
   - Account balances
   - Transaction history
   - Ledger reconciliation

2. **Settlements & Payouts**
   - Partner settlements
   - Captain payouts
   - Bank transfers (dual-sign)
   - Settlement batches

3. **COD Management**
   - Cash collection tracking
   - COD reconciliation
   - Captain cash accountability

4. **Wallet Operations**
   - User wallets overview
   - Partner wallets
   - Captain wallets
   - Wallet adjustments

5. **Reconciliation**
   - Bank reconciliation
   - Platform reconciliation
   - Dispute resolution

---

## 📋 Dashboard Tabs

```
1. Overview
   - Financial summary
   - Key metrics
   
2. Ledger & Journal
   - Journal entries
   - Account balances
   
3. Settlements & Payouts
   - Partner settlements
   - Captain payouts
   - Bank transfers ⚠️
   
4. COD Management
   - Cash collection
   - COD reconciliation
   
5. Reconciliation
   - Bank reconciliation
   - Platform reconciliation
```

---

## 🔗 Related Services

**Primary:**
- **FIN:** Unified finance service
- **WLT:** Wallet/Ledger core

**Secondary:**
- **DSH:** COD management (delivery COD)
- **AMN:** Trip payments
- **KNZ:** Marketplace payments

---

## ⚠️ Guards & Invariants (CRITICAL)

### Financial Integrity:
```
✅ Wallet = Ledger (always equal)
✅ Every debit has a credit
✅ Audit trail for all transactions
✅ Immutable journal entries
```

### Security:
```
✅ Dual-signature for bank transfers
✅ Step-up auth for sensitive ops
✅ HMAC validation on webhooks
✅ Idempotency-Key on POSTs
```

### Privacy:
```
✅ Account masking where needed
✅ PII protection
✅ Access logging
```

---

## 🚫 PROHIBITED Actions

**Dashboard Can View/Monitor Only:**
- ❌ Cannot modify Ledger directly (use FIN/WLT APIs)
- ❌ Cannot bypass Dual-Sign requirement
- ❌ Cannot skip Idempotency validation
- ❌ Cannot expose secrets
- ❌ Cannot modify wallet balances directly

**All Actions Go Through:**
- ✅ FIN service APIs (with invariants)
- ✅ WLT service APIs (with validations)
- ✅ Proper audit trail

---

## 📁 Files

```
dashboards/hub-finance/
├─ HUB_DASH_FINANCE_SCREENS_CATALOG.csv (58 screens)
├─ HUB_DASH_FINANCE_TRACEABILITY.csv (149 traces)
└─ README.md (this file)
```

---

**Status:** ✅ ACTIVE - Financial Dashboard  
**Type:** CRITICAL FINANCIAL HUB  
**Invariants:** PROTECTED  
**Date:** 4 December 2025

