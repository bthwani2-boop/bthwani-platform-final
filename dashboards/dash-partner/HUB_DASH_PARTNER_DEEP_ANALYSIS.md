# تحليل عميق لبوابة الشركاء (DASH-PARTNER)
# Deep Analysis of Partner Portal (DASH-PARTNER)

**التاريخ / Date:** 2025-01-27  
**الغرض / Purpose:** تحليل شامل لخدمة الشكاوى ومدخلات التطبيق الميداني

---

## 📋 الملخص التنفيذي / Executive Summary

تم إجراء تحليل عميق لبوابة الشركاء (DASH-PARTNER) للتحقق من:
1. ✅ **إضافة خدمة الشكاوى للشركاء** - هل تم إضافة إمكانية إدارة الشكاوى؟
2. ✅ **اعتبار مدخلات التطبيق الميداني** - هل تم ربط بيانات التطبيق الميداني عند انضمام الشريك؟

---

## 🔍 الجزء الأول: خدمة الشكاوى للشركاء

### الوضع الحالي / Current Status

#### ✅ **ما هو موجود:**

1. **Schemas في OpenAPI:**
   - `SupportTicket` - Schema لبطاقة الشكوى
   - `OpenTicketRequest` - Schema لفتح شكوى جديدة
   - `SupportChat` - Schema للمحادثات الداعمة
   - `SupportCall` - Schema للمكالمات الداعمة
   - `Ticket`, `TicketList`, `TicketStatusUpdate` - Schemas إضافية

2. **مراجع في الكود:**
   - `PayoutTicket` - مرجع لبطاقة دفع مرتبطة بشكوى
   - `support ticket or incident` - مرجع في حقل `support_reference` في بعض الاستجابات

3. **أدوار الأمان:**
   - `partner_support` - دور موجود في بعض endpoints (مثل chat threads)

#### ❌ **ما هو غير موجود:**

1. **Endpoints للشكاوى:**
   - ❌ لا يوجد `POST /api/partner/support/tickets` لفتح شكوى جديدة
   - ❌ لا يوجد `GET /api/partner/support/tickets` لعرض شكاوى الشريك
   - ❌ لا يوجد `GET /api/partner/support/tickets/{ticket_id}` لعرض تفاصيل شكوى
   - ❌ لا يوجد `PATCH /api/partner/support/tickets/{ticket_id}` لتحديث حالة الشكوى

2. **شاشات في SCREENS_CATALOG:**
   - ❌ لا توجد شاشة `DASH_PARTNER_SUPPORT_TICKETS` لعرض الشكاوى
   - ❌ لا توجد شاشة `DASH_PARTNER_SUPPORT_TICKET_DETAIL` لتفاصيل الشكوى
   - ❌ لا توجد شاشة `DASH_PARTNER_SUPPORT_TICKET_CREATE` لإنشاء شكوى جديدة

3. **Traceability:**
   - ❌ لا توجد تتبعات (traces) لعمليات الشكاوى في `HUB_DASH_PARTNER_TRACEABILITY.csv`

### 📊 تحليل OpenAPI

**الملف:** `HUB_DASH_PARTNER_OpenAPI.yaml`

- **إجمالي Paths:** 25 مسار
- **Paths المتعلقة بالشكاوى:** 0 ❌
- **Schemas المتعلقة بالشكاوى:** 8 schemas (لكن غير مستخدمة)

**الخلاصة:** Schemas موجودة لكن لا توجد endpoints فعلية لاستخدامها.

### 🔗 الربط مع DASH-SUPPORT

**لوحة الدعم (DASH-SUPPORT)** موجودة بشكل منفصل:
- **الموقع:** `dashboards/dash-support/`
- **الغرض:** إدارة تذاكر الدعم من قبل فريق الدعم
- **الفرق:** DASH-SUPPORT للدعم الفني، بينما يحتاج الشركاء لواجهة خاصة بهم

### ✅ التوصيات / Recommendations

#### 1. إضافة Endpoints للشكاوى:

```yaml
# يجب إضافة هذه المسارات في HUB_DASH_PARTNER_OpenAPI.yaml

/api/partner/support/tickets:
  get:
    operationId: partner_support_tickets_list
    summary: قائمة شكاوى الشريك
    x-rbac-role: partner_owner
  post:
    operationId: partner_support_tickets_create
    summary: فتح شكوى جديدة
    x-rbac-role: partner_owner

/api/partner/support/tickets/{ticket_id}:
  get:
    operationId: partner_support_tickets_get
    summary: تفاصيل شكوى محددة
    x-rbac-role: partner_owner
  patch:
    operationId: partner_support_tickets_update
    summary: تحديث حالة الشكوى
    x-rbac-role: partner_owner
```

