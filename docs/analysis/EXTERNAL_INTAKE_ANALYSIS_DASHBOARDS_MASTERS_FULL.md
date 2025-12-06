# تحليل شامل: المجلد الخارجي bthwani_dashboards_masters_full_exact

**تاريخ التحليل**: 2 ديسمبر 2025  
**المحلل**: AI Assistant  
**نوع التحليل**: استخلاص وإثراء (Extraction & Enrichment) - بدون حذف أو استبدال  
**مستوى الدقة المطلوب**: 100%

---

## 1️⃣ فهم شامل لمحتوى المجلد الخارجي

### 📂 نظرة عامة على المجلد

**المسار**: `C:\Users\b\Documents\GitHub\bthwani-platform\bthwani_dashboards_masters_full_exact`

**ملخص المحتوى**:
- تم تجهيز هذا المجلد عبر الذكاء الاصطناعي
- يحتوي على ملفات Master خاصة بلوحات التحكم (Dashboards)
- يركز على عمليات DASH-* surfaces
- **ملاحظة هامة**: قد يحتوي على أخطاء وتكرارات نظرًا لطبيعة التوليد الآلي

### 📊 الملفات الموجودة

| الملف | الحجم | عدد الأسطر | النوع | الوصف |
|------|------|-----------|------|-------|
| `Master_OpenAPI_DASH_FULL.yaml` | 157 KB | 4,892 | OpenAPI Spec | مواصفات OpenAPI لجميع عمليات لوحات التحكم |
| `Master_OAS_OPERATIONS_DASH_FULL.csv` | 34 KB | 413 (412 + header) | OAS Operations | قائمة العمليات المستخرجة من OpenAPI |
| `Master_OPERATIONS_UNIVERSE_DASH_FULL.csv` | 143 KB | 413 (412 + header) | Operations Universe | الكون الشامل للعمليات مع البيانات الوصفية |
| `Master_TRACEABILITY_DASH_FULL.csv` | 76 KB | 753 (752 + header) | Traceability | روابط Trace بين العمليات والشاشات |
| `Master_SCREENS_CATALOG_DASH_FULL.csv` | 93 KB | 560 (559 + header) | Screens Catalog | كتالوج الشاشات مع التفاصيل |

### 🔍 تفاصيل المحتوى

#### أ) Master_OpenAPI_DASH_FULL.yaml
- **361 مسار API** فريد
- **خصائص**:
  - جميع العمليات موسومة بـ `DASHBOARD` tag
  - جميع العمليات موسومة بـ `GENERAL` service_code
  - البنية: method + path + operationId
  - لا يحتوي على schemas/components تفصيلية (مذكورة في الوصف)
  
- **نمط OperationId**:
  ```
  {SERVICE}:{METHOD}:/api/{service}/{endpoint}
  ```
  أمثلة:
  - `ADMIN:POST:/api/admin/app_user_arb_booking_details`
  - `BI:GET:/api/bi/financial/settlements`
  - `GOV:PATCH:/api/gov/users/{user_id}`

- **الخدمات المغطاة**:
  - `ADMIN`: ~143 عملية
  - `BI`: ~58 عملية
  - `SERVICES`: ~58 عملية
  - `GOV`: ~30 عملية
  - `FIN`: ~15 عملية
  - `FLEET`: ~7 عمليات
  - `PRODUCTS`: ~16 عملية
  - `TECH`: ~15 عملية
  - `HR`: ~14 عملية
  - `MKT`: ~10 عمليات
  - `DLS`: ~3 عمليات

#### ب) Master_OAS_OPERATIONS_DASH_FULL.csv
**الأعمدة**:
```
operation_id, method, path, service_code
```

**خصائص**:
- 412 عملية
- جميعها موسومة بـ `GENERAL` كـ service_code
- تطابق 1:1 مع العمليات في OpenAPI

**أمثلة**:
```csv
BI:PATCH:/api/bi/alerts,PATCH,/api/bi/alerts,GENERAL
ADMIN:POST:/api/admin/app_user_arb_booking_details,POST,/api/admin/app_user_arb_booking_details,GENERAL
GOV:GET:/api/gov/overview,GET,/api/gov/overview,GENERAL
```

#### ج) Master_OPERATIONS_UNIVERSE_DASH_FULL.csv
**الأعمدة** (22 عمود):
```
op_uid, op_type, service_code, http_method, path_or_route, surface_id, 
dashboard_tab_id, action_id, source_file, is_from_openapi, is_from_code, 
is_from_ui, extracted_at, consolidated_at, priority_score, duplicate_group, 
conflict_resolved, category, complexity_score, service_domain, oas_key, trace_key
```

**خصائص**:
- 412 عملية
- `service_code` = `CONTROLPLANE` (ليس `GENERAL`)
- `surface_id` = `DASH-ADMIN`, `DASH-BI`, `DASH-GOV-PLATFORM`, إلخ
- `is_from_openapi` = `False` (❗ تناقض مع وجود OpenAPI)
- `is_from_code` = `True`
- `is_from_ui` = `True`
- `priority_score` = `80` (جميعها)
- `category` = `backend_implementation`
- `complexity_score` = `3` (معظمها)
- `source_file` = يشير إلى ملفات Traceability CSV

