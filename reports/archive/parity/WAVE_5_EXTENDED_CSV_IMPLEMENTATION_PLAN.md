# Wave-5: Extended CSV Implementation Plan

**Date:** 2025-01-27  
**Status:** 📋 **PLANNING**

---

## Executive Summary

**Total Operations in Extended CSV:** 67  
**Operations Already Implemented:** 31 (G1-G7)  
**Global Services (Not DSH):** 6 (auth/settings)  
**Operations to Add/Verify:** 30 (G9-G12)

---

## Detailed Analysis by Group

### ✅ G1-G7: Already Complete (31 operations)
All operations from G1-G7 have been implemented in the previous wave.

### ⚠️ G8: Global Services (3 operations)
These are not DSH-specific and should be handled by their respective services:
- `set_language` → POST /api/user/settings/language (User service)
- `set_notification_prefs` → POST /api/user/settings/notifications (User service)
- `set_location_permission` → POST /api/user/settings/location-permission (User service)

### ❌ G9: Partner Store Ops (12 operations)

#### Status Check:
| Operation | CSV API | OpenAPI Status | Action Required |
|-----------|---------|----------------|-----------------|
| `partner_sign_in` | POST /api/partner/auth/login | ❌ Global (auth) | Skip (not DSH) |
| `partner_store_profile_view` | GET /api/dls/partner/store | ⚠️ Partial | Add `/api/dls/partner/store` |
| `partner_store_profile_update` | PATCH /api/dls/partner/store | ⚠️ Partial | Add `/api/dls/partner/store` PATCH |
| `partner_store_toggle_open` | POST /api/dls/partner/store/toggle-open | ⚠️ Partial | Add `/api/dls/partner/store/toggle-open` |
| `partner_menu_list` | GET /api/dls/partner/menu/items | ❌ Missing | Add operation |
| `partner_menu_item_upsert` | POST/PATCH /api/dls/partner/menu/items | ❌ Missing | Add operations |
| `partner_menu_item_toggle` | POST /api/dls/partner/menu/items/{itemId}/toggle-availability | ❌ Missing | Add operation |
| `partner_orders_list_active` | GET /api/dls/partner/orders?status=active | ✅ Exists | Verify |
| `partner_order_accept` | POST /api/dls/partner/orders/{orderId}/accept | ✅ Exists | Verify |
| `partner_order_reject` | POST /api/dls/partner/orders/{orderId}/reject | ✅ Exists | Verify |
| `partner_order_mark_preparing` | POST /api/dls/partner/orders/{orderId}/preparing | ❌ Missing | Add operation |
| `partner_order_mark_ready` | POST /api/dls/partner/orders/{orderId}/ready | ✅ Exists | Verify |
| `partner_finance_summary` | GET /api/dls/partner/finance/summary | ❌ Missing | Add operation |

**G9 Actions:**
- Add 7 missing operations
- Verify 5 existing operations match CSV requirements

### ❌ G10: Captain Ops (12 operations)

#### Status Check:
| Operation | CSV API | OpenAPI Status | Action Required |
|-----------|---------|----------------|-----------------|
| `captain_sign_in` | POST /api/captain/auth/login | ❌ Global (auth) | Skip (not DSH) |
| `captain_status_toggle` | POST /api/dls/captain/status | ⚠️ Partial | Add `/api/dls/captain/status` (availability exists) |
| `captain_location_update` | POST /api/dls/captain/location | ✅ Exists | Verify |
| `captain_orders_list` | GET /api/dls/captain/orders | ✅ Exists | Verify |
| `captain_order_get` | GET /api/dls/captain/orders/{orderId} | ✅ Exists | Verify |
| `captain_order_accept` | POST /api/dls/captain/orders/{orderId}/accept | ✅ Exists | Verify |
| `captain_arrived_store` | POST /api/dls/captain/orders/{orderId}/arrived-store | ✅ Exists | Verify |
| `captain_arrived_customer` | POST /api/dls/captain/orders/{orderId}/arrived-customer | ✅ Exists | Verify |
| `captain_complete_order` | POST /api/dls/captain/orders/{orderId}/complete | ⚠️ Partial | Check if `delivered` = `complete` |
| `captain_earnings_get` | GET /api/dls/captain/earnings | ✅ Exists | Verify |
| `captain_cod_balance` | GET /api/dls/captain/cod-balance | ❌ Missing | Add operation |
| `captain_order_chat_read_ack` | POST /api/dls/captain/orders/{orderId}/chat/read-ack | ✅ Exists | Verify |

**G10 Actions:**
- Add 2 missing operations (`captain_status_toggle`, `captain_cod_balance`)
- Verify 9 existing operations match CSV requirements
- Map `captain_complete_order` to `delivered` endpoint

### ❌ G11: Field Ops (5 operations)

#### Status Check:
| Operation | CSV API | OpenAPI Status | Action Required |
|-----------|---------|----------------|-----------------|
| `field_sign_in` | POST /api/field/auth/login | ❌ Global (auth) | Skip (not DSH) |
| `field_store_prospect_create` | POST /api/dls/field/stores/prospects | ❌ Missing | Add operation |
| `field_store_visit_log` | POST /api/dls/field/stores/{storeId}/visits | ❌ Missing | Add operation |
| `field_store_geo_pin` | POST /api/dls/field/stores/{storeId}/geo | ❌ Missing | Add operation |
| `field_store_activation_request` | POST /api/dls/field/stores/{storeId}/activation-request | ❌ Missing | Add operation |

