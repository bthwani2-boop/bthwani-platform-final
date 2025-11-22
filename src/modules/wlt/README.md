# WLT Module (Wallet & Ledger)

Unified Wallet & Ledger service for all BThwani platform financial operations.

**Status:** ✅ **100% OpenAPI Parity** | 🟢 **READY**

---

## Overview

WLT (Wallet & Ledger) is the core financial service providing:
- ✅ Double-entry ledger system with Wallet=Ledger invariants
- ✅ Internal wallet accounts (user/partner/captain/service/channel)
- ✅ Payment intent management for DSH/ARB/AMN orders
- ✅ Hold/Escrow management for ARB/DSH/AMN
- ✅ Payment provider orchestration (kuraimi_epay, cards)
- ✅ Settlement batching with dual-sign approvals
- ✅ Partner subscriptions (Free, Pro, Pro+)
- ✅ COD policy enforcement
- ✅ Runtime configuration (VARs) with scoped precedence
- ✅ Privacy-preserving exports with OPA guards
- ✅ Immutable audit trail

---

## Architecture

### Entities (10)

- **AccountEntity**: Wallet accounts with types, statuses, limits
- **PaymentIntentEntity**: Payment intents for upstream orders with status tracking
- **SubscriptionEntity**: Partner subscriptions with plans and billing cycles
- **SubscriptionInvoiceEntity**: Subscription invoices with payment tracking
- **JournalEntryEntity**: Double-entry ledger entries (debit/credit)
- **HoldEntity**: Escrow holds linked to external refs
- **SettlementBatchEntity**: Settlement batches with dual-sign tracking
- **IdempotencyEntity**: Idempotency keys (TTL 24h)
- **RuntimeConfigEntity**: Runtime VARs with scopes (Zone>City>Service>Global)
- **AuditLogEntity**: Immutable audit trail

### Services (18)

#### Core Services
- **AccountService**: Account management (create/update/status, getOrCreateAccount)
- **PaymentIntentService**: Payment intent lifecycle (create, get, confirm, capture-adjust)
- **SubscriptionService**: Subscription management (status, plans, checkout)
- **SubscriptionBillingService**: Subscription billing and invoice generation
- **LedgerEngine**: Double-entry rules, Wallet=Ledger invariants
- **TransferService**: Internal transfers between accounts
- **HoldService**: Create/release/capture escrow holds
- **BalanceService**: Balance computation, cursor-paginated statements
- **SettlementService**: Batch creation, dual-sign, export generation

#### Integration Services
- **ProvidersService**: Payment provider orchestration (kuraimi_epay, cards)
- **ReconciliationService**: Provider statement import, mismatch detection
- **CodPolicyService**: COD limits, exposure windows, guard violations
- **CoaMappingService**: Chart of Accounts (CoA) mapping

#### Infrastructure Services
- **ConfigService**: Runtime VARs with preview/publish/rollback
- **ExportService**: Finance/HR exports with privacy levels
- **AuditLoggerService**: Immutable append-only audit logs
- **MetricsAdapterService**: Exposure, settlement delays, provider failures
- **IdempotencyService**: Deduplicate mutating operations (TTL 24h)
- **OpaGuardService**: Export privacy, Step-Up enforcement

### Controllers (10)

All controllers are fully aligned with OpenAPI specification with matching operation IDs, tags, and response schemas.

- **WltPaymentIntentsController**: Payment intents API (`/api/wlt/intents/*`)
- **WltAccountsController**: Accounts API (`/wallet/accounts/*`)
- **WltPaymentsController**: Payments API (`/wallet/*`, `/pay/*`)
- **WltSettlementsController**: Settlements API (`/wallet/settlements/*`)
- **WltPartnersController**: Partner finance API (`/wallet/partner/*`)
- **WltSubscriptionsController**: Subscriptions API (`/subscriptions/*`)
- **WltCodController**: COD API (`/wallet/cod/*`)
- **WltConfigController**: Config API (`/wallet/admin/config/*`)
- **WltExportsController**: Export API (`/wallet/exports/*`)
- **WltSupportController**: Support API (`/wallet/support/*`)

---

## API Endpoints (30 endpoints)

### Payment Intents (5)
- `POST /api/wlt/intents` → `wlt_intents_create` - Create payment intent
- `GET /api/wlt/intents/{intent_id}` → `wlt_intents_get` - Get payment intent
- `POST /api/wlt/intents/{intent_id}/confirm` → `wlt_intents_confirm` - Confirm payment intent
- `POST /api/wlt/intents/{intent_id}/capture-adjust` → `wlt_capture_adjust` - Adjust capture amount
- `POST /api/wlt/inbound/refunds` → `wlt_refunds_inbound` - Refund webhook

### Accounts (2)
- `GET /wallet/accounts/{account_id}/balance` → `wlt_accounts_balance` - Get account balance
- `GET /wallet/accounts/{account_id}/transactions` → `wlt_accounts_transactions` - List transactions

### Transfers & Holds (3)
- `POST /wallet/transfers` → `wlt_transfers_create` - Internal transfer (Idempotency-Key required)
- `POST /wallet/holds` → `wlt_holds_create` - Create hold/escrow (Idempotency-Key required)
- `POST /wallet/holds/{hold_id}/release` → `wlt_holds_release` - Release hold (Idempotency-Key required)

### Payments (2)
- `POST /pay/providers/{provider_code}/charge` → `wlt_providers_charge` - Charge via provider (Idempotency-Key required)
- `POST /pay/providers/{provider_code}/webhook` → `wlt_providers_webhook` - Provider webhook (HMAC-signed, ≤300s replay)

