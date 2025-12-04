# Wave-1: Backend-only & Documented-only Cleanup

**تاريخ الإنشاء:** 2025-01-XX  
**الهدف:** تنظيف Backend-only و Documented-only على مستوى الخدمة

---

## 📊 ملخص الحالة الحالية

من آخر تقرير parity (`reports/routes_parity_report.csv`):

- **Total Operations:** 659
- **✅ Matched:** 190 (28.8%)
- **⚠️ Backend-only:** 108 (16.4%)
  - User-facing (NEEDS_TRACEABILITY): 83
  - Admin/Internal (NEEDS_EXCEPTION): 25
- **🔔 Exceptions:** 361 (54.8%)

---

## 🎯 التوزيع حسب الخدمة

### Backend-only Routes (108 total)

| Service | Count | Priority | Notes |
|---------|-------|----------|-------|
| **DSH** | 50 | 🔴 High | Mix of user-facing and admin |
| **Partner** | 20 | 🟡 Medium | Mostly admin/portal routes |
| **DLS** | 15 | 🔴 High | User-facing operations |
| **ARB** | 11 | 🟡 Medium | User-facing operations |
| **SND** | 7 | 🟡 Medium | User-facing operations |
| **WLT** | 3 | 🟢 Low | Admin/internal routes |
| **KNZ** | 2 | 🟢 Low | Admin routes |

---

## ✅ قائمة العمل لكل خدمة

### 1. DSH (50 routes) - 🔴 Priority 1

**الهدف:** تقليل Backend-only من 50 إلى 0

#### User-facing (NEEDS_TRACEABILITY) - ~40 routes

