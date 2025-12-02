# Finance Invariants Report — BThwani Platform

**Version:** 1.0.0  
**Last Updated:** 2025-02-17  
**Status:** ACTIVE

## Overview

This document defines and validates financial invariants that must be maintained at all times in the BThwani Platform. These invariants are enforced through code, database constraints, and runtime checks.

---

## Core Invariants

### 1. Wallet = Ledger Balance

**Invariant:** The sum of all wallet balances must equal the sum of all ledger entry balances.

```
sum(wallets.balance) = sum(ledger_entries.balance where account_type = 'wallet')
```

**Enforcement:**
- Database constraint: Check constraint on `wallets` table
- Runtime check: Scheduled job every 5 minutes
- API guard: `G-LEDGER-INVARIANTS` gate

**Validation Query:**
```sql
SELECT 
  (SELECT SUM(balance) FROM wallets WHERE status = 'active') as wallet_total,
  (SELECT SUM(balance) FROM ledger_entries WHERE account_type = 'wallet') as ledger_total,
  (SELECT SUM(balance) FROM wallets WHERE status = 'active') - 
  (SELECT SUM(balance) FROM ledger_entries WHERE account_type = 'wallet') as difference
WHERE ABS(difference) > 0.01;
```

**Alert Threshold:** Any difference > 0.01 YER triggers alert

---

### 2. Double-Entry Accounting

**Invariant:** Every transaction must have equal debits and credits.

```
sum(debit) = sum(credit) for all transactions
```

**Enforcement:**
- Database constraint: Check constraint on `ledger_entries` table
- Application logic: All ledger writes must create balanced entries
- API guard: `G-LEDGER-INVARIANTS` gate

**Validation Query:**
```sql
SELECT 
  transaction_id,
  SUM(debit) as total_debit,
  SUM(credit) as total_credit,
  ABS(SUM(debit) - SUM(credit)) as imbalance
FROM ledger_entries
GROUP BY transaction_id
HAVING ABS(SUM(debit) - SUM(credit)) > 0.01;
```

**Alert Threshold:** Any imbalance > 0.01 YER triggers alert

---

### 3. Escrow Balance

**Invariant:** Sum of held escrow must equal sum of released + refunded escrow.

```
sum(escrow_held) = sum(escrow_released) + sum(escrow_refunded)
```

**Enforcement:**
- Database constraint: Check constraint on `escrow_holds` table
- Runtime check: Scheduled job every 5 minutes
- API guard: `G-LEDGER-INVARIANTS` gate

**Validation Query:**
```sql
SELECT 
  (SELECT SUM(amount) FROM escrow_holds WHERE status = 'held') as held_total,
  (SELECT SUM(amount) FROM escrow_holds WHERE status = 'released') as released_total,
  (SELECT SUM(amount) FROM escrow_holds WHERE status = 'refunded') as refunded_total,
  (SELECT SUM(amount) FROM escrow_holds WHERE status = 'held') - 
  ((SELECT SUM(amount) FROM escrow_holds WHERE status = 'released') + 
   (SELECT SUM(amount) FROM escrow_holds WHERE status = 'refunded')) as difference
WHERE ABS(difference) > 0.01;
```

**Alert Threshold:** Any difference > 0.01 YER triggers alert

---

### 4. Dual-Sign for Financial Operations

**Invariant:** All financial operations above threshold require dual-signature.

**Thresholds:**
- Wallet transfers > 100,000 YER
- Escrow releases > 50,000 YER
- Settlements > 500,000 YER
- Payment intents > 1,000,000 YER

**Enforcement:**
- Application logic: Check in service layer
- API guard: `G-STEPUP-GUARD` + `G-DUAL-SIGN` gates
- Database constraint: `dual_sign_required` flag on transactions

**Validation:**
- All transactions above threshold must have `dual_sign_approved_by` array with 2+ approvers
- All approvers must have `finance_execute` role
- Approval timestamps must be within 5 minutes of each other

---

### 5. Idempotency for Financial POSTs

**Invariant:** All financial POST operations must include `Idempotency-Key` header.

