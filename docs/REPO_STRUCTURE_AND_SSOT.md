# دليل هيكل المستودع ومصادر الحقيقة الوحيدة (SSoT)

## نظرة عامة / Overview

هذا الدليل يوضح هيكل مستودع BThwani Platform النهائي بعد إكمال جميع مراحل التنظيم والترتيب. يحدد هذا الهيكل **مصادر الحقيقة الوحيدة (SSoT)** لكل نوع من أنواع البيانات والملفات في المشروع.

This guide documents the final BThwani Platform repository structure after completing all organization phases. It defines the **Single Sources of Truth (SSoT)** for each type of data and files in the project.

---

## 🏗️ **الهيكل النهائي للمستودع / Final Repository Structure**

```text
/
├─ apps/                   # تطبيقات الموبايل (Expo/React Native) [LIVE CODE]
│  ├─ app-user/            # تطبيق المستخدم
│  ├─ app-partner/         # تطبيق التاجر/الشريك
│  ├─ app-captain/         # تطبيق الكابتن
│  └─ app-field/           # تطبيق المندوب/الميداني
│
├─ web/                    # أسطح الويب [LIVE CODE]
│  ├─ website/             # موقع عام (bthwani.com)
│  ├─ webapp/              # Web App للمستخدم (app.bthwani.com)
│  ├─ dashboards/          # لوحات التحكم (Admin/Ops/Fin/HR/...)
│  └─ partner-portal/      # بوابة الشريك (partner.bthwani.com)
│
├─ services/               # خدمات الـ Backend (NestJS) [LIVE CODE]
│  ├─ srv-dsh/             # Delivery & Shopping
│  ├─ srv-knz/             # Marketplace
│  ├─ srv-amn/             # Safe Taxi
│  ├─ srv-wlt/             # Wallet/Ledger
│  ├─ srv-arb/             # عربون + Escrow/Booking
│  ├─ srv-snd/             # خدمات متخصصة (SND – بدون تحصيل)
│  ├─ srv-esf/             # اسعِفني (Blood Donation)
│  ├─ srv-mrf/             # Lost & Found
│  ├─ srv-kwd/             # KoWADER Jobs
│  ├─ srv-fin/             # Finance (UFS) – عند التفعيل
│  └─ srv-hr/              # HRMS – عند التفعيل
│
├─ libs/                   # مكتبات مشتركة [LIVE CODE + DERIVED]
│  ├─ api-types/           # Types مولّدة من Master_OpenAPI [DERIVED]
│  ├─ api-clients/         # HTTP Clients مولّدة [DERIVED]
│  ├─ core/                # Guards/Interceptors/Config
│  ├─ design-system/       # DSYS tokens + theme [SSoT للتصميم]
│  ├─ ui-kit/              # مكوّنات UI مشتركة (RN/React)
│  └─ shared/              # Helpers + Domain utils
│
├─ contracts/              # عقود وكتالوجات المنصة [SSoT]
│  ├─ master/              # عقود ماستر موحدة
│  │  └─ Master_OpenAPI.yaml                # العقد الرئيسي الوحيد للـ API
│  ├─ services/            # عقود لكل خدمة (اختياري)
│  │  ├─ dsh.openapi.yaml
│  │  ├─ knz.openapi.yaml
│  │  └─ ...               # بقية الخدمات عند الحاجة
│  ├─ ui/                  # كتالوج الشاشات
│  │  └─ Master_SCREENS_CATALOG.csv        # كل الشاشات/الأسطح
│  ├─ trace/               # كتالوج الـ Traceability
│  │  └─ Master_TRACEABILITY.csv           # ربط (API ↔ Screen ↔ Flow)
│  ├─ runtime/             # كتالوج المتغيرات التشغيلية
│  │  └─ Master_RUNTIME_VARS_CATALOG.csv   # Vars/Flags موحّدة
│  └─ ia/                  # IA لوحات التحكم
│     └─ IA_MAP.json                         # HUB/Tabs/Screens
│
├─ runtime/                # إعدادات Runtime لكل بيئة [LIVE DERIVED]
│  # ملفات vars الفعلية لكل بيئة (مشتقة من Master_RUNTIME_VARS_CATALOG)
│
├─ TRACEABILITY/           # جداول Trace تشغيلية/Per-surface [DERIVED]
│  # ملفات per-service/per-surface مشتقة من contracts/trace/*
│
├─ traces/                 # Logs/Traces للأداء والتتبّع [DERIVED]
│
├─ dashboards/             # ملفات إعداد لوحات التحكم [DERIVED + CONFIG]
│  # مثل: HUB_DASH_*_SCREENS_CATALOG.csv, HUB_DASH_*_TRACE.csv, ...
│
├─ designsystem/           # مواد تصميم خام أو Figma exports [ARCHIVE → legacy/]
│
├─ immutable/              # Snapshots مقفلة/موافقات نهائية [GENERATED/LOCKED]
│  # مثل: حزم C4, OpenAPI مغلقة، تقارير قبول نهائي
│
├─ registry/               # سجلات حوكمة وكون العمليات [SSoT Registry]
│  ├─ SSoT_INDEX.json
│  ├─ CHAT_REGISTRY.csv
│  ├─ APPROVALS_LOG.md
│  └─ master-ops/
│     └─ Master_OPERATIONS_UNIVERSE_normalized.csv   # كون العمليات الموحد [ANALYTICS]
│
├─ artifacts/              # حزم ومخرجات نهائية [DERIVED]
│  └─ final-build/
│     ├─ Master_OpenAPI.yaml
│     ├─ Master_SCREENS_CATALOG.csv
│     ├─ Master_TRACEABILITY.csv
│     ├─ Master_RUNTIME_VARS_CATALOG.csv
│     ├─ PARITY_REPORT.csv
│     ├─ COVERAGE_REPORT.csv
│     └─ FINAL_SUMMARY.md
│
├─ reports/                # تقارير تحليل/Parity/Coverage [DERIVED]
│
├─ scripts/                # سكربتات الفحص/الحُرّاس/التوليد [CONTROL]
│  # PowerShell + TSX + Node utilities
│
├─ config/                 # إعدادات ميتا للمستودع [CONTROL]
│  └─ STRUCT_REPO_TREE_TARGET.json          # تعريف هذه الشجرة كـ SSoT للبنية
│
├─ docs/                   # BRD, C4, ADR, DEC, Guides [وثائق رسمية]
│
├─ legacy/                 # كل ما هو قديم/مكرر/backup/Temp [ARCHIVE ONLY]
│  # لا شيء هنا يُعتبر SSoT أو يُستخدم في الإنتاج
│
├─ tools/                  # أدوات تطوير إضافية [CONTROL]
│
├─ .github/                # CI/CD (GitHub Actions)
├─ .cursor/                # Cursor config (rules/tasks)
├─ package.json
├─ pnpm-lock.yaml
├─ nx.json
├─ tsconfig*.json
└─ README.md
```