- [ ] `dsh_home_load` - GET `/api/dls/home` (APP-USER)
- [ ] `dsh_home_banners_list` - GET `/api/dls/home/banners` (APP-USER)
- [ ] `dsh_zone_change` - POST `/api/dls/zone/select` (APP-USER)
- [ ] `dsh_stores_list` - GET `/api/dls/stores` (APP-USER)
- [ ] `dsh_store_items_list` - GET `/api/dls/stores/{store_id}/items` (APP-USER)
- [ ] `dsh_search_items` - GET `/api/dls/search` (APP-USER)
- [ ] `dsh_cart_init` - POST `/api/dls/cart/init` (APP-USER)
- [ ] `dsh_cart_item_add` - POST `/api/dls/cart/{cart_id}/items` (APP-USER)
- [ ] `dsh_cart_item_update` - PATCH `/api/dls/cart/{cart_id}/items/{item_id}` (APP-USER)
- [ ] `dsh_cart_price` - GET `/api/dls/cart/{cart_id}/pricing` (APP-USER)
- [ ] `dsh_cart_coupon_apply` - POST `/api/dls/cart/{cart_id}/coupon/apply` (APP-USER)
- [ ] `dsh_checkout_payment_method_select` - POST `/api/dls/checkout/payment-method` (APP-USER)
- [ ] `dsh_order_chat_open` - GET `/api/dls/orders/{order_id}/chat` (APP-USER)
- [ ] `dsh_order_dispute_open` - POST `/api/dls/orders/{order_id}/disputes` (APP-USER)
- [ ] `dls_partner_store_get` - GET `/api/dls/partner/store` (APP-PARTNER)
- [ ] `dls_partner_store_update` - PATCH `/api/dls/partner/store` (APP-PARTNER)
- [ ] `dls_partner_store_toggle_open` - POST `/api/dls/partner/store/toggle-open` (APP-PARTNER)
- [ ] `dls_partner_menu_items_list` - GET `/api/dls/partner/menu/items` (APP-PARTNER)
- [ ] `dls_partner_menu_items_create` - POST `/api/dls/partner/menu/items` (APP-PARTNER)
- [ ] `dls_partner_menu_items_update` - PATCH `/api/dls/partner/menu/items` (APP-PARTNER)
- [ ] `dls_partner_menu_items_toggle_availability` - POST `/api/dls/partner/menu/items/{itemId}/toggle-availability` (APP-PARTNER)
- [ ] `dls_partner_finance_summary` - GET `/api/dls/partner/finance/summary` (APP-PARTNER)
- [ ] `dls_partner_orders_preparing` - POST `/api/dls/partner/orders/{order_id}/preparing` (APP-PARTNER)
- [ ] `dls_field_store_prospect_create` - POST `/api/dls/field/stores/prospects` (APP-FIELD)
- [ ] `dls_field_store_visit_log` - POST `/api/dls/field/stores/{storeId}/visits` (APP-FIELD)
- [ ] `dls_field_store_geo_pin` - POST `/api/dls/field/stores/{storeId}/geo` (APP-FIELD)
- [ ] `dls_field_store_activation_request` - POST `/api/dls/field/stores/{storeId}/activation-request` (APP-FIELD)
- [ ] `dsh_thwani_request_list` - GET `/api/dls/thwani/requests` (APP-USER)
- [ ] `dsh_thwani_request_create` - POST `/api/dls/thwani/requests` (APP-USER)
- [ ] `dsh_thwani_request_get` - GET `/api/dls/thwani/requests/{request_id}` (APP-USER)
- [ ] `dsh_thwani_request_close` - POST `/api/dls/thwani/requests/{request_id}/close` (APP-USER)
- [ ] `dsh_thwani_request_messages_list` - GET `/api/dls/thwani/requests/{request_id}/messages` (APP-USER)
- [ ] `dsh_thwani_request_message_create` - POST `/api/dls/thwani/requests/{request_id}/messages` (APP-USER)
- [ ] `dsh_thwani_captain_requests_list` - GET `/api/dls/thwani/captain/requests` (APP-CAPTAIN)
- [ ] `dsh_thwani_captain_request_get` - GET `/api/dls/thwani/captain/requests/{request_id}` (APP-CAPTAIN)
- [ ] `dsh_thwani_captain_request_accept` - POST `/api/dls/thwani/captain/requests/{request_id}` (APP-CAPTAIN)
- [ ] `dsh_thwani_captain_request_accept_path` - POST `/api/dls/thwani/captain/requests/{request_id}/accept` (APP-CAPTAIN)
- [ ] `dsh_thwani_captain_request_status_update` - POST `/api/dls/thwani/captain/requests/{request_id}/status` (APP-CAPTAIN)
- [ ] `dsh_thwani_captain_request_close_code_generate` - POST `/api/dls/thwani/captain/requests/{request_id}/close-code` (APP-CAPTAIN)
- [ ] `dsh_thwani_captain_request_messages_list` - GET `/api/dls/thwani/captain/requests/{request_id}/messages` (APP-CAPTAIN)
- [ ] `dsh_thwani_captain_request_message_create` - POST `/api/dls/thwani/captain/requests/{request_id}/messages` (APP-CAPTAIN)
- [ ] `dsh_shein_request_list` - GET `/api/dls/shein/requests` (APP-USER)
- [ ] `dsh_shein_request_create` - POST `/api/dls/shein/requests` (APP-USER)
- [ ] `dsh_shein_request_get` - GET `/api/dls/shein/requests/{request_id}` (APP-USER)
- [ ] `dsh_shein_request_confirm` - PATCH `/api/dls/shein/requests/{request_id}/confirm` (APP-USER)
- [ ] `dsh_shein_request_cancel` - PATCH `/api/dls/shein/requests/{request_id}/cancel` (APP-USER)
- [ ] `dsh_partner_profile_get` - GET `/dls/partner/profile` (APP-PARTNER)
- [ ] `dsh_partner_order_accept` - POST `/dls/partner/orders/{order_id}` (APP-PARTNER)
- [ ] `dsh_partner_order_prepare` - POST `/dls/partner/orders/{order_id}/prepare` (APP-PARTNER)
- [ ] `dsh_categories_featured_list` - GET `/api/dls/categories/featured` (APP-USER)
- [ ] `dsh_customer_profile_get` - GET `/dls/customers/me` (APP-USER)
- [ ] `dsh_customer_profile_update` - PATCH `/dls/customers/me` (APP-USER)
- [ ] `dsh_customer_addresses_list` - GET `/dls/customers/addresses` (APP-USER)
- [ ] `dsh_customer_preferences_get` - GET `/dls/customers/preferences` (APP-USER)
- [ ] `dsh_captain_profile_get` - GET `/dls/captains/me` (APP-CAPTAIN)
- [ ] `dsh_captain_orders_list` - GET `/dls/captains/orders` (APP-CAPTAIN)
- [ ] `dsh_captain_order_get` - GET `/dls/captains/orders/{order_id}` (APP-CAPTAIN)
- [ ] `dsh_captain_order_accept` - PATCH `/dls/captains/orders/{order_id}` (APP-CAPTAIN)
- [ ] `dsh_captain_order_pickup` - PATCH `/dls/captains/orders/{order_id}/pickup` (APP-CAPTAIN)
- [ ] `dsh_captain_order_deliver` - PATCH `/dls/captains/orders/{order_id}/deliver` (APP-CAPTAIN)
- [ ] `dsh_captain_order_change_wallet` - PATCH `/dls/captains/orders/{order_id}/change-wallet` (APP-CAPTAIN)
- [ ] `dsh_captain_order_accept_alt` - PATCH `/dls/captains/orders/{order_id}/accept` (APP-CAPTAIN)
- [ ] `dsh_thwani_request_status_update` - POST `/api/dls/thwani/requests/{request_id}/status` (APP-USER)

**الإجراء:** إضافة صفوف في `traces/TRACE_TABLE.csv` لكل route مع surface_id و screen_id المناسبين.

