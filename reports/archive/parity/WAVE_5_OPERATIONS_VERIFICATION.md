# Wave-5: DSH Operations Verification Report

**Date:** 2025-01-27  
**Status:** 🔍 **VERIFICATION IN PROGRESS**

---

## Overview

This report verifies all DSH operations from the CSV against:
1. Master OpenAPI specification
2. Current `dshService.ts` implementation
3. Generated SDK clients

---

## CSV Operations Analysis

### G1: Discovery & Entry

| Operation Key | API Example | Expected OperationId | Status |
|---------------|-------------|---------------------|--------|
| `home_load` | `GET /api/dls/home` | `dls_home_get` | ⏳ To Verify |
| `zone_change` | `POST /api/dls/zone/select` | `dls_zone_select` | ⏳ To Verify |
| `home_banners` | `GET /api/dls/home/banners` | `dls_home_banners` | ⏳ To Verify |

### G2: Browsing & Catalog

| Operation Key | API Example | Expected OperationId | Status |
|---------------|-------------|---------------------|--------|
| `list_categories` | `GET /api/dls/categories` | `dls_categories_list` | ⏳ To Verify |
| `list_stores` | `GET /api/dls/stores` | `dls_stores_list` | ⏳ To Verify |
| `get_store` | `GET /api/dls/stores/{storeId}` | `dls_store_get` | ⏳ To Verify |
| `list_store_items` | `GET /api/dls/stores/{storeId}/items` | `dls_store_items_list` | ⏳ To Verify |
| `search_items` | `GET /api/dls/search` | `dls_search` | ⏳ To Verify |

### G3: Cart & Pricing

| Operation Key | API Example | Expected OperationId | Status |
|---------------|-------------|---------------------|--------|
| `init_cart` | `POST /api/dls/cart/init` | `dls_cart_init` | ⏳ To Verify |
| `add_item_to_cart` | `POST /api/dls/cart/{cartId}/items` | `dls_cart_items_add` | ⏳ To Verify |
| `update_cart_item` | `PATCH /api/dls/cart/{cartId}/items/{itemId}` | `dls_cart_items_update` | ⏳ To Verify |
| `price_cart` | `GET /api/dls/cart/{cartId}/pricing` | `dls_cart_pricing` | ⏳ To Verify |
| `apply_coupon` | `POST /api/dls/cart/{cartId}/coupon/apply` | `dls_cart_coupon_apply` | ⏳ To Verify |

### G4: Checkout

| Operation Key | API Example | Expected OperationId | Status |
|---------------|-------------|---------------------|--------|
| `manage_addresses` | `POST /api/user/addresses` | `user_addresses_create` | ⏳ To Verify |
| `select_payment_method` | `POST /api/dls/checkout/payment-method` | `dls_checkout_payment_method` | ⏳ To Verify |
| `place_order` | `POST /api/dls/orders` | `dls_orders_create` | ✅ Verified (dsh_orders_create) |

### G5: Order Lifecycle

| Operation Key | API Example | Expected OperationId | Status |
|---------------|-------------|---------------------|--------|
| `list_active_orders` | `GET /api/dls/orders?status=active` | `dls_orders_list` | ✅ Verified (dsh_orders_list) |
| `get_order_details` | `GET /api/dls/orders/{orderId}` | `dls_order_get` | ✅ Verified (dsh_order_get) |
| `track_order` | `GET /api/dls/orders/{orderId}/tracking` | `dls_orders_track` | ✅ Verified (dsh_orders_track) |
| `poll_order_status` | `GET /api/dls/orders/{orderId}/status` | `dls_order_status` | ⏳ To Verify |
| `cancel_order` | `POST /api/dls/orders/{orderId}/cancel` | `dls_orders_cancel` | ✅ Verified (dsh_orders_cancel) |

### G6: Chat & Notifications

| Operation Key | API Example | Expected OperationId | Status |
|---------------|-------------|---------------------|--------|
| `open_order_chat` | `GET /api/dls/orders/{orderId}/chat` | `dls_chat_get` | ⏳ To Verify |
| `list_chat_messages` | `GET /api/dls/orders/{orderId}/chat/messages` | `dls_chat_list` | ✅ Verified (dls_chat_list) |
| `send_chat_message` | `POST /api/dls/orders/{orderId}/chat/messages` | `dls_chat_send` | ✅ Verified (dls_chat_send) |
| `register_device_token` | `POST /api/user/devices/register` | `user_devices_register` | ⏳ To Verify |
| `view_pod` | `GET /api/dls/orders/{orderId}/pod` | `dls_order_pod_get` | ⏳ To Verify |
| `confirm_pod_code` | `POST /api/dls/orders/{orderId}/pod/confirm` | `dls_order_pod_confirm` | ⏳ To Verify |