---

## 🎯 **مصادر الحقيقة الوحيدة (SSoT) / Single Sources of Truth**

### 1. **API Contracts / عقود الـ API**
**SSoT Location:** `contracts/master/Master_OpenAPI.yaml`
- **المحتوى:** جميع عمليات الـ API الموثقة والمتعاقد عليها
- **الاستخدام:** مصدر وحيد لتوليد العقود والتحقق من التوافق
- **التحديث:** يتطلب موافقة governance committee
- **المراجع:** `contracts/services/*.openapi.yaml` (اختياري)

### 2. **UI Screens Catalog / كتالوج الشاشات**
**SSoT Location:** `contracts/ui/Master_SCREENS_CATALOG.csv`
- **المحتوى:** جميع الشاشات والأسطح في التطبيقات
- **الاستخدام:** مصدر للتحقق من اكتمال الـ UI وتغطية الشاشات
- **التحديث:** يُحدث مع كل إضافة/تعديل شاشة جديدة

### 3. **Traceability Matrix / مصفوفة التتبع**
**SSoT Location:** `contracts/trace/Master_TRACEABILITY.csv`
- **المحتوى:** ربط العمليات بالشاشات والتدفقات
- **الاستخدام:** ضمان تغطية كاملة للتتبع (Trace = 1.0)
- **التحديث:** يُحدث مع كل تغيير في التدفقات

### 4. **Runtime Variables / متغيرات التشغيل**
**SSoT Location:** `contracts/runtime/Master_RUNTIME_VARS_CATALOG.csv`
- **المحتوى:** جميع المتغيرات والإعدادات التشغيلية
- **الاستخدام:** مصدر لتكوين البيئات والتحقق من الإعدادات
- **التحديث:** يتطلب موافقة security review