**ملاحظات هامة**:
- تناقض: `is_from_openapi=False` رغم وجود ملف OpenAPI
- `service_code=CONTROLPLANE` في UNIVERSE بينما `GENERAL` في OAS
- جميع العمليات لها `action_id` محدد

#### د) Master_TRACEABILITY_DASH_FULL.csv
**الأعمدة**:
```
SourceFile, SourceType, Surface, ScreenId, OperationId, Method, Path, Interaction, surfaceId
```

**خصائص**:
- 752 رابط trace
- أغلبها من نوع `CSV` (SourceType)
- تربط بين:
  - `ScreenId`: معرف الشاشة
  - `OperationId`: معرف العملية
  - `Surface`: السطح (مثل `DASH-BI`, `DASH-ADMIN`)

**أمثلة**:
```csv
,CSV,,DASH_FLEET_DSH_DELIVERIES,ops_dls_orders_list,GET,/api/ops/dls/orders,,DASH-DASH-FLEET
,CSV,,DASH_GOV_PLATFORM_OVERVIEW,gov_overview_get,GET,/api/gov/overview,,DASH-GOV-PLATFORM
,CSV,DASH-BI,DASH_BI_EXEC_SUMMARY,bi_executive_summary_get,,,DASH_BI_EXEC_SUMMARY_VIEW,DASH-DASH-BI
```

**ملاحظات**:
- بعض الصفوف تحتوي على `Method` و `Path` فارغة
- بعض الصفوف لها `Interaction` معبأ
- تكرارات محتملة (نفس الشاشة مع عدة عمليات)

#### هـ) Master_SCREENS_CATALOG_DASH_FULL.csv
**الأعمدة**:
```
SourceFile, SurfaceId, ScreenId, ScreenTitle, RelatedService, MainEndpoint, Role, Status
```

**خصائص**:
- 559 شاشة
- `SurfaceId`: السطح (مثل `DASH-ADMIN`, `DASH-BI`, `DASH-PARTNER`)
- `ScreenId`: معرف فريد للشاشة
- `ScreenTitle`: عنوان باللغة العربية (في معظم الحالات)
- `Status`: `READY`, `DRAFT`
- `SourceFile`: يشير إلى ملفات مصدر متعددة

**توزيع الشاشات حسب السطح**:
- `DASH-ADMIN`: ~60 شاشة
- `DASH-BI`: ~80 شاشة
- `DASH-GOV-PLATFORM`: ~30 شاشة
- `DASH-TECH-XP`: ~25 شاشة
- `DASH-HR`: ~50 شاشة
- `DASH-PARTNER`: ~40 شاشة
- `DASH-SERVICES`: ~50 شاشة
- `DASH-SUPPORT` / `DASH-CRM`: ~40 شاشة
- `DASH-OPS`, `DASH-FLEET`, `DASH-MKT`: ~30 شاشة
- `DASH-PRODUCTS`: ~1 شاشة
- تكرارات: ~150 صف (نفس الشاشة من مصادر مختلفة)

**أمثلة**:
```csv
,DASH-GOV-PLATFORM,DASH_GOV_PLATFORM_OVERVIEW,نظرة عامة على الحوكمة,GLOBAL,/api/gov/overview,gov,READY
,DASH-BI,DASH_BI_EXEC_SUMMARY,الملخص التنفيذي,GLOBAL,/api/bi/executive/summary,bi,READY
,DASH-PARTNER,DASH_PARTNER_DASHBOARD,لوحة التحكم,DSH,/api/partner/overview,partner,READY
```

---

## 2️⃣ مقارنة مع SSoT الحالية

### 📌 ملفات SSoT الحالية في المشروع

| الملف | الموقع | عدد الأسطر | الملاحظات |
|------|---------|-----------|----------|
| `Master_OpenAPI.yaml` | `contracts/master/Master_OpenAPI.yaml` | ~30,955 | OpenAPI الرئيسي الشامل |
| `Master_OPERATIONS_UNIVERSE_normalized.csv` | `registry/master/Master_OPERATIONS_UNIVERSE_normalized.csv` | ~2,736 | عمليات مُطَبَّعة |
| `Master_OAS_OPERATIONS.csv` | `registry/master-ops/Master_OAS_OPERATIONS.csv` | ~2,369 | عمليات من OpenAPI |
| `Master_SCREENS_CATALOG.csv` | `registry/master-ops/Master_SCREENS_CATALOG.csv` | ~38,778 | كتالوج الشاشات الشامل |
| `Master_TRACEABILITY.csv` | `registry/master-ops/Master_TRACEABILITY.csv` | ~55,816 | روابط Trace الشاملة |

### 🔄 تحليل التطابق والاختلاف

#### أ) العمليات (Operations)

**المجلد الخارجي**:
- 412 عملية Dashboard
- جميعها مركزة على `DASH-*` surfaces
- معظمها عمليات ADMIN-facing

**SSoT الحالية**:
- ~2,369 عملية في Master_OAS_OPERATIONS
- تشمل: APP-USER, APP-CAPTAIN, WEB-APP, DASH-*, إلخ

