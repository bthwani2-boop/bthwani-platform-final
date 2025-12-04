# Wave-5: Extended CSV Analysis - Complete Review

**Date:** 2025-01-27  
**Status:** 🔍 **ANALYSIS IN PROGRESS**

---

## Overview

This document analyzes the extended CSV with **12 groups** (G1-G12) and **67 operations** total, compared to the previous CSV with **8 groups** (G1-G8) and **35 operations**.

---

## Operations Status by Group

### G1: Discovery & Entry (3 operations) ✅ **COMPLETE**
| Operation | API | Status | Notes |
|-----------|-----|--------|-------|
| `home_load` | GET /api/dls/home | ✅ | Added in previous wave |
| `zone_change` | POST /api/dls/zone/select | ✅ | Added in previous wave |
| `home_banners` | GET /api/dls/home/banners | ✅ | Added in previous wave |

### G2: Browsing & Catalog (5 operations) ✅ **COMPLETE**
| Operation | API | Status | Notes |
|-----------|-----|--------|-------|
| `list_categories` | GET /api/dls/categories | ✅ | Added in previous wave |
| `list_stores` | GET /api/dls/stores | ✅ | Added in previous wave |
| `get_store` | GET /api/dls/stores/{storeId} | ✅ | Added in previous wave |
| `list_store_items` | GET /api/dls/stores/{storeId}/items | ✅ | Added in previous wave |
| `search_items` | GET /api/dls/search | ✅ | Added in previous wave |

### G3: Cart & Pricing (5 operations) ✅ **COMPLETE**
| Operation | API | Status | Notes |
|-----------|-----|--------|-------|
| `init_cart` | POST /api/dls/cart/init | ✅ | Added in previous wave |
| `add_item_to_cart` | POST /api/dls/cart/{cartId}/items | ✅ | Added in previous wave |
| `update_cart_item` | PATCH /api/dls/cart/{cartId}/items/{itemId} | ✅ | Added in previous wave |
| `price_cart` | GET /api/dls/cart/{cartId}/pricing | ✅ | Added in previous wave |
| `apply_coupon` | POST /api/dls/cart/{cartId}/coupon/apply | ✅ | Added in previous wave |

### G4: Checkout (3 operations) ⚠️ **PARTIAL**
| Operation | API | Status | Notes |
|-----------|-----|--------|-------|
| `manage_addresses` | POST /api/user/addresses | ⚠️ | Global service (not DSH) |
| `select_payment_method` | POST /api/dls/checkout/payment-method | ✅ | Added in previous wave |
| `place_order` | POST /api/dls/orders | ✅ | Already existed |

### G5: Order Lifecycle (4 operations) ✅ **COMPLETE**
| Operation | API | Status | Notes |
|-----------|-----|--------|-------|
| `list_active_orders` | GET /api/dls/orders?status=active | ✅ | Already existed |
| `get_order_details` | GET /api/dls/orders/{orderId} | ✅ | Already existed |
| `track_order` | GET /api/dls/orders/{orderId}/tracking | ✅ | Already existed |
| `cancel_order` | POST /api/dls/orders/{orderId}/cancel | ✅ | Already existed |

### G6: Chat & Notifications (6 operations) ⚠️ **PARTIAL**
| Operation | API | Status | Notes |
|-----------|-----|--------|-------|
| `open_order_chat` | GET /api/dls/orders/{orderId}/chat | ✅ | Added in previous wave |
| `list_chat_messages` | GET /api/dls/orders/{orderId}/chat/messages | ✅ | Already existed |
| `send_chat_message` | POST /api/dls/orders/{orderId}/chat/messages | ✅ | Already existed |
| `register_device_token` | POST /api/user/devices/register | ⚠️ | Global service (not DSH) |
| `view_pod` | GET /api/dls/orders/{orderId}/pod | ✅ | Already existed |
| `confirm_pod_code` | POST /api/dls/orders/{orderId}/pod/confirm | ✅ | Already existed |

### G7: Post-Order & History (5 operations) ✅ **COMPLETE**
| Operation | API | Status | Notes |
|-----------|-----|--------|-------|
| `rate_order` | POST /api/dls/orders/{orderId}/rating | ✅ | Already existed |
| `list_order_history` | GET /api/dls/orders?status=history | ✅ | Already existed |
| `reorder` | POST /api/dls/orders/{orderId}/reorder | ✅ | Already existed |
| `open_dispute` | POST /api/dls/orders/{orderId}/disputes | ✅ | Added in previous wave |
| `thwani_support_request` | POST /api/dls/thwani/support-requests | ✅ | Already existed |

### G8: User Settings (3 operations) ⚠️ **GLOBAL SERVICES**
| Operation | API | Status | Notes |
|-----------|-----|--------|-------|
| `set_language` | POST /api/user/settings/language | ⚠️ | Global service (not DSH) |
| `set_notification_prefs` | POST /api/user/settings/notifications | ⚠️ | Global service (not DSH) |
| `set_location_permission` | POST /api/user/settings/location-permission | ⚠️ | Global service (not DSH) |

