# Wave-5: CSV Operations Detailed Status

**Date:** 2025-01-27  
**Total Operations:** 35

---

## ✅ Implemented Operations (13/35 = 37%)

### G4: Checkout (1/3)
| Operation | API | Status | Method |
|-----------|-----|--------|--------|
| `place_order` | POST /api/dls/orders | ✅ | `createOrder()` |

### G5: Order Lifecycle (5/5) ✅ **100%**
| Operation | API | Status | Method |
|-----------|-----|--------|--------|
| `list_active_orders` | GET /api/dls/orders?status=active | ✅ | `getOrders(status='active')` |
| `get_order_details` | GET /api/dls/orders/{orderId} | ✅ | `getOrderDetails()` |
| `track_order` | GET /api/dls/orders/{orderId}/tracking | ✅ | `getTracking()` |
| `poll_order_status` | GET /api/dls/orders/{orderId}/status | ✅ | `pollOrderStatus()` |
| `cancel_order` | POST /api/dls/orders/{orderId}/cancel | ✅ | `cancelOrder()` |

### G6: Chat & Notifications (4/6)
| Operation | API | Status | Method |
|-----------|-----|--------|--------|
| `list_chat_messages` | GET /api/dls/orders/{orderId}/chat/messages | ✅ | `getChatMessages()` |
| `send_chat_message` | POST /api/dls/orders/{orderId}/chat/messages | ✅ | `sendChatMessage()` |
| `view_pod` | GET /api/dls/orders/{orderId}/pod | ✅ | `getPoD()` |
| `confirm_pod_code` | POST /api/dls/orders/{orderId}/pod/confirm | ✅ | `confirmPoDCode()` |
| `open_order_chat` | GET /api/dls/orders/{orderId}/chat | ❌ | Missing |
| `register_device_token` | POST /api/user/devices/register | ❌ | Global service |

### G7: Post-Order & History (3/5)
| Operation | API | Status | Method |
|-----------|-----|--------|--------|
| `rate_order` | POST /api/dls/orders/{orderId}/rating | ✅ | `submitFeedback()` |
| `list_order_history` | GET /api/dls/orders?status=history | ✅ | `getOrders(status='history')` |
| `reorder` | POST /api/dls/orders/{orderId}/reorder | ✅ | `reorder()` |
| `open_dispute` | POST /api/dls/orders/{orderId}/disputes | ❌ | Missing |
| `thwani_support_request` | POST /api/dls/thwani/support-requests | ❌ | Missing (but `dsh_thwani_request_create` exists) |

---

## ❌ Missing Operations (22/35 = 63%)

### G1: Discovery & Entry (0/3)
| Operation | API | OpenAPI Status | Notes |
|-----------|-----|----------------|-------|
| `home_load` | GET /api/dls/home | ❌ Not found | Need to check if exists |
| `zone_change` | POST /api/dls/zone/select | ❌ Not found | Need to check if exists |
| `home_banners` | GET /api/dls/home/banners | ❌ Not found | Need to check if exists |

### G2: Browsing & Catalog (0/5)
| Operation | API | OpenAPI Status | Notes |
|-----------|-----|----------------|-------|
| `list_categories` | GET /api/dls/categories | ✅ Found | `dsh_categories_list` |
| `list_stores` | GET /api/dls/stores | ⚠️ Partial | `dls_store_get` exists, but list may be different |
| `get_store` | GET /api/dls/stores/{storeId} | ✅ Found | `dls_store_get` |
| `list_store_items` | GET /api/dls/stores/{storeId}/items | ❌ Not found | Need to check |
| `search_items` | GET /api/dls/search | ❌ Not found | Need to check |

### G3: Cart & Pricing (0/5)
| Operation | API | OpenAPI Status | Notes |
|-----------|-----|----------------|-------|
| `init_cart` | POST /api/dls/cart/init | ❌ Not found | Need to check |
| `add_item_to_cart` | POST /api/dls/cart/{cartId}/items | ❌ Not found | Need to check |
| `update_cart_item` | PATCH /api/dls/cart/{cartId}/items/{itemId} | ❌ Not found | Need to check |
| `price_cart` | GET /api/dls/cart/{cartId}/pricing | ❌ Not found | Need to check |
| `apply_coupon` | POST /api/dls/cart/{cartId}/coupon/apply | ❌ Not found | Need to check |

### G4: Checkout (2/3)
| Operation | API | OpenAPI Status | Notes |
|-----------|-----|----------------|-------|
| `manage_addresses` | POST /api/user/addresses | ⚠️ Global | `dsh_customer_addresses_list` exists |
| `select_payment_method` | POST /api/dls/checkout/payment-method | ❌ Not found | Need to check |
| `place_order` | POST /api/dls/orders | ✅ Implemented | `createOrder()` |

### G6: Chat & Notifications (2/6)
| Operation | API | OpenAPI Status | Notes |
|-----------|-----|----------------|-------|
| `open_order_chat` | GET /api/dls/orders/{orderId}/chat | ⚠️ May use `dls_chat_list` | Check if separate endpoint |
| `register_device_token` | POST /api/user/devices/register | ⚠️ Global | Not DSH service |

### G7: Post-Order & History (2/5)
| Operation | API | OpenAPI Status | Notes |
|-----------|-----|----------------|-------|
| `open_dispute` | POST /api/dls/orders/{orderId}/disputes | ❌ Not found | May be in ARB service |
| `thwani_support_request` | POST /api/dls/thwani/support-requests | ✅ Found | `dsh_thwani_request_create` exists |

### G8: User Settings (0/3) - Global Services
| Operation | API | OpenAPI Status | Notes |
|-----------|-----|----------------|-------|
| `set_language` | POST /api/user/settings/language | ⚠️ Global | Not DSH service |
| `set_notification_prefs` | POST /api/user/settings/notifications | ⚠️ Global | Not DSH service |
| `set_location_permission` | POST /api/user/settings/location-permission | ⚠️ Global | Not DSH service |

---

## Summary

### Implementation Status
- **Total:** 35 operations
- **Implemented:** 13 (37%)
- **Missing:** 22 (63%)

### By Group
- **G1 (Discovery):** 0/3 (0%) ❌
- **G2 (Browsing):** 0/5 (0%) ❌
- **G3 (Cart):** 0/5 (0%) ❌
- **G4 (Checkout):** 1/3 (33%) ⚠️
- **G5 (Order Lifecycle):** 5/5 (100%) ✅
- **G6 (Chat):** 4/6 (67%) ⚠️
- **G7 (Post-Order):** 3/5 (60%) ⚠️
- **G8 (Settings):** 0/3 (0%) ❌ (Global services)

### OpenAPI Availability
- **Found in OpenAPI:** ~8 operations
- **Not found in OpenAPI:** ~14 operations
- **Global services:** 3 operations (not DSH)

---

## Next Steps

1. **Verify OpenAPI** for missing operations
2. **Add missing methods** to `dshService.ts` for operations that exist in OpenAPI
3. **Update placeholder client** with new operations
4. **Document Global services** separately (not part of DSH service)

---

**Last Updated:** 2025-01-27

