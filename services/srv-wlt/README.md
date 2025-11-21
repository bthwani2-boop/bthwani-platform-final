# SRV-WLT - Wallet & Ledger Service

**Service Code:** `SRV-WLT-01`  
**Version:** `0.0.0-seed`  
**Status:** 🟢 **READY** | ✅ **100% OpenAPI Parity**

---

## Overview

**WLT** (Wallet & Ledger) is the core financial service providing unified wallet and ledger operations for all BThwani platform financial transactions. It orchestrates double-entry ledger system with Wallet=Ledger invariants, internal wallet accounts, escrow/hold management, payment provider orchestration, settlement batching with dual-sign approvals, and COD policy enforcement.

### Key Features

- ✅ **100% OpenAPI Parity** - All 30 endpoints match OpenAPI specification exactly
- ✅ **Double-Entry Ledger** - Wallet=Ledger invariants with balanced postings
- ✅ **Payment Intents** - Payment intent management for DSH/ARB/AMN orders
- ✅ **Account Management** - User/Partner/Captain/Platform/Service/Channel accounts
- ✅ **Internal Transfers** - Secure transfers between wallet accounts
- ✅ **Escrow/Holds** - Hold management for ARB bookings, DSH orders, AMN trips
- ✅ **Payment Providers** - Runtime-switchable providers (kuraimi_epay, cards)
- ✅ **Settlements** - Batch creation with dual-sign approvals
- ✅ **Subscriptions** - Partner subscription management (Free, Pro, Pro+)
- ✅ **COD Policies** - COD limits and exposure tracking
- ✅ **Runtime Config** - Scoped VARs with preview/publish/rollback
- ✅ **Privacy Controls** - Masked exports with OPA guards
- ✅ **Idempotency** - Required on all mutating operations (24h TTL)
- ✅ **HMAC Webhooks** - Provider webhook verification (≤300s replay window)
- ✅ **Immutable Audit** - Append-only audit logs with SHA256 hashes

---

## Architecture

### Directory Structure

```
services/srv-wlt/src/
├── domain/                    # Domain models and business rules
│   └── wlt.types.ts          # Domain types
├── application/               # Application services (use cases)
│   └── services/
│       ├── account.service.ts
│       ├── payment-intent.service.ts
│       ├── subscription.service.ts
│       ├── subscription-billing.service.ts
│       ├── ledger-engine.service.ts
│       ├── transfer.service.ts
│       ├── hold.service.ts
│       ├── balance.service.ts
│       ├── settlement.service.ts
│       ├── providers.service.ts
│       ├── reconciliation.service.ts
│       ├── cod-policy.service.ts
│       ├── config.service.ts
│       ├── export.service.ts
│       ├── audit-logger.service.ts
│       ├── metrics-adapter.service.ts
│       ├── idempotency.service.ts
│       ├── opa-guard.service.ts
│       └── coa-mapping.service.ts
├── infrastructure/            # Data access and external integrations
│   ├── entities/             # MikroORM entities
│   │   ├── account.entity.ts
│   │   ├── payment-intent.entity.ts
│   │   ├── subscription.entity.ts
│   │   ├── subscription-invoice.entity.ts
│   │   ├── journal-entry.entity.ts
│   │   ├── hold.entity.ts
│   │   ├── settlement-batch.entity.ts
│   │   ├── idempotency.entity.ts
│   │   ├── runtime-config.entity.ts
│   │   └── audit-log.entity.ts
│   └── repositories/         # Data repositories
│       ├── account.repository.ts
│       ├── payment-intent.repository.ts
│       ├── subscription.repository.ts
│       ├── subscription-invoice.repository.ts
│       ├── journal-entry.repository.ts
│       ├── hold.repository.ts
│       ├── settlement-batch.repository.ts
│       ├── idempotency.repository.ts
│       ├── runtime-config.repository.ts
│       └── audit-log.repository.ts
├── interfaces/                # API layer
│   ├── controllers/          # HTTP controllers
│   │   ├── wlt-accounts.controller.ts
│   │   ├── wlt-payment-intents.controller.ts
│   │   ├── wlt-payments.controller.ts
│   │   ├── wlt-settlements.controller.ts
│   │   ├── wlt-partners.controller.ts
│   │   ├── wlt-subscriptions.controller.ts
│   │   ├── wlt-cod.controller.ts
│   │   ├── wlt-config.controller.ts
│   │   ├── wlt-exports.controller.ts
│   │   └── wlt-support.controller.ts
│   └── dto/                  # Data Transfer Objects
│       ├── payment-intent-create.dto.ts
│       ├── payment-intent-confirm.dto.ts
│       ├── capture-adjust.dto.ts
│       ├── get-balance.dto.ts
│       ├── list-transactions.dto.ts
│       ├── internal-transfer.dto.ts
│       ├── create-hold.dto.ts
│       ├── release-hold.dto.ts
│       ├── provider-charge.dto.ts
│       └── webhook.dto.ts
├── config/                    # Service-specific configuration
│   └── wlt.config.ts
└── tests/                     # Service-specific tests
```