### G9: Partner Store Ops (12 operations) ❌ **MISSING**
| Operation | API | Status | Notes |
|-----------|-----|--------|-------|
| `partner_sign_in` | POST /api/partner/auth/login | ❌ | Global service (auth) |
| `partner_store_profile_view` | GET /api/dls/partner/store | ❌ | Need to check |
| `partner_store_profile_update` | PATCH /api/dls/partner/store | ❌ | Need to check |
| `partner_store_toggle_open` | POST /api/dls/partner/store/toggle-open | ❌ | Need to check |
| `partner_menu_list` | GET /api/dls/partner/menu/items | ❌ | Need to check |
| `partner_menu_item_upsert` | POST /api/dls/partner/menu/items | ❌ | Need to check |
| `partner_menu_item_toggle` | POST /api/dls/partner/menu/items/{itemId}/toggle-availability | ❌ | Need to check |
| `partner_orders_list_active` | GET /api/dls/partner/orders?status=active | ❌ | Need to check |
| `partner_order_accept` | POST /api/dls/partner/orders/{orderId}/accept | ❌ | Need to check |
| `partner_order_reject` | POST /api/dls/partner/orders/{orderId}/reject | ❌ | Need to check |
| `partner_order_mark_preparing` | POST /api/dls/partner/orders/{orderId}/preparing | ❌ | Need to check |
| `partner_order_mark_ready` | POST /api/dls/partner/orders/{orderId}/ready | ❌ | Need to check |
| `partner_finance_summary` | GET /api/dls/partner/finance/summary | ❌ | Need to check |

### G10: Captain Ops (12 operations) ❌ **MISSING**
| Operation | API | Status | Notes |
|-----------|-----|--------|-------|
| `captain_sign_in` | POST /api/captain/auth/login | ❌ | Global service (auth) |
| `captain_status_toggle` | POST /api/dls/captain/status | ❌ | Need to check |
| `captain_location_update` | POST /api/dls/captain/location | ❌ | Need to check |
| `captain_orders_list` | GET /api/dls/captain/orders | ❌ | Need to check |
| `captain_order_get` | GET /api/dls/captain/orders/{orderId} | ❌ | Need to check |
| `captain_order_accept` | POST /api/dls/captain/orders/{orderId}/accept | ❌ | Need to check |
| `captain_arrived_store` | POST /api/dls/captain/orders/{orderId}/arrived-store | ❌ | Need to check |
| `captain_arrived_customer` | POST /api/dls/captain/orders/{orderId}/arrived-customer | ❌ | Need to check |
| `captain_complete_order` | POST /api/dls/captain/orders/{orderId}/complete | ❌ | Need to check |
| `captain_earnings_get` | GET /api/dls/captain/earnings | ❌ | Need to check |
| `captain_cod_balance` | GET /api/dls/captain/cod-balance | ❌ | Need to check |
| `captain_order_chat_read_ack` | POST /api/dls/captain/orders/{orderId}/chat/read-ack | ❌ | Need to check |

### G11: Field Ops (5 operations) ❌ **MISSING**
| Operation | API | Status | Notes |
|-----------|-----|--------|-------|
| `field_sign_in` | POST /api/field/auth/login | ❌ | Global service (auth) |
| `field_store_prospect_create` | POST /api/dls/field/stores/prospects | ❌ | Need to check |
| `field_store_visit_log` | POST /api/dls/field/stores/{storeId}/visits | ❌ | Need to check |
| `field_store_geo_pin` | POST /api/dls/field/stores/{storeId}/geo | ❌ | Need to check |
| `field_store_activation_request` | POST /api/dls/field/stores/{storeId}/activation-request | ❌ | Need to check |

### G12: Control & Dashboards (10 operations) ❌ **MISSING**
| Operation | API | Status | Notes |
|-----------|-----|--------|-------|
| `admin_orders_queue_view` | GET /api/dls/admin/orders?status=active | ❌ | Need to check |
| `admin_order_force_reassign` | POST /api/dls/admin/orders/{orderId}/force-reassign | ❌ | Need to check |
| `admin_pricing_profile_view` | GET /api/dls/admin/pricing/profiles | ❌ | Need to check |
| `admin_pricing_profile_update` | PATCH /api/dls/admin/pricing/profiles/{profileId} | ❌ | Need to check |
| `fin_settlement_batch_view` | GET /api/dls/fin/settlements/batches | ❌ | Need to check |
| `fin_run_settlement_batch` | POST /api/dls/fin/settlements/batches/run | ❌ | Need to check |
| `crm_view_order_case` | GET /api/dls/crm/cases/{caseId} | ❌ | Need to check |
| `crm_issue_adjustment` | POST /api/dls/fin/adjustments | ❌ | Need to check |
| `fleet_captains_map` | GET /api/dls/fleet/captains/map | ❌ | Need to check |
| `bi_dsh_kpis` | GET /api/dls/bi/kpis | ❌ | Need to check |

---

## Summary

### Total Operations: 67

### Status Breakdown:
- **✅ Complete (G1-G7):** 31 operations
- **⚠️ Global Services (G4, G6, G8, G9, G10, G11):** 6 operations (auth/settings)
- **❌ Missing (G9-G12):** 30 operations

### Missing Operations by Group:
- **G9 (Partner):** 12 operations
- **G10 (Captain):** 12 operations
- **G11 (Field):** 5 operations
- **G12 (Dashboards):** 10 operations

---

## Next Steps

1. **Verify existing operations** in OpenAPI for G9-G12
2. **Add missing operations** to OpenAPI
3. **Update Master OpenAPI**
4. **Create service files** for Partner, Captain, Field, and Dashboard operations
5. **Update placeholder clients**

---

**Last Updated:** 2025-01-27