**التداخل**:
- من المتوقع وجود تداخل في عمليات Dashboards الموجودة فعلًا
- حاجة للتحقق من:
  1. هل جميع الـ412 عملية موجودة في SSoT الحالية؟
  2. هل هناك عمليات جديدة؟
  3. هل هناك تعارضات في التعريفات؟

#### ب) الشاشات (Screens)

**المجلد الخارجي**:
- 559 شاشة (مع تكرارات محتملة)
- ~400 شاشة فريدة (بعد إزالة التكرارات)
- مركزة على Dashboards

**SSoT الحالية**:
- ~38,778 سطر في Master_SCREENS_CATALOG
- تشمل: APP, WEB, DASH, FIELD, إلخ

**نقاط الفحص**:
1. هل الشاشات في المجلد الخارجي موجودة بالفعل؟
2. هل هناك معلومات إضافية (titles, endpoints, roles) يمكن استخلاصها؟
3. هل هناك تعارضات؟

#### ج) الـTrace (Traceability)

**المجلد الخارجي**:
- 752 رابط trace
- ربط بين Screens و Operations

**SSoT الحالية**:
- ~55,816 سطر في Master_TRACEABILITY

**نقاط الفحص**:
1. هل هذه الروابط موجودة؟
2. هل هناك روابط جديدة يمكن إضافتها؟
3. هل الروابط متسقة؟

#### د) OpenAPI

**المجلد الخارجي**:
- 361 مسار API
- بنية مبسطة (بدون schemas)
- جميعها dashboard operations

**SSoT الحالية**:
- ~30,955 سطر في Master_OpenAPI.yaml
- بنية كاملة مع schemas, components, security, guards

**التحليل**:
- الملف الخارجي هو **subset** من Master_OpenAPI
- احتمالية **ENRICH** منخفضة (البنية المبسطة)
- احتمالية **ADD** لعمليات جديدة

---

## 3️⃣ استخراج ما يمكن اقتباسه (Extraction Analysis)

### 🛡️ سياسة المفاتيح (Keys Policy)

#### المفاتيح المحددة:

| الملف | المفتاح الأساسي | ملاحظات |
|------|-----------------|---------|
| `Master_OPERATIONS_UNIVERSE` | `op_uid` | يجب أن يكون فريدًا |
| `Master_SCREENS_CATALOG` | `ScreenId` | يجب أن يكون فريدًا |
| `Master_TRACEABILITY` | `ScreenId` + `OperationId` | مفتاح مركب |
| `Master_OAS_OPERATIONS` | `operation_id` | يجب أن يكون فريدًا |

#### قواعد الإثراء (ENRICH):
1. ✅ **ENRICH**: إذا كان المفتاح موجود + الخانات فارغة → ملء الخانات الفارغة فقط
2. ❌ **لا ENRICH**: إذا كان المفتاح موجود + الخانات مملوءة بقيم مختلفة → [CONFLICT]
3. ✅ **ADD**: إذا كان المفتاح غير موجود نهائيًا → إضافة صف جديد

### 🔍 تحليل التفصيلي للاستخلاص

#### أ) **العمليات** (Master_OPERATIONS_UNIVERSE)

**مفتاح المقارنة**: `op_uid`

**الخطوات**:
1. قراءة جميع `op_uid` من SSoT الحالية
2. مقارنة مع `op_uid` في المجلد الخارجي
3. تصنيف:
   - **MATCH**: المفتاح موجود في الحالتين
   - **NEW**: المفتاح موجود في المجلد الخارجي فقط
   - **MISSING**: المفتاح موجود في SSoT فقط

**تقييم أولي**:
- **احتمالية NEW**: منخفضة (معظم عمليات Dashboards موجودة)
- **احتمالية ENRICH**: متوسطة (الأعمدة مثل `action_id`, `dashboard_tab_id` قد تكون فارغة)
- **احتمالية CONFLICT**: متوسطة (بسبب اختلاف `service_code`: `CONTROLPLANE` vs `GENERAL`)

**توصية**:
- إجراء تحليل `DIFF` تفصيلي
- فحص التناقضات (`is_from_openapi=False` مع وجود OpenAPI)

#### ب) **الشاشات** (Master_SCREENS_CATALOG)

**مفتاح المقارنة**: `ScreenId`

**المشاكل المتوقعة**:
- **تكرارات**: نفس `ScreenId` يظهر في مصادر متعددة (مثل `DASH_PARTNER_DASHBOARD` يظهر 3 مرات)
- **معلومات ناقصة**: بعض الصفوف تحتوي على أعمدة فارغة

**فرص الإثراء**:
1. **ScreenTitle**: إضافة عناوين باللغة العربية للشاشات الفارغة
2. **MainEndpoint**: ربط الشاشات بـ endpoints
3. **Role**: إضافة أدوار الوصول
4. **RelatedService**: ربط الشاشات بالخدمات

**تقييم أولي**:
- **احتمالية ENRICH**: **عالية جدًا** ✅
- **احتمالية ADD**: منخفضة (معظم الشاشات موجودة)
- **احتمالية DUP**: عالية (تكرارات واضحة)

