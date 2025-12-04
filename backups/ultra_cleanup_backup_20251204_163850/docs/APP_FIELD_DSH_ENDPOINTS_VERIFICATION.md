# التحقق من DSH Endpoints لتطبيق الميداني
## DSH Endpoints Verification for Field App

**التاريخ / Date:** 2025-01-15

---

## ✅ التحقق من Endpoints

### Partner Endpoints

| BFF Endpoint | DSH Endpoint | Operation ID | Status | Notes |
|--------------|--------------|--------------|--------|-------|
| `POST /field/partners/leads` | `POST /api/dls/partners/intake` | `dls_partner_intake_start` | ✅ موجود | |
| `POST /field/partners/{id}/identity` | `POST /api/dls/partners/{id}/identity` | `dls_partner_identity_submit` | ✅ موجود | |
| `POST /field/partners/{id}/documents` | `POST /api/dls/partners/{id}/documents` | `dls_partner_doc_upload` | ✅ موجود | |
| `GET /field/partners/{id}` | `GET /api/dls/partners/{id}` | `dls_partner_get` | ✅ موجود | |
| `GET /field/partners/pending` | `GET /api/dls/partners/pending` | `dls_partner_pending_list` | ✅ موجود | |
| `PUT /field/partners/{id}/bank` | `PUT /api/dls/partners/{id}/bank` | `dls_partner_bank_set` | ✅ موجود | |
| `POST /field/partners/{id}/users/invite` | `POST /api/dls/partners/{id}/users/invite` | `dls_partner_manager_invite` | ✅ موجود | |
| `POST /field/partners/{id}/submit-review` | `POST /api/dls/partners/{id}/submit-review` | `dls_partner_submit_review` | ✅ موجود | |
| `POST /field/partners/{id}/approve` | `POST /api/dls/partners/{id}/approve` | `dls_partner_approve` | ✅ موجود | |
| `POST /field/partners/{id}/reject` | `POST /api/dls/partners/{id}/reject` | `dls_partner_reject` | ✅ موجود | |

### Store Endpoints

| BFF Endpoint | DSH Endpoint | Operation ID | Status | Notes |
|--------------|--------------|--------------|--------|-------|
| `POST /field/partners/{id}/stores` | `POST /api/dls/partners/{id}/stores` | `dls_store_create` | ✅ موجود | |
| `PATCH /field/partners/stores/{id}` | `PATCH /api/dls/stores/{id}` | `dls_store_update` | ⚠️ **غير موجود** | يحتاج إضافة في DSH |
| `GET /field/partners/stores/{id}` | `GET /api/dls/stores/{id}` | `dls_store_get` | ✅ موجود | |
| `PUT /field/partners/stores/{id}/zones` | `PUT /api/dls/stores/{id}/zones` | `dls_store_zones_set` | ✅ موجود | |
| `PUT /field/partners/stores/{id}/delivery-modes` | `PUT /api/dls/stores/{id}/delivery-modes` | `dls_store_modes_set` | ✅ موجود | |
| `PUT /field/partners/stores/{id}/commission` | `PUT /api/dls/stores/{id}/commission` | `dls_store_commission_set` | ✅ موجود | |

---

## ⚠️ Endpoints المفقودة

### 1. `PATCH /api/dls/stores/{store_id}`

**الحالة:** غير موجود في OpenAPI specification

**الحل:**
- إما إضافة هذا endpoint في DSH service
- أو استخدام `PUT /api/dls/stores/{store_id}` بدلاً من PATCH
- أو دمج update مع create في نفس endpoint

**التوصية:** إضافة `PATCH /api/dls/stores/{store_id}` في DSH service OpenAPI specification.

---

## 📊 ملخص

- **إجمالي Endpoints المطلوبة:** 16
- **موجودة في DSH:** 15 ✅
- **مفقودة:** 1 ⚠️ (`PATCH /api/dls/stores/{store_id}`)

**نسبة الاكتمال:** 93.75%

---

## 🔧 الإجراءات المطلوبة

1. **إضافة `PATCH /api/dls/stores/{store_id}` في DSH OpenAPI:**
   ```yaml
   /api/dls/stores/{store_id}:
     patch:
       operationId: dls_store_update
       tags:
         - stores
       parameters:
         - name: store_id
           in: path
           required: true
           schema:
             type: string
       requestBody:
         required: true
         content:
           application/json:
             schema:
               $ref: '#/components/schemas/StoreUpdateRequest'
       responses:
         '200':
           description: Store updated successfully
   ```

2. **أو تحديث Adapter لاستخدام PUT بدلاً من PATCH:**
   - إذا كان DSH يدعم PUT للـ update

---

**تم التحقق من:** `oas/services/dsh/openapi.yaml`  
**آخر تحديث:** 2025-01-15

