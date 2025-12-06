# دليل الحُرّاس الشامل - منصة BThwani

**تاريخ الإنشاء:** 2025-01-15  
**الحالة:** دليل إرشادي شامل للبناء، التطوير، الاختبار، التشغيل  
**النطاق:** جميع الحراس في المنصة

---

## 1. الهدف من الحُرّاس

هذا الدليل يعرّف نظام حُرّاس موحّد يعمل مع وكيل Cursor (Cursor Agent) ليحقّق:

1. **اكتشاف أي مشكلة أو انحراف عن SSoT مبكرًا**
2. **منع تطبيق التغيير الخاطئ** (على مستوى Cursor و GitHub)
3. **شرح المشكلة بالعربية** بشكل واضح ومفهوم
4. **تقديم وصفة إصلاح (fix_recipe)** قابلة للتنفيذ تلقائيًا من الوكيل
5. **تغطية كل شيء في المنصة:**
   - خدمات (SRV-*)
   - تطبيقات (APP-*)
   - لوحات (DASH-*)
   - Web
   - OpenAPI
   - SSoT
   - المتغيرات التشغيلية
   - إلخ

---

## 2. المبادئ الثابتة لنظام الحُرّاس

### 2.1 حارس تشخيصي + قابل للإصلاح (Diagnostic + Repairable)

كل حارس يجب أن:

- ✅ **يكتشف المشكلة بدقة**
- ✅ **يشرحها بالعربية**
- ✅ **يقترح حلًا واضحًا (fix_recipe)** يمكن للوكيل تطبيقه

### 2.2 عدم تعديل SSoT أو السياسات المالية تلقائيًا

الحُرّاس لا يغيّرون:

- ❌ قرارات SSoT (DEC-*)
- ❌ منطق Ledger / Wallet
- ❌ سياسات مالية/قانونية

بدون قرار يدوي (severity = `error_manual_dec`).

### 2.3 تشغيل تلقائي في كل المراحل

الحُرّاس يعملون تلقائيًا في:

- ✅ **Cursor:** أثناء PLAN → DIFF → APPLY
- ✅ **OpenAPI:** عند حفظ/تعديل الملفات
- ✅ **GitHub CI:** عند كل push / PR
- ✅ **Scripts:** عند تشغيل مهمة `guards:run-and-fix`

### 2.4 تغطية كل الأسطح وكل الخدمات

كل GuardIssue يربط المشكلة بسياقها:

- `service_code` (DSH, KNZ, AMN, KWD, …)
- `surface_type` (APP-USER, APP-PARTNER, APP-CAPTAIN, APP-FIELD, DASH-OPS, WEB-SITE, WEB-APP…)
- `screen_id` أو `endpoint_id`
- `decision_ref` إن وجد

---

## 3. بنية الحارس القياسية (GuardIssue Contract)

كل نتيجة من الحُرّاس يجب أن تتبع العقد التالي (المعرّف في `guards/TYPES/guard-issue.types.ts`):

```typescript
interface GuardIssue {
  // المعرف
  guard_id: string;  // مثال: "G-UI-TOKENS", "G-IDEMPOTENCY"
  
  // الشدة
  severity: 'error_auto_fixable' | 'error_manual_dec' | 'warning';
  
  // السياق
  service_code?: string;
  surface_type?: string;
  screen_id?: string;
  endpoint_id?: string;
  
  // موقع المشكلة
  file: string;
  line?: number;
  column?: number;
  
  // الوصف
  problem: string;  // وصف مختصر (غالبًا إنجليزي)
  explanation_ar: string;  // شرح بالعربية للمشكلة والأثر
  fix_hint_ar: string;  // تلميح إصلاح (ماذا نفعل؟ ولماذا؟)
  
  // الوصفة
  fix_recipe?: {
    type: 'replace_in_file' | 'insert_in_file' | 'create_file_from_template' | 'append_csv_row';
    // ... تفاصيل الوصفة
  };
  
  // الربط
  decision_ref?: string;  // مرجع قرار (DEC-*) إذا كان مرتبطًا بحوكمة
}
```

هذا العقد هو الأساس الذي يعتمد عليه **وكيل Cursor** لتنفيذ الإصلاحات.

---

## 4. الطبقات الأربع للحُرّاس وكيف تُستخدم

### 4.1. الطبقة 1 — حُرّاس Cursor المحليّة (Local Guards)