### 5. **Information Architecture / معمارية المعلومات**
**SSoT Location:** `contracts/ia/IA_MAP.json`
- **المحتوى:** هيكل لوحات التحكم والتنقل
- **الاستخدام:** ضمان تناسق تجربة المستخدم
- **التحديث:** يُحدث مع تغييرات الـ UX/UI

### 6. **Repository Structure / هيكل المستودع**
**SSoT Location:** `config/STRUCT_REPO_TREE_TARGET.json`
- **المحتوى:** تعريف هيكل المستودع المعتمد
- **الاستخدام:** التحقق من امتثال الملفات للهيكل
- **التحديث:** يتطلب موافقة architecture committee

### 7. **Governance Registry / سجل الحوكمة**
**SSoT Location:** `registry/SSoT_INDEX.json`
- **المحتوى:** فهرس جميع مصادر الحقيقة والمعلومات الوصفية
- **الاستخدام:** reference لجميع SSoT locations
- **التحديث:** يُحدث تلقائياً مع تغييرات SSoT

---

## 📂 **تصنيف المجلدات حسب الدور والدورة الحياتية**

### 🎯 **LIVE CODE - كود حي قيد التطوير**
هذه المجلدات تحتوي على الكود النشط المطور والمُنشر باستمرار:
- `apps/` - تطبيقات الموبايل
- `web/` - تطبيقات الويب
- `services/` - خدمات الـ Backend
- `libs/` - مكتبات مشتركة (جزئياً)

**خصائص:** Read-write, version controlled, CI/CD active

### 🎯 **SSoT - مصادر الحقيقة الوحيدة**
هذه المجلدات تحتوي على العقود والمعايير الرسمية:
- `contracts/` - جميع العقود والكتالوجات
- `registry/` - سجلات الحوكمة
- `config/` - إعدادات المستودع

**خصائص:** Controlled writes, version controlled, source of truth

### 🎯 **DERIVED - مُشتق من SSoT**
هذه المجلدات تحتوي على ملفات مُولدة أو مُشتقة:
- `artifacts/` - مخرجات البناء النهائية
- `reports/` - تقارير التحليل
- `TRACEABILITY/` - جداول traceability مشتقة
- `libs/api-types/` - types مُولدة من OpenAPI
- `libs/api-clients/` - clients مُولدة

**خصائص:** Generated content, can be regenerated

### 🎯 **CONTROL - تحكم وأتمتة**
هذه المجلدات تحتوي على أدوات التحكم والأتمتة:
- `scripts/` - سكريبتات الفحص والتوليد
- `tools/` - أدوات تطوير إضافية
- `.github/` - CI/CD pipelines
- `.cursor/` - IDE configurations

**خصائص:** Configuration files, automation scripts

### 🎯 **ARCHIVE - أرشيف تاريخي**
هذه المجلدات تحتوي على المحتوى التاريخي:
- `legacy/` - ملفات قديمة ومكررة
- `immutable/` - snapshots مقفلة

**خصائص:** Read-only archives, controlled access

---

## 🚫 **القواعد والسياسات / Rules & Policies**