#### 2. إضافة شاشات جديدة:

```csv
# يجب إضافة هذه الشاشات في HUB_DASH_PARTNER_SCREENS_CATALOG.csv

DASH_PARTNER_SUPPORT_TICKETS,/api/partner/support/tickets,قائمة شكاوى الشريك,DSH,partner,READY
DASH_PARTNER_SUPPORT_TICKET_DETAIL,/api/partner/support/tickets/{ticket_id},تفاصيل شكوى محددة,DSH,partner,READY
DASH_PARTNER_SUPPORT_TICKET_CREATE,/api/partner/support/tickets,فتح شكوى جديدة,DSH,partner,READY
```

#### 3. إضافة Traceability:

```csv
# يجب إضافة هذه التتبعات في HUB_DASH_PARTNER_TRACEABILITY.csv

DASH-PARTNER,DASH_PARTNER_SUPPORT_TICKETS,DASH_PARTNER_SUPPORT_TICKETS_VIEW,partner_support_tickets_list,GET,/api/partner/support/tickets,partner,true,عرض قائمة الشكاوى
DASH-PARTNER,DASH_PARTNER_SUPPORT_TICKET_CREATE,DASH_PARTNER_SUPPORT_TICKET_CREATE_EXECUTE,partner_support_tickets_create,POST,/api/partner/support/tickets,partner,true,فتح شكوى جديدة
```

---

## 🔍 الجزء الثاني: مدخلات التطبيق الميداني (APP-FIELD)

### الوضع الحالي / Current Status

#### ✅ **ما هو موجود في APP-FIELD:**

1. **تطبيق الميداني (APP-FIELD):**
   - ✅ `POST /field/partners/leads` - إنشاء شريك جديد
   - ✅ `POST /field/partners/{partner_id}/identity` - إرسال بيانات الهوية
   - ✅ `POST /field/partners/{partner_id}/documents` - رفع المستندات
   - ✅ `POST /field/partners/{partner_id}/site-survey` - استطلاع الموقع
   - ✅ `POST /field/partners/{partner_id}/stores` - إنشاء متجر
   - ✅ `PUT /field/partners/stores/{store_id}/zones` - إعداد النطاقات
   - ✅ `PUT /field/partners/stores/{store_id}/delivery-modes` - أوضاع التوصيل

2. **البيانات المجمعة:**
   - ✅ معلومات الشريك الأساسية (legal_name, trade_name, category)
   - ✅ العنوان والإحداثيات (address, latitude, longitude)
   - ✅ معلومات الاتصال (contacts: name, phone, email, role)
   - ✅ بيانات الهوية (CRN, tax ID, owner info)
   - ✅ المستندات (KYC documents)
   - ✅ بيانات المتجر (store profile, hours, contacts)
   - ✅ النطاقات (zones)
   - ✅ أوضاع التوصيل (delivery modes)

#### ❌ **ما هو غير موجود في DASH-PARTNER:**

1. **عرض بيانات التطبيق الميداني:**
   - ❌ لا توجد شاشة لعرض بيانات الاستطلاع الميداني (site survey)
   - ❌ لا توجد شاشة لعرض تاريخ الانضمام والبيانات الأولية
   - ❌ لا توجد شاشة لعرض المستندات المرفوعة من التطبيق الميداني
   - ❌ لا توجد شاشة لعرض بيانات الوكيل الميداني الذي قام بالتسجيل

2. **Endpoints لعرض البيانات التاريخية:**
   - ❌ لا يوجد `GET /api/partner/onboarding-history` لعرض تاريخ الانضمام
   - ❌ لا يوجد `GET /api/partner/field-data` لعرض بيانات التطبيق الميداني
   - ❌ لا يوجد `GET /api/partner/onboarding-documents` لعرض المستندات الأولية

3. **ربط البيانات:**
   - ❌ لا يوجد ربط بين بيانات التطبيق الميداني وبيانات الشريك في اللوحة
   - ❌ لا يوجد عرض لبيانات الوكيل الميداني (field agent) الذي قام بالتسجيل
   - ❌ لا يوجد عرض لتاريخ وتفاصيل عملية الموافقة/الرفض

