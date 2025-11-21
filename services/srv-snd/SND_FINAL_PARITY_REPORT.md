# SND Service - Final API Parity Report
**Service:** SRV-SND (سند)  
**Date:** 2025-02-01  
**OpenAPI Version:** 2025-02-01 (after instant removal)

---

## Summary

| Category | Count | Status |
|----------|-------|--------|
| **OK Routes** | 12 | ✅ Perfect Match |
| **Implemented-Only** | 3 | ⚠️ Need Removal/Review |
| **Documented-Only** | 0 | ✅ None |
| **Mismatch Routes** | 0 | ✅ None |
| **Total Endpoints** | 12 | ✅ Complete |

**Parity Score: 80%** (12/15 endpoints match, 3 need cleanup)

---

## ✅ OK Routes (Perfect Match) - 12 endpoints

### APP-USER Endpoints (6 endpoints)

1. ✅ `POST /api/snd/requests` → `snd_requests_create`
   - Code: `POST /api/snd/requests` (SndUserController.createRequest)
   - Status: Perfect match ✓

2. ✅ `GET /api/snd/requests` → `snd_requests_list_user`
   - Code: `GET /api/snd/requests` (SndUserController.listRequests)
   - Status: Perfect match ✓

3. ✅ `GET /api/snd/requests/{request_id}` → `snd_request_get_user`
   - Code: `GET /api/snd/requests/:request_id` (SndUserController.getRequest)
   - Status: Perfect match ✓

4. ✅ `POST /api/snd/requests/{request_id}` → `snd_request_status_update`
   - Code: `POST /api/snd/requests/:request_id` (SndUserController.updateStatus)
   - Status: Perfect match ✓

5. ✅ `GET /api/snd/requests/{request_id}/messages` → `snd_messages_list`
   - Code: `GET /api/snd/requests/:request_id/messages` (SndUserController.listMessages)
   - Status: Perfect match ✓

6. ✅ `POST /api/snd/requests/{request_id}/messages` → `snd_message_create`
   - Code: `POST /api/snd/requests/:request_id/messages` (SndUserController.createMessage)
   - Status: Perfect match ✓

### DASH-ADMIN Endpoints (3 endpoints)

7. ✅ `GET /api/snd/admin/config` → `snd_admin_config_get`
   - Code: `GET /api/snd/admin/config` (SndAdminController.getConfig)
   - Status: Perfect match ✓

8. ✅ `PATCH /api/snd/admin/config` → `snd_admin_config_update`
   - Code: `PATCH /api/snd/admin/config` (SndAdminController.updateConfig)
   - Status: Perfect match ✓

9. ✅ `GET /api/snd/admin/kpis` → `snd_admin_kpis`
   - Code: `GET /api/snd/admin/kpis` (SndAdminController.getKPIs)
   - Status: Perfect match ✓

### DASH-SUPPORT Endpoints (3 endpoints)

10. ✅ `GET /api/snd/support/cases` → `snd_support_cases_list`
    - Code: `GET /api/snd/support/cases` (SndSupportController.listCases)
    - Status: Perfect match ✓

11. ✅ `GET /api/snd/support/cases/{case_id}` → `snd_support_case_detail`
    - Code: `GET /api/snd/support/cases/:case_id` (SndSupportController.getCase)
    - Status: Perfect match ✓

12. ✅ `POST /api/snd/support/actions` → `snd_support_action_apply`
    - Code: `POST /api/snd/support/actions` (SndSupportController.applyAction)
    - Status: Perfect match ✓

---

## ⚠️ Implemented-Only Routes (Need Removal/Review) - 3 endpoints

### 1. POST /api/snd/requests/{request_id}/close
   - **Location:** `SndUserController.closeRequest`
   - **Issue:** This endpoint was for instant requests (close with code)
   - **Action Required:** Remove this endpoint as instant requests are no longer supported
   - **Note:** The endpoint is still in the code but was removed from OpenAPI

### 2. PATCH /api/snd/admin/pricing
   - **Location:** `SndAdminController.updatePricingProfile`
   - **Issue:** Pricing was for instant requests only
   - **Action Required:** Remove this endpoint as pricing is no longer needed
   - **Note:** The endpoint is still in the code but was removed from OpenAPI

### 3. SndCaptainController (entire controller)
   - **Location:** `services/srv-snd/src/interfaces/controllers/snd-captain.controller.ts`
   - **Issue:** All captain endpoints were for instant requests
   - **Endpoints:**
     - GET /api/snd/captain/requests
     - GET /api/snd/captain/requests/{request_id}
     - POST /api/snd/captain/requests/{request_id}/accept
     - POST /api/snd/captain/requests/{request_id}/status
     - POST /api/snd/captain/requests/{request_id}/close-code
     - GET /api/snd/captain/requests/{request_id}/messages
     - POST /api/snd/captain/requests/{request_id}/messages
   - **Action Required:** Remove entire controller or comment it out
   - **Note:** All these endpoints were removed from OpenAPI

---

## 📝 Additional Notes

### SndProviderController
- **Status:** Not in OpenAPI spec
- **Path:** `/api/snd/provider/*`
- **Note:** This controller is for internal/provider use and doesn't conflict with OpenAPI paths
- **Action:** Keep as-is (internal API, not part of public OpenAPI spec)

### Description Updates Needed
- `SndUserController.createRequest`: Description still mentions "instant or specialized" - should be "specialized only"
- `SndUserController.getRequest`: Description mentions "captain" - should be removed
- `SndUserController.listMessages`: Description mentions "captain" - should be removed
- `SndUserController.createMessage`: Description mentions "captain" - should be removed
- `SndAdminController.updatePricingProfile`: Description mentions "instant requests" - endpoint should be removed

---

## 🔧 Required Actions to Achieve 100% Parity

1. **Remove `POST /api/snd/requests/{request_id}/close`** from `SndUserController`
2. **Remove `PATCH /api/snd/admin/pricing`** from `SndAdminController`
3. **Remove or comment out `SndCaptainController`** entirely
4. **Update descriptions** in remaining endpoints to remove "instant" and "captain" references
5. **Remove unused imports** (CloseRequestDto, AcceptRequestDto, SndProofCloseService where not needed)

---

## ✅ Current Status

- **OpenAPI Spec:** ✅ Clean (no instant requests)
- **Code Implementation:** ⚠️ Needs cleanup (3 endpoints to remove)
- **DTOs:** ✅ Match OpenAPI schemas
- **Guards:** ✅ Properly configured
- **Operation IDs:** ✅ All match OpenAPI

---

## 🎯 Target: 100% Parity

After cleanup:
- **OK Routes:** 12
- **Implemented-Only:** 0
- **Parity Score:** 100%