### 📋 **قاعدة عدم التكرار / No Duplication Rule**
- **لا يوجد Master_* خارج contracts/**
- **لا يوجد ملف SSoT في أكثر من مكان**
- **legacy/ للنسخ القديمة فقط (read-only)**

### 🔒 **قاعدة الحماية / Protection Rule**
- **contracts/ محمية بحراس تلقائية**
- **أي تغيير في SSoT يتطلب موافقة governance**
- **Guards تمنع الcommit للملفات المخالفة**

### 🔄 **قاعدة التوليد / Generation Rule**
- **ملفات derived تُعاد توليدها من SSoT**
- **لا تعديل manual للملفات المُولدة**
- **scripts في scripts/ للتوليد التلقائي**

### 🏛️ **قاعدة الحوكمة / Governance Rule**
- **كل SSoT له process محدد للتحديث**
- **APPROVALS_LOG.md يسجل جميع الموافقات**
- **SSoT_INDEX.json هو الفهرس الرئيسي**

---

## 🔍 **الحراس والتحققات / Guards & Validations**

### 🛡️ **Guards النشطة / Active Guards**
1. **Repository Structure Guard** - يتحقق من الهيكل
2. **Contracts Integrity Guard** - يتحقق من contracts/
3. **Master Files Location Guard** - يمنع Master_* خارج contracts/
4. **IA_MAP Location Guard** - يتحقق من موقع IA_MAP
5. **Legacy Files Guard** - يضمن احتواء legacy/
6. **Reports Naming Guard** - يتحقق من تسمية التقارير

### 🔄 **التكامل مع CI/CD / CI/CD Integration**
- **Pull Request Checks**: جميع الحراس تُشغل تلقائياً
- **Branch Protection**: منع merge بدون تمرير الحراس
- **Automated Reporting**: تقارير مفصلة للمخالفات

---

## 📊 **المقاييس والجودة / Metrics & Quality**

### 📈 **المقاييس الحالية / Current Metrics**
- **OAS ↔ TRACE Coverage**: 66.22%
- **OAS ↔ Surfaces Coverage**: 92.97%
- **Routes Parity**: 1.3% (مع exceptions)
- **Guards Compliance**: 3/6 guards working (Node.js)

### 🎯 **أهداف الجودة / Quality Targets**
- **SSoT Coverage**: 100% لجميع أنواع البيانات
- **Guards Pass Rate**: 100% على جميع PRs
- **Parity Ratio**: >90% للتوافق
- **Documentation**: 100% لجميع SSoT

---

## 🚀 **دليل الاستخدام / Usage Guide**

### 👨‍💻 **للمطورين / For Developers**
1. **البحث عن API**: اذهب إلى `contracts/master/Master_OpenAPI.yaml`
2. **إضافة شاشة**: أضف إلى `contracts/ui/Master_SCREENS_CATALOG.csv`
3. **تتبع تدفق**: حدث `contracts/trace/Master_TRACEABILITY.csv`
4. **إعداد runtime**: استخدم `contracts/runtime/Master_RUNTIME_VARS_CATALOG.csv`

### 👔 **للحوكمة / For Governance**
1. **مراجعة التغييرات**: تحقق من APPROVALS_LOG.md
2. **قياس الجودة**: راجع reports/ الأسبوعية
3. **إدارة SSoT**: استخدم registry/SSoT_INDEX.json
4. **الموافقات**: اتبع processes المحددة لكل SSoT

### 🔧 **للأتمتة / For Automation**
1. **Guards**: scripts/guards/ للتحقق التلقائي
2. **Generators**: scripts/ لتوليد الملفات المشتقة
3. **Reports**: scripts/ لإنتاج التقارير
4. **CI/CD**: .github/ للتكامل التلقائي

---

## 📚 **المراجع والروابط / References & Links**

### 📖 **الوثائق ذات الصلة / Related Documentation**
- `docs/README.md` - دليل الوثائق العام
- `registry/APPROVALS_LOG.md` - سجل الموافقات
- `reports/README.md` - دليل تسمية التقارير
- `legacy/README.md` - دليل الأرشيف

### 🔗 **الأدوات والسكريبتات / Tools & Scripts**
- `scripts/check-all-guards.ps1` - فحص جميع الحراس
- `scripts/guards/` - حراس فردية
- `scripts/generate_*` - مولدات التقارير
- `config/STRUCT_REPO_TREE_TARGET.json` - تعريف الهيكل

### 📊 **التقارير والمقاييس / Reports & Metrics**
- `reports/parity/` - تقارير التوافق
- `reports/guards/` - تقارير الحراس
- `artifacts/final-build/` - المقاييس النهائية
- `registry/SSoT_INDEX.json` - فهرس SSoT

---

## 🎯 **الخاتمة / Conclusion**

هذا الهيكل يمثل **المرجع النهائي والرسمي** لهيكل مستودع BThwani Platform. جميع التطويرات والصيانة يجب أن تتبع هذا الهيكل وتحترم مصادر الحقيقة الوحيدة المحددة.

هذا التنظيم يضمن:
- **الجودة العالية** للبيانات والكود
- **الكفاءة في التطوير** والصيانة
- **الحوكمة الفعالة** والمتابعة
- **الأمان والاستقرار** للمنصة

---

*تم إنشاء هذا الدليل في إطار Phase 19 - التوثيق النهائي*
*تاريخ الإنشاء: نوفمبر 2025*
*الحالة: SSoT نهائي معتمد* ✅