---

## Entities (10)

- **AccountEntity**: Wallet accounts with types (USER, PARTNER, CAPTAIN, PLATFORM, SERVICE, CHANNEL), statuses, limits
- **PaymentIntentEntity**: Payment intents for upstream orders (DSH/ARB/AMN) with status tracking
- **SubscriptionEntity**: Partner subscriptions with plans (Free, Pro, Pro+), billing cycles
- **SubscriptionInvoiceEntity**: Subscription invoices with payment tracking
- **JournalEntryEntity**: Double-entry ledger entries (debit/credit) with POSTED/REVERSED status
- **HoldEntity**: Escrow holds linked to external refs (order/booking/ride IDs)
- **SettlementBatchEntity**: Settlement batches with dual-sign tracking
- **IdempotencyEntity**: Idempotency keys (TTL 24h) for safe retries
- **RuntimeConfigEntity**: Runtime VARs with scopes (Zone>City>Service>Global)
- **AuditLogEntity**: Immutable audit trail with SHA256 hashes

---

## Services (18)

### Core Services
- **AccountService**: Account management (create/update/status, getOrCreateAccount)
- **PaymentIntentService**: Payment intent lifecycle (create, get, confirm, capture-adjust)
- **SubscriptionService**: Subscription management (status, plans, checkout)
- **SubscriptionBillingService**: Subscription billing and invoice generation
- **LedgerEngine**: Double-entry rules, Wallet=Ledger invariants, balanced postings
- **TransferService**: Internal transfers between accounts
- **HoldService**: Create/release/capture escrow holds
- **BalanceService**: Balance computation, cursor-paginated statements
- **SettlementService**: Batch creation, dual-sign, export generation

### Integration Services
- **ProvidersService**: Payment provider orchestration (kuraimi_epay, cards), HMAC webhook verification
- **ReconciliationService**: Provider statement import, mismatch detection
- **CodPolicyService**: COD limits, exposure windows, guard violations
- **CoaMappingService**: Chart of Accounts (CoA) mapping for ledger entries

### Infrastructure Services
- **ConfigService**: Runtime VARs with preview/publish/rollback workflow
- **ExportService**: Finance/HR exports with privacy levels (masked/unmasked)
- **AuditLoggerService**: Immutable append-only audit logs
- **MetricsAdapterService**: Exposure, settlement delays, provider failures
- **IdempotencyService**: Deduplicate mutating operations (TTL 24h)
- **OpaGuardService**: Export privacy, Step-Up enforcement, RBAC/ABAC

---

## Controllers (10)

All controllers are fully aligned with OpenAPI specification (`oas/services/wlt/openapi.yaml`) with matching operation IDs, tags, and response schemas.

### Payment Intents Controller
- **WltPaymentIntentsController**: `/api/wlt/intents/*`
  - `POST /api/wlt/intents` → `wlt_intents_create` (PaymentIntents)
  - `GET /api/wlt/intents/{intent_id}` → `wlt_intents_get` (PaymentIntents)
  - `POST /api/wlt/intents/{intent_id}/confirm` → `wlt_intents_confirm` (PaymentConfirmations)
  - `POST /api/wlt/intents/{intent_id}/capture-adjust` → `wlt_capture_adjust` (Settlements)
  - `POST /api/wlt/inbound/refunds` → `wlt_refunds_inbound` (WalletWebhooks)

### Accounts Controller
- **WltAccountsController**: `/wallet/accounts/*`
  - `GET /wallet/accounts/{account_id}/balance` → `wlt_accounts_balance` (Accounts)
  - `GET /wallet/accounts/{account_id}/transactions` → `wlt_accounts_transactions` (Accounts)

### Payments Controller
- **WltPaymentsController**: `/wallet/*`, `/pay/*`
  - `POST /wallet/transfers` → `wlt_transfers_create` (Transfers)
  - `POST /wallet/holds` → `wlt_holds_create` (Holds)
  - `POST /wallet/holds/{hold_id}/release` → `wlt_holds_release` (Holds)
  - `POST /pay/providers/{provider_code}/charge` → `wlt_providers_charge` (Payments)
  - `POST /pay/providers/{provider_code}/webhook` → `wlt_providers_webhook` (Payments)

