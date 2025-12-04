# 🔍 Wallet Endpoints Verification Report

**تاريخ الإنشاء:** 2025-01-XX  
**الحالة:** ✅ **تم التحقق**  
**المسؤول:** Frontend Routes & Traceability Governor

---

## 📋 ملخص التحقق

تم التحقق من wallet endpoints في:
1. **OpenAPI** (`oas/master/Master_OpenAPI.yaml`)
2. **الكود الفعلي** (`apps/app-captain/src/constants/api.ts`, `apps/app-captain/src/services/wlt/wltService.ts`)
3. **TRACEABILITY.json** (`apps/app-captain/TRACEABILITY.json`)

---

## 🔍 النتائج

### 1. Earnings Endpoint

#### OpenAPI:
- ✅ **`GET /api/dls/captain/earnings`**
  - `operationId: dls_cap_earnings_get`
  - `tags: [APP-CAPTAIN]`
  - `x-action-id: load_earnings`
  - موجود ومُوثق ✅

#### الكود الفعلي:
- **`/wlt/earnings`** (من `constants/api.ts`)
- يستخدم `wltService.getEarnings()` في `EarningsHomeScreen.tsx`

#### TRACEABILITY.json الحالي:
- ❌ **`GET /wallet/me/earnings`** - غير موجود في OpenAPI

#### ✅ التوصية:
**استخدام:** `GET /api/dls/captain/earnings`

---

### 2. Balance Endpoint

#### OpenAPI:
- ⚠️ **`GET /wallet/accounts/{account_id}/balance`**
  - `operationId: wlt_accounts_balance`
  - `tags: [Accounts]`
  - `x-surface: APP-USER` (ليس APP-CAPTAIN)
  - موجود لكن لـ APP-USER فقط ⚠️

#### الكود الفعلي:
- **`/wlt/wallet/balance`** (من `constants/api.ts`)
- يستخدم `wltService.getBalance()` في `wltService.ts`

#### TRACEABILITY.json الحالي:
- ❌ **`GET /wallet/me/balance`** - غير موجود في OpenAPI

#### ⚠️ التوصية:
**الحالة:** غير واضح
- الكود يستخدم `/wlt/wallet/balance` لكن هذا غير موجود في OpenAPI
- OpenAPI لديه `/wallet/accounts/{account_id}/balance` لكن لـ APP-USER
- **يحتاج قرار:** هل captain يستخدم نفس endpoint مع account_id؟ أم يحتاج endpoint منفصل؟

**الخيارات:**
1. استخدام `/wallet/accounts/{account_id}/balance` (إذا كان captain لديه account_id)
2. إضافة endpoint جديد في OpenAPI للـ captain balance
3. إزالة balance من TRACEABILITY إذا لم يكن موجوداً في OpenAPI

---

### 3. Payout Endpoint

#### OpenAPI:
- ⚠️ **`POST /api/fin/settlements/requests`** موجود لكن لـ `DASH-PARTNER` فقط
- ❌ **لا يوجد payout endpoint للـ `APP-CAPTAIN`**

#### الكود الفعلي:
- لا يوجد payout endpoint في `wltService.ts`
- `SCREENS_CATALOG.csv` يذكر `screen.payout_request` لكن لا يوجد API call

#### TRACEABILITY.json الحالي:
- ❌ **`POST /wallet/payouts`** - غير موجود في OpenAPI للـ captain

#### ⚠️ التوصية:
**الحالة:** يحتاج backend implementation

**الخيارات:**
1. إضافة إلى `ROUTES_MIGRATION_MAP.yaml` كـ orphan (requires_backend_decision)
2. إزالة من TRACEABILITY إذا لم يكن موجوداً بعد
3. انتظار backend implementation

---

## 📊 جدول المقارنة

| Endpoint | OpenAPI | الكود الفعلي | TRACEABILITY.json | التوصية |
|----------|---------|--------------|-------------------|---------|
| **Earnings** | ✅ `/api/dls/captain/earnings` | `/wlt/earnings` | ❌ `/wallet/me/earnings` | ✅ استخدام `/api/dls/captain/earnings` |
| **Balance** | ⚠️ `/wallet/accounts/{account_id}/balance` (APP-USER) | `/wlt/wallet/balance` | ❌ `/wallet/me/balance` | ⚠️ يحتاج قرار |
| **Payout** | ❌ غير موجود | غير موجود | ❌ `/wallet/payouts` | ⚠️ يحتاج backend implementation |

---

## ✅ التوصيات النهائية

### 1. Earnings ✅
**تحديث TRACEABILITY.json:**
```json
{
  "screen_id": "screen.earnings_home",
  "endpoints": [
    "GET /api/dls/captain/earnings"
  ]
}
```

```json
{
  "screen_id": "screen.earnings_breakdown",
  "endpoints": [
    "GET /api/dls/captain/earnings"
  ]
}
```

### 2. Balance ⚠️
**يحتاج قرار:**
- إذا كان captain يستخدم `/wallet/accounts/{account_id}/balance`:
  - تحديث TRACEABILITY.json لاستخدام هذا المسار
  - إضافة account_id كـ parameter
- إذا لم يكن موجوداً:
  - إزالة balance من TRACEABILITY.json
  - إضافة إلى ROUTES_MIGRATION_MAP.yaml كـ orphan

### 3. Payout ⚠️
**يحتاج قرار:**
- إزالة payout من TRACEABILITY.json (إذا لم يكن موجوداً في OpenAPI)
- إضافة إلى ROUTES_MIGRATION_MAP.yaml كـ orphan:
  ```yaml
  orphans:
    - path: "/api/wlt/payouts"
      method: "POST"
      status: "requires_backend_decision"
      surface_tags: ["APP-CAPTAIN"]
      notes: "Payout endpoint for captain - needs backend implementation"
      discovered_date: "2025-01-XX"
  ```

---

## 🎯 الخطوات التالية

1. ✅ **Earnings:** تحديث TRACEABILITY.json (جاهز)
2. ⚠️ **Balance:** قرار - استخدام `/wallet/accounts/{account_id}/balance` أم إزالة؟
3. ⚠️ **Payout:** إضافة إلى ROUTES_MIGRATION_MAP.yaml كـ orphan

---

**تم الإنشاء بواسطة:** Frontend Routes & Traceability Governor (Auto)  
**تاريخ الإنشاء:** 2025-01-XX  
**الحالة:** ✅ **تم التحقق**