#### ج) **الـTrace** (Master_TRACEABILITY)

**مفتاح المقارنة**: `ScreenId` + `OperationId`

**فرص الإضافة**:
- 752 رابط trace في المجلد الخارجي
- قد يكون بعضها جديد

**المشاكل**:
- بعض الروابط تحتوي على `OperationId` فارغ أو `Method`/`Path` فارغة
- حاجة لتطبيع البيانات

**تقييم أولي**:
- **احتمالية ADD**: متوسطة ✅
- **احتمالية ENRICH**: منخفضة
- **احتمالية DUP**: متوسطة

#### د) **OpenAPI** (Master_OpenAPI.yaml)

**تحليل**:
- الملف الخارجي هو subset مبسط
- لا يحتوي على schemas/components
- جميع العمليات موجودة في SSoT الحالية (متوقع)

**توصية**:
- ❌ **لا يوصى بالاستخلاص**: البنية المبسطة لا تضيف قيمة
- ✅ **استخدام OAS_OPERATIONS بدلاً منه**

---

## 4️⃣ حماية الـSSoT وتجنب الازدواجية

### 🔐 قواعد الحماية

#### ✅ ما سيتم القيام به:
1. **لا استبدال**: عدم استبدال أي ملف Master حالي
2. **لا حذف**: عدم حذف أي بيانات موجودة
3. **إضافة فقط**: إضافة صفوف جديدة بمفاتيح غير موجودة
4. **إثراء فقط**: ملء الخانات الفارغة فقط (لا تعديل قيم موجودة)
5. **توثيق**: توثيق جميع التغييرات في ملف changelog

#### ❌ ما لن يتم القيام به:
1. ❌ تعديل قيم موجودة (إلا في حالات [REFINE] الموثقة)
2. ❌ حذف صفوف
3. ❌ استبدال ملفات
4. ❌ تعديل مباشر لملفات الكود
5. ❌ المساس بـ invariants (Wallet=Ledger, Idempotency, HMAC, Privacy)

### 🚨 علامات التحذير (Warning Flags)

#### [DUP] - تكرار
**تعريف**: نفس المفتاح موجود في كلا المصدرين بنفس القيم تمامًا

**مثال**:
```
op_uid: ADMIN:POST:/api/admin/app_user_arb_booking_details
SSoT: موجود بنفس التفاصيل
External: موجود بنفس التفاصيل
→ [DUP]
```

#### [CONFLICT] - تعارض
**تعريف**: نفس المفتاح موجود لكن بقيم مختلفة في أعمدة مملوءة

**مثال**:
```
op_uid: ADMIN:POST:/api/admin/app_user_arb_booking_details
SSoT: service_code = "ADMIN"
External: service_code = "CONTROLPLANE"
→ [CONFLICT]
```

#### [TBD] - يحتاج قرار
**تعريف**: حالات غير واضحة تحتاج مراجعة بشرية

**أمثلة**:
- تناقضات في البيانات الوصفية
- قيم غير متسقة
- حاجة لدمج معقد

---

## 5️⃣ إخراج النتائج: قائمة المهام (Tasks)

### 📋 هيكل المهام

كل مهمة تحتوي على:
- **Task-ID**: معرف فريد (مثل `DASH-TASK-001`)
- **النوع**: `[ENRICH]` / `[ADD]` / `[REFINE]` / `[CONFLICT]` / `[TBD]`
- **مستوى الخطورة**: `Low` / `Medium` / `High`
- **الملف المستهدف**: المسار الكامل
- **الوصف**: شرح مختصر
- **المصدر**: الملف في المجلد الخارجي
- **التفاصيل**: أمثلة، أعداد، ملاحظات
- **آمن للتنفيذ؟**: نعم / لا / يحتاج مراجعة
- **نقاط حساسة**: تحذيرات وملاحظات

---

### 🎯 المهام المقترحة

#### **مجموعة A: تحليل ومقارنة أولية** (Analysis Tasks)

---

#### **DASH-TASK-001** [ANALYSIS]
**النوع**: تحليل أولي - مقارنة المفاتيح  
**مستوى الخطورة**: Low  
**الوصف**: مقارنة جميع `op_uid` في المجلد الخارجي مع SSoT الحالية  

**الخطوات**:
1. قراءة `registry/master/Master_OPERATIONS_UNIVERSE_normalized.csv`
2. قراءة `bthwani_dashboards_masters_full_exact/Master_OPERATIONS_UNIVERSE_DASH_FULL.csv`
3. إنشاء تقرير مقارنة:
   - عدد `op_uid` المشتركة
   - عدد `op_uid` الجديدة
   - عدد `op_uid` المتعارضة
4. حفظ التقرير في: `reports/dashboards_operations_diff.csv`

**المصدر**: `Master_OPERATIONS_UNIVERSE_DASH_FULL.csv`  
**المخرجات**: `reports/dashboards_operations_diff.csv`  
**آمن للتنفيذ**: نعم ✅ (قراءة فقط)

---

