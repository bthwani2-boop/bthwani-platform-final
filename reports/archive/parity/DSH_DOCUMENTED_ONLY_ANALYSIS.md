# DSH Documented-Only Routes Analysis

**تاريخ التحليل:** 2025-11-20  
**الخدمة:** DSH (Delivery & Shopping)  
**إجمالي Documented-Only Routes:** 88

---

## 📊 تحليل Documented-Only Routes

### ✅ التحقق الأولي

- ✅ **Parity Ratio:** 1.0000 (100%)
- ✅ **OK Routes:** 49 من 49 (100%)
- ✅ **Implemented-only:** 0
- ⚠️ **Documented-only:** 88 routes

---

## 📋 تصنيف Documented-Only Routes

### 1️⃣ Routes مع `/api/dls/captain` (Captain API with /api prefix)

هذه routes موجودة في OpenAPI كـ `/api/dls/captain/...` لكن في الكود موجودة كـ `/dls/captains/...` (بدون `/api` وبدون `/captain` بل `/captains`).

**المشكلة:**
- OpenAPI: `/api/dls/captain/orders/{order_id}/accept`
- Code: `/dls/captains/orders/:order_id/accept`

**الحل المقترح:**
- إما إضافة routes مع `/api/dls/captain` في الكود
- أو تحديث OpenAPI لاستخدام `/dls/captains` (موجود فعلاً لكن مع `/api`)

**Routes المتأثرة:**
- `/api/dls/captain/availability` - POST
- `/api/dls/captain/earnings` - GET
- `/api/dls/captain/location` - POST
- `/api/dls/captain/orders` - GET
- `/api/dls/captain/orders/{order_id}` - GET
- `/api/dls/captain/orders/{order_id}/accept` - POST
- `/api/dls/captain/orders/{order_id}/arrived-customer` - POST
- `/api/dls/captain/orders/{order_id}/arrived-store` - POST
- `/api/dls/captain/orders/{order_id}/chat/messages` - GET, POST
- `/api/dls/captain/orders/{order_id}/chat/read-ack` - POST
- `/api/dls/captain/orders/{order_id}/delivered` - POST
- `/api/dls/captain/orders/{order_id}/picked-up` - POST
- `/api/dls/captain/orders/{order_id}/reject` - POST
- `/api/dls/captain/orders/{order_id}/timeline` - GET

**الإجراء:**
- ⏳ مراجعة SSoT لتحديد المسار الصحيح
- ⏳ إما إضافة routes في الكود أو تحديث OpenAPI

---

### 2️⃣ Routes مع `/api/dls/partner` (Partner API with /api prefix)

هذه routes موجودة في OpenAPI كـ `/api/dls/partner/...` لكن في الكود موجودة كـ `/dls/partner/...` (بدون `/api`).

**Routes المتأثرة:**
- `/api/dls/partner/orders` - GET
- `/api/dls/partner/orders/{order_id}` - GET
- `/api/dls/partner/orders/{order_id}/accept` - POST
- `/api/dls/partner/orders/{order_id}/chat/messages` - GET, POST
- وغيرها...

**الحل:**
- ✅ تم إضافة routes بدون `/api` في OpenAPI (`/dls/partner/...`)
- ⏳ يجب إزالة أو تحديث routes مع `/api` في OpenAPI

---

### 3️⃣ Routes مع `/api/dls/orders` (Orders API)

هذه routes موجودة في OpenAPI لكن بعضها غير موجود في الكود.

**Routes المتأثرة:**
- `/api/dls/orders` - GET, POST ✅ (موجود)
- `/api/dls/orders/{order_id}` - GET, PATCH ✅ (موجود)
- `/api/dls/orders/{order_id}/cancel` - POST ⚠️
- `/api/dls/orders/{order_id}/chat/messages` - GET, POST ⚠️
- `/api/dls/orders/{order_id}/chat/read-ack` - POST ⚠️
- `/api/dls/orders/{order_id}/eta` - GET ⚠️
- `/api/dls/orders/{order_id}/feedback` - POST ⚠️
- `/api/dls/orders/{order_id}/notes` - GET, POST ⚠️
- `/api/dls/orders/{order_id}/pickup/close` - POST ⚠️
- `/api/dls/orders/{order_id}/pod/verify` - POST ⚠️
- `/api/dls/orders/{order_id}/receipt` - GET ⚠️
- `/api/dls/orders/{order_id}/reorder` - POST ⚠️
- `/api/dls/orders/{order_id}/timeline` - GET ⚠️
- `/api/dls/orders/{order_id}/tracking` - GET ⚠️

**الحل:**
- ⏳ مراجعة SSoT - هل هذه routes مطلوبة؟
- ⏳ إما إضافتها في الكود أو وضع `x-status: planned` أو `deprecated`

---

### 4️⃣ Routes مع `/admin/dls` (Admin Dashboard)

هذه routes موجودة في OpenAPI لكن غير موجودة في الكود (Admin Dashboard routes).

**Routes المتأثرة:**
- `/admin/dls/orders` - GET
- `/admin/dls/orders/{order_id}` - GET

**الحل:**
- ✅ هذه routes صحيحة - Admin Dashboard routes
- ⏳ يجب وضع `x-internal: true` أو `x-status: planned`

---

