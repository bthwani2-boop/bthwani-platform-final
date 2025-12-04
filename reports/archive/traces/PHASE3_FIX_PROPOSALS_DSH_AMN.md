# 🔧 Phase 3: Fix Proposals - DSH + AMN Services

**تاريخ الإنشاء:** 2025-01-XX  
**الحالة:** 📋 **اقتراحات - تحتاج مراجعة**  
**المسؤول:** Frontend Routes & Traceability Governor  
**النطاق:** DSH (Delivery & Shopping) + AMN (Safe Taxi) Services

---

## ⚠️ ملاحظة مهمة

**هذه الاقتراحات هي PROPOSALS فقط - لا يتم تطبيقها تلقائياً.**

للتطبيق، يجب كتابة صراحة:
> `APPLY FRONTEND ROUTES PATCH NOW`

---

## 📋 ملخص الاقتراحات

### 1. TRACE_EXCEPTIONS.yaml

**العدد:** 20 استثناء مقترح

- **Admin-only:** 2
- **Webhook:** 0
- **Internal:** 0
- **Needs Review:** 18

### 2. ROUTES_MIGRATION_MAP.yaml

**العدد:** 62 route

- **Migrations:** 27 (مسارات قديمة → جديدة)
- **Orphans:** 35 (مسارات يتيمة تحتاج قرار)

### 3. TRACEABILITY.json Updates

**العدد:** 3 شاشات (app-captain فقط - تصحيح المسارات القديمة)

### 4. TRACE_TABLE.csv Additions

**العدد:** 0 صف (لا توجد عمليات user-facing Backend-only في هذه الدفعة)

---

## 🔧 الاقتراحات التفصيلية

### 1. تحديث TRACE_EXCEPTIONS.yaml

#### أ) Admin-only (2 استثناء)

```yaml
exceptions:
  - operation_id: "dash_admin_orders_list"
      method: "GET"
    path: "/api/admin/dls/orders"
    category: "admin"
    reason: "Admin-only dashboard endpoint - not accessible to end users"
    surface_tags: ["DASH-ADMIN"]
  
  - operation_id: "dash_admin_orders_get"
      method: "GET"
    path: "/api/admin/dls/orders/{order_id}"
    category: "admin"
    reason: "Admin-only dashboard endpoint - not accessible to end users"
    surface_tags: ["DASH-ADMIN"]
```

#### ب) Needs Review (18 استثناء)

**ملاحظة:** هذه العمليات تحتاج مراجعة يدوية لتحديد:
- هل هي user-facing وتحتاج traceability؟
- أم هي internal/webhook وتحتاج exception؟

**أمثلة:**
- `dls_partner_get` - GET /api/dls/partners/{partner_id}
- `dls_partner_approve` - POST /api/dls/partners/{partner_id}/approve
- `dls_partner_reject` - POST /api/dls/partners/{partner_id}/reject
- `dls_store_get` - GET /api/dls/stores/{store_id}
- `dls_store_update` - PATCH /api/dls/stores/{store_id}
- إلخ...

**التوصية:** مراجعة يدوية لكل عملية لتحديد نوعها بدقة.

---

### 2. تحديث ROUTES_MIGRATION_MAP.yaml

#### أ) Migrations (27 migration)

**أمثلة:**

```yaml
migrations:
  - old_path: "/api/dls/partners/me/analytics/heatmap"
    new_path: "/api/dls/partners/me/analytics/heatmap"
    method: "GET"
    confidence: "medium"
    status: "needs_decision"
    surface_tags: []
    notes: "Frontend route /api/dls/partners/me/analytics/heatmap may map to OpenAPI route /api/dls/partners/me/analytics/heatmap - needs verification"
  
  - old_path: "/api/amn/captain/trips/{trip_id}"
    new_path: "/api/amn/captain/trips/{trip_id}"
    method: "GET"
    confidence: "medium"
    status: "needs_decision"
    surface_tags: []
    notes: "Frontend route /api/amn/captain/trips/{trip_id} may map to OpenAPI route /api/amn/captain/trips/{trip_id} - needs verification"
```

**ملاحظة:** معظم هذه الاقتراحات تحتاج مراجعة يدوية لأن المسارات قد تكون متطابقة بالفعل ولكن لم يتم اكتشافها بسبب اختلافات في التطبيع.

#### ب) Orphans (35 orphan)

**أمثلة:**

```yaml
orphans:
  - path: "/api/dls/quotes"
    method: "UNKNOWN"
    status: "requires_backend_decision"
    suggested_path: "/api/dls/quotes"
    surface_tags: ["APP-USER", "WEB-WEBAPP"]
    notes: "Frontend-only route - needs backend implementation or migration decision"
    discovered_date: "2025-01-XX"
  
  - path: "/api/dls/orders"
    method: "UNKNOWN"
    status: "requires_backend_decision"
    suggested_path: "/api/dls/orders"
    surface_tags: ["APP-USER", "WEB-WEBAPP"]
    notes: "Frontend-only route - needs backend implementation or migration decision"
    discovered_date: "2025-01-XX"
```

**الأنواع:**
- **requires_backend_decision:** مسارات موجودة في TRACE_TABLE أو TRACEABILITY - تحتاج backend implementation
- **requires_product_decision:** مسارات غير موثقة - تحتاج قرار منتج

---

### 3. تحديث TRACEABILITY.json

#### أ) app-captain (تصحيح المسارات القديمة)

**الشاشات المطلوب تحديثها:**