#### **DASH-TASK-002** [ANALYSIS]
**النوع**: تحليل أولي - مقارنة الشاشات  
**مستوى الخطورة**: Low  
**الوصف**: مقارنة جميع `ScreenId` في المجلد الخارجي مع SSoT الحالية  

**الخطوات**:
1. قراءة `registry/master-ops/Master_SCREENS_CATALOG.csv`
2. قراءة `bthwani_dashboards_masters_full_exact/Master_SCREENS_CATALOG_DASH_FULL.csv`
3. إزالة التكرارات من المجلد الخارجي
4. إنشاء تقرير مقارنة:
   - عدد الشاشات المشتركة
   - عدد الشاشات الجديدة
   - عدد الشاشات المتعارضة
   - فرص الإثراء (خانات فارغة يمكن ملؤها)
5. حفظ التقرير في: `reports/dashboards_screens_diff.csv`

**المصدر**: `Master_SCREENS_CATALOG_DASH_FULL.csv`  
**المخرجات**: `reports/dashboards_screens_diff.csv`  
**آمن للتنفيذ**: نعم ✅ (قراءة فقط)

---

#### **DASH-TASK-003** [ANALYSIS]
**النوع**: تحليل أولي - مقارنة الـTrace  
**مستوى الخطورة**: Low  
**الوصف**: مقارنة روابط Trace في المجلد الخارجي مع SSoT الحالية  

**الخطوات**:
1. قراءة `registry/master-ops/Master_TRACEABILITY.csv`
2. قراءة `bthwani_dashboards_masters_full_exact/Master_TRACEABILITY_DASH_FULL.csv`
3. تكوين مفتاح مركب: `ScreenId + OperationId`
4. إنشاء تقرير مقارنة:
   - عدد الروابط المشتركة
   - عدد الروابط الجديدة
   - عدد الروابط الناقصة (OperationId فارغ)
5. حفظ التقرير في: `reports/dashboards_trace_diff.csv`

**المصدر**: `Master_TRACEABILITY_DASH_FULL.csv`  
**المخرجات**: `reports/dashboards_trace_diff.csv`  
**آمن للتنفيذ**: نعم ✅ (قراءة فقط)

---

#### **DASH-TASK-004** [ANALYSIS]
**النوع**: تحليل أولي - فحص التناقضات  
**مستوى الخطورة**: Low  
**الوصف**: فحص التناقضات في البيانات الوصفية  

**الفحوصات**:
1. **service_code**:
   - في `Master_OPERATIONS_UNIVERSE_DASH_FULL.csv`: `CONTROLPLANE`
   - في `Master_OAS_OPERATIONS_DASH_FULL.csv`: `GENERAL`
   - ما هو الصحيح؟

2. **is_from_openapi**:
   - في `Master_OPERATIONS_UNIVERSE_DASH_FULL.csv`: `False`
   - لكن يوجد `Master_OpenAPI_DASH_FULL.yaml`
   - تناقض واضح

3. **التكرارات** في `Master_SCREENS_CATALOG_DASH_FULL.csv`:
   - نفس `ScreenId` يظهر عدة مرات
   - ما هو الإصدار الصحيح؟

**المخرجات**: `reports/dashboards_inconsistencies.md`  
**آمن للتنفيذ**: نعم ✅ (قراءة فقط)

---

#### **مجموعة B: مهام الإثراء** (ENRICH Tasks)

---

#### **DASH-TASK-101** [ENRICH]
**النوع**: إثراء - ملء عناوين الشاشات  
**مستوى الخطورة**: Low  
**الملف المستهدف**: `registry/master-ops/Master_SCREENS_CATALOG.csv`  
**الوصف**: ملء عمود `ScreenTitle` للشاشات التي لديها `ScreenId` موجود لكن `ScreenTitle` فارغ  

**الشروط**:
- `ScreenId` موجود في SSoT
- `ScreenTitle` فارغ في SSoT
- `ScreenTitle` مملوء في المجلد الخارجي

**المصدر**: `Master_SCREENS_CATALOG_DASH_FULL.csv` (أسطر 92-560)  
**التقدير**: ~50-100 صف قد يحتاج إثراء  
**آمن للتنفيذ**: نعم ✅ (بعد المراجعة)

**مثال**:
```csv
# SSoT الحالية:
ScreenId: DASH_GOV_PLATFORM_OVERVIEW
ScreenTitle: (فارغ)

# المجلد الخارجي:
ScreenId: DASH_GOV_PLATFORM_OVERVIEW
ScreenTitle: "نظرة عامة على الحوكمة"

# النتيجة:
→ [ENRICH] ملء ScreenTitle
```

---

#### **DASH-TASK-102** [ENRICH]
**النوع**: إثراء - ملء MainEndpoint للشاشات  
**مستوى الخطورة**: Low  
**الملف المستهدف**: `registry/master-ops/Master_SCREENS_CATALOG.csv`  
**الوصف**: ملء عمود `MainEndpoint` للشاشات التي لديها `ScreenId` موجود لكن `MainEndpoint` فارغ  

**الشروط**:
- `ScreenId` موجود في SSoT
- `MainEndpoint` فارغ في SSoT
- `MainEndpoint` مملوء في المجلد الخارجي