### 📊 تحليل التدفق / Flow Analysis

#### التدفق الحالي:

```
APP-FIELD (تطبيق الميداني)
    ↓
POST /api/dls/partners/intake
    ↓
DSH Service (إنشاء سجل شريك مؤقت)
    ↓
[عملية الموافقة/الرفض]
    ↓
DASH-PARTNER (لوحة الشريك)
    ❌ لا يوجد ربط للبيانات الأولية
```

#### التدفق المطلوب:

```
APP-FIELD (تطبيق الميداني)
    ↓
POST /api/dls/partners/intake
    ↓
DSH Service (إنشاء سجل شريك + حفظ بيانات التطبيق الميداني)
    ↓
[عملية الموافقة/الرفض]
    ↓
DASH-PARTNER (لوحة الشريك)
    ✅ عرض بيانات التطبيق الميداني
    ✅ عرض تاريخ الانضمام
    ✅ عرض المستندات الأولية
    ✅ عرض بيانات الوكيل الميداني
```

### ✅ التوصيات / Recommendations

#### 1. إضافة Endpoints لعرض بيانات التطبيق الميداني:

```yaml
# يجب إضافة هذه المسارات في HUB_DASH_PARTNER_OpenAPI.yaml

/api/partner/onboarding-history:
  get:
    operationId: partner_onboarding_history_get
    summary: تاريخ انضمام الشريك وبيانات التطبيق الميداني
    x-rbac-role: partner_owner
    responses:
      '200':
        description: بيانات تاريخ الانضمام
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/OnboardingHistory'

/api/partner/onboarding-documents:
  get:
    operationId: partner_onboarding_documents_list
    summary: قائمة المستندات المرفوعة من التطبيق الميداني
    x-rbac-role: partner_owner
    responses:
      '200':
        description: قائمة المستندات
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/DocumentList'
```

#### 2. إضافة Schemas جديدة:

```yaml
# يجب إضافة هذه Schemas في HUB_DASH_PARTNER_OpenAPI.yaml

OnboardingHistory:
  type: object
  properties:
    partner_id:
      type: string
      format: uuid
    intake_date:
      type: string
      format: date-time
    field_agent_id:
      type: string
      format: uuid
    field_agent_name:
      type: string
    intake_data:
      type: object
      description: البيانات الأولية من التطبيق الميداني
      properties:
        legal_name:
          type: string
        trade_name:
          type: string
        category:
          type: string
        address:
          type: string
        latitude:
          type: number
        longitude:
          type: number
        contacts:
          type: array
          items:
            $ref: '#/components/schemas/Contact'
    approval_date:
      type: string
      format: date-time
    approval_status:
      type: string
      enum: [pending, approved, rejected]
    approved_by:
      type: string
      format: uuid
    site_survey_data:
      type: object
      description: بيانات استطلاع الموقع
    readiness_checklist:
      type: object
      description: قائمة الجاهزية

DocumentList:
  type: object
  properties:
    items:
      type: array
      items:
        $ref: '#/components/schemas/OnboardingDocument'
    total:
      type: integer

OnboardingDocument:
  type: object
  properties:
    document_id:
      type: string
      format: uuid
    document_type:
      type: string
      enum: [kyc, permit, contract, identity, other]
    filename:
      type: string
    uploaded_at:
      type: string
      format: date-time
    uploaded_by:
      type: string
      format: uuid
    status:
      type: string
      enum: [pending, approved, rejected]
    download_url:
      type: string
      format: uri
```

#### 3. إضافة شاشات جديدة:

```csv
# يجب إضافة هذه الشاشات في HUB_DASH_PARTNER_SCREENS_CATALOG.csv

DASH_PARTNER_ONBOARDING_HISTORY,/api/partner/onboarding-history,تاريخ انضمام الشريك,DSH,partner,READY
DASH_PARTNER_ONBOARDING_DOCUMENTS,/api/partner/onboarding-documents,المستندات الأولية,DSH,partner,READY
DASH_PARTNER_FIELD_DATA,/api/partner/field-data,بيانات التطبيق الميداني,DSH,partner,READY
```

#### 4. إضافة Traceability:

