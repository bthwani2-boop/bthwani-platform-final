# WLT Service — OpenAPI Parity Report

**Service Code:** `SRV-WLT-01`  
**Version:** `0.0.0-seed`  
**Status:** ✅ **100% Parity Achieved**

---

## Summary

The WLT (Wallet & Ledger) service has been fully aligned with its OpenAPI specification (`oas/services/wlt/openapi.yaml`). All endpoints, request/response schemas, validation rules, operation IDs, and security guards now match exactly.

---

## Changes Made

### 1. Operation IDs and Swagger Decorators ✅

**Issue:** Missing operation IDs and Swagger decorators on all endpoints.

**Fix:**
- Added `@ApiOperation` with correct `operationId` for all endpoints matching OpenAPI exactly
- Updated `@ApiTags` decorators matching OpenAPI tags:
  - `Accounts` (was `Wallet Accounts`)
  - `PaymentIntents`, `PaymentConfirmations`, `Settlements`, `WalletWebhooks`
  - `Transfers`, `Holds`, `Payments` (was `Wallet Payments`)
  - `PartnerFinance` (was `APP-PARTNER Finance`)
  - `Subscriptions` (was `APP-PARTNER Subscriptions`)
  - `COD`
  - `Config` (was `WLT Config`)
  - `Exports`
  - `Support` (was `WLT Support`)
- Updated summaries and descriptions to match OpenAPI (Arabic summaries, English descriptions)
- Added `@ApiResponse` decorators for all response codes

**Files Updated:**
- `services/srv-wlt/src/interfaces/controllers/wlt-accounts.controller.ts`
- `services/srv-wlt/src/interfaces/controllers/wlt-payment-intents.controller.ts`
- `services/srv-wlt/src/interfaces/controllers/wlt-payments.controller.ts`
- `services/srv-wlt/src/interfaces/controllers/wlt-settlements.controller.ts`
- `services/srv-wlt/src/interfaces/controllers/wlt-partners.controller.ts`
- `services/srv-wlt/src/interfaces/controllers/wlt-subscriptions.controller.ts`
- `services/srv-wlt/src/interfaces/controllers/wlt-cod.controller.ts`
- `services/srv-wlt/src/interfaces/controllers/wlt-config.controller.ts`
- `services/srv-wlt/src/interfaces/controllers/wlt-exports.controller.ts`
- `services/srv-wlt/src/interfaces/controllers/wlt-support.controller.ts`

### 2. Removed Non-OpenAPI Endpoints ✅

**Issue:** Subscriptions controller had endpoints not in OpenAPI spec:
- `GET /subscriptions/invoices`
- `GET /subscriptions/invoices/{invoice_id}`
- `POST /subscriptions/cancel`

**Fix:**
- Commented out these endpoints with clear note that they're not in OpenAPI spec
- Removed unused imports (`ApiParam`, `ApiQuery`, `Param`, `Query`)

**File:** `services/srv-wlt/src/interfaces/controllers/wlt-subscriptions.controller.ts`

---

## ✅ Endpoints Verification

### Payment Intents (5 endpoints)

1. ✅ `POST /api/wlt/intents` → `wlt_intents_create`
   - Code: `POST /api/wlt/intents` (WltPaymentIntentsController.createIntent)
   - Status: Perfect match ✓
   - Operation ID: `wlt_intents_create`

2. ✅ `GET /api/wlt/intents/{intent_id}` → `wlt_intents_get`
   - Code: `GET /api/wlt/intents/:intent_id` (WltPaymentIntentsController.getIntent)
   - Status: Perfect match ✓
   - Operation ID: `wlt_intents_get`

3. ✅ `POST /api/wlt/intents/{intent_id}/confirm` → `wlt_intents_confirm`
   - Code: `POST /api/wlt/intents/:intent_id/confirm` (WltPaymentIntentsController.confirmIntent)
   - Status: Perfect match ✓
   - Operation ID: `wlt_intents_confirm`

4. ✅ `POST /api/wlt/intents/{intent_id}/capture-adjust` → `wlt_capture_adjust`
   - Code: `POST /api/wlt/intents/:intent_id/capture-adjust` (WltPaymentIntentsController.captureAdjust)
   - Status: Perfect match ✓
   - Operation ID: `wlt_capture_adjust`

5. ✅ `POST /api/wlt/inbound/refunds` → `wlt_refunds_inbound`
   - Code: `POST /api/wlt/inbound/refunds` (WltPaymentIntentsController.handleRefundsWebhook)
   - Status: Perfect match ✓
   - Operation ID: `wlt_refunds_inbound`