**المصدر**: `Master_SCREENS_CATALOG_DASH_FULL.csv`  
**التقدير**: ~100-200 صف قد يحتاج إثراء  
**آمن للتنفيذ**: نعم ✅ (بعد المراجعة)

**مثال**:
```csv
# SSoT الحالية:
ScreenId: DASH_GOV_PLATFORM_OVERVIEW
MainEndpoint: (فارغ)

# المجلد الخارجي:
ScreenId: DASH_GOV_PLATFORM_OVERVIEW
MainEndpoint: "/api/gov/overview"

# النتيجة:
→ [ENRICH] ملء MainEndpoint
```

---

#### **DASH-TASK-103** [ENRICH]
**النوع**: إثراء - ملء Role للشاشات  
**مستوى الخطورة**: Low  
**الملف المستهدف**: `registry/master-ops/Master_SCREENS_CATALOG.csv`  
**الوصف**: ملء عمود `Role` للشاشات التي لديها `ScreenId` موجود لكن `Role` فارغ  

**الشروط**:
- `ScreenId` موجود في SSoT
- `Role` فارغ في SSoT
- `Role` مملوء في المجلد الخارجي

**المصدر**: `Master_SCREENS_CATALOG_DASH_FULL.csv`  
**التقدير**: ~50-100 صف قد يحتاج إثراء  
**آمن للتنفيذ**: نعم ✅ (بعد المراجعة)

---

#### **DASH-TASK-104** [ENRICH]
**النوع**: إثراء - ملء action_id في Operations Universe  
**مستوى الخطورة**: Medium  
**الملف المستهدف**: `registry/master/Master_OPERATIONS_UNIVERSE_normalized.csv`  
**الوصف**: ملء عمود `action_id` للعمليات الموجودة لكن `action_id` فارغ  

**الشروط**:
- `op_uid` موجود في SSoT
- `action_id` فارغ في SSoT
- `action_id` مملوء في المجلد الخارجي

**المصدر**: `Master_OPERATIONS_UNIVERSE_DASH_FULL.csv`  
**التقدير**: ~100-200 عملية قد تحتاج إثراء  
**آمن للتنفيذ**: يحتاج مراجعة ⚠️

**نقاط حساسة**:
- `action_id` قد يكون مرتبط بمنطق في الكود
- حاجة للتأكد من صحة القيم

---

#### **مجموعة C: مهام الإضافة** (ADD Tasks)

---

#### **DASH-TASK-201** [ADD]
**النوع**: إضافة - عمليات جديدة  
**مستوى الخطورة**: Medium  
**الملف المستهدف**: `registry/master/Master_OPERATIONS_UNIVERSE_normalized.csv`  
**الوصف**: إضافة عمليات جديدة (إن وجدت) من المجلد الخارجي  

**الشروط**:
- `op_uid` غير موجود في SSoT
- `op_uid` موجود في المجلد الخارجي
- العملية مكتملة البيانات

**المصدر**: `Master_OPERATIONS_UNIVERSE_DASH_FULL.csv`  
**التقدير**: 0-50 عملية جديدة (متوقع منخفض)  
**آمن للتنفيذ**: يحتاج مراجعة ⚠️

**نقاط حساسة**:
- حاجة للتحقق من أن العملية ليست تكرار بمفتاح مختلف
- حاجة للتحقق من توافق مع Master_OpenAPI

---

#### **DASH-TASK-202** [ADD]
**النوع**: إضافة - شاشات جديدة  
**مستوى الخطورة**: Low  
**الملف المستهدف**: `registry/master-ops/Master_SCREENS_CATALOG.csv`  
**الوصف**: إضافة شاشات جديدة (إن وجدت) من المجلد الخارجي  

**الشروط**:
- `ScreenId` غير موجود في SSoT
- `ScreenId` موجود في المجلد الخارجي
- الشاشة مكتملة البيانات

**المصدر**: `Master_SCREENS_CATALOG_DASH_FULL.csv`  
**التقدير**: 0-50 شاشة جديدة (متوقع منخفض)  
**آمن للتنفيذ**: يحتاج مراجعة ⚠️

**نقاط حساسة**:
- حاجة لإزالة التكرارات أولاً
- حاجة للتحقق من توافق مع IA

---

#### **DASH-TASK-203** [ADD]
**النوع**: إضافة - روابط Trace جديدة  
**مستوى الخطورة**: Medium  
**الملف المستهدف**: `registry/master-ops/Master_TRACEABILITY.csv`  
**الوصف**: إضافة روابط Trace جديدة من المجلد الخارجي  

**الشروط**:
- `ScreenId + OperationId` غير موجود في SSoT
- `ScreenId + OperationId` موجود في المجلد الخارجي
- `OperationId` ليس فارغًا

**المصدر**: `Master_TRACEABILITY_DASH_FULL.csv`  
**التقدير**: 50-200 رابط جديد  
**آمن للتنفيذ**: يحتاج مراجعة ⚠️

**نقاط حساسة**:
- `OperationId` يجب أن يكون موجود في Master_OPERATIONS
- `ScreenId` يجب أن يكون موجود في Master_SCREENS_CATALOG