**Enforcement:**
- API middleware: Rejects requests without `Idempotency-Key`
- Database constraint: Unique constraint on `(idempotency_key, user_id)`
- TTL: 24 hours (defined in `VAR_IDEMPOTENCY_TTL_HOURS`)

**Covered Operations:**
- `POST /api/wlt/intents` (Payment Intent creation)
- `POST /api/wlt/wallet/transfer` (Wallet transfers)
- `POST /api/arb/escrow/hold` (Escrow holds)
- `POST /api/arb/escrow/release` (Escrow releases)
- `POST /api/dls/orders` (Order creation with payment)

**Validation:**
- All POST requests to financial endpoints must include `Idempotency-Key` header
- Duplicate requests with same key return cached response
- Keys expire after 24 hours

---

### 6. Webhook HMAC ≤ 300s

**Invariant:** All webhook signatures must be validated within 300 seconds of timestamp.

**Enforcement:**
- Webhook handler: Validates `X-Bthwani-Signature` header
- Timestamp validation: `abs(current_time - timestamp) <= 300`
- HMAC algorithm: `HMAC-SHA256`
- Secret rotation: Every 90 days (defined in `WEBHOOK_REGISTRY.json`)

**Validation:**
- All incoming webhooks must include `X-Bthwani-Signature` header
- Signature format: `t=<timestamp>,v1=<signature>`
- Timestamp must be within 300 seconds of current time
- Signature must match computed HMAC-SHA256

---

### 7. Chart of Accounts (CoA)

**Invariant:** All ledger entries must reference valid Chart of Accounts codes.

**Account Ranges:**
- `1xxx`: Assets
- `2xxx`: Liabilities
- `3xxx`: Equity
- `4xxx`: Revenue
- `5xxx`: Expenses
- `6xxx`: Contra accounts

**Enforcement:**
- Database constraint: Foreign key to `chart_of_accounts` table
- Application logic: Validates account code format and range
- API guard: `G-LEDGER-INVARIANTS` gate

**Validation Query:**
```sql
SELECT 
  le.id,
  le.account_code,
  le.debit,
  le.credit
FROM ledger_entries le
LEFT JOIN chart_of_accounts coa ON le.account_code = coa.code
WHERE coa.code IS NULL;
```

**Alert Threshold:** Any entry with invalid account code triggers alert

---

## Validation Schedule

| Check | Frequency | Owner |
|-------|-----------|-------|
| Wallet = Ledger | Every 5 minutes | Finance Team |
| Double-Entry | Real-time (on write) | Finance Team |
| Escrow Balance | Every 5 minutes | Finance Team |
| Dual-Sign | Real-time (on write) | Finance Team |
| Idempotency | Real-time (on request) | Platform Guild |
| Webhook HMAC | Real-time (on webhook) | Platform Guild |
| CoA Validation | Real-time (on write) | Finance Team |

---

## Alerting

All invariant violations trigger:
1. **Immediate Alert:** Sent to Finance Team and Security Team
2. **Log Entry:** Written to `finance_invariants_audit` table
3. **Blocking:** If critical, blocks further financial operations until resolved

**Alert Channels:**
- Email: `finance-alerts@bthwani.com`
- Slack: `#finance-alerts`
- PagerDuty: `finance-critical` escalation policy

---

## Reconciliation Reports

### Daily Reconciliation
- Generated at 00:00 UTC
- Compares wallet balances vs ledger totals
- Compares escrow held vs released/refunded
- Validates all account codes

### Monthly Reconciliation
- Generated on 1st of each month
- Full audit trail of all financial transactions
- Validation of all invariants
- Report sent to Finance Team and Audit Committee

---

## Testing

All invariants are tested in:
- Unit tests: `services/srv-wlt/src/**/*.spec.ts`
- Integration tests: `test/integration/finance-invariants.spec.ts`
- E2E tests: `test/e2e/finance-invariants.e2e-spec.ts`

**Test Coverage:** ≥95% for all invariant checks

---

## Related Documents

- `WEBHOOK_REGISTRY.json` — Webhook security configuration
- `RBAC_MATRIX.csv` — Dual-sign role requirements
- `RUNTIME_VARS_CATALOG.csv` — Financial thresholds and TTLs
- `DATA_CONTRACTS.md` — Financial table schemas and retention