#### Admin/Internal (NEEDS_EXCEPTION) - ~10 routes

- [ ] `dls_captain_status_toggle` - POST `/api/dls/captain/status` (APP-CAPTAIN)
- [ ] `dls_captain_cod_balance` - GET `/api/dls/captain/cod-balance` (APP-CAPTAIN)

**الإجراء:** إضافة إلى `traces/TRACE_EXCEPTIONS.yaml` تحت فئة `internal` أو `admin` مع سبب واضح.

---

### 2. Partner (20 routes) - 🟡 Priority 2

**الهدف:** تقليل Backend-only من 20 إلى 0

#### Admin/Portal Routes (NEEDS_EXCEPTION) - 20 routes

- [ ] `partner_portal_dashboard_get` - GET `/partner/portal/dashboard` (Store)
- [ ] `partner_portal_orders_list` - GET `/partner/portal/orders` (DSH Orders)
- [ ] `partner_portal_orders_get` - GET `/partner/portal/orders/{order_id}` (DSH Orders)
- [ ] `partner_portal_orders_accept` - POST `/partner/portal/orders/{order_id}/accept` (DSH Orders)
- [ ] `partner_portal_orders_reject` - POST `/partner/portal/orders/{order_id}/reject` (DSH Orders)
- [ ] `partner_portal_orders_ready` - POST `/partner/portal/orders/{order_id}/ready` (DSH Orders)
- [ ] `partner_portal_orders_handoff` - POST `/partner/portal/orders/{order_id}/handoff` (DSH Orders)
- [ ] `partner_portal_bookings_list` - GET `/partner/portal/bookings` (ARB Bookings)
- [ ] `partner_portal_bookings_get` - GET `/partner/portal/bookings/{booking_id}` (ARB Bookings)
- [ ] `partner_portal_bookings_confirm` - POST `/partner/portal/bookings/{booking_id}/confirm` (ARB Bookings)
- [ ] `partner_portal_bookings_reject` - POST `/partner/portal/bookings/{booking_id}/reject` (ARB Bookings)
- [ ] `partner_portal_finance_overview_get` - GET `/partner/portal/finance/overview` (Finance)
- [ ] `partner_portal_finance_ledger_get` - GET `/partner/portal/finance/ledger` (Finance)
- [ ] `partner_portal_finance_settlements_list` - GET `/partner/portal/finance/settlements` (Finance)
- [ ] `partner_portal_finance_exports_post` - POST `/partner/portal/finance/exports` (Finance)
- [ ] `partner_portal_subscriptions_status_get` - GET `/partner/portal/subscriptions/status` (Subscriptions)
- [ ] `partner_portal_subscriptions_plans_get` - GET `/partner/portal/subscriptions/plans` (Subscriptions)
- [ ] `partner_portal_subscriptions_checkout_post` - POST `/partner/portal/subscriptions/checkout` (Subscriptions)
- [ ] `partner_portal_store_toggle_post` - POST `/partner/portal/store/toggle` (Store)
- [ ] `partner_portal_branches_list` - GET `/partner/portal/branches` (Store)

**الإجراء:** إضافة إلى `traces/TRACE_EXCEPTIONS.yaml` تحت فئة `admin` مع سبب: "Partner Portal Dashboard Routes (Web-based, not mobile app)".

---

### 3. DLS (15 routes) - 🔴 Priority 1

**ملاحظة:** بعض هذه Routes قد تكون مكررة مع DSH. تحقق من التصنيف الفعلي.

**الإجراء:** نفس إجراء DSH - إضافة إلى TRACE_TABLE أو EXCEPTIONS حسب التصنيف.

---

### 4. ARB (11 routes) - 🟡 Priority 2

**الهدف:** تقليل Backend-only من 11 إلى 0

#### User-facing (NEEDS_TRACEABILITY) - 11 routes

- [ ] `arb_bookings_update_status_via_path` - POST `/api/arb/bookings/{booking_id}/status` (APP-USER;APP-PARTNER)
- [ ] `arb_bookings_confirm` - POST `/api/arb/bookings/{booking_id}/confirm` (APP-USER;APP-PARTNER)
- [ ] `arb_bookings_reject` - POST `/api/arb/bookings/{booking_id}/reject` (APP-USER;APP-PARTNER)
- [ ] `arb_chat_escalate` - POST `/api/arb/bookings/{booking_id}/chat/escalate` (APP-USER;APP-PARTNER)
- [ ] `arb_amendments_list` - GET `/api/arb/bookings/{booking_id}/amendments` (APP-USER;APP-PARTNER)
- [ ] `arb_amendments_create` - POST `/api/arb/bookings/{booking_id}/amendments` (APP-USER;APP-PARTNER)
- [ ] `arb_amendments_accept` - POST `/api/arb/bookings/{booking_id}/amendments/{amendment_id}/accept` (APP-USER;APP-PARTNER)
- [ ] `arb_amendments_reject` - POST `/api/arb/bookings/{booking_id}/amendments/{amendment_id}/reject` (APP-USER;APP-PARTNER)
- [ ] `arb_partner_bookings_get` - GET `/api/arb/partner/bookings/{booking_id}` (APP-PARTNER)
- [ ] `arb_partner_bookings_confirm` - POST `/api/arb/partner/bookings/{booking_id}/confirm` (APP-PARTNER)
- [ ] `arb_partner_bookings_reject` - POST `/api/arb/partner/bookings/{booking_id}/reject` (APP-PARTNER)