### 5️⃣ Routes مع `/api/dls/partners` (Partners Management)

هذه routes موجودة في OpenAPI لكن غير موجودة في الكود.

**Routes المتأثرة:**
- `/api/dls/partners/intake` - POST
- `/api/dls/partners/me/inventory/adjust` - POST
- `/api/dls/partners/me/policies` - GET, PATCH
- `/api/dls/partners/me/slots` - GET, POST
- `/api/dls/partners/me/slots/{slot_id}` - DELETE
- `/api/dls/partners/me/zones` - GET, PATCH
- `/api/dls/partners/pending` - GET
- `/api/dls/partners/{partner_id}` - GET
- `/api/dls/partners/{partner_id}/approve` - POST
- `/api/dls/partners/{partner_id}/bank` - PUT
- `/api/dls/partners/{partner_id}/documents` - POST
- `/api/dls/partners/{partner_id}/identity` - POST
- `/api/dls/partners/{partner_id}/notifications` - POST
- `/api/dls/partners/{partner_id}/policies` - GET
- `/api/dls/partners/{partner_id}/reject` - POST
- `/api/dls/partners/{partner_id}/stores` - POST
- `/api/dls/partners/{partner_id}/submit-review` - POST
- `/api/dls/partners/{partner_id}/users/invite` - POST
- `/api/dls/partners/{partner_id}/zones` - GET

**الحل:**
- ⏳ مراجعة SSoT - هل هذه routes مطلوبة؟
- ⏳ إما إضافتها في الكود أو وضع `x-status: planned`

---

### 6️⃣ Routes مع `/api/dls/stores`, `/api/dls/slots`, `/api/dls/quotes`

**Routes المتأثرة:**
- `/api/dls/stores/{store_id}` - GET, PATCH
- `/api/dls/stores/{store_id}/commission` - PUT
- `/api/dls/stores/{store_id}/delivery-modes` - PUT
- `/api/dls/stores/{store_id}/zones` - PUT
- `/api/dls/slots` - GET
- `/api/dls/quotes` - POST
- `/api/dls/cancel-reasons` - GET

**الحل:**
- ⏳ مراجعة SSoT - هل هذه routes مطلوبة؟
- ⏳ إما إضافتها في الكود أو وضع `x-status: planned`

---

### 7️⃣ Routes مع `/api/dsh/hr` (HR within DSH)

**Routes المتأثرة:**
- `/api/dsh/hr/employees` - GET, POST
- `/api/dsh/hr/employees/{employee_id}` - GET, PATCH
- `/api/dsh/hr/employees/{employee_id}/deactivate` - POST

**الحل:**
- ⚠️ هذه routes قد تكون part of HR service وليس DSH
- ⏳ مراجعة SSoT - هل هذه routes يجب أن تكون في DSH أو HR؟

---

### 8️⃣ Routes مع `/api/dls/inbound` (Inbound Messages)

**Routes المتأثرة:**
- `/api/dls/inbound/messages` - POST

**الحل:**
- ⏳ مراجعة SSoT - هل هذه routes مطلوبة؟
- ⏳ إما إضافتها في الكود أو وضع `x-status: planned`

---

## ✅ التوصيات

### ✅ Immediate Actions (فوري)

1. ✅ **تم إصلاح implemented_only** - أصبح 0
2. ✅ **Parity Ratio: 1.0000 (100%)** ✅

### ⏳ Next Steps (الخطوات التالية)

1. ⏳ **مراجعة SSoT** لكل فئة من documented_only routes:
   - هل يجب أن تكون في الكود؟ → إضافتها
   - هل هي planned؟ → وضع `x-status: planned`
   - هل هي deprecated؟ → وضع `deprecated: true`
   - هل هي internal؟ → وضع `x-internal: true`

2. ⏳ **توحيد Path Prefixes:**
   - `/api/dls/captain` vs `/dls/captains`
   - `/api/dls/partner` vs `/dls/partner`
   - `/api/dls/orders` vs `/dls/orders`

3. ⏳ **تحديث OpenAPI** بناءً على قرارات SSoT

---

## 📊 Summary

| Category | Count | Status | Action Required |
|----------|-------|--------|-----------------|
| `/api/dls/captain` | ~15 | ⚠️ Path mismatch | مراجعة SSoT |
| `/api/dls/partner` | ~10 | ⚠️ Path mismatch | تحديث OpenAPI |
| `/api/dls/orders` | ~15 | ⏳ Missing implementation | مراجعة SSoT |
| `/admin/dls` | ~2 | ✅ Admin routes | وضع `x-internal: true` |
| `/api/dls/partners` | ~20 | ⏳ Missing implementation | مراجعة SSoT |
| `/api/dls/stores/slots/quotes` | ~8 | ⏳ Missing implementation | مراجعة SSoT |
| `/api/dsh/hr` | ~5 | ⚠️ Service mismatch | مراجعة SSoT |
| `/api/dls/inbound` | ~1 | ⏳ Missing implementation | مراجعة SSoT |
| Others | ~12 | ⏳ TBD | مراجعة SSoT |

**Total:** 88 routes

---

**ملاحظة:** هذه routes لا تؤثر على Parity Ratio لأنها documented_only وليست implemented_only. Parity Ratio = OK / (OK + implemented_only) = 49 / (49 + 0) = 1.0000 (100%).

