# 🔍 Comprehensive Coverage Audit - DSH + AMN Services

**تاريخ المراجعة:** 2025-01-XX  
**الحالة:** ⚠️ **مراجعة شاملة**  
**المسؤول:** Frontend Routes & Traceability Governor  
**النطاق:** DSH (Delivery & Shopping) + AMN (Safe Taxi) Services

---

## 📋 ملخص تنفيذي

تم إجراء مراجعة شاملة للتأكد من عدم تفويت أي مسار أو نقطة. هذه المراجعة تغطي:
1. ✅ ما تم إنجازه
2. ⚠️ ما لم يتم إنجازه بعد
3. 🔍 Gaps محتملة
4. 📊 خطة الاكتمال

---

## ✅ ما تم إنجازه (Priority 1)

### 1. TRACE_EXCEPTIONS.yaml
- ✅ تمت إضافة 2 استثناء admin-only
- ✅ تم إنشاء backup

### 2. TRACEABILITY.json (app-captain)
- ✅ تم تحديث 3 شاشات (earnings paths)
- ✅ تم إنشاء backup

**الإجمالي:** 2 ملف تم تحديثهما

---

## ⚠️ ما لم يتم إنجازه بعد

### 1. TRACE_EXCEPTIONS.yaml - Needs Review (18 route)

**الحالة:** ⚠️ لم يتم معالجتها

**التفاصيل:**
- 18 backend-only route مصنفة كـ "unknown"
- تحتاج مراجعة يدوية لتحديد:
  - هل هي user-facing وتحتاج traceability؟
  - أم هي internal/webhook وتحتاج إضافة إلى TRACE_EXCEPTIONS.yaml؟

**أمثلة:**
- `dls_partner_get` - GET /api/dls/partners/{partner_id}
- `dls_partner_approve` - POST /api/dls/partners/{partner_id}/approve
- `dls_partner_reject` - POST /api/dls/partners/{partner_id}/reject
- `dls_store_get` - GET /api/dls/stores/{store_id}
- `dls_store_update` - PATCH /api/dls/stores/{store_id}
- إلخ...

**الإجراء المطلوب:**
- مراجعة يدوية لكل route
- إضافة إلى TRACE_EXCEPTIONS.yaml (إذا كانت exception)
- أو إضافة إلى TRACE_TABLE.csv (إذا كانت user-facing)

---

### 2. ROUTES_MIGRATION_MAP.yaml

**الحالة:** ⚠️ لم يتم تحديثه

**التفاصيل:**
- 27 migrations مقترحة (legacy routes → new routes)
- 35 orphans مقترحة (routes بدون replacements)

**أمثلة Migrations:**
- `/api/dls/orders/{id}` → `/api/dls/orders/{order_id}`
- `/api/amn/trips/{id}` → `/api/amn/trips/{trip_id}`
- إلخ...

**أمثلة Orphans:**
- `/api/dls/partners/me/analytics/heatmap` (requires_backend_decision)
- `/api/amn/captain/trips/{trip_id}` (requires_backend_decision)
- `/api/dls/quotes` (requires_backend_decision)
- `/api/dls/orders` (requires_backend_decision)
- إلخ...

**الإجراء المطلوب:**
- إضافة migrations إلى ROUTES_MIGRATION_MAP.yaml
- إضافة orphans إلى ROUTES_MIGRATION_MAP.yaml
- تحديد status لكل route (pending, needs_decision, etc.)

---

### 3. TRACEABILITY.json - Other Apps

**الحالة:** ⚠️ لم يتم تحديثها

**التفاصيل:**
- **app-user:** لم يتم تحديثه
- **app-partner:** لم يتم تحديثه
- **app-field:** لم يتم تحديثه

**المسارات المكتشفة:**
- **app-user:** ~40+ routes (DSH + AMN)
- **app-partner:** ~15+ routes (DSH)
- **app-field:** ~10+ routes (DSH - partner management)

**الإجراء المطلوب:**
- تحديث TRACEABILITY.json لكل app
- إضافة screens و endpoints المقابلة
- ربطها بـ TRACE_TABLE.csv

---

### 4. TRACE_TABLE.csv

**الحالة:** ⚠️ لم يتم تحديثه

**التفاصيل:**
- 0 صف إضافة مقترح (في Priority 1)
- لكن قد تكون هناك routes user-facing في backend-only تحتاج إضافة

**الإجراء المطلوب:**
- مراجعة الـ 18 backend-only routes المصنفة كـ "unknown"
- إضافة user-facing routes إلى TRACE_TABLE.csv

---

### 5. Frontend Code Updates

**الحالة:** ⚠️ لم يتم تحديثه

**التفاصيل:**
- 62 frontend-only routes موجودة في الكود
- بعضها قد يكون legacy routes تحتاج migration
- بعضها قد يكون routes جديدة تحتاج backend implementation

**أمثلة:**
- `/api/dls/quotes` - موجود في frontend، غير موجود في OpenAPI
- `/api/dls/orders` - موجود في frontend، غير موجود في OpenAPI
- `/api/dls/orders/{id}` - موجود في frontend، OpenAPI يستخدم `{order_id}`

