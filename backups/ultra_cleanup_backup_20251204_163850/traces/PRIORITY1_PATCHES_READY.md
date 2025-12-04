# 🔧 Priority 1 Patches - Ready for Review

**تاريخ الإنشاء:** 2025-01-XX  
**الحالة:** 📋 **اقتراحات جاهزة للمراجعة**  
**الأولوية:** HIGH  
**المسؤول:** Frontend Routes & Traceability Governor

---

## 📋 ملخص

تم إنشاء اقتراحات JSON Patch للأولوية الأولى (High Priority):

1. **TRACE_EXCEPTIONS.yaml** - إضافة 2 استثناء admin-only ✅
2. **TRACEABILITY.json (app-captain)** - تحديث 3 شاشات (wallet paths) ⚠️

---

## 1. TRACE_EXCEPTIONS.yaml

### الحالة: ✅ جاهز للتطبيق

**التعديل:** إضافة 2 استثناء admin-only

```yaml
exceptions:
  admin:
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

**المخاطر:** منخفضة (admin-only endpoints، لا تأثير على المستخدمين)

**الملف:** `traces/TRACE_EXCEPTIONS.yaml`

---

## 2. TRACEABILITY.json (app-captain)

### الحالة: ✅ جاهز للتطبيق (بعد التحقق)

**التعديل:** تحديث 3 شاشات (wallet paths)

**التحقق:** تم التحقق من wallet endpoints - انظر `traces/WALLET_ENDPOINTS_VERIFICATION.md`

#### أ) screen.earnings_home

**القديم:**
```json
{
  "screen_id": "screen.earnings_home",
  "endpoints": [
    "GET /wallet/me/balance",
    "GET /wallet/me/earnings"
  ]
}
```

**المقترح:**
```json
{
  "screen_id": "screen.earnings_home",
  "endpoints": [
    "GET /api/dls/captain/earnings"
    // NOTE: Balance endpoint needs verification
  ]
}
```

**الملاحظات:**
- ✅ Earnings: `/api/dls/captain/earnings` موجود في OpenAPI (تم التحقق ✅)
- ⚠️ Balance: تمت إزالته - `/wallet/accounts/{account_id}/balance` موجود لكن لـ APP-USER فقط، ليس APP-CAPTAIN

#### ب) screen.earnings_breakdown

**القديم:**
```json
{
  "screen_id": "screen.earnings_breakdown",
  "endpoints": [
    "GET /wallet/me/earnings"
  ]
}
```

**المقترح:**
```json
{
  "screen_id": "screen.earnings_breakdown",
  "endpoints": [
    "GET /api/dls/captain/earnings"
  ]
}
```

**الملاحظات:**
- ✅ Earnings: `/api/dls/captain/earnings` موجود في OpenAPI

#### ج) screen.payout_request

**القديم:**
```json
{
  "screen_id": "screen.payout_request",
  "endpoints": [
    "GET /wallet/me/balance",
    "POST /wallet/payouts"
  ]
}
```

**المقترح:**
```json
{
  "screen_id": "screen.payout_request",
  "endpoints": [
    "GET /api/dls/captain/earnings"
    // NOTE: Payout endpoint needs verification
  ]
}
```

**الملاحظات:**
- ✅ Earnings: `/api/dls/captain/earnings` موجود في OpenAPI (تم التحقق ✅)
- ❌ Payout: تمت إزالته - غير موجود في OpenAPI، يحتاج backend implementation

---

## ✅ التحقق المكتمل

### 1. Wallet Balance Endpoint

**النتيجة:** ⚠️ تمت إزالته من TRACEABILITY.json

**السبب:**
- `/wallet/accounts/{account_id}/balance` موجود في OpenAPI لكن لـ `APP-USER` فقط
- الكود يستخدم `/wlt/wallet/balance` لكن هذا غير موجود في OpenAPI
- **القرار:** إزالة balance من TRACEABILITY.json حتى يتم إضافة endpoint للـ captain في OpenAPI

**الإجراء المطلوب:**
- إضافة إلى `ROUTES_MIGRATION_MAP.yaml` كـ orphan إذا كان captain يحتاج balance endpoint

### 2. Payout Endpoint

**النتيجة:** ❌ تمت إزالته من TRACEABILITY.json

**السبب:**
- `/wallet/payouts` غير موجود في OpenAPI
- الكود لا يستخدم payout endpoint (لا يوجد في `wltService.ts`)
- **القرار:** إزالة payout من TRACEABILITY.json حتى يتم إضافة endpoint في OpenAPI

**الإجراء المطلوب:**
- إضافة إلى `ROUTES_MIGRATION_MAP.yaml` كـ orphan (requires_backend_decision)

**انظر:** `traces/WALLET_ENDPOINTS_VERIFICATION.md` للتفاصيل الكاملة

---

## 📁 الملفات المُنشأة

1. **`reports/json_patches_priority1.yaml`** - ملف الاقتراحات التفصيلي
2. **`scripts/apply-priority1-patches.ts`** - سكربت التطبيق (يتطلب `--apply` flag)
3. **`traces/PRIORITY1_PATCHES_READY.md`** - هذا الملف

---

## 🎯 خطوات التطبيق

### الخطوة 1: المراجعة

1. مراجعة اقتراحات TRACE_EXCEPTIONS ✅ (جاهز)
2. مراجعة اقتراحات TRACEABILITY ⚠️ (يحتاج تحقق)

### الخطوة 2: التحقق ✅ (مكتمل)

1. ✅ التحقق من wallet balance endpoint في OpenAPI
2. ✅ التحقق من payout endpoint في OpenAPI
3. ✅ التحقق من المسارات الفعلية في الكود

**النتيجة:** انظر `traces/WALLET_ENDPOINTS_VERIFICATION.md`

### الخطوة 3: التطبيق

بعد المراجعة والموافقة، للتطبيق:

```bash
# Option 1: استخدام السكربت
pnpm exec tsx scripts/apply-priority1-patches.ts --apply

# Option 2: التطبيق اليدوي
# - تعديل traces/TRACE_EXCEPTIONS.yaml
# - تعديل apps/app-captain/TRACEABILITY.json
```

---

## ✅ الخلاصة

- ✅ **TRACE_EXCEPTIONS:** جاهز للتطبيق (2 admin-only exceptions)
- ✅ **TRACEABILITY:** جاهز للتطبيق (تم التحقق من wallet endpoints)

**النتيجة:** جاهز للتطبيق! ✅

**التغييرات:**
- Earnings: ✅ `/api/dls/captain/earnings` (confirmed)
- Balance: ⚠️ Removed (not available for APP-CAPTAIN in OpenAPI)
- Payout: ❌ Removed (not in OpenAPI, needs backend implementation)

---

**تم الإنشاء بواسطة:** Frontend Routes & Traceability Governor (Auto)  
**تاريخ الإنشاء:** 2025-01-XX  
**الحالة:** 📋 **اقتراحات جاهزة للمراجعة**