### G7: Post-Order & History

| Operation Key | API Example | Expected OperationId | Status |
|---------------|-------------|---------------------|--------|
| `rate_order` | `POST /api/dls/orders/{orderId}/rating` | `dls_order_rating` | ⏳ To Verify |
| `list_order_history` | `GET /api/dls/orders?status=history` | `dls_orders_list` | ✅ Verified (dsh_orders_list) |
| `reorder` | `POST /api/dls/orders/{orderId}/reorder` | `dls_order_reorder` | ⏳ To Verify |
| `open_dispute` | `POST /api/dls/orders/{orderId}/disputes` | `dls_order_dispute_create` | ⏳ To Verify |
| `thwani_support_request` | `POST /api/dls/thwani/support-requests` | `dls_thwani_request_create` | ⏳ To Verify |

### G8: User Settings

| Operation Key | API Example | Expected OperationId | Status |
|---------------|-------------|---------------------|--------|
| `set_language` | `POST /api/user/settings/language` | `user_settings_language` | ⏳ To Verify |
| `set_notification_prefs` | `POST /api/user/settings/notifications` | `user_settings_notifications` | ⏳ To Verify |
| `set_location_permission` | `POST /api/user/settings/location-permission` | `user_settings_location` | ⏳ To Verify |

---

## Current dshService.ts Methods

### ✅ Implemented Methods

1. `getOrders()` → `dshClient.dsh_orders_list`
2. `getOrderDetails()` → `dshClient.dsh_order_get`
3. `createOrder()` → `dshClient.dsh_orders_create`
4. `updateOrder()` → `dshClient.dsh_orders_update`
5. `cancelOrder()` → `dshClient.dsh_orders_cancel`
6. `createQuote()` → `dshClient.dsh_quotes_create`
7. `getTracking()` → `dshClient.dsh_orders_track`
8. `getChatMessages()` → `dshClient.dls_chat_list`
9. `sendChatMessage()` → `dshClient.dls_chat_send`
10. `markChatAsRead()` → `dshClient.dls_chat_read_ack`
11. `getNotes()` → `dshClient.dls_order_notes_list`
12. `createNote()` → `dshClient.dls_order_notes_create`

### ⏳ Missing Methods (from CSV)

1. `loadHome()` - Home feed
2. `changeZone()` - Zone selection
3. `getBanners()` - Home banners
4. `listCategories()` - Categories list
5. `listStores()` - Stores list
6. `getStoreDetails()` - Store details
7. `listStoreItems()` - Store menu/items
8. `searchItems()` - Search functionality
9. `initCart()` - Cart initialization
10. `addItemToCart()` - Add to cart
11. `updateCartItem()` - Update cart item
12. `priceCart()` - Cart pricing
13. `applyCoupon()` - Apply coupon
14. `selectPaymentMethod()` - Payment method selection
15. `pollOrderStatus()` - Order status polling
16. `viewPoD()` - View proof of delivery
17. `confirmPoDCode()` - Confirm delivery code
18. `rateOrder()` - Order rating
19. `reorder()` - Reorder functionality (partially implemented)
20. `openDispute()` - Open dispute
21. `createThwaniRequest()` - Thwani support request

---

## Action Items

### 1. Verify OpenAPI Operations
- [ ] Check if all CSV operations exist in Master OpenAPI
- [ ] Verify operationIds match expected naming
- [ ] Verify paths match expected patterns

### 2. Update dshService.ts
- [ ] Add missing methods for all CSV operations
- [ ] Map to correct SDK operationIds
- [ ] Ensure consistent naming

### 3. Update SDK Client
- [ ] Verify all operations are in placeholder client
- [ ] Regenerate if needed

### 4. Update Tests
- [ ] Add tests for new methods
- [ ] Verify all operations are tested

---

**Last Updated:** 2025-01-27  
**Status:** 🔍 Verification in progress