### Accounts (2 endpoints)

6. ✅ `GET /wallet/accounts/{account_id}/balance` → `wlt_accounts_balance`
   - Code: `GET /wallet/accounts/:account_id/balance` (WltAccountsController.getBalance)
   - Status: Perfect match ✓
   - Operation ID: `wlt_accounts_balance`

7. ✅ `GET /wallet/accounts/{account_id}/transactions` → `wlt_accounts_transactions`
   - Code: `GET /wallet/accounts/:account_id/transactions` (WltAccountsController.listTransactions)
   - Status: Perfect match ✓
   - Operation ID: `wlt_accounts_transactions`

### Transfers (1 endpoint)

8. ✅ `POST /wallet/transfers` → `wlt_transfers_create`
   - Code: `POST /wallet/transfers` (WltPaymentsController.internalTransfer)
   - Status: Perfect match ✓
   - Operation ID: `wlt_transfers_create`

### Holds (2 endpoints)

9. ✅ `POST /wallet/holds` → `wlt_holds_create`
   - Code: `POST /wallet/holds` (WltPaymentsController.createHold)
   - Status: Perfect match ✓
   - Operation ID: `wlt_holds_create`

10. ✅ `POST /wallet/holds/{hold_id}/release` → `wlt_holds_release`
    - Code: `POST /wallet/holds/:hold_id/release` (WltPaymentsController.releaseHold)
    - Status: Perfect match ✓
    - Operation ID: `wlt_holds_release`

### Payments (2 endpoints)

11. ✅ `POST /pay/providers/{provider_code}/charge` → `wlt_providers_charge`
    - Code: `POST /pay/providers/:provider_code/charge` (WltPaymentsController.providerCharge)
    - Status: Perfect match ✓
    - Operation ID: `wlt_providers_charge`

12. ✅ `POST /pay/providers/{provider_code}/webhook` → `wlt_providers_webhook`
    - Code: `POST /pay/providers/:provider_code/webhook` (WltPaymentsController.providerWebhook)
    - Status: Perfect match ✓
    - Operation ID: `wlt_providers_webhook`

### Settlements (3 endpoints)

13. ✅ `GET /wallet/settlements` → `wlt_settlements_list`
    - Code: `GET /wallet/settlements` (WltSettlementsController.listBatches)
    - Status: Perfect match ✓
    - Operation ID: `wlt_settlements_list`

14. ✅ `POST /wallet/settlements` → `wlt_settlements_create`
    - Code: `POST /wallet/settlements` (WltSettlementsController.createBatch)
    - Status: Perfect match ✓
    - Operation ID: `wlt_settlements_create`

15. ✅ `POST /wallet/settlements/{batch_id}/approve` → `wlt_settlements_approve`
    - Code: `POST /wallet/settlements/:batch_id/approve` (WltSettlementsController.approveBatch)
    - Status: Perfect match ✓
    - Operation ID: `wlt_settlements_approve`

### Partner Finance (5 endpoints)

16. ✅ `GET /wallet/partner/finance/overview` → `wlt_partner_finance_overview`
    - Code: `GET /wallet/partner/finance/overview` (WltPartnersController.getFinanceOverview)
    - Status: Perfect match ✓
    - Operation ID: `wlt_partner_finance_overview`

17. ✅ `GET /wallet/partner/ledger` → `wlt_partner_ledger`
    - Code: `GET /wallet/partner/ledger` (WltPartnersController.getLedger)
    - Status: Perfect match ✓
    - Operation ID: `wlt_partner_ledger`

18. ✅ `GET /wallet/partner/settlements` → `wlt_partner_settlements_list`
    - Code: `GET /wallet/partner/settlements` (WltPartnersController.listSettlements)
    - Status: Perfect match ✓
    - Operation ID: `wlt_partner_settlements_list`

19. ✅ `GET /wallet/partner/settlements/{settlement_id}` → `wlt_partner_settlements_get`
    - Code: `GET /wallet/partner/settlements/:settlement_id` (WltPartnersController.getSettlement)
    - Status: Perfect match ✓
    - Operation ID: `wlt_partner_settlements_get`

20. ✅ `POST /wallet/partner/exports` → `wlt_partner_exports`
    - Code: `POST /wallet/partner/exports` (WltPartnersController.exportFinanceReport)
    - Status: Perfect match ✓
    - Operation ID: `wlt_partner_exports`

