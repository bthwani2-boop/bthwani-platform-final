# Wave-2: DSH Documented-Only Routes - Final Status

## تاريخ التحديث
**2025-11-20** - بعد إكمال Wave-2 DSH Service Remediation

## ملخص التحديثات المطبقة

### 1. Routes التي تم تصنيفها كـ `x-status: planned`
تم تصنيف **44 routes** كـ planned features:

#### Partner Management Routes (15 routes)
- `/api/dls/partners/{partner_id}/approve` - Partner approval
- `/api/dls/partners/{partner_id}/bank` - Bank details
- `/api/dls/partners/{partner_id}/documents` - Document upload
- `/api/dls/partners/{partner_id}/identity` - Identity submission
- `/api/dls/partners/{partner_id}/notifications` - Notifications dispatch
- `/api/dls/partners/{partner_id}/policies` - Policies retrieval
- `/api/dls/partners/{partner_id}/reject` - Partner rejection
- `/api/dls/partners/{partner_id}/stores` - Store creation
- `/api/dls/partners/{partner_id}/submit-review` - Review submission
- `/api/dls/partners/{partner_id}/users/invite` - Manager invitation
- `/api/dls/partners/{partner_id}/zones` - Zones retrieval

#### Stores/Slots/Quotes Routes (6 routes)
- `/api/dls/quotes` - Quote creation
- `/api/dls/slots` - Slots listing
- `/api/dls/stores/{store_id}` (GET/PATCH) - Store operations
- `/api/dls/stores/{store_id}/commission` - Commission setting
- `/api/dls/stores/{store_id}/delivery-modes` - Delivery modes
- `/api/dls/stores/{store_id}/zones` - Zones setting

#### Other Routes
- `/api/dls/cancel-reasons` - Cancel reasons list

### 2. Routes التي تم تصنيفها كـ `deprecated: true`
تم تصنيف **6 routes** كـ deprecated:

#### HR Routes (6 routes) - All deprecated
- `/api/dsh/hr/employees` (GET/POST) - Employee management
- `/api/dsh/hr/employees/{employee_id}` (GET/PATCH) - Employee operations
- `/api/dsh/hr/employees/{employee_id}/deactivate` - Employee deactivation

**السبب**: HR routes يجب أن تكون في HR service، وليس DSH.

#### Captain BFF Routes
- جميع `/api/dls/captain/*` routes تم تصنيفها مسبقًا كـ deprecated في OpenAPI (استخدام `/dls/captains/*` بدلاً منها)

#### Old Partner/Captain Order Routes
- جميع `/api/dls/partner/orders/*` و `/api/dls/captain/orders/*` routes تم تصنيفها مسبقًا كـ deprecated (استخدام `/dls/partner/orders/*` و `/dls/captains/orders/*` بدلاً منها)

### 3. Routes المتبقية (88 routes)
بعض routes المتبقية قد تكون:

1. **Deprecated routes** موجودة في OpenAPI مع `deprecated: true` لكن script لا يزال يعتبرها `documented_only` (مثل `/api/dls/partner/orders/{order_id}`)

2. **Routes بدون `/api` prefix** موجودة في OpenAPI (مثل `/dls/partner/orders/{order_id}`) لكن script يبحث عن `/api/dls/partner/orders/{order_id}` في الكود

3. **Admin/Dashboard routes** (`/admin/dls/*`) - قد تحتاج إلى تصنيف خاص

4. **Planned features** أخرى لم يتم تصنيفها بعد

## الإجراءات الموصى بها

1. **مراجعة Parity Script**: التأكد من أن script يتعرف على routes بدون `/api` prefix

2. **تصنيف Admin Routes**: جميع `/admin/dls/*` routes يجب تصنيفها إما:
   - `x-status: planned` إذا كانت مخططة
   - `deprecated: true` إذا كانت قديمة
   - `x-internal: true` إذا كانت داخلية فقط

3. **تحديث Classification**: إعادة تشغيل parity check بعد التحديثات النهائية

## Parity Ratio الحالي

بعد إكمال implemented_only routes:
- **Implemented-only**: 0 routes ✅
- **Documented-only**: 88 routes (معظمها planned/deprecated)
- **OK**: جميع routes الموجودة في الكود ✅

## الخطوات التالية

1. إعادة تشغيل parity check نهائي
2. تصنيف جميع documented_only routes المتبقية
3. التوثيق النهائي في `WAVE_2_DSH_FINAL_VERIFICATION.md`