**G11 Actions:**
- Add 4 missing operations (all field operations)

### ❌ G12: Control & Dashboards (10 operations)

#### Status Check:
| Operation | CSV API | OpenAPI Status | Action Required |
|-----------|---------|----------------|-----------------|
| `admin_orders_queue_view` | GET /api/dls/admin/orders?status=active | ⚠️ Partial | Verify `/admin/dls/orders` matches |
| `admin_order_force_reassign` | POST /api/dls/admin/orders/{orderId}/force-reassign | ❌ Missing | Add operation |
| `admin_pricing_profile_view` | GET /api/dls/admin/pricing/profiles | ❌ Missing | Add operation |
| `admin_pricing_profile_update` | PATCH /api/dls/admin/pricing/profiles/{profileId} | ❌ Missing | Add operation |
| `fin_settlement_batch_view` | GET /api/dls/fin/settlements/batches | ❌ Missing | Add operation |
| `fin_run_settlement_batch` | POST /api/dls/fin/settlements/batches/run | ❌ Missing | Add operation |
| `crm_view_order_case` | GET /api/dls/crm/cases/{caseId} | ❌ Missing | Add operation |
| `crm_issue_adjustment` | POST /api/dls/fin/adjustments | ❌ Missing | Add operation |
| `fleet_captains_map` | GET /api/dls/fleet/captains/map | ❌ Missing | Add operation |
| `bi_dsh_kpis` | GET /api/dls/bi/kpis | ❌ Missing | Add operation |

**G12 Actions:**
- Add 9 missing operations
- Verify 1 existing operation (`admin_orders_queue_view`)

---

## Implementation Summary

### Operations to Add: 22
- **G9 (Partner):** 7 operations
- **G10 (Captain):** 2 operations
- **G11 (Field):** 4 operations
- **G12 (Dashboards):** 9 operations

### Operations to Verify: 15
- **G9 (Partner):** 5 operations
- **G10 (Captain):** 9 operations
- **G12 (Dashboards):** 1 operation

### Operations to Skip: 6
- **G8 (Settings):** 3 operations (Global)
- **G9 (Partner):** 1 operation (auth - Global)
- **G10 (Captain):** 1 operation (auth - Global)
- **G11 (Field):** 1 operation (auth - Global)

---

## Implementation Plan

### Phase 1: Partner Operations (G9)
1. Add `/api/dls/partner/store` (GET, PATCH)
2. Add `/api/dls/partner/store/toggle-open` (POST)
3. Add `/api/dls/partner/menu/items` (GET, POST, PATCH)
4. Add `/api/dls/partner/menu/items/{itemId}/toggle-availability` (POST)
5. Add `/api/dls/partner/orders/{orderId}/preparing` (POST)
6. Add `/api/dls/partner/finance/summary` (GET)
7. Verify existing partner operations match CSV

### Phase 2: Captain Operations (G10)
1. Add `/api/dls/captain/status` (POST) - or verify availability endpoint
2. Add `/api/dls/captain/cod-balance` (GET)
3. Verify `captain_complete_order` maps to `delivered` endpoint
4. Verify all other captain operations

### Phase 3: Field Operations (G11)
1. Add `/api/dls/field/stores/prospects` (POST)
2. Add `/api/dls/field/stores/{storeId}/visits` (POST)
3. Add `/api/dls/field/stores/{storeId}/geo` (POST)
4. Add `/api/dls/field/stores/{storeId}/activation-request` (POST)

### Phase 4: Dashboard Operations (G12)
1. Verify `/admin/dls/orders` matches CSV requirements
2. Add `/api/dls/admin/orders/{orderId}/force-reassign` (POST)
3. Add `/api/dls/admin/pricing/profiles` (GET, PATCH)
4. Add `/api/dls/fin/settlements/batches` (GET, POST)
5. Add `/api/dls/crm/cases/{caseId}` (GET)
6. Add `/api/dls/fin/adjustments` (POST)
7. Add `/api/dls/fleet/captains/map` (GET)
8. Add `/api/dls/bi/kpis` (GET)

### Phase 5: Service Files & SDK
1. Create `partnerService.ts` for app-partner
2. Create `captainService.ts` for app-captain
3. Create `fieldService.ts` for app-field
4. Create dashboard service files as needed
5. Update placeholder clients

---

## Files to Modify

1. `oas/services/dsh/openapi.yaml` - Add 22 new operations
2. `oas/Master_OpenAPI.yaml` - Auto-updated via build script
3. `apps/app-partner/src/services/dsh/partnerService.ts` - New file
4. `apps/app-captain/src/services/dsh/captainService.ts` - New file
5. `apps/app-field/src/services/dsh/fieldService.ts` - New file
6. Dashboard service files (if needed)

---

**Next Step:** Begin Phase 1 implementation.