**الموقع:**
- `.cursor/rules.jsonc`
- `.cursor/tasks.jsonc`
- `scripts/guards/*.ts`
- `guards/META_GUARDS/*.ts`

**متى يعملون؟**
- عند PLAN / DIFF / APPLY
- عند تشغيل مهمة `guards:run-and-fix`

**الأنواع الأساسية:**

1. **Guard.Schema**
   - يفحص JSON/YAML/TS/TSX من ناحية الشكل والبنية

2. **Guard.Naming**
   - يفرض: `surface_id.pattern`, `var_key.pattern`, `screen_id.pattern`

3. **Guard.NoSecrets**
   - يمنع وجود أسرار (API keys, tokens) في الكود

4. **Guard.A11Y + UI Tokens (مثل G-UI-TOKENS)**
   - يمنع HEX الخام ويضمن استخدام THEME_TOKENS

5. **Guard.FS**
   - يمنع ملفات خارج الهيكل (مثلاً backend داخل apps)

**دور الوكيل:**
- يقرأ JSON الناتج من `run_all_guards`
- يطبّق كل `fix_recipe` ذات `severity=error_auto_fixable`
- يعيد التشغيل حتى تصبح الأخطاء = 0 أو تبقى فقط `error_manual_dec`

---

### 4.2. الطبقة 2 — حُرّاس OpenAPI / Spectral

**النطاق:** `contracts/master/Master_OpenAPI.yaml` فقط

**أدوات:** `spectral` + الحارس المخصص مثل `guardOpenApiIdempotency`

**قواعد أساسية:**

1. كل `POST/PUT/PATCH` له header `Idempotency-Key`
2. كل `webhook` مؤمّن بـ HMAC + نافذة ≤ 300s
3. Security = Bearer فقط (إلا ما استثني بقرار)
4. كل path له description وأسماء مطابقة للنمط
5. لا مسارات Orphan خارج SRV-*

**التكامل مع الوكيل:**
- عندما يعدّل الوكيل OpenAPI، يُشغَّل الحارس تلقائيًا في Cursor أو CI
- إذا اعترض الحارس، يقدّم `fix_recipe` لإضافة header أو description أو غيرها

---

### 4.3. الطبقة 3 — حُرّاس SSoT Registry

**النطاق:**
- `registry/SSOT_INDEX.json`
- `registry/CHAT_REGISTRY.csv`
- `runtime/RUNTIME_VARS_CATALOG.csv`
- `guards/PARITY.csv`
- `guards/TRACEABILITY.csv`

**مهام:**

1. منع تعديل أي خدمة أو قرار معلَّم كـ "Locked/Final"
2. منع إضافة متغير تشغيل بدون إدراجه في `RUNTIME_VARS_CATALOG.csv`
3. منع أي artifact غير مربوط بـ `decision_ref`
4. مراقبة parity و trace=1.0

**الاستخدام في المراحل:**

- **في مرحلة البناء:** يؤكد أن أي خدمة جديدة مسجلة في SSoT قبل بدء الكود
- **في التطوير:** يمنع الوكيل من إنشاء أشياء خارج العقد
- **في التشغيل:** يضمن أن أي تغيير في runtime vars مغطى بقرار

---

### 4.4. الطبقة 4 — حُرّاس GitHub Actions (CI Guards)

**الموقع:** `.github/workflows/guards.yml` (وما يشابهه)

**يعمل عند:** كل `push` و `pull_request`

**الحُرّاس الأساسية:**

- `G-LEDGER-INVARIANTS`
- `G-IDEMPOTENCY`
- `G-WEBHOOK-HMAC`
- `G-STEPUP-GUARD`
- `G-PRIVACY-EXPORT`
- `G-TRACE=1.0`
- `G-PARITY≥0.90`
- `G-NO-SECRETS`
- `G-BAR-A11Y`
- `G-BAR-RBAC/ABAC`
- `G-BAR-PERF≤150ms`
- `G-SSOT-CHECKSUM`
- `G-SBOM-LICENSES`
- `G-DB-MIGRATIONS-IDEMPOTENT`

**مبدأ التشغيل:**

- إذا أي حارس يرجع error → الـ CI يفشل → لا دمج على `main`

---

## 5. دليل استخدام الحُرّاس عبر مراحل العمل