---

#### **مجموعة D: مهام التعارضات والقرارات** (CONFLICT/TBD Tasks)

---

#### **DASH-TASK-301** [CONFLICT]
**النوع**: تعارض - service_code  
**مستوى الخطورة**: Medium  
**الوصف**: حل تعارض `service_code` بين `CONTROLPLANE` و `GENERAL`  

**التفاصيل**:
- في `Master_OPERATIONS_UNIVERSE_DASH_FULL.csv`: جميع العمليات لديها `service_code = "CONTROLPLANE"`
- في `Master_OAS_OPERATIONS_DASH_FULL.csv`: جميع العمليات لديها `service_code = "GENERAL"`
- في SSoT الحالية: العمليات لديها service_code حسب الخدمة الفعلية (مثل `AMN`, `WLT`, `ARB`)

**الأسئلة**:
1. ما هو `service_code` الصحيح لعمليات Dashboards؟
2. هل يجب أن تكون `CONTROLPLANE`؟
3. أم يجب أن تكون حسب الخدمة الفعلية؟

**التوصية**: [TBD] يحتاج قرار بشري

**آمن للتنفيذ**: لا ❌

---

#### **DASH-TASK-302** [CONFLICT]
**النوع**: تعارض - is_from_openapi  
**مستوى الخطورة**: Low  
**الوصف**: حل تناقض `is_from_openapi=False` مع وجود ملف OpenAPI  

**التفاصيل**:
- جميع العمليات في `Master_OPERATIONS_UNIVERSE_DASH_FULL.csv` لديها `is_from_openapi = False`
- لكن يوجد `Master_OpenAPI_DASH_FULL.yaml` يحتوي على نفس العمليات
- تناقض واضح

**التوصية**: 
- إذا كانت العمليات موجودة في OpenAPI → `is_from_openapi = True`
- **[REFINE]** تصحيح القيمة إلى `True`

**آمن للتنفيذ**: يحتاج مراجعة ⚠️

---

#### **DASH-TASK-303** [TBD]
**النوع**: تحليل - تكرارات في SCREENS_CATALOG  
**مستوى الخطورة**: Low  
**الوصف**: تحديد الإصدار الصحيح من الشاشات المكررة  

**التفاصيل**:
- ~150 صف في `Master_SCREENS_CATALOG_DASH_FULL.csv` هي تكرارات لنفس `ScreenId`
- المصادر مختلفة (مثل `artifacts/`, `dashboards/`, `draft/`)
- حاجة لتحديد الإصدار الأدق

**الخطوات**:
1. تجميع جميع الصفوف لنفس `ScreenId`
2. مقارنة القيم في كل عمود
3. اختيار الإصدار الأكثر اكتمالاً
4. وضع علامة على التكرارات

**التوصية**: إنشاء ملف تقرير: `reports/dashboards_screens_duplicates.csv`

**آمن للتنفيذ**: نعم ✅ (قراءة فقط)

---

#### **مجموعة E: مهام أخرى**

---

#### **DASH-TASK-401** [DOC]
**النوع**: توثيق  
**مستوى الخطورة**: Low  
**الوصف**: توثيق جميع التغييرات المقترحة  

**المخرجات**:
- `docs/dashboards_masters_intake_changelog.md`
- توثيق جميع المهام المنفذة
- توثيق الإثراءات والإضافات
- توثيق القرارات المتخذة

**آمن للتنفيذ**: نعم ✅

---

#### **DASH-TASK-402** [VALIDATE]
**النوع**: التحقق النهائي  
**مستوى الخطورة**: Medium  
**الوصف**: التحقق من سلامة البيانات بعد التنفيذ  

**الفحوصات**:
1. عدم وجود مفاتيح مكررة
2. جميع الروابط في Traceability صالحة
3. عدم وجود تعارضات متبقية
4. تشغيل `pnpm run build:openapi` بنجاح
5. تشغيل `pnpm exec tsx scripts/check-routes-parity.ts` بنجاح

**آمن للتنفيذ**: نعم ✅ (بعد تنفيذ المهام)

---

## 6️⃣ خطة التنفيذ (Execution Plan)

### المرحلة 1: التحليل (Analysis Phase)
**المدة المقدرة**: 1-2 ساعة

**المهام**:
- ✅ DASH-TASK-001: مقارنة العمليات
- ✅ DASH-TASK-002: مقارنة الشاشات
- ✅ DASH-TASK-003: مقارنة الـTrace
- ✅ DASH-TASK-004: فحص التناقضات
- ✅ DASH-TASK-303: تحليل التكرارات

**المخرجات**:
- تقارير CSV في `reports/`
- تقييم دقيق لفرص الإثراء والإضافة

---

### المرحلة 2: الإثراء (Enrichment Phase)
**المدة المقدرة**: 2-3 ساعات

**المهام** (Low Risk فقط):
- ✅ DASH-TASK-101: إثراء عناوين الشاشات
- ✅ DASH-TASK-102: إثراء MainEndpoint
- ✅ DASH-TASK-103: إثراء Role