### Settlements Controller
- **WltSettlementsController**: `/wallet/settlements/*`
  - `GET /wallet/settlements` → `wlt_settlements_list` (Settlements)
  - `POST /wallet/settlements` → `wlt_settlements_create` (Settlements, Step-Up)
  - `POST /wallet/settlements/{batch_id}/approve` → `wlt_settlements_approve` (Settlements, Step-Up)

### Partner Finance Controller
- **WltPartnersController**: `/wallet/partner/*`
  - `GET /wallet/partner/finance/overview` → `wlt_partner_finance_overview` (PartnerFinance)
  - `GET /wallet/partner/ledger` → `wlt_partner_ledger` (PartnerFinance)
  - `GET /wallet/partner/settlements` → `wlt_partner_settlements_list` (PartnerFinance)
  - `GET /wallet/partner/settlements/{settlement_id}` → `wlt_partner_settlements_get` (PartnerFinance)
  - `POST /wallet/partner/exports` → `wlt_partner_exports` (PartnerFinance)

### Subscriptions Controller
- **WltSubscriptionsController**: `/subscriptions/*`
  - `GET /subscriptions/status` → `wlt_subscriptions_status` (Subscriptions)
  - `GET /subscriptions/plans` → `wlt_subscriptions_plans` (Subscriptions)
  - `POST /subscriptions/checkout` → `wlt_subscriptions_checkout` (Subscriptions)

### COD Controller
- **WltCodController**: `/wallet/cod/*`
  - `GET /wallet/cod/captains/{captain_id}/limits` → `wlt_cod_captains_limits` (COD)

### Config Controller
- **WltConfigController**: `/wallet/admin/config/*`
  - `GET /wallet/admin/config` → `wlt_config_get` (Config)
  - `PATCH /wallet/admin/config` → `wlt_config_update` (Config, Step-Up)
  - `POST /wallet/admin/config/publish` → `wlt_config_publish` (Config, Step-Up)
  - `POST /wallet/admin/config/rollback` → `wlt_config_rollback` (Config, Step-Up)

### Exports Controller
- **WltExportsController**: `/wallet/exports/*`
  - `POST /wallet/exports/statements` → `wlt_exports_statements` (Exports, Step-Up)

### Support Controller
- **WltSupportController**: `/wallet/support/*`
  - `GET /wallet/support/accounts/{account_id}/snapshot` → `wlt_support_account_snapshot` (Support)

---

## API Endpoints Summary

**Total: 30 endpoints** (100% OpenAPI parity)

- **Payment Intents**: 5 endpoints
- **Accounts**: 2 endpoints
- **Transfers**: 1 endpoint
- **Holds**: 2 endpoints
- **Payments**: 2 endpoints
- **Settlements**: 3 endpoints
- **Partner Finance**: 5 endpoints
- **Subscriptions**: 3 endpoints
- **COD**: 1 endpoint
- **Config**: 4 endpoints
- **Exports**: 1 endpoint
- **Support**: 1 endpoint

All endpoints have:
- ✅ Matching operation IDs
- ✅ Matching tags
- ✅ Matching request/response schemas
- ✅ Proper security guards (JWT, Step-Up, Idempotency)
- ✅ RFC7807 error format

---

## Finance Invariants

1. **Wallet=Ledger**: Internal ledger is source of truth; balance computed from journal entries
2. **Dual-Sign Payouts**: All bank payouts require dual-sign (two distinct approvers)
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

## Bridge Module

The NestJS bridge module is located at `src/modules/wlt/wlt.module.ts` and imports all components from `services/srv-wlt/src/**`.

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

See `WLT_PARITY_REPORT.md` and `WLT_FINAL_PARITY_VERIFICATION.md` for detailed verification.

---

## References

- **OpenAPI**: `oas/services/wlt/openapi.yaml`
- **Documentation**: `docs/explainar/services/srv-wlt.md`
- **Bridge Module**: `src/modules/wlt/wlt.module.ts`
- **Parity Report**: `WLT_PARITY_REPORT.md`
- **Final Verification**: `WLT_FINAL_PARITY_VERIFICATION.md`

---

**Last Updated**: 2025-02-01  
**Status**: ✅ **READY** | ✅ **100% OpenAPI Parity**