```csv
# يجب إضافة هذه التتبعات في HUB_DASH_PARTNER_TRACEABILITY.csv

DASH-PARTNER,DASH_PARTNER_ONBOARDING_HISTORY,DASH_PARTNER_ONBOARDING_HISTORY_VIEW,partner_onboarding_history_get,GET,/api/partner/onboarding-history,partner,true,عرض تاريخ الانضمام
DASH-PARTNER,DASH_PARTNER_ONBOARDING_DOCUMENTS,DASH_PARTNER_ONBOARDING_DOCUMENTS_VIEW,partner_onboarding_documents_list,GET,/api/partner/onboarding-documents,partner,true,عرض المستندات الأولية
```

---

## 📊 ملخص النتائج / Summary of Findings

### خدمة الشكاوى / Complaints Service

| العنصر | الوضع | الملاحظات |
|--------|-------|-----------|
| Schemas | ✅ موجودة | 8 schemas موجودة لكن غير مستخدمة |
| Endpoints | ❌ غير موجودة | لا توجد endpoints فعلية |
| شاشات | ❌ غير موجودة | لا توجد شاشات للشكاوى |
| Traceability | ❌ غير موجودة | لا توجد تتبعات |

**النتيجة:** ❌ **خدمة الشكاوى غير مضافة بشكل كامل**

### مدخلات التطبيق الميداني / Field Application Inputs

| العنصر | الوضع | الملاحظات |
|--------|-------|-----------|
| جمع البيانات | ✅ موجود | APP-FIELD يجمع جميع البيانات |
| حفظ البيانات | ✅ موجود | البيانات محفوظة في DSH Service |
| عرض البيانات | ❌ غير موجود | لا توجد واجهة لعرض البيانات في DASH-PARTNER |
| ربط البيانات | ❌ غير موجود | لا يوجد ربط بين APP-FIELD و DASH-PARTNER |

**النتيجة:** ❌ **مدخلات التطبيق الميداني غير معتبرة في اللوحة**

---

## 🎯 خطة العمل الموصى بها / Recommended Action Plan

### المرحلة 1: إضافة خدمة الشكاوى (Priority: High)

1. ✅ إضافة 4 endpoints جديدة في `HUB_DASH_PARTNER_OpenAPI.yaml`
2. ✅ إضافة 3 شاشات جديدة في `HUB_DASH_PARTNER_SCREENS_CATALOG.csv`
3. ✅ إضافة تتبعات في `HUB_DASH_PARTNER_TRACEABILITY.csv`
4. ✅ استخدام Schemas الموجودة (`SupportTicket`, `OpenTicketRequest`)
5. ✅ ربط مع خدمة الدعم (SND Service) في Backend

### المرحلة 2: إضافة عرض بيانات التطبيق الميداني (Priority: Medium)

1. ✅ إضافة 2-3 endpoints جديدة في `HUB_DASH_PARTNER_OpenAPI.yaml`
2. ✅ إضافة Schemas جديدة (`OnboardingHistory`, `DocumentList`)
3. ✅ إضافة 3 شاشات جديدة في `HUB_DASH_PARTNER_SCREENS_CATALOG.csv`
4. ✅ إضافة تتبعات في `HUB_DASH_PARTNER_TRACEABILITY.csv`
5. ✅ ربط مع DSH Service لاسترجاع بيانات التطبيق الميداني

### المرحلة 3: التكامل والاختبار (Priority: High)

1. ✅ تحديث Backend Controllers
2. ✅ تحديث Frontend Components
3. ✅ اختبار التكامل الكامل
4. ✅ تحديث التوثيق

---

## 📝 الخلاصة / Conclusion

### ✅ **الوضع الحالي:**

1. **خدمة الشكاوى:**
   - Schemas موجودة لكن غير مستخدمة
   - لا توجد endpoints أو شاشات للشكاوى
   - **النتيجة:** ❌ **غير مضافة**

2. **مدخلات التطبيق الميداني:**
   - البيانات يتم جمعها في APP-FIELD
   - البيانات محفوظة في DSH Service
   - لا توجد واجهة لعرضها في DASH-PARTNER
   - **النتيجة:** ❌ **غير معتبرة**

### 🎯 **الخطوات التالية:**

1. إضافة endpoints وشاشات للشكاوى
2. إضافة endpoints وشاشات لعرض بيانات التطبيق الميداني
3. ربط البيانات بين APP-FIELD و DASH-PARTNER
4. تحديث التوثيق والاختبار

---

**تاريخ التحليل:** 2025-01-27  
**المحلل:** AI Assistant  
**الحالة:** ✅ **تحليل مكتمل - جاهز للتنفيذ**