### 5.1. مرحلة الإعداد (قبل البناء الفعلي)

**أهداف:**
- تجهيز البنية الأساسية لنظام الحُرّاس

**خطوات:**

1. **إنشاء الهيكل:**
   ```bash
   mkdir -p guards/META_GUARDS
   mkdir -p guards/TYPES
   mkdir -p guards/REPORTS
   ```

2. **إعداد Cursor:**
   - تعديل `.cursor/tasks.jsonc` وإضافة:
     - `guards:run-and-fix`
   - (اختياري) إعداد `.cursor/rules.jsonc` لأي قواعد ثابتة

3. **ربط مع SSoT:**
   - التأكد من وجود:
     - `registry/SSOT_INDEX.json`
     - `registry/CHAT_REGISTRY.csv`
   - تحديد الخدمات المقفلة والمسموح تعديلها

**نتيجة هذه المرحلة:**
كل Agent جديد في Cursor يستطيع تشغيل مهمة الحُرّاس في أي وقت

---

### 5.2. مرحلة البناء والتطوير (Development Loop)

**نماذج استخدام يومية:**

1. **عند بدء تنفيذ ميزة جديدة:**
   - الطلب من الوكيل:
     - إنشاء الملفات المطلوبة
   - قبل تثبيت التغييرات:
     - تشغيل `guards:run-and-fix`
   - الوكيل:
     - يشغّل السكربت
     - يطبّق الإصلاحات التلقائية
     - يعرض لك فقط الأخطاء `error_manual_dec`