**الشروط**:
- تنفيذ فقط بعد موافقة المستخدم
- تطبيق قواعد ENRICH بدقة (ملء الفارغ فقط)
- توثيق جميع التغييرات

---

### المرحلة 3: الإضافة (Addition Phase)
**المدة المقدرة**: 1-2 ساعة

**المهام** (يحتاج مراجعة):
- ⚠️ DASH-TASK-201: إضافة عمليات جديدة (إن وجدت)
- ⚠️ DASH-TASK-202: إضافة شاشات جديدة (إن وجدت)
- ⚠️ DASH-TASK-203: إضافة روابط Trace جديدة

**الشروط**:
- تنفيذ فقط بعد مراجعة التقارير
- التأكد من عدم وجود تكرارات
- التأكد من صحة الروابط

---

### المرحلة 4: حل التعارضات (Conflict Resolution Phase)
**المدة المقدرة**: 1 ساعة

**المهام**:
- ❌ DASH-TASK-301: حل تعارض service_code → [TBD] قرار بشري
- ⚠️ DASH-TASK-302: حل تناقض is_from_openapi → [REFINE]

**الشروط**:
- يحتاج قرار من المستخدم
- لا تنفيذ تلقائي

---

### المرحلة 5: التوثيق والتحقق (Documentation & Validation Phase)
**المدة المقدرة**: 30 دقيقة

**المهام**:
- ✅ DASH-TASK-401: توثيق التغييرات
- ✅ DASH-TASK-402: التحقق النهائي

---

## 7️⃣ ملخص تنفيذي (Executive Summary)

### 📊 إحصائيات المجلد الخارجي

| المكون | العدد | النوع |
|--------|------|-------|
| **العمليات** | 412 | Dashboard Operations |
| **الشاشات** | ~400 (559 مع تكرارات) | Dashboard Screens |
| **روابط Trace** | 752 | Screen-Operation Links |
| **مسارات API** | 361 | OpenAPI Paths |

### 🎯 فرص الاستخلاص

#### عالية (High Opportunity) ✅
1. **إثراء عناوين الشاشات**: ~50-100 شاشة
2. **إثراء MainEndpoint**: ~100-200 شاشة
3. **إثراء Role**: ~50-100 شاشة
4. **إضافة روابط Trace**: ~50-200 رابط جديد

#### متوسطة (Medium Opportunity) ⚠️
1. **إثراء action_id**: ~100-200 عملية
2. **إضافة شاشات جديدة**: 0-50 شاشة
3. **حل تناقض is_from_openapi**: جميع العمليات

#### منخفضة (Low Opportunity) ⏸️
1. **إضافة عمليات جديدة**: 0-50 عملية
2. **استخلاص من OpenAPI**: لا يوصى به

### ⚠️ تحذيرات وملاحظات

#### تناقضات مكتشفة:
1. ❗ **service_code**: `CONTROLPLANE` vs `GENERAL` vs الخدمات الفعلية
2. ❗ **is_from_openapi**: `False` رغم وجود OpenAPI
3. ❗ **تكرارات**: ~150 صف مكرر في SCREENS_CATALOG

#### نقاط حساسة:
1. 🔐 **لا تمس invariants**: Wallet=Ledger, Idempotency, HMAC, Privacy
2. 🔐 **لا تعديل قيم موجودة**: إلا في حالات [REFINE] الموثقة
3. 🔐 **جميع الإضافات تحتاج مراجعة**: قبل التنفيذ

---

## 8️⃣ التوصيات النهائية

### ✅ مهام آمنة للتنفيذ المباشر (بعد الموافقة)
1. جميع مهام التحليل (DASH-TASK-001 إلى 004)
2. DASH-TASK-303 (تحليل التكرارات)
3. DASH-TASK-401 (التوثيق)

### ⚠️ مهام تحتاج مراجعة قبل التنفيذ
1. جميع مهام الإثراء (DASH-TASK-101 إلى 104)
2. جميع مهام الإضافة (DASH-TASK-201 إلى 203)
3. DASH-TASK-302 (حل تناقض is_from_openapi)

### ❌ مهام لا يُنصح بتنفيذها تلقائيًا
1. DASH-TASK-301 (حل تعارض service_code) → يحتاج قرار بشري
2. استخلاص من `Master_OpenAPI_DASH_FULL.yaml` → لا قيمة مضافة

---

## 9️⃣ الخطوة التالية

### لبدء التنفيذ، يُرجى:
1. **مراجعة هذا التقرير**
2. **الموافقة على المهام** التي تريد تنفيذها
3. **إرسال الأمر**:
   ```
   ابدا التنفيذ بدقة 100% (bthwani_dashboards_masters_full_exact)
   ```

### سيتم التنفيذ بالترتيب:
1. **المرحلة 1**: تحليل ومقارنة (تنفيذ تلقائي)
2. **المرحلة 2**: إثراء (Low Risk فقط)
3. **المرحلة 3-5**: حسب نتائج التحليل والموافقة

---

**نهاية التقرير**  
**الحالة**: جاهز للمراجعة والموافقة  
**التاريخ**: 2 ديسمبر 2025

