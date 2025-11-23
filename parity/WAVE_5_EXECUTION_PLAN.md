# Wave-5: Frontend SDK Integration - Execution Plan

**Date:** 2025-01-27  
**Status:** 🚀 **READY FOR EXECUTION**

---

## ✅ Framework Created

### 1. Discovery Script ✅
- **File:** `scripts/wave5/discover-http-calls.ts`
- **Purpose:** Automatically find all HTTP calls for a service in a surface
- **Output:** Generates traceability CSV

### 2. Status Tracking ✅
- **File:** `TRACEABILITY/FRONT_BRIDGE_STATUS.md`
- **Purpose:** Track migration progress for all service × surface combinations

### 3. Execution Plan ✅
- **File:** `docs/WAVE_5_PLAN.md`
- **Purpose:** Detailed migration process and guidelines

### 4. Initial Traceability ✅
- **File:** `apps/app-user/TRACEABILITY_APIS_DSH.csv`
- **Status:** Created with 12+ DSH operations identified

---

## 📊 Current State Analysis

### APP-USER × DSH

**Service File:** `apps/app-user/src/services/dsh/dshService.ts`

**HTTP Calls Found:**
1. ✅ `getOrders()` → `dshClient.dsh_orders_list`
2. ✅ `getOrderDetails()` → `dshClient.dsh_order_get`
3. ✅ `createOrder()` → `dshClient.dsh_orders_create`
4. ✅ `updateOrder()` → `dshClient.dsh_orders_update`
5. ✅ `cancelOrder()` → `dshClient.dsh_orders_cancel`
6. ✅ `createQuote()` → `dshClient.dsh_quotes_create`
7. ✅ `getTracking()` → `dshClient.dsh_orders_track`
8. ✅ `getChatMessages()` → `dshClient.dsh_chat_list`
9. ✅ `sendChatMessage()` → `dshClient.dsh_chat_send`
10. ✅ `markChatAsRead()` → `dshClient.dsh_chat_read_ack`
11. ✅ `getNotes()` → `dshClient.dsh_notes_list`
12. ✅ `createNote()` → `dshClient.dsh_notes_create`

**Additional Calls (Need Mapping):**
- `reorder()` → Need to find operationId
- `getETA()` → Need to find operationId
- `getTimeline()` → Need to find operationId
- `getSlots()` → Need to find operationId
- `getCancelReasons()` → Need to find operationId
- `getReceipt()` → Need to find operationId
- `submitFeedback()` → Need to find operationId
- `verifyPoD()` → Need to find operationId
- `closePickup()` → Need to find operationId

---

## 🎯 Migration Steps (DSH × APP-USER)

### Step 1: Install SDK Dependencies
```bash
cd apps/app-user
pnpm add @bthwani/api-clients @bthwani/http-core
```

### Step 2: Configure HTTP Client
- Set up token provider for React Native
- Configure base URL
- Handle AsyncStorage for tokens

### Step 3: Migrate dshService.ts
- Replace `apiClient` calls with `dshClient` methods
- Update method signatures to match SDK
- Handle service flags errors

### Step 4: Update Types
- Remove manual type definitions
- Use SDK-generated types from `@bthwani/api-types`

### Step 5: Update Screens
- Verify all screens using `dshService` still work
- Update error handling for `ServiceDisabledError`

### Step 6: Update Tests
- Mock `dshClient` instead of `apiClient`
- Update test assertions
- Add tests for service flags errors

### Step 7: Manual Verification
- Test key flows:
  - Create order
  - View orders list
  - Track order
  - Chat with partner/captain
  - Cancel order

---

## 📝 Operation ID Mapping

### Confirmed Mappings ✅
- `/dls/orders` GET → `dsh_orders_list`
- `/dls/orders/{id}` GET → `dsh_order_get`
- `/dls/orders` POST → `dsh_orders_create`
- `/dls/orders/{id}` PATCH → `dsh_orders_update`
- `/dls/orders/{id}/cancel` POST → `dsh_orders_cancel`
- `/dls/quotes` POST → `dsh_quotes_create`
- `/dls/orders/{id}/tracking` GET → `dsh_orders_track`
- `/dls/orders/{id}/chat/messages` GET → `dsh_chat_list`
- `/dls/orders/{id}/chat/messages` POST → `dsh_chat_send`
- `/dls/orders/{id}/chat/read-ack` POST → `dsh_chat_read_ack`
- `/dls/orders/{id}/notes` GET → `dsh_notes_list`
- `/dls/orders/{id}/notes` POST → `dsh_notes_create`

### Need Verification ⏳
- `/dls/orders/{id}/reorder` → Check Master OpenAPI
- `/dls/orders/{id}/eta` → Check Master OpenAPI
- `/dls/orders/{id}/timeline` → Check Master OpenAPI
- `/dls/slots` → Check Master OpenAPI
- `/dls/cancel-reasons` → Check Master OpenAPI
- `/dls/orders/{id}/receipt` → Check Master OpenAPI
- `/dls/orders/{id}/feedback` → Check Master OpenAPI
- `/dls/orders/{id}/pod/verify` → Check Master OpenAPI
- `/dls/orders/{id}/pickup/close` → Check Master OpenAPI

---

## ✅ Exit Criteria Checklist

### DSH × APP-USER

- [ ] SDK dependencies installed
- [ ] HTTP client configured
- [ ] `dshService.ts` migrated to SDK
- [ ] All 12+ operations mapped and migrated
- [ ] Types updated to use SDK types
- [ ] All screens updated (if needed)
- [ ] Unit tests updated/passing
- [ ] Integration tests updated/passing
- [ ] Manual verification completed
- [ ] No direct HTTP calls to `/dls/*` remain
- [ ] Traceability CSV updated to 100%
- [ ] Status file updated

---

## 🚀 Ready to Execute

**Next Action:** Start migration of `apps/app-user/src/services/dsh/dshService.ts`

**Estimated Time:** 2-4 hours for DSH × APP-USER

**Dependencies:**
- ✅ SDK clients generated (Wave-4 complete)
- ✅ Service flags system ready
- ✅ HTTP client configured

---

**Last Updated:** 2025-01-27  
**Status:** ✅ Framework Ready - Awaiting Execution