2. **عند إضافة شاشة جديدة:**
   - الحارس `G-SCREENS-COVERAGE` يتحقق من:
     - أن الشاشة مسجلة في `SCREENS_CATALOG.csv`
     - أن ملف الشاشة موجود في apps/* أو dashboards/*
   - `fix_recipe`:
     - إما append لصف في CSV
     - أو إنشاء ملف شاشة من template

3. **عند تعديل ألوان/تصميم:**
   - `G-UI-TOKENS` يمنع HEX
   - الوكيل يستبدلها تلقائيًا بالتوكنات (مع أوامر موجهة)

---

### 5.3. مرحلة الاختبار والفحص (Pre-Commit / Local QA)

**قبل أي `git commit` ينصح بالتسلسل:**

1. `pnpm lint && pnpm test` (اختبارات أساسية)
2. تشغيل `guards:run-and-fix`
3. مراجعة تقرير الحُرّاس:
   - إن بقي `error_manual_dec`:
     - إمّا تعدّل الكود أو ترفع طلب قرار SSoT
4. بعد أن يصبح كل شيء نظيفًا:
   - `git commit`

**يمكن لاحقًا إضافة hook:**
- `pre-commit` يشغّل `pnpm tsx scripts/guards/run_all_guards.ts`
- يمنع commit لو وجدت `error_*`

---

### 5.4. مرحلة الدمج (PR / Code Review)

**داخل GitHub:**

1. فتح Pull Request من `dev` إلى `main`
2. الـ CI يشغّل:
   - lint
   - tests
   - `guards` (نفس سكربت الحُرّاس)
3. إذا فشل:
   - القارئ في GitHub يرى تقرير الحُرّاس (يمكن رفعه كـ artifact أو log منسق)
   - نفس `GuardIssue` يمكن لكرسر قراءته أيضًا لو فتح المستودع

**القاعدة:**
لا دمج لأي PR فيه:
- تسريب أسرار
- كسر Ledger/Wallet invariants
- كسر Idempotency / HMAC / Privacy
- كسر DSYS / UI Tokens
- انخفاض parity عن 0.90 أو trace عن 1.0

---

### 5.5. مرحلة التشغيل/الصيانة (Run / Operate)

**أمثلة:**

1. **عند تعديل متغير تشغيل (Runtime Var):**
   - حارس SSoT يتأكد:
     - أن المتغير موجود في `RUNTIME_VARS_CATALOG.csv`
     - أن التعديل مربوط بـ Decision (decision_ref)
   - أي تعديل direct في الكود على VAR_* بدون وجود في الكتالوج → issue

2. **عند إضافة خدمة أو تعطيل خدمة:**
   - تعديل SSoT فقط عبر قرارات (DEC-*)
   - حارس SSoT يمنع التعارض:
     - خدمة مقفلة لا يُسمح بتعديل كودها بدون DECISION جديد

---

## 6. تصميم حُرّاس جديدة (كيف تكتب حارس جديد بشكل صحيح)

لكل حارس جديد اتبع الخطوات:

1. **حدد النطاق:**
   - مثال:
     - `G-PRIVACY-EXPORT` → كل الأكواد التي تولّد ملفات CSV/Excel/PDF
     - `G-RBAC` → الشاشات التي تحتوي على فلاتر أو عمليات حساسة في لوحات التحكم

2. **اكتب وظيفة بسيطة:**
   - تقرأ الملفات المستهدفة
   - تكتشف الأنماط (regex أو تحليل AST لو أردت)
   - تنتج قائمة `GuardIssue[]`

3. **التزم بالعقد:**
   - لكل Issue:
     - حدد ملف/سطر/سياق
     - اكتب شرح عربي واضح
     - اكتب `fix_hint_ar`
     - إن أمكن، `fix_recipe` قابلة للتطبيق تلقائيًا

4. **أضف الحارس إلى `run_all_guards.ts`:**
   - ضمن المصفوفة:
     - `const guards = [guardUiTokens, guardOpenApiIdempotency, guardPrivacyExport, ...];`

5. **اختبره:**
   - ضع حالات فيها أخطاء متوقعة
   - شغّل `guards:run-and-fix`
   - تأكد أن النتائج واضحة وغير مربكة

---

## 7. جدول مختصر: من يعمل ماذا وفي أي مرحلة

| المرحلة             | من يشغل الحُرّاس؟    | ما الذي يجب فحصه؟                                 | النتيجة المتوقعة                         |
| ------------------- | -------------------- | ------------------------------------------------- | ---------------------------------------- |
| الإعداد (Setup)     | مطوّر / Owner        | إعداد types.ts, run_all_guards, tasks.jsonc, SSoT | بنية حُرّاس جاهزة ومرتبطة بالـSSoT       |
| التطوير (Dev Loop)  | Cursor Agent + مطوّر | UI, Naming, Secrets, OpenAPI الأساسية             | إصلاح تلقائي للأخطاء التافهة، كشف الحرجة |
| الاختبار (Local QA) | مطوّر                | كل الحُرّاس قبل commit                            | كود نظيف خالٍ من `error_*`               |
| الدمج (PR)          | GitHub CI            | كل الحُرّاس + اختبارات + OpenAPIlint              | رفض أي PR غير مطابق للحوكمة              |
| التشغيل (Run)       | CI + Scripts دورية   | SSoT Index, Runtime Vars, Ledger, Privacy         | حماية مستمرة من تغييرات خطرة             |

---

## 8. حراس حكام (Meta Guards)

حراس حكام هي حراس خاصة تدير الحراس الأخرى:

### 8.1 G-GUARDS-COVERAGE
**الدور:** التأكد من تغطية 100% لجميع الحراس المطلوبة

**الهدف:** ضمان عدم وجود حراس مفقودة

### 8.2 G-GUARDS-DUPLICATION
**الدور:** كشف الحراس المكررة أو المتداخلة

**الهدف:** تقليل عدد الحراس مع الحفاظ على التغطية

### 8.3 G-GUARDS-HEALTH
**الدور:** مراقبة صحة الحراس وأدائها

**الهدف:** كشف الحراس المعطلة أو البطيئة

### 8.4 G-GUARDS-INVENTORY
**الدور:** التأكد من تسجيل جميع الحراس في GUARDS_INVENTORY.csv

**الهدف:** ضمان السجل الكامل

### 8.5 G-GUARDS-REGISTRY
**الدور:** التأكد من تطابق GUARDS_INVENTORY.csv مع GUARDS_REGISTRY.json

**الهدف:** ضمان التزامن بين السجلات

**راجع:** `guards/META_GUARDS/README.md` للتفاصيل

---

## 9. سياسة تقليل عدد الحُرّاس وصلاحيات الوكيل

### 9.1 مبدأ "أقل عدد حُرّاس يغطي أكبر مساحة"

1. إذا وُجد حارسان:
   - حارس (A) يغطي مهمة محددة
   - حارس (B) يمكنه تغطية نفس المهمة + مهام أخرى مرتبطة
2. في هذه الحالة:
   - يُفضّل توسيع الحارس (B) واعتماده كحارس رئيسي
   - ثم **إلغاء/إزالة الحارس (A)** بعد التأكد أن كل ما كان يفعله أصبح مغطّى بالكامل في (B)
3. ممنوع الإبقاء على حارسين يعملان على نفس الفحص بنفس المنطق (ازدواجية غير مبرّرة)

### 9.2 صلاحيات الوكيل في إضافة/حذف الحُرّاس

#### صلاحية الحذف (عند عدم وجود احتياج)

يُسمح لوكيل Cursor باتخاذ الخطوات التالية عندما يكتشف أن حارسًا لم يعد له احتياج فعلي:

1. **التحقق أولًا من أن الحارس:**
   - ليس ضمن قائمة الحُرّاس الحرجة (مثل: G-LEDGER-INVARIANTS, G-IDEMPOTENCY, G-WEBHOOK-HMAC, G-PRIVACY-EXPORT, G-NO-SECRETS، إلخ)
   - ولا يزال يعطي صفر مشاكل ذات معنى عبر N تشغيلات متتالية

2. **في حالة تحقق الشرطين:**
   - يقوم الوكيل بـ:
     - وسم الحارس في `guards/GUARDS_INVENTORY.csv` كـ:
       - `status=deprecated` أو `status=disabled`
     - إزالة استدعاء الحارس من `run_all_guards.ts`
     - تحديث أي توثيق يشير إلى هذا الحارس

3. **"الحذف" هنا مفضل أن يعني:**
   - تعطيل وإلغاء استخدامه في التنفيذ اليومي
   - مع إبقاء الكود في Git (كتاريخ) حتى يقرَّر حذفه فعليًا عبر PR

#### صلاحية الإضافة (عند ظهور احتياج)

يُسمح لوكيل Cursor بإضافة حُرّاس جديدة تلقائيًا عند وجود احتياج واضح:

1. **عند اكتشاف نمط تكرار لمشكلة غير مغطاة بحارس:**
   - مثل: أخطاء متكررة في Privacy، أو شاشات يتكرر فيها نفس النوع من العيوب

2. **يقوم الوكيل بـ:**
   - إنشاء ملف حارس جديد (مثلاً: `scripts/guards/guard_privacy_export.ts`) وفق عقد `GuardIssue`
   - إضافته إلى قائمة الحُرّاس في `run_all_guards.ts`
   - تسجيل سطر جديد في `guards/GUARDS_INVENTORY.csv`
   - ربط الحارس بقرار مؤقت: `decision_ref=DEC-GUARDS-PLACEHOLDER`

3. **يمكن للوكيل تكرار هذه العملية في أي وقت، بشرط:**
   - الالتزام بالعقد القياسي للحُرّاس
   - الالتزام بسياسات منع الازدواجية

### 9.3 قائمة الحُرّاس الحرجة

يمكن ضبط "قائمة الحُرّاس الحرجة" في ملف ثابت:

**الملف:** `guards/CRITICAL_GUARDS.json`

```json
{
  "critical_guards": [
    "G-LEDGER-INVARIANTS",
    "G-IDEMPOTENCY",
    "G-WEBHOOK-HMAC",
    "G-PRIVACY-EXPORT",
    "G-NO-SECRETS",
    "G-RBAC",
    "G-ABAC",
    "G-STEPUP-GUARD"
  ]
}
```

الوكيل لا يملك صلاحية حذف أو تعطيل هذه الحُرّاس، بل فقط تعديلها عبر PR/قرار.

---

## 10. الخلاصة العملية

1. ✅ حوّل الحُرّاس من أدوات "منع" فقط إلى "تشخيص + منع + وصف + وصفة إصلاح"
2. ✅ اجعل سكربت واحد `run_all_guards` هو نقطة الدخول لكل الحُرّاس
3. ✅ اجبر الوكيل على:
   - تشغيل الحُرّاس
   - قراءة JSON
   - تطبيق `fix_recipe` تلقائيًا لكل `error_auto_fixable`
4. ✅ حافظ على:
   - عدم تعديل SSoT / Ledger / سياسات مالية إلا عبر Decisions و `error_manual_dec`
5. ✅ اربط كل شيء بـ SSoT:
   - services, apps, dashboards, vars, screens, endpoints

---

**آخر تحديث:** 2025-02-16  
**المسؤول:** فريق الحوكمة والأمان  
**الحالة:** جاهز للاستخدام

