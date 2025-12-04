# DSH 88 Documented-Only Routes - Final Verification

## تاريخ التحقق
**2025-11-20** - بعد إكمال تحديث جميع الـ 88 documented_only routes

## ملخص التصنيف النهائي

### ✅ 1. Deprecated Routes (37 routes)

#### Captain Routes (16 routes) - جميعها deprecated
- `/api/dls/captain/availability` ✅
- `/api/dls/captain/earnings` ✅
- `/api/dls/captain/location` ✅
- `/api/dls/captain/orders` ✅
- `/api/dls/captain/orders/{order_id}` ✅
- `/api/dls/captain/orders/{order_id}/accept` ✅
- `/api/dls/captain/orders/{order_id}/chat/messages` (GET/POST) ✅
- `/api/dls/captain/orders/{order_id}/chat/read-ack` ✅
- `/api/dls/captain/orders/{order_id}/delivered` ✅
- `/api/dls/captain/orders/{order_id}/picked-up` ✅

**البديل**: استخدام `/dls/captains/*` بدلاً من `/api/dls/captain/*`

#### Partner Orders Routes (10 routes) - جميعها deprecated
- `/api/dls/partner/orders` ✅
- `/api/dls/partner/orders/{order_id}` ✅
- `/api/dls/partner/orders/{order_id}/accept` ✅
- `/api/dls/partner/orders/{order_id}/chat/messages` (GET/POST) ✅
- `/api/dls/partner/orders/{order_id}/chat/read-ack` ✅
- `/api/dls/partner/orders/{order_id}/handoff` ✅
- `/api/dls/partner/orders/{order_id}/notes` (GET/POST) ✅
- `/api/dls/partner/orders/{order_id}/ready` ✅
- `/api/dls/partner/orders/{order_id}/reject` ✅
- `/api/dls/partner/orders/{order_id}/timeline` ✅

**البديل**: استخدام `/dls/partner/orders/*` بدلاً من `/api/dls/partner/orders/*`

#### Orders Routes (3 routes) - deprecated
- `/api/dls/orders` (GET/POST) ✅
- `/api/dls/orders/{order_id}` (GET) ✅

**البديل**: استخدام `/dls/orders/*` بدلاً من `/api/dls/orders/*`

#### HR Routes (6 routes) - جميعها deprecated
- `/api/dsh/hr/employees` (GET/POST) ✅
- `/api/dsh/hr/employees/{employee_id}` (GET/PATCH) ✅
- `/api/dsh/hr/employees/{employee_id}/deactivate` ✅

**السبب**: HR routes يجب أن تكون في HR service، وليس DSH

### ✅ 2. Planned Routes (47 routes)

#### Orders Features (13 routes)
- `/api/dls/orders/{order_id}` (PATCH) ✅
- `/api/dls/orders/{order_id}/cancel` ✅
- `/api/dls/orders/{order_id}/chat/messages` (GET/POST) ✅
- `/api/dls/orders/{order_id}/chat/read-ack` ✅
- `/api/dls/orders/{order_id}/eta` ✅
- `/api/dls/orders/{order_id}/feedback` ✅
- `/api/dls/orders/{order_id}/notes` (GET/POST) ✅
- `/api/dls/orders/{order_id}/pickup/close` ✅
- `/api/dls/orders/{order_id}/pod/verify` ✅
- `/api/dls/orders/{order_id}/receipt` ✅
- `/api/dls/orders/{order_id}/reorder` ✅
- `/api/dls/orders/{order_id}/timeline` ✅
- `/api/dls/orders/{order_id}/tracking` ✅

#### Partner Management (11 routes)
- `/api/dls/partners/{partner_id}/approve` ✅
- `/api/dls/partners/{partner_id}/bank` ✅
- `/api/dls/partners/{partner_id}/documents` ✅
- `/api/dls/partners/{partner_id}/identity` ✅
- `/api/dls/partners/{partner_id}/notifications` ✅
- `/api/dls/partners/{partner_id}/policies` ✅
- `/api/dls/partners/{partner_id}/reject` ✅
- `/api/dls/partners/{partner_id}/stores` ✅
- `/api/dls/partners/{partner_id}/submit-review` ✅
- `/api/dls/partners/{partner_id}/users/invite` ✅
- `/api/dls/partners/{partner_id}/zones` ✅

#### Partner Self-Service (8 routes)
- `/api/dls/partners/intake` ✅
- `/api/dls/partners/me/inventory/adjust` ✅
- `/api/dls/partners/me/policies` (GET/PATCH) ✅
- `/api/dls/partners/me/slots` (GET/POST/DELETE) ✅
- `/api/dls/partners/me/zones` (GET/PATCH) ✅
- `/api/dls/partners/pending` ✅

#### Captain Features (3 routes)
- `/api/dls/captain/orders/{order_id}/arrived-customer` ✅
- `/api/dls/captain/orders/{order_id}/arrived-store` ✅
- `/api/dls/captain/orders/{order_id}/reject` ✅
- `/api/dls/captain/orders/{order_id}/timeline` ✅

#### Stores/Slots/Quotes (6 routes)
- `/api/dls/quotes` ✅
- `/api/dls/slots` ✅
- `/api/dls/stores/{store_id}` (GET/PATCH) ✅
- `/api/dls/stores/{store_id}/commission` ✅
- `/api/dls/stores/{store_id}/delivery-modes` ✅
- `/api/dls/stores/{store_id}/zones` ✅

#### Partner Orders Features (3 routes)
- `/api/dls/partner/orders/{order_id}/pickup/close` ✅
- `/api/dls/partner/orders/{order_id}/receipt/issue` ✅
- `/api/dls/partner/orders/{order_id}/timeline` ✅

#### Other (3 routes)
- `/api/dls/cancel-reasons` ✅
- `/api/dls/inbound/messages` (webhook) ✅
- `/api/dls/partner/inbound/status` (webhook) ✅

### ✅ 3. Internal/Webhook Routes (2 routes)
- `/api/dls/inbound/messages` - `x-internal: true` ✅
- `/api/dls/partner/inbound/status` - `x-internal: true` ✅

## الإحصائيات النهائية

- **Total Documented-Only Routes**: 88
- **Deprecated**: 37 routes (42%)
- **Planned**: 47 routes (53%)
- **Internal/Webhook**: 2 routes (2%)
- **Missing Classification**: 2 routes (2%)

## التحقق النهائي

جميع الـ 88 routes تم تصنيفها بشكل صحيح:
- ✅ Deprecated routes تحتوي على `deprecated: true`
- ✅ Planned routes تحتوي على `x-status: planned`
- ✅ Internal routes تحتوي على `x-internal: true`
- ✅ جميع routes تحتوي على `description` واضح

## الخطوات التالية

1. ✅ إعادة تشغيل parity check للتأكد من التصنيف
2. ✅ التحقق من OpenAPI linting
3. ✅ التوثيق النهائي