**الإجراء:** إضافة صفوف في `traces/TRACE_TABLE.csv` لكل route.

---

### 5. SND (7 routes) - 🟡 Priority 2

**الهدف:** تقليل Backend-only من 7 إلى 0

#### User-facing (NEEDS_TRACEABILITY) - 7 routes

- [ ] `snd_provider_requests_list` - GET `/api/snd/provider/requests` (APP-PARTNER)
- [ ] `snd_provider_request_get` - GET `/api/snd/provider/requests/{request_id}` (APP-PARTNER)
- [ ] `snd_provider_request_accept` - POST `/api/snd/provider/requests/{request_id}/accept` (APP-PARTNER)
- [ ] `snd_provider_request_status_update` - PATCH `/api/snd/provider/requests/{request_id}/status` (APP-PARTNER)
- [ ] `snd_provider_messages_list` - GET `/api/snd/provider/requests/{request_id}/messages` (APP-PARTNER)
- [ ] `snd_provider_message_create` - POST `/api/snd/provider/requests/{request_id}/messages` (APP-PARTNER)
- [ ] `snd_provider_request_complete` - POST `/api/snd/provider/requests/{request_id}/complete` (APP-PARTNER)

**الإجراء:** إضافة صفوف في `traces/TRACE_TABLE.csv` لكل route.

---

### 6. WLT (3 routes) - 🟢 Priority 3

**الهدف:** تقليل Backend-only من 3 إلى 0

#### Admin/Internal (NEEDS_EXCEPTION) - 3 routes

- [ ] `wlt_subscriptions_invoices_list` - GET `/subscriptions/invoices` (Subscriptions)
- [ ] `wlt_subscriptions_invoice_get` - GET `/subscriptions/invoices/{invoice_id}` (Subscriptions)
- [ ] `wlt_subscriptions_cancel` - POST `/subscriptions/cancel` (Subscriptions)

**الإجراء:** إضافة إلى `traces/TRACE_EXCEPTIONS.yaml` تحت فئة `internal` أو `admin`.

---

### 7. KNZ (2 routes) - 🟢 Priority 3

**الهدف:** تقليل Backend-only من 2 إلى 0

#### Admin/Internal (NEEDS_EXCEPTION) - 2 routes

- [ ] `knz_toggle_favorite` - POST `/knz/listings/{listing_id}/favorite` (KNZ Public Listings)
- [ ] `knz_fund_escrow` - POST `/knz/orders/{id}/pay` (KNZ Public Orders)

**الإجراء:** إضافة إلى `traces/TRACE_EXCEPTIONS.yaml` تحت فئة `internal` مع سبب واضح.

---

## 📝 Documented-only Routes

**ملاحظة:** التقرير الحالي لا يظهر `documented-only` routes بشكل منفصل. قد تكون موجودة في تقارير أخرى أو تحتاج إلى فحص يدوي.

**الإجراء المطلوب:**

1. فحص `oas/services/*/openapi.yaml` لكل خدمة
2. مقارنة مع controllers الفعلية في `services/srv-*/`
3. إما:
   - إزالة Operation من OpenAPI إذا كان obsolete
   - أو تنفيذ Route في Backend إذا كان مطلوبًا

---

## 🔄 دورة العمل

بعد كل دفعة تعديلات (5-10 routes):

```powershell
pnpm run build:openapi
pnpm exec tsx scripts/check-routes-parity.ts
```

**التحقق:**
- عدد Backend-only يجب أن ينخفض
- عدد Documented-only يجب أن ينخفض
- عدد Matched يجب أن يزيد

---

## ✅ معايير الإكمال

Wave-1 تعتبر مكتملة عندما:

- [ ] Backend-only = 0 لكل خدمة (أو مستثنى رسميًا)
- [ ] Documented-only = 0 لكل خدمة
- [ ] كل user-facing operation له trace في TRACE_TABLE
- [ ] كل admin/internal route مستثنى في TRACE_EXCEPTIONS مع سبب واضح

---

**آخر تحديث:** 2025-01-XX  
**الحالة:** 🔄 قيد التنفيذ