### Settlements (3)
- `GET /wallet/settlements` → `wlt_settlements_list` - List batches (cursor)
- `POST /wallet/settlements` → `wlt_settlements_create` - Create batch (Idempotency-Key + Step-Up)
- `POST /wallet/settlements/{batch_id}/approve` → `wlt_settlements_approve` - Approve batch (dual-sign + Step-Up)

### Partner Finance (5)
- `GET /wallet/partner/finance/overview` → `wlt_partner_finance_overview` - Finance overview
- `GET /wallet/partner/ledger` → `wlt_partner_ledger` - Partner ledger
- `GET /wallet/partner/settlements` → `wlt_partner_settlements_list` - List settlements
- `GET /wallet/partner/settlements/{settlement_id}` → `wlt_partner_settlements_get` - Get settlement details
- `POST /wallet/partner/exports` → `wlt_partner_exports` - Export finance report

### Subscriptions (3)
- `GET /subscriptions/status` → `wlt_subscriptions_status` - Get subscription status
- `GET /subscriptions/plans` → `wlt_subscriptions_plans` - Get subscription plans
- `POST /subscriptions/checkout` → `wlt_subscriptions_checkout` - Checkout subscription

### COD (1)
- `GET /wallet/cod/captains/{captain_id}/limits` → `wlt_cod_captains_limits` - Get COD limits/exposure

### Config (4)
- `GET /wallet/admin/config` → `wlt_config_get` - Get runtime config (scoped VARs)
- `PATCH /wallet/admin/config` → `wlt_config_update` - Update config (Idempotency-Key + Step-Up)
- `POST /wallet/admin/config/publish` → `wlt_config_publish` - Publish draft config (Step-Up)
- `POST /wallet/admin/config/rollback` → `wlt_config_rollback` - Rollback published config (Step-Up)

### Exports (1)
- `POST /wallet/exports/statements` → `wlt_exports_statements` - Generate statement export (privacy level, Step-Up)

### Support (1)
- `GET /wallet/support/accounts/{account_id}/snapshot` → `wlt_support_account_snapshot` - Masked snapshot

---

## Finance Invariants

1. **Wallet=Ledger**: Internal ledger is source of truth
2. **Dual-Sign Payouts**: All bank payouts require dual-sign (two distinct accounts)
3. **Idempotency**: Idempotency-Key required on all POST/PATCH/DELETE (TTL 24h)
4. **Webhook HMAC**: All webhooks HMAC-signed; replay window ≤300s
5. **COD Controls**: Guardrails via VAR_COD_COVERAGE_RATIO, VAR_RIDER_COD_CAP, VAR_COD_FLOAT_MIN

---

## Security & Privacy

- **RBAC/ABAC**: Roles {user, partner, captain, support, admin, finance, hr} with ABAC
- **No Secrets**: No PAN or provider secrets in logs/exports
- **Privacy Export**: Default masked; unmasked requires higher roles + Step-Up + policy
- **Trace Parity**: Each financial event links 1:1 with service event
- **Immutable Audit**: Append-only audit logs with SHA256 hashes
- **Step-Up Auth**: Required for sensitive operations (settlements, config, exports)

---

## Scope Policies

### Services Using WLT
- **DSH**: Full integration (charges, COD, settlements)
- **ARB**: Holds/escrow with release/no-show policies
- **AMN**: Ride charges and driver payouts
- **KNZ**: Optional marketplace charges/refunds
- **SND**: Immediate services only; specialized services no in-app collection
- **MRF/ESF**: No payments; WLT disabled by policy

### Provider Config
- `VAR_WLT_PROVIDER_PRIMARY="kuraimi_epay"` (runtime-switchable)
- Additional providers via VAR_* with scopes

---

## Runtime Variables (VARs)

- `VAR_WLT_PROVIDER_PRIMARY` (default: "kuraimi_epay")
- `VAR_AML_SCREENING_ENABLED` (default: false)
- `VAR_COD_COVERAGE_RATIO` (default: PLACEHOLDER)
- `VAR_RIDER_COD_CAP` (default: PLACEHOLDER)
- `VAR_COD_FLOAT_MIN` (default: PLACEHOLDER)
- `VAR_PAYROLL_CYCLE` (default: PLACEHOLDER)
- `VAR_PAYROLL_EXPORT_PRIVACY_LEVEL` (default: "masked")
- `VAR_IDEMPOTENCY_TTL_HOURS` (default: 24, non-editable)
- `VAR_WEBHOOK_REPLAY_WINDOW_SEC` (default: 300, non-editable)
- `VAR_KEY_ROTATION_DAYS` (default: 30)

---

## Environment Variables

- `WLT_API_URL` - WLT service endpoint (internal)
- `DB_URL` - PostgreSQL connection string
- `VAR_WLT_PROVIDER_PRIMARY` - Primary payment provider
- Provider-specific secrets (vault)

---

## Dependencies

- MikroORM (PostgreSQL)
- NestJS Core/Common/Config
- CoreModule (guards, filters, interceptors)
- SharedModule

---

## OpenAPI Parity

✅ **100% Parity Achieved**

All 30 endpoints from `oas/services/wlt/openapi.yaml` are implemented and match exactly:
- Paths match ✓
- HTTP methods match ✓
- Operation IDs match ✓
- Request/response schemas match ✓
- Guards and security match ✓
- Tags match ✓

See `services/srv-wlt/WLT_PARITY_REPORT.md` and `services/srv-wlt/WLT_FINAL_PARITY_VERIFICATION.md` for detailed verification.

---

**Last Updated**: 2025-02-01  
**Status**: ✅ **100% OpenAPI Parity** | 🟢 **READY**