**الإجراء المطلوب:**
- مراجعة كل frontend-only route
- تحديد: migration أم backend implementation؟
- تطبيق migrations في الكود (إذا كانت migrations)
- إضافة إلى ROUTES_MIGRATION_MAP.yaml (إذا كانت orphans)

---

## 🔍 Gaps محتملة

### 1. Coverage Gaps

**السؤال:** هل تم اكتشاف جميع المسارات؟

**التحقق:**
- ✅ تم فحص `apps/**` (app-user, app-partner, app-field, app-captain)
- ✅ تم فحص `web/dashboards/**`
- ✅ تم فحص `web/webapp/**`
- ✅ تم فحص `web/website/**`
- ⚠️ **لم يتم فحص `web/partner-portal/**`** (قد يحتوي على DSH/AMN routes)

**الإجراء المطلوب:**
- فحص `web/partner-portal/**` للبحث عن DSH/AMN routes

---

### 2. Path Normalization Gaps

**السؤال:** هل تم تطبيع جميع المسارات بشكل صحيح؟

**المشاكل المحتملة:**
- Template literals: `/dls/orders/${id}` قد لا تطابق `/dls/orders/{order_id}`
- Query parameters: قد لا يتم اكتشافها
- Dynamic paths: قد لا يتم اكتشافها بشكل صحيح

**الإجراء المطلوب:**
- مراجعة manual للـ frontend-only routes
- التحقق من تطابق المسارات بدقة

---

### 3. Service Identification Gaps

**السؤال:** هل تم تحديد جميع المسارات بشكل صحيح؟

**المشاكل المحتملة:**
- بعض المسارات قد تكون مشتركة بين services
- بعض المسارات قد لا تحتوي على `/dls/` أو `/amn/` prefix

**الإجراء المطلوب:**
- مراجعة manual للمسارات المشكوك فيها

---

## 📊 إحصائيات الاكتمال

### Phase 1 (Discovery & Analysis)
- ✅ **100%** - تم استخراج جميع المسارات
- ✅ **100%** - تم تصنيف جميع المسارات
- ✅ **100%** - تم إنشاء تقارير شاملة

### Phase 3 (Fix & Link) - Priority 1
- ✅ **100%** - TRACE_EXCEPTIONS (admin-only)
- ✅ **100%** - TRACEABILITY (app-captain - earnings only)
- ⚠️ **0%** - TRACE_EXCEPTIONS (needs_review - 18 routes)
- ⚠️ **0%** - ROUTES_MIGRATION_MAP (62 routes)
- ⚠️ **0%** - TRACEABILITY (app-user, app-partner, app-field)
- ⚠️ **0%** - TRACE_TABLE (additions)
- ⚠️ **0%** - Frontend Code Updates

**الاكتمال الإجمالي:** ~15% من Phase 3

---

## 🎯 خطة الاكتمال

### Priority 2: ROUTES_MIGRATION_MAP.yaml
1. إضافة 27 migrations
2. إضافة 35 orphans
3. تحديد status لكل route

### Priority 3: TRACE_EXCEPTIONS.yaml - Needs Review
1. مراجعة 18 backend-only routes
2. تصنيفها: user-facing أم exception؟
3. إضافة إلى TRACE_EXCEPTIONS.yaml أو TRACE_TABLE.csv

### Priority 4: TRACEABILITY.json - Other Apps
1. تحديث app-user TRACEABILITY.json
2. تحديث app-partner TRACEABILITY.json
3. تحديث app-field TRACEABILITY.json

### Priority 5: TRACE_TABLE.csv
1. إضافة user-facing routes من backend-only
2. ربطها بـ screens و actions

### Priority 6: Frontend Code Updates
1. مراجعة frontend-only routes
2. تطبيق migrations (إذا كانت migrations)
3. إضافة comments للـ orphans (إذا كانت orphans)

---

## ✅ الخلاصة

### ما تم إنجازه:
- ✅ Phase 1: 100% (Discovery & Analysis)
- ✅ Phase 3 Priority 1: 100% (TRACE_EXCEPTIONS admin-only + TRACEABILITY app-captain earnings)

### ما لم يتم إنجازه:
- ⚠️ Phase 3 Priority 2-6: 0% (معظم العمل لم يتم بعد)

### Gaps محتملة:
- ⚠️ `web/partner-portal/**` لم يتم فحصه
- ⚠️ Path normalization قد تحتاج مراجعة manual
- ⚠️ Service identification قد تحتاج مراجعة manual

### التوصية:
**لا، لم يتم إكمال 100% بعد.** تم إنجاز Priority 1 فقط (~15% من Phase 3). باقي الأولويات تحتاج إكمال.

---

**تم الإنشاء بواسطة:** Frontend Routes & Traceability Governor (Auto)  
**تاريخ المراجعة:** 2025-01-XX  
**الحالة:** ⚠️ **مراجعة شاملة - يحتاج إكمال**