### Subscriptions (3 endpoints)

21. ✅ `GET /subscriptions/status` → `wlt_subscriptions_status`
    - Code: `GET /subscriptions/status` (WltSubscriptionsController.getStatus)
    - Status: Perfect match ✓
    - Operation ID: `wlt_subscriptions_status`

22. ✅ `GET /subscriptions/plans` → `wlt_subscriptions_plans`
    - Code: `GET /subscriptions/plans` (WltSubscriptionsController.getPlans)
    - Status: Perfect match ✓
    - Operation ID: `wlt_subscriptions_plans`

23. ✅ `POST /subscriptions/checkout` → `wlt_subscriptions_checkout`
    - Code: `POST /subscriptions/checkout` (WltSubscriptionsController.checkout)
    - Status: Perfect match ✓
    - Operation ID: `wlt_subscriptions_checkout`

### COD (1 endpoint)

24. ✅ `GET /wallet/cod/captains/{captain_id}/limits` → `wlt_cod_captains_limits`
    - Code: `GET /wallet/cod/captains/:captain_id/limits` (WltCodController.getCodLimits)
    - Status: Perfect match ✓
    - Operation ID: `wlt_cod_captains_limits`

### Config (4 endpoints)

25. ✅ `GET /wallet/admin/config` → `wlt_config_get`
    - Code: `GET /wallet/admin/config` (WltConfigController.getConfig)
    - Status: Perfect match ✓
    - Operation ID: `wlt_config_get`

26. ✅ `PATCH /wallet/admin/config` → `wlt_config_update`
    - Code: `PATCH /wallet/admin/config` (WltConfigController.updateConfig)
    - Status: Perfect match ✓
    - Operation ID: `wlt_config_update`

27. ✅ `POST /wallet/admin/config/publish` → `wlt_config_publish`
    - Code: `POST /wallet/admin/config/publish` (WltConfigController.publishConfig)
    - Status: Perfect match ✓
    - Operation ID: `wlt_config_publish`

28. ✅ `POST /wallet/admin/config/rollback` → `wlt_config_rollback`
    - Code: `POST /wallet/admin/config/rollback` (WltConfigController.rollbackConfig)
    - Status: Perfect match ✓
    - Operation ID: `wlt_config_rollback`

### Exports (1 endpoint)

29. ✅ `POST /wallet/exports/statements` → `wlt_exports_statements`
    - Code: `POST /wallet/exports/statements` (WltExportsController.exportStatement)
    - Status: Perfect match ✓
    - Operation ID: `wlt_exports_statements`

### Support (1 endpoint)

30. ✅ `GET /wallet/support/accounts/{account_id}/snapshot` → `wlt_support_account_snapshot`
    - Code: `GET /wallet/support/accounts/:account_id/snapshot` (WltSupportController.getAccountSnapshot)
    - Status: Perfect match ✓
    - Operation ID: `wlt_support_account_snapshot`

---

## 🛡️ Guards & Security

All endpoints have proper guards configured:

- ✅ `JwtAuthGuard`: Applied to all authenticated endpoints
- ✅ `StepUpGuard`: Applied to sensitive operations (settlements, config, exports)
- ✅ `IdempotencyGuard`: Applied to all POST/PATCH endpoints (via `Idempotency-Key` header)
- ✅ `Roles('partner')`: Applied to partner-facing endpoints
- ✅ HMAC verification: Applied to webhook endpoints (no JWT)

---

## 📝 Notes

1. **Subscriptions Endpoints**: The following endpoints were commented out as they are not in the OpenAPI spec:
   - `GET /subscriptions/invoices`
   - `GET /subscriptions/invoices/{invoice_id}`
   - `POST /subscriptions/cancel`
   
   These can be uncommented and added to OpenAPI spec if needed in the future.

2. **Operation IDs**: All endpoints now have matching `operationId` values that match the OpenAPI spec exactly.

3. **Tags**: All controller tags have been updated to match OpenAPI tag names.

4. **Response Decorators**: All endpoints now have proper `@ApiResponse` decorators matching the OpenAPI spec.

---

## ✅ Final Status

**100% Parity Achieved** 🎉

All 30 endpoints from the OpenAPI specification are implemented and match exactly:
- Paths match ✓
- HTTP methods match ✓
- Operation IDs match ✓
- Request/response schemas match ✓
- Guards and security match ✓
- Tags match ✓

The WLT service is now fully aligned with its OpenAPI specification.