1. **screen.earnings_home:**
   - ❌ القديم: `GET /wallet/me/balance`, `GET /wallet/me/earnings`
   - ✅ الجديد: `GET /api/wlt/accounts/me/balance`, `GET /api/wlt/earnings`
   - **ملاحظة:** Migrate from legacy /wallet/ paths to /api/wlt/ paths

2. **screen.earnings_breakdown:**
   - ❌ القديم: `GET /wallet/me/earnings`
   - ✅ الجديد: `GET /api/wlt/earnings`
   - **ملاحظة:** Migrate from legacy /wallet/ paths to /api/wlt/ paths

3. **screen.payout_request:**
   - ❌ القديم: `GET /wallet/me/balance`, `POST /wallet/payouts`
   - ✅ الجديد: `GET /api/wlt/accounts/me/balance`, `POST /api/wlt/payouts`
   - **ملاحظة:** Migrate from legacy /wallet/ paths to /api/wlt/ paths

#### ب) app-user, app-partner, app-field

**العدد:** 3 شاشات مقترحة (من TRACE_TABLE)

**ملاحظة:** هذه الاقتراحات أولية وتحتاج مراجعة يدوية لتحديد الشاشات الفعلية في التطبيقات.

---

### 4. تحديث TRACE_TABLE.csv

**العدد:** 0 صف

**السبب:** لا توجد عمليات Backend-only مصنفة كـ "user-facing" في هذه الدفعة. جميع العمليات Backend-only إما admin-only أو unknown (تحتاج مراجعة).

---

## 📊 الإحصائيات

| الفئة | العدد | الحالة |
|------|------|--------|
| **TRACE_EXCEPTIONS** | 20 | ⚠️ يحتاج مراجعة |
| - Admin-only | 2 | ✅ جاهز |
| - Needs Review | 18 | ⚠️ يحتاج مراجعة يدوية |
| **ROUTES_MIGRATION** | 62 | ⚠️ يحتاج مراجعة |
| - Migrations | 27 | ⚠️ يحتاج مراجعة |
| - Orphans | 35 | ⚠️ يحتاج قرار |
| **TRACEABILITY Updates** | 3 | ✅ جاهز (app-captain فقط) |
| **TRACE_TABLE Additions** | 0 | ✅ لا يوجد |

---

## 🔍 الملاحظات المهمة

### 1. معظم Backend-only Routes مصنفة كـ "Unknown"

**السبب:**
- لا يمكن تحديد نوعها تلقائياً من Tags فقط
- تحتاج مراجعة يدوية للسياق

**التوصية:**
- مراجعة يدوية لكل عملية في `reports/fix_proposals_phase1_dsh_amn.json`
- تحديد: هل هي user-facing (تضاف إلى TRACE_TABLE) أم exception (تضاف إلى TRACE_EXCEPTIONS)

### 2. معظم Frontend-only Routes تحتاج مراجعة

**السبب:**
- قد تكون المسارات متطابقة بالفعل ولكن لم يتم اكتشافها بسبب اختلافات في التطبيع
- قد تكون مسارات template literals (مثل `/dls/orders/${id}`) لا تطابق OpenAPI بدقة

**التوصية:**
- مراجعة يدوية لكل route في `reports/routes_orphans_phase1_dsh_amn.md`
- تحديد: هل تحتاج migration أم backend implementation

### 3. مسارات Wallet القديمة في app-captain

**تم اكتشافها:**
- `/wallet/me/balance` → `/api/wlt/accounts/me/balance`
- `/wallet/me/earnings` → `/api/wlt/earnings`
- `/wallet/payouts` → `/api/wlt/payouts`

**الحالة:** ✅ جاهز للتطبيق (اقتراحات واضحة)

---

## 📁 الملفات المُنشأة

### 1. ملف الاقتراحات الرئيسي

**الملف:** `reports/fix_proposals_phase1_dsh_amn.json`

**المحتوى:**
- `trace_exceptions`: 20 استثناء مقترح
- `routes_migration`: 62 route (27 migrations + 35 orphans)
- `traceability_updates`: 3 شاشات (app-captain)
- `trace_table_additions`: 0 صف

---

## 🎯 الخطوات التالية

### المراجعة اليدوية المطلوبة:

1. **مراجعة Backend-only Routes (18 route):**
   - تحديد: user-facing أم exception؟
   - إذا user-facing: إضافة إلى TRACE_TABLE
   - إذا exception: إضافة إلى TRACE_EXCEPTIONS

2. **مراجعة Frontend-only Routes (62 route):**
   - تحديد: migration أم backend implementation؟
   - إذا migration: إضافة إلى ROUTES_MIGRATION_MAP
   - إذا backend implementation: إضافة إلى ROUTES_MIGRATION_MAP كـ orphan

3. **مراجعة اقتراحات TRACEABILITY:**
   - التحقق من صحة الشاشات المقترحة
   - إضافة شاشات مفقودة

---

## ✅ الخلاصة

**تم إنشاء اقتراحات التعديلات بنجاح.**

- ✅ 20 استثناء مقترح (TRACE_EXCEPTIONS)
- ✅ 62 route migration/orphan (ROUTES_MIGRATION_MAP)
- ✅ 3 شاشات تحديث (TRACEABILITY - app-captain)
- ⚠️ معظم الاقتراحات تحتاج مراجعة يدوية

**النتيجة:** الاقتراحات جاهزة للمراجعة. بعد المراجعة والموافقة، يمكن تطبيقها.

---

**تم الإنشاء بواسطة:** Frontend Routes & Traceability Governor (Auto)  
**تاريخ الإنشاء:** 2025-01-XX  
**الحالة:** 📋 **اقتراحات - تحتاج مراجعة**
