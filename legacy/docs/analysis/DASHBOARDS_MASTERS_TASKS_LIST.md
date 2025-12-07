# قائمة المهام التفصيلية: استخلاص وإثراء Dashboards Masters

**المصدر**: `bthwani_dashboards_masters_full_exact/`  
**الحالة**: جاهز للتنفيذ (بعد الموافقة)  
**آخر تحديث**: 2 ديسمبر 2025

---

## 📋 فهرس المهام

### المرحلة 1: التحليل (Analysis) - آمن 100% ✅
- [DASH-TASK-001](#dash-task-001) - مقارنة العمليات (Operations Diff)
- [DASH-TASK-002](#dash-task-002) - مقارنة الشاشات (Screens Diff)
- [DASH-TASK-003](#dash-task-003) - مقارنة الـTrace (Traceability Diff)
- [DASH-TASK-004](#dash-task-004) - فحص التناقضات (Inconsistencies Check)
- [DASH-TASK-303](#dash-task-303) - تحليل التكرارات (Duplicates Analysis)

### المرحلة 2: الإثراء (Enrichment) - Low Risk ⚠️
- [DASH-TASK-101](#dash-task-101) - إثراء عناوين الشاشات (ScreenTitle)
- [DASH-TASK-102](#dash-task-102) - إثراء نقاط النهاية (MainEndpoint)
- [DASH-TASK-103](#dash-task-103) - إثراء الأدوار (Role)
- [DASH-TASK-104](#dash-task-104) - إثراء معرفات الإجراءات (action_id)

### المرحلة 3: الإضافة (Addition) - Medium Risk ⚠️⚠️
- [DASH-TASK-201](#dash-task-201) - إضافة عمليات جديدة
- [DASH-TASK-202](#dash-task-202) - إضافة شاشات جديدة
- [DASH-TASK-203](#dash-task-203) - إضافة روابط Trace جديدة

### المرحلة 4: حل التعارضات (Conflicts) - High Risk ❌
- [DASH-TASK-301](#dash-task-301) - تعارض service_code [TBD]
- [DASH-TASK-302](#dash-task-302) - تناقض is_from_openapi [REFINE]

### المرحلة 5: التوثيق والتحقق (Docs & Validation) - آمن ✅
- [DASH-TASK-401](#dash-task-401) - توثيق التغييرات
- [DASH-TASK-402](#dash-task-402) - التحقق النهائي

---

## المرحلة 1: التحليل (Analysis Phase)

### <a name="dash-task-001"></a>DASH-TASK-001: مقارنة العمليات

**النوع**: `[ANALYSIS]`  
**الخطورة**: `Low` ✅  
**آمن للتنفيذ**: نعم (قراءة فقط)

#### الهدف
مقارنة جميع `op_uid` بين المجلد الخارجي و SSoT الحالية لتحديد:
- العمليات المشتركة
- العمليات الجديدة
- التعارضات في التعريفات

#### الملفات المستخدمة
**مصدر**:
- `bthwani_dashboards_masters_full_exact/Master_OPERATIONS_UNIVERSE_DASH_FULL.csv` (412 عملية)

**مقارنة مع**:
- `registry/master/Master_OPERATIONS_UNIVERSE_normalized.csv` (~2,736 عملية)

#### الخطوات
```python
1. قراءة SSoT: op_uids_ssot = read_csv("registry/master/Master_OPERATIONS_UNIVERSE_normalized.csv")["op_uid"]
2. قراءة External: op_uids_ext = read_csv("external/Master_OPERATIONS_UNIVERSE_DASH_FULL.csv")["op_uid"]
3. تحليل:
   - common = op_uids_ssot ∩ op_uids_ext
   - new = op_uids_ext - op_uids_ssot
   - missing = op_uids_ssot - op_uids_ext (Dashboard ops فقط)
4. للعمليات المشتركة، مقارنة الأعمدة:
   - service_code, action_id, dashboard_tab_id, priority_score, complexity_score
5. تصنيف:
   - [MATCH]: قيم متطابقة
   - [ENRICH]: خانات فارغة في SSoT، مملوءة في External
   - [CONFLICT]: قيم مختلفة
```

#### المخرجات
**ملف التقرير**: `reports/dashboards_operations_diff.csv`

**الأعمدة**:
```csv
op_uid, status, ssot_service_code, ext_service_code, ssot_action_id, ext_action_id, 
conflict_fields, enrich_opportunities, notes
```

**مثال**:
```csv
ADMIN:POST:/api/admin/app_user_arb_booking_details,MATCH,ADMIN,CONTROLPLANE,"","APP_USER_ARB_BOOKING_DETAILS_ACTION","service_code","action_id",تعارض في service_code
```

#### الأسئلة المتوقعة
1. كم عملية جديدة؟ (متوقع: 0-50)
2. كم عملية بها تعارضات؟ (متوقع: ~412 بسبب service_code)
3. كم عملية يمكن إثراؤها؟ (متوقع: ~200)

---

### <a name="dash-task-002"></a>DASH-TASK-002: مقارنة الشاشات

**النوع**: `[ANALYSIS]`  
**الخطورة**: `Low` ✅  
**آمن للتنفيذ**: نعم (قراءة فقط)

#### الهدف
مقارنة جميع `ScreenId` بين المجلد الخارجي و SSoT الحالية، مع:
- إزالة التكرارات من المجلد الخارجي
- تحديد الشاشات الجديدة
- تحديد فرص الإثراء (ScreenTitle, MainEndpoint, Role, RelatedService)

#### الملفات المستخدمة
**مصدر**:
- `bthwani_dashboards_masters_full_exact/Master_SCREENS_CATALOG_DASH_FULL.csv` (559 صف، ~400 شاشة فريدة)

**مقارنة مع**:
- `registry/master-ops/Master_SCREENS_CATALOG.csv` (~38,778 صف)

#### الخطوات
```python
1. قراءة External وإزالة التكرارات:
   - تجميع حسب ScreenId
   - اختيار الصف الأكثر اكتمالاً (أقل عدد من الخانات الفارغة)
   
2. قراءة SSoT: screen_ids_ssot = read_csv("registry/master-ops/Master_SCREENS_CATALOG.csv")["ScreenId"]

3. تحليل:
   - common = screen_ids_ssot ∩ screen_ids_ext
   - new = screen_ids_ext - screen_ids_ssot
   
4. للشاشات المشتركة، فحص فرص الإثراء:
   for screen in common:
       ssot_row = get_row(ssot, screen)
       ext_row = get_row(external, screen)
       
       if ssot_row["ScreenTitle"] is empty AND ext_row["ScreenTitle"] is not empty:
           → ENRICH opportunity
       
       if ssot_row["MainEndpoint"] is empty AND ext_row["MainEndpoint"] is not empty:
           → ENRICH opportunity
       
       # وهكذا لجميع الأعمدة
```

#### المخرجات
**ملف التقرير**: `reports/dashboards_screens_diff.csv`

**الأعمدة**:
```csv
ScreenId, status, enrich_ScreenTitle, enrich_MainEndpoint, enrich_Role, 
enrich_RelatedService, conflict_fields, notes
```

**مثال**:
```csv
DASH_GOV_PLATFORM_OVERVIEW,ENRICH,YES,YES,NO,NO,"","يمكن إثراء العنوان والنقطة النهائية"
DASH_BI_EXEC_SUMMARY,MATCH,NO,NO,NO,NO,"","متطابق تمامًا"
DASH_NEW_SCREEN,NEW,N/A,N/A,N/A,N/A,"","شاشة جديدة"
```

#### ملف إضافي: التكرارات
**ملف التقرير**: `reports/dashboards_screens_duplicates.csv`

**الأعمدة**:
```csv
ScreenId, count, sources, chosen_source, reason
```

**مثال**:
```csv
DASH_PARTNER_DASHBOARD,3,"artifacts/, dashboards/, draft/","dashboards/","الأكثر اكتمالاً"
```

#### الأسئلة المتوقعة
1. كم شاشة جديدة؟ (متوقع: 0-50)
2. كم شاشة يمكن إثراؤها؟ (متوقع: 100-300)
3. كم تكرار تم اكتشافه؟ (متوقع: ~150)

---

### <a name="dash-task-003"></a>DASH-TASK-003: مقارنة الـTrace

**النوع**: `[ANALYSIS]`  
**الخطورة**: `Low` ✅  
**آمن للتنفيذ**: نعم (قراءة فقط)

#### الهدف
مقارنة روابط Trace (Screen ↔ Operation) بين المجلد الخارجي و SSoT الحالية

#### الملفات المستخدمة
**مصدر**:
- `bthwani_dashboards_masters_full_exact/Master_TRACEABILITY_DASH_FULL.csv` (752 رابط)

**مقارنة مع**:
- `registry/master-ops/Master_TRACEABILITY.csv` (~55,816 رابط)

#### الخطوات
```python
1. قراءة External وتنظيف:
   - استبعاد الصفوف التي لديها OperationId فارغ
   - تكوين مفتاح: trace_key = ScreenId + "||" + OperationId
   
2. قراءة SSoT وتكوين نفس المفتاح

3. تحليل:
   - common = trace_keys_ssot ∩ trace_keys_ext
   - new = trace_keys_ext - trace_keys_ssot
   - invalid = الصفوف التي لديها OperationId غير موجود في Master_OPERATIONS
   
4. للروابط الجديدة، التحقق من:
   - ScreenId موجود في Master_SCREENS_CATALOG؟
   - OperationId موجود في Master_OPERATIONS_UNIVERSE؟
   - إذا نعم → ADD candidate
   - إذا لا → INVALID
```

#### المخرجات
**ملف التقرير**: `reports/dashboards_trace_diff.csv`

**الأعمدة**:
```csv
ScreenId, OperationId, status, screen_exists, operation_exists, notes
```

**مثال**:
```csv
DASH_GOV_PLATFORM_OVERVIEW,gov_overview_get,MATCH,YES,YES,"رابط موجود بالفعل"
DASH_BI_NEW_SCREEN,bi_new_operation,NEW,YES,YES,"رابط جديد - آمن للإضافة"
DASH_INVALID,invalid_op,INVALID,YES,NO,"العملية غير موجودة في Master_OPERATIONS"
```

#### الأسئلة المتوقعة
1. كم رابط جديد؟ (متوقع: 50-200)
2. كم رابط غير صالح؟ (متوقع: 0-50)
3. هل الروابط الجديدة آمنة للإضافة؟

---

### <a name="dash-task-004"></a>DASH-TASK-004: فحص التناقضات

**النوع**: `[ANALYSIS]`  
**الخطورة**: `Low` ✅  
**آمن للتنفيذ**: نعم (قراءة فقط)

#### الهدف
فحص التناقضات والمشاكل في بيانات المجلد الخارجي

#### الفحوصات

##### 1. تناقض service_code
**المشكلة**:
- في `Master_OPERATIONS_UNIVERSE_DASH_FULL.csv`: جميع العمليات `service_code = "CONTROLPLANE"`
- في `Master_OAS_OPERATIONS_DASH_FULL.csv`: جميع العمليات `service_code = "GENERAL"`

**الفحص**:
```python
for op in external_universe:
    if op["op_uid"].startswith("AMN:"):
        expected_service = "AMN"
    elif op["op_uid"].startswith("BI:"):
        expected_service = "BI"
    # ... وهكذا
    
    if op["service_code"] != expected_service:
        → CONFLICT
```

**السؤال**: ما هو `service_code` الصحيح؟

##### 2. تناقض is_from_openapi
**المشكلة**:
- جميع العمليات في `Master_OPERATIONS_UNIVERSE_DASH_FULL.csv` لديها `is_from_openapi = False`
- لكن يوجد `Master_OpenAPI_DASH_FULL.yaml` يحتوي على نفس العمليات

**الفحص**:
```python
openapi_ops = parse_openapi("Master_OpenAPI_DASH_FULL.yaml")
for op in external_universe:
    if op["op_uid"] in openapi_ops:
        if op["is_from_openapi"] == False:
            → CONFLICT
```

**التوصية**: `is_from_openapi` يجب أن تكون `True`

##### 3. مشاكل أخرى
- عدم تطابق `operation_id` format بين الملفات
- قيم فارغة في أعمدة مهمة
- قيم غير متسقة

#### المخرجات
**ملف التقرير**: `reports/dashboards_inconsistencies.md`

**البنية**:
```markdown
# تقرير التناقضات

## 1. تناقض service_code
- عدد العمليات المتأثرة: 412
- التوصية: [TBD] قرار بشري

## 2. تناقض is_from_openapi
- عدد العمليات المتأثرة: 412
- التوصية: [REFINE] تصحيح إلى True

## 3. مشاكل أخرى
...
```

---

### <a name="dash-task-303"></a>DASH-TASK-303: تحليل التكرارات

**النوع**: `[ANALYSIS]`  
**الخطورة**: `Low` ✅  
**آمن للتنفيذ**: نعم (قراءة فقط)

#### الهدف
تحديد وتصنيف التكرارات في `Master_SCREENS_CATALOG_DASH_FULL.csv`

#### الخطوات
```python
1. قراءة الملف: screens = read_csv("Master_SCREENS_CATALOG_DASH_FULL.csv")

2. تجميع حسب ScreenId:
   duplicates = screens.groupby("ScreenId").filter(lambda x: len(x) > 1)

3. لكل مجموعة من التكرارات:
   - مقارنة جميع الأعمدة
   - حساب "completeness score" لكل صف (عدد الأعمدة المملوءة)
   - اختيار الصف ذو الأعلى completeness score
   - وضع علامة على البقية كـ [DUP]

4. تصنيف التكرارات:
   - EXACT_DUP: جميع القيم متطابقة تمامًا
   - PARTIAL_DUP: بعض القيم مختلفة
   - COMPLEMENTARY: كل صف يحتوي على معلومات إضافية (يمكن دمجها)
```

#### المخرجات
**ملف التقرير**: `reports/dashboards_screens_duplicates_detail.csv`

**الأعمدة**:
```csv
ScreenId, instance_num, SourceFile, completeness_score, dup_type, 
is_chosen, diff_fields, notes
```

**مثال**:
```csv
DASH_PARTNER_DASHBOARD,1,"artifacts/",0.6,COMPLEMENTARY,NO,"Role","لديه Role لكن ينقصه ScreenTitle"
DASH_PARTNER_DASHBOARD,2,"dashboards/",0.9,COMPLEMENTARY,YES,"","الأكثر اكتمالاً"
DASH_PARTNER_DASHBOARD,3,"draft/",0.7,COMPLEMENTARY,NO,"MainEndpoint","لديه MainEndpoint لكن ينقصه Role"
```

---

## المرحلة 2: الإثراء (Enrichment Phase)

### <a name="dash-task-101"></a>DASH-TASK-101: إثراء عناوين الشاشات

**النوع**: `[ENRICH]`  
**الخطورة**: `Low` ⚠️  
**آمن للتنفيذ**: يحتاج مراجعة (بعد DASH-TASK-002)

#### الهدف
ملء عمود `ScreenTitle` للشاشات الموجودة لكن عنوانها فارغ

#### الشروط
```python
if (ScreenId in SSoT) AND (ScreenTitle_SSoT is empty) AND (ScreenTitle_External is not empty):
    → ENRICH
```

#### الخطوات
```python
1. قراءة تقرير DASH-TASK-002: enrich_opportunities = read_csv("reports/dashboards_screens_diff.csv")
   
2. تصفية الصفوف: enrich_title = filter(enrich_opportunities, enrich_ScreenTitle == "YES")

3. لكل صف:
   ssot_file = "registry/master-ops/Master_SCREENS_CATALOG.csv"
   
   old_row = get_row_by_ScreenId(ssot_file, row["ScreenId"])
   new_title = get_external_value("ScreenTitle", row["ScreenId"])
   
   if old_row["ScreenTitle"] is empty:
       update_cell(ssot_file, row["ScreenId"], "ScreenTitle", new_title)
       log_change(changelog, "ENRICH", "ScreenTitle", row["ScreenId"], "", new_title)
```

#### التقدير
- عدد الشاشات المتوقعة: **50-100 شاشة**
- مثال:

**قبل**:
```csv
ScreenId,ScreenTitle,SurfaceId,MainEndpoint
DASH_GOV_PLATFORM_OVERVIEW,"",DASH-GOV-PLATFORM,/api/gov/overview
```

**بعد**:
```csv
ScreenId,ScreenTitle,SurfaceId,MainEndpoint
DASH_GOV_PLATFORM_OVERVIEW,"نظرة عامة على الحوكمة",DASH-GOV-PLATFORM,/api/gov/overview
```

#### نقاط حساسة
- ✅ آمن: ملء خانات فارغة فقط
- ✅ لا تعديل: قيم موجودة لا تُمس
- ⚠️ مراجعة: التأكد من صحة الترجمات العربية

---

### <a name="dash-task-102"></a>DASH-TASK-102: إثراء نقاط النهاية

**النوع**: `[ENRICH]`  
**الخطورة**: `Low` ⚠️  
**آمن للتنفيذ**: يحتاج مراجعة

#### الهدف
ملء عمود `MainEndpoint` للشاشات الموجودة لكن نقطة النهاية فارغة

#### الشروط
```python
if (ScreenId in SSoT) AND (MainEndpoint_SSoT is empty) AND (MainEndpoint_External is not empty):
    → ENRICH
```

#### التقدير
- عدد الشاشات المتوقعة: **100-200 شاشة**

#### نقاط حساسة
- ⚠️ **مراجعة**: التأكد من أن `MainEndpoint` صحيح ويطابق operation موجودة

---

### <a name="dash-task-103"></a>DASH-TASK-103: إثراء الأدوار

**النوع**: `[ENRICH]`  
**الخطورة**: `Low` ⚠️  
**آمن للتنفيذ**: يحتاج مراجعة

#### الهدف
ملء عمود `Role` للشاشات الموجودة لكن الدور فارغ

#### التقدير
- عدد الشاشات المتوقعة: **50-100 شاشة**

#### نقاط حساسة
- ⚠️ **مراجعة**: التأكد من توافق `Role` مع نظام الصلاحيات

---

### <a name="dash-task-104"></a>DASH-TASK-104: إثراء معرفات الإجراءات

**النوع**: `[ENRICH]`  
**الخطورة**: `Medium` ⚠️⚠️  
**آمن للتنفيذ**: يحتاج مراجعة دقيقة

#### الهدف
ملء عمود `action_id` في Master_OPERATIONS_UNIVERSE للعمليات الموجودة لكن action_id فارغ

#### التقدير
- عدد العمليات المتوقعة: **100-200 عملية**

#### نقاط حساسة
- ⚠️⚠️ **حساس**: `action_id` قد يكون مرتبط بمنطق في الكود
- ⚠️⚠️ **مراجعة دقيقة**: التأكد من عدم تعارض مع frontend routing

---

## المرحلة 3: الإضافة (Addition Phase)

### <a name="dash-task-201"></a>DASH-TASK-201: إضافة عمليات جديدة

**النوع**: `[ADD]`  
**الخطورة**: `Medium` ⚠️⚠️  
**آمن للتنفيذ**: يحتاج مراجعة دقيقة

#### الهدف
إضافة عمليات جديدة (إن وجدت) من المجلد الخارجي إلى SSoT

#### الشروط
```python
if (op_uid NOT in SSoT) AND (op_uid in External) AND (operation is complete):
    → ADD candidate
```

#### الخطوات
```python
1. قراءة تقرير DASH-TASK-001: new_ops = filter(diff_report, status == "NEW")

2. لكل عملية جديدة:
   - التحقق: هل هي تكرار بمفتاح مختلف؟
   - التحقق: هل موجودة في Master_OpenAPI؟
   - إذا نعم للسابقين → إضافة آمنة
   
3. إضافة الصفوف إلى Master_OPERATIONS_UNIVERSE_normalized.csv
```

#### التقدير
- عدد العمليات المتوقعة: **0-50 عملية** (متوقع منخفض جدًا)

#### نقاط حساسة
- ⚠️⚠️ **حساس جدًا**: قد تؤثر على parity reports
- ⚠️⚠️ **مراجعة**: التأكد من عدم تكرار
- ⚠️⚠️ **مراجعة**: التأكد من توافق مع Master_OpenAPI

---

### <a name="dash-task-202"></a>DASH-TASK-202: إضافة شاشات جديدة

**النوع**: `[ADD]`  
**الخطورة**: `Low` ⚠️  
**آمن للتنفيذ**: يحتاج مراجعة

#### الهدف
إضافة شاشات جديدة (إن وجدت) من المجلد الخارجي

#### التقدير
- عدد الشاشات المتوقعة: **0-50 شاشة**

#### نقاط حساسة
- ⚠️ **مراجعة**: التأكد من توافق مع IA
- ⚠️ **مراجعة**: التأكد من عدم تكرار

---

### <a name="dash-task-203"></a>DASH-TASK-203: إضافة روابط Trace جديدة

**النوع**: `[ADD]`  
**الخطورة**: `Medium` ⚠️⚠️  
**آمن للتنفيذ**: يحتاج مراجعة دقيقة

#### الهدف
إضافة روابط Trace جديدة من المجلد الخارجي

#### الشروط
```python
if (trace_key NOT in SSoT) AND (ScreenId exists) AND (OperationId exists):
    → ADD candidate
```

#### التقدير
- عدد الروابط المتوقعة: **50-200 رابط**

#### نقاط حساسة
- ⚠️⚠️ **حساس**: قد يؤثر على traceability reports
- ⚠️⚠️ **مراجعة**: التأكد من صحة الروابط

---

## المرحلة 4: حل التعارضات (Conflicts Phase)

### <a name="dash-task-301"></a>DASH-TASK-301: تعارض service_code

**النوع**: `[CONFLICT]` / `[TBD]`  
**الخطورة**: `Medium` ⚠️⚠️  
**آمن للتنفيذ**: لا ❌ (يحتاج قرار بشري)

#### المشكلة
- في External: `service_code = "CONTROLPLANE"` لجميع العمليات
- في SSoT: `service_code` حسب الخدمة الفعلية (مثل `AMN`, `BI`, `GOV`)

#### السؤال
ما هو `service_code` الصحيح لعمليات Dashboards؟

#### الخيارات
1. **CONTROLPLANE**: جميع عمليات Dashboards تابعة لـ control plane
2. **الخدمة الفعلية**: حسب البادئة (مثل `AMN:` → `AMN`)
3. **GENERAL**: قيمة عامة
4. **لا تغيير**: الإبقاء على قيم SSoT الحالية

#### التوصية
**[TBD]** - يحتاج قرار من المستخدم

---

### <a name="dash-task-302"></a>DASH-TASK-302: تناقض is_from_openapi

**النوع**: `[REFINE]`  
**الخطورة**: `Low` ⚠️  
**آمن للتنفيذ**: يحتاج مراجعة

#### المشكلة
- جميع العمليات في External لديها `is_from_openapi = False`
- لكن يوجد `Master_OpenAPI_DASH_FULL.yaml` يحتوي على نفس العمليات

#### التوصية
**[REFINE]** - تصحيح `is_from_openapi` إلى `True` لجميع العمليات الموجودة في OpenAPI

#### الخطوات
```python
1. قراءة OpenAPI: openapi_ops = parse_openapi("Master_OpenAPI_DASH_FULL.yaml")

2. لكل عملية في External:
   if op["op_uid"] in openapi_ops:
       op["is_from_openapi"] = True
```

#### نقاط حساسة
- ✅ منطقي: التصحيح يعالج تناقض واضح
- ⚠️ مراجعة: التأكد من عدم تأثير على منطق آخر

---

## المرحلة 5: التوثيق والتحقق (Docs & Validation Phase)

### <a name="dash-task-401"></a>DASH-TASK-401: توثيق التغييرات

**النوع**: `[DOC]`  
**الخطورة**: `Low` ✅  
**آمن للتنفيذ**: نعم

#### الهدف
توثيق جميع التغييرات المنفذة

#### المخرجات
**ملف**: `docs/dashboards_masters_intake_changelog.md`

**البنية**:
```markdown
# سجل التغييرات: استخلاص Dashboards Masters

## التاريخ: 2 ديسمبر 2025

### ملخص
- عدد العمليات المضافة: X
- عدد الشاشات المضافة: Y
- عدد حالات الإثراء: Z
- عدد روابط Trace المضافة: W

### التفاصيل

#### الإثراء (ENRICH)
1. [DASH-TASK-101] إثراء ScreenTitle: 50 شاشة
   - DASH_GOV_PLATFORM_OVERVIEW: "" → "نظرة عامة على الحوكمة"
   - ...

#### الإضافة (ADD)
1. [DASH-TASK-203] إضافة روابط Trace: 150 رابط
   - DASH_NEW_SCREEN ↔ new_operation
   - ...

#### التصحيح (REFINE)
1. [DASH-TASK-302] تصحيح is_from_openapi: 412 عملية
   - جميع العمليات: False → True
```

---

### <a name="dash-task-402"></a>DASH-TASK-402: التحقق النهائي

**النوع**: `[VALIDATE]`  
**الخطورة**: `Medium` ⚠️  
**آمن للتنفيذ**: نعم (بعد التنفيذ)

#### الهدف
التحقق من سلامة البيانات بعد تنفيذ جميع المهام

#### الفحوصات

##### 1. عدم وجود مفاتيح مكررة
```bash
# في Master_OPERATIONS_UNIVERSE
awk -F',' '{print $1}' registry/master/Master_OPERATIONS_UNIVERSE_normalized.csv | sort | uniq -d
# يجب أن يكون الإخراج فارغًا

# في Master_SCREENS_CATALOG
awk -F',' '{print $3}' registry/master-ops/Master_SCREENS_CATALOG.csv | sort | uniq -d
# قد يكون هناك تكرارات (مصادر مختلفة) - مقبول
```

##### 2. صحة الروابط في Traceability
```python
# كل OperationId في Traceability يجب أن يكون موجود في OPERATIONS
trace_ops = read_csv("registry/master-ops/Master_TRACEABILITY.csv")["OperationId"]
universe_ops = read_csv("registry/master/Master_OPERATIONS_UNIVERSE_normalized.csv")["op_uid"]

orphans = trace_ops - universe_ops
if len(orphans) > 0:
    print(f"⚠️ {len(orphans)} روابط يتيمة")
```

##### 3. تشغيل build و parity
```bash
# بناء OpenAPI
pnpm run build:openapi
# يجب أن ينجح بدون أخطاء

# فحص parity
pnpm exec tsx scripts/check-routes-parity.ts
# مراجعة التقرير
```

#### المخرجات
**ملف التقرير**: `reports/final_validation_report.md`

---

## 📊 ملخص الأولويات

### أولوية عالية (تنفيذ فوري) ✅
1. **DASH-TASK-001**: مقارنة العمليات
2. **DASH-TASK-002**: مقارنة الشاشات
3. **DASH-TASK-003**: مقارنة الـTrace
4. **DASH-TASK-004**: فحص التناقضات
5. **DASH-TASK-303**: تحليل التكرارات

**التقدير**: 1-2 ساعة  
**الخطورة**: منخفضة (قراءة فقط)

---

### أولوية متوسطة (بعد المراجعة) ⚠️
1. **DASH-TASK-101**: إثراء عناوين الشاشات
2. **DASH-TASK-102**: إثراء نقاط النهاية
3. **DASH-TASK-103**: إثراء الأدوار
4. **DASH-TASK-203**: إضافة روابط Trace جديدة
5. **DASH-TASK-302**: تصحيح is_from_openapi

**التقدير**: 2-3 ساعات  
**الخطورة**: منخفضة إلى متوسطة

---

### أولوية منخفضة (مؤجل) ⏸️
1. **DASH-TASK-104**: إثراء action_id (حساس)
2. **DASH-TASK-201**: إضافة عمليات جديدة (متوقع قليل)
3. **DASH-TASK-202**: إضافة شاشات جديدة (متوقع قليل)

**التقدير**: 1-2 ساعة  
**الخطورة**: متوسطة إلى عالية

---

### يحتاج قرار بشري ❌
1. **DASH-TASK-301**: تعارض service_code

**التقدير**: 30 دقيقة (بعد القرار)  
**الخطورة**: متوسطة

---

## 🚀 خطة التنفيذ الموصى بها

### الدفعة الأولى (Session 1)
**الهدف**: تحليل شامل
```
→ DASH-TASK-001
→ DASH-TASK-002
→ DASH-TASK-003
→ DASH-TASK-004
→ DASH-TASK-303
```
**المدة**: 1-2 ساعة  
**المخرجات**: تقارير تحليلية

---

### الدفعة الثانية (Session 2) - بعد مراجعة التقارير
**الهدف**: إثراء آمن (Low Risk)
```
→ DASH-TASK-101 (إذا وُجدت فرص)
→ DASH-TASK-102 (إذا وُجدت فرص)
→ DASH-TASK-103 (إذا وُجدت فرص)
```
**المدة**: 1-2 ساعة  
**المخرجات**: ملفات محدثة

---

### الدفعة الثالثة (Session 3) - بعد مراجعة الإثراء
**الهدف**: إضافة وتصحيح (Medium Risk)
```
→ DASH-TASK-203 (إذا وُجدت روابط جديدة)
→ DASH-TASK-302 (تصحيح is_from_openapi)
```
**المدة**: 1 ساعة  
**المخرجات**: ملفات محدثة

---

### الدفعة النهائية (Session 4)
**الهدف**: توثيق وتحقق
```
→ DASH-TASK-401
→ DASH-TASK-402
```
**المدة**: 30 دقيقة  
**المخرجات**: changelog و validation report

---

## ⚠️ تذكيرات مهمة

### قبل التنفيذ
- ✅ عمل backup: `git commit -m "backup before dashboards masters intake"`
- ✅ قراءة التقرير الكامل
- ✅ مراجعة كل مهمة

### أثناء التنفيذ
- ✅ التزم بقواعد ENRICH (ملء الفارغ فقط)
- ✅ لا تعديل قيم موجودة إلا في حالات REFINE الموثقة
- ✅ توثيق كل تغيير

### بعد التنفيذ
- ✅ تشغيل `pnpm run build:openapi`
- ✅ تشغيل `pnpm exec tsx scripts/check-routes-parity.ts`
- ✅ مراجعة `git diff`
- ✅ مراجعة changelog

---

**نهاية قائمة المهام**  
**الحالة**: جاهز للتنفيذ (بعد الموافقة)  
**آخر تحديث**: 2 ديسمبر 2025

