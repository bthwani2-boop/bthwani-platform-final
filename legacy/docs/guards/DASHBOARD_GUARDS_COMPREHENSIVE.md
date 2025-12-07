# حراس لوحات التحكم الشاملة (Dashboard Guards)

**تاريخ الإنشاء:** 2025-01-15  
**الحالة:** حراس شاملة لتصميم أقوى لوحة تحكم  
**النطاق:** جميع الحراس المتعلقة بلوحات التحكم

---

## 1. نظرة عامة

تم تحديد **13 حارس متخصص** لتصميم أقوى لوحة تحكم على الإطلاق، بالإضافة إلى **3 حراس عامة** للواجهات. هذه الحراس تضمن:
- تجربة مستخدم استثنائية
- أداء فائق (≤150ms)
- إتاحة كاملة (WCAG AA)
- أمان وخصوصية عالية
- تصميم موحّد واحترافي

---

## 2. حراس تصميم لوحات التحكم (Dashboard Design Guards)

### 2.1 G-DASH-IA - Information Architecture
**الدور:** هيكل معلومات موحّد: عناوين، تبويب، Breadcrumbs، وتسلسل قرارات واضح

**الهدف:** ضمان هيكل معلومات واضح ومنطقي
- **التنفيذ:** Guard يتحقق من وجود:
  - عناوين واضحة لكل شاشة
  - تبويب منطقي ومنظم
  - Breadcrumbs صحيحة
  - تسلسل قرارات واضح
- **الأثر:** تجربة مستخدم سلسة وواضحة
- **الملف:** `src/core/guards/dashboard/dash-ia.guard.ts`

**المتطلبات:**
- كل شاشة لها عنوان واضح ومحدد
- التبويب يتبع منطق هرمي
- Breadcrumbs تعكس المسار الكامل
- تسلسل القرارات واضح ومفهوم

---

### 2.2 G-DASH-GRID - Layout Grid System
**الدور:** شبكة تخطيط موحّدة ومسافات/هوامش وفق Design System

**الهدف:** ضمان تصميم موحّد واحترافي
- **التنفيذ:** Guard يتحقق من:
  - استخدام نظام Grid موحّد
  - المسافات والهوامش وفق Design System
  - التخطيط متسق عبر كل الشاشات
- **الأثر:** تصميم احترافي وموحّد
- **الملف:** `src/core/guards/dashboard/dash-grid.guard.ts`

**المتطلبات:**
- استخدام Grid System موحّد (12/16/24 columns)
- المسافات وفق Design Tokens
- الهوامش متسقة
- Responsive design صحيح

---

### 2.3 G-DASH-COMPONENTS - Component Standards
**الدور:** استخدام مكوّنات معتمدة فقط مع إصدار مضبوط وProps مفحوصة

**الهدف:** ضمان جودة المكوّنات
- **التنفيذ:** Guard يتحقق من:
  - استخدام مكوّنات من Design System فقط
  - إصدارات المكوّنات محددة
  - Props صحيحة ومفحوصة
- **الأثر:** جودة عالية واتساق
- **الملف:** `src/core/guards/dashboard/dash-components.guard.ts`

**المتطلبات:**
- مكوّنات من Design System فقط
- إصدارات محددة ومستقرة
- Props مفحوصة بالـTypeScript
- لا مكوّنات مخصصة إلا بموافقة

---

### 2.4 G-DASH-FILTERS - Filter Patterns
**الدور:** أنماط بحث/تصفية/فرز قياسية مع حفظ الحالة ورابط مشاركة

**الهدف:** ضمان تجربة تصفية قوية
- **التنفيذ:** Guard يتحقق من:
  - أنماط تصفية قياسية
  - حفظ حالة التصفية
  - روابط مشاركة للتصفية
- **الأثر:** تجربة مستخدم محسّنة
- **الملف:** `src/core/guards/dashboard/dash-filters.guard.ts`

**المتطلبات:**
- أنماط تصفية موحّدة
- حفظ الحالة في URL أو LocalStorage
- روابط مشاركة تعمل
- تصفية متقدمة للجداول

---

### 2.5 G-DASH-TABLES - Table Standards
**الدور:** جداول افتراضية، أعمدة مُسماة، ترقيم صفحات حتمي، Export مُقنّع

**الهدف:** ضمان جداول احترافية
- **التنفيذ:** Guard يتحقق من:
  - جداول افتراضية موحّدة
  - أعمدة مُسماة وواضحة
  - ترقيم صفحات إلزامي
  - Export مموّه في Sensitive Mode
- **الأثر:** جداول احترافية وآمنة
- **الملف:** `src/core/guards/dashboard/dash-tables.guard.ts`

**المتطلبات:**
- جداول موحّدة من Design System
- أعمدة قابلة للترتيب والتصفية
- Pagination إلزامي (max 100 row/page)
- Export مموّه تلقائياً
- Sorting وFiltering واضح

---

### 2.6 G-DASH-KPI-CARDS - KPI Card Specifications
**الدور:** مواصفات بطاقات KPI: صياغة YER، اتجاهات مقارنة، حدود تحذير

**الهدف:** ضمان بطاقات KPI احترافية
- **التنفيذ:** Guard يتحقق من:
  - صياغة YER صحيحة
  - اتجاهات مقارنة واضحة
  - حدود تحذير محددة
- **الأثر:** معلومات واضحة وقابلة للفهم
- **الملف:** `src/core/guards/dashboard/dash-kpi-cards.guard.ts`

**المتطلبات:**
- صياغة YER موحّدة (YER 1,000,000)
- اتجاهات مقارنة (↑↓→) واضحة
- حدود تحذير (أصفر/أحمر) محددة
- ألوان من Design Tokens فقط
- تحديثات في الوقت الفعلي

---

### 2.7 G-DASH-CHARTS - Chart Rules
**الدور:** قواعد الرسوم: نوع/محاور/وحدات موحّدة؛ ألوان عبر Tokens فقط

**الهدف:** ضمان رسوم احترافية وموحّدة
- **التنفيذ:** Guard يتحقق من:
  - أنواع رسوم موحّدة
  - محاور ووحدات واضحة
  - ألوان من Design Tokens فقط
- **الأثر:** رسوم احترافية وموحّدة
- **الملف:** `src/core/guards/dashboard/dash-charts.guard.ts`

**المتطلبات:**
- أنواع رسوم موحّدة (Line, Bar, Pie, Area)
- محاور واضحة ومُسماة
- وحدات موحّدة (YER, %, عدد)
- ألوان من Design Tokens فقط
- Legends واضحة
- Responsive charts

---

### 2.8 G-DASH-PERF - Performance Standards
**الدور:** زمن تفاعل ≤150ms ووقت استعلام ≤2s مع قياسات ظاهرة

**الهدف:** ضمان أداء فائق
- **التنفيذ:** Guard يتحقق من:
  - زمن تفاعل ≤150ms
  - وقت استعلام ≤2s
  - قياسات ظاهرة
- **الأثر:** أداء فائق وتجربة سلسة
- **الملف:** `src/core/guards/dashboard/dash-perf.guard.ts`

**المتطلبات:**
- زمن تفاعل UI ≤150ms (p75)
- وقت استعلام API ≤2s (p95)
- قياسات ظاهرة للمستخدم
- Loading states واضحة
- Optimistic updates حيث ممكن

---

### 2.9 G-DASH-EMPTY/ERROR - Empty/Error States
**الدور:** حالات فارغة/خطأ قياسية برسائل قابلة للإجراء

**الهدف:** ضمان تجربة مستخدم جيدة حتى في حالات الخطأ
- **التنفيذ:** Guard يتحقق من:
  - حالات فارغة قياسية
  - حالات خطأ واضحة
  - رسائل قابلة للإجراء
- **الأثر:** تجربة مستخدم محسّنة
- **الملف:** `src/core/guards/dashboard/dash-empty-error.guard.ts`

**المتطلبات:**
- حالات فارغة واضحة مع إجراءات
- حالات خطأ مفيدة مع حلول
- رسائل بالعربية والإنجليزية
- أزرار إجراء واضحة
- تصميم متسق

---

### 2.10 G-DASH-BULK-OPS - Bulk Operations
**الدور:** عمليات جماعية بـ Dry-Run إلزامي وStep-Up وسجل أثر

**الهدف:** ضمان أمان العمليات الجماعية
- **التنفيذ:** Guard يتحقق من:
  - Dry-Run إلزامي قبل التنفيذ
  - Step-Up للعمليات الحساسة
  - سجل أثر كامل
- **الأثر:** أمان عالي وشفافية
- **الملف:** `src/core/guards/dashboard/dash-bulk-ops.guard.ts`

**المتطلبات:**
- Dry-Run إلزامي قبل التنفيذ
- Step-Up للعمليات الحساسة
- سجل أثر كامل (من فعل ماذا ومتى)
- تأكيد واضح قبل التنفيذ
- إمكانية الإلغاء

---

### 2.11 G-DASH-EXPORT - Export Security
**الدور:** تصدير مموّه في Sensitive Mode وروابط موقّتة موقّعة

**الهدف:** ضمان أمان التصدير
- **التنفيذ:** Guard يتحقق من:
  - تصدير مموّه في Sensitive Mode
  - روابط موقّتة موقّعة
  - TTL محدود
- **الأثر:** أمان عالي للبيانات
- **الملف:** `src/core/guards/dashboard/dash-export.guard.ts`

**المتطلبات:**
- تصدير مموّه تلقائياً في Sensitive Mode
- روابط موقّتة (TTL ≤1 hour)
- توقيع الروابط
- سجل تدقيق لكل تصدير
- منع التصدير غير المموّه في Sensitive Mode

---

### 2.12 G-DASH-RBAC-LINK - RBAC Linkage
**الدور:** ربط كل شاشة/زر بدور وصلاحية قابلة للتدقيق

**الهدف:** ضمان التحكم في الوصول
- **التنفيذ:** Guard يتحقق من:
  - ربط كل شاشة بدور
  - ربط كل زر بصلاحية
  - قابلية التدقيق
- **الأثر:** أمان عالي وشفافية
- **الملف:** `src/core/guards/dashboard/dash-rbac-link.guard.ts`

**المتطلبات:**
- كل شاشة مربوطة بدور واضح
- كل زر مربوط بصلاحية محددة
- إخفاء العناصر غير المصرح بها
- سجل تدقيق للوصول
- RBAC/ABAC موحّد

---

### 2.13 G-DASH-OBS - Observability
**الدور:** تتبّع تليمتري للأحداث الحرِجة ولوحات مراقبة جاهزة

**الهدف:** ضمان المراقبة الكاملة
- **التنفيذ:** Guard يتحقق من:
  - تتبّع الأحداث الحرجة
  - لوحات مراقبة جاهزة
  - قياسات واضحة
- **الأثر:** مراقبة كاملة وشفافية
- **الملف:** `src/core/guards/dashboard/dash-obs.guard.ts`

**المتطلبات:**
- تتبّع كل الأحداث الحرجة
- لوحات مراقبة جاهزة
- قياسات واضحة (metrics, logs, traces)
- تنبيهات تلقائية
- Dashboards قابلة للتخصيص

---

## 3. حراس الواجهات العامة (UI Bar Guards)

### 3.1 G-BAR-A11Y - Accessibility
**الدور:** حواجز إتاحة إلزامية (WCAG AA)

**الهدف:** ضمان إتاحة كاملة
- **التنفيذ:** Guard يتحقق من:
  - WCAG AA compliance
  - Keyboard navigation
  - Screen reader support
  - Color contrast
- **الأثر:** إتاحة كاملة للجميع
- **الملف:** `src/core/guards/ui/bar-a11y.guard.ts`

**المتطلبات:**
- WCAG AA compliance إلزامي
- Keyboard navigation كامل
- Screen reader support
- Color contrast ≥4.5:1
- ARIA labels صحيحة
- Focus management واضح

---

### 3.2 G-BAR-RBAC/ABAC - Access Control
**الدور:** ربط أدوار وسياسات وصول

**الهدف:** ضمان التحكم في الوصول
- **التنفيذ:** Guard يتحقق من:
  - ربط كل عنصر بدور
  - سياسات وصول واضحة
  - ABAC حيث يلزم
- **الأثر:** أمان عالي
- **الملف:** `src/core/guards/ui/bar-rbac-abac.guard.ts`

**المتطلبات:**
- RBAC موحّد لكل عنصر
- ABAC للسياسات المعقدة
- إخفاء العناصر غير المصرح بها
- Step-Up للعمليات الحساسة
- سجل تدقيق كامل

---

### 3.3 G-BAR-PERF≤150ms - Performance Budget
**الدور:** ميزانية أداء للواجهات (≤150ms)

**الهدف:** ضمان أداء فائق
- **التنفيذ:** Guard يتحقق من:
  - زمن تفاعل ≤150ms
  - قياسات مستمرة
  - تحسينات تلقائية
- **الأثر:** أداء فائق
- **الملف:** `src/core/guards/ui/bar-perf.guard.ts`

**المتطلبات:**
- زمن تفاعل ≤150ms (p75)
- قياسات مستمرة
- تحسينات تلقائية
- Lazy loading
- Code splitting
- Memoization

---

## 4. حراس إضافية للواجهات

### 4.1 G-UI-COLOR-TOKENS
**الدور:** منع الألوان الصريحة؛ استخدام THEME_TOKENS فقط

**الهدف:** ضمان تصميم موحّد
- **التنفيذ:** Guard يرفض أي لون صريح
- **الأثر:** تصميم موحّد واحترافي
- **الملف:** `src/core/guards/ui/ui-color-tokens.guard.ts`

---

### 4.2 G-UI-CONTRAST-AA
**الدور:** تباين WCAG AA للنصوص/الأيقونات مع فحص تلقائي

**الهدف:** ضمان إتاحة كاملة
- **التنفيذ:** Guard يفحص التباين تلقائياً
- **الأثر:** إتاحة كاملة
- **الملف:** `src/core/guards/ui/ui-contrast-aa.guard.ts`

---

### 4.3 G-UI-THEME-MODES
**الدور:** دعم Light/Dark موحّد بلا انحراف ألوان

**الهدف:** ضمان دعم Themes
- **التنفيذ:** Guard يتحقق من دعم Light/Dark
- **الأثر:** تجربة مستخدم محسّنة
- **الملف:** `src/core/guards/ui/ui-theme-modes.guard.ts`

---

### 4.4 G-UI-RADIUS/SPACING
**الدور:** نصف القطر والمسافات وفق GOV-02 حصراً

**الهدف:** ضمان تصميم موحّد
- **التنفيذ:** Guard يتحقق من الالتزام بـGOV-02
- **الأثر:** تصميم موحّد
- **الملف:** `src/core/guards/ui/ui-radius-spacing.guard.ts`

---

### 4.5 G-UI-TYPOGRAPHY
**الدور:** سلّم طباعي موحّد وأرقام YER محليّة

**الهدف:** ضمان Typography موحّد
- **التنفيذ:** Guard يتحقق من Typography
- **الأثر:** تصميم موحّد
- **الملف:** `src/core/guards/ui/ui-typography.guard.ts`

---

### 4.6 G-UI-ICONOGRAPHY
**الدور:** مكتبة أيقونات معتمدة؛ حظر SVG غير موثّق

**الهدف:** ضمان أيقونات موحّدة
- **التنفيذ:** Guard يتحقق من الأيقونات
- **الأثر:** تصميم موحّد
- **الملف:** `src/core/guards/ui/ui-iconography.guard.ts`

---

### 4.7 G-UI-MOTION
**الدور:** حدود حركة واحترام prefers-reduced-motion

**الهدف:** ضمان حركة محسّنة
- **التنفيذ:** Guard يتحقق من الحركة
- **الأثر:** تجربة مستخدم محسّنة
- **الملف:** `src/core/guards/ui/ui-motion.guard.ts`

---

### 4.8 G-UI-BRANDING-CONSISTENCY
**الدور:** شعار وهوية بصرية متسقة عبر كل الأسطح

**الهدف:** ضمان هوية بصرية موحّدة
- **التنفيذ:** Guard يتحقق من الهوية البصرية
- **الأثر:** هوية بصرية قوية
- **الملف:** `src/core/guards/ui/ui-branding-consistency.guard.ts`

---

### 4.9 G-UI-RTL-PASS
**الدور:** فحوص RTL افتراضية لكل شاشة ومسار

**الهدف:** ضمان دعم RTL كامل
- **التنفيذ:** Guard يفحص RTL تلقائياً
- **الأثر:** دعم RTL كامل
- **الملف:** `src/core/guards/ui/ui-rtl-pass.guard.ts`

---

## 5. حراس خاصة بلوحات التحكم المحددة

### 5.1 DASH-ADMIN Guards
- **G-DASH-ADMIN-SSOT-INTEGRATION** - تكامل SSoT إلزامي
- **G-DASH-ADMIN-DECISION-WORKFLOW** - سير عمل القرارات
- **G-DASH-ADMIN-SERVICE-LIFECYCLE** - إدارة دورة حياة الخدمات

### 5.2 DASH-FINANCE Guards
- **G-DASH-FINANCE-LEDGER-INVARIANTS** - ثوابت الدفتر
- **G-DASH-FINANCE-STEPUP-REQUIRED** - Step-Up إلزامي
- **G-DASH-FINANCE-AUDIT-TRAIL** - سجل تدقيق كامل
- **G-DASH-FINANCE-EXPORT-MASKED** - تصدير مموّه إلزامي

### 5.3 DASH-OPS Guards
- **G-DASH-OPS-REAL-TIME-UPDATES** - تحديثات في الوقت الفعلي
- **G-DASH-OPS-SLA-TRACKING** - تتبع SLA
- **G-DASH-OPS-ALERT-ESCALATION** - تصعيد التنبيهات

### 5.4 DASH-SUPPORT Guards
- **G-DASH-SUPPORT-PRIVACY-MASKING** - إخفاء الخصوصية إلزامي
- **G-DASH-SUPPORT-PII-SCRUB** - تنظيف PII
- **G-DASH-SUPPORT-AUDIT-LOG** - سجل تدقيق كامل

### 5.5 DASH-SECURITY Guards
- **G-DASH-SECURITY-INCIDENT-TRACKING** - تتبع الحوادث
- **G-DASH-SECURITY-REAL-TIME-MONITORING** - مراقبة فورية
- **G-DASH-SECURITY-ALERT-RESPONSE** - استجابة للتنبيهات

### 5.6 DASH-BI Guards
- **G-DASH-BI-DATA-AGGREGATION** - تجميع البيانات
- **G-DASH-BI-PRIVACY-ANONYMIZATION** - إخفاء الهوية
- **G-DASH-BI-EXPORT-CONTROLS** - تحكم في التصدير

---

## 6. خطة التنفيذ

### المرحلة 1: الأساسيات (أسبوع 1-2)
- ✅ G-DASH-IA
- ✅ G-DASH-GRID
- ✅ G-DASH-COMPONENTS
- ✅ G-DASH-PERF
- ✅ G-BAR-A11Y
- ✅ G-BAR-RBAC/ABAC
- ✅ G-BAR-PERF≤150ms

### المرحلة 2: المكونات (أسبوع 3-4)
- ✅ G-DASH-FILTERS
- ✅ G-DASH-TABLES
- ✅ G-DASH-KPI-CARDS
- ✅ G-DASH-CHARTS
- ✅ G-DASH-EMPTY/ERROR

### المرحلة 3: العمليات (أسبوع 5-6)
- ✅ G-DASH-BULK-OPS
- ✅ G-DASH-EXPORT
- ✅ G-DASH-RBAC-LINK
- ✅ G-DASH-OBS

### المرحلة 4: UI Guards (أسبوع 7-8)
- ✅ G-UI-COLOR-TOKENS
- ✅ G-UI-CONTRAST-AA
- ✅ G-UI-THEME-MODES
- ✅ G-UI-RADIUS/SPACING
- ✅ G-UI-TYPOGRAPHY
- ✅ G-UI-ICONOGRAPHY
- ✅ G-UI-MOTION
- ✅ G-UI-BRANDING-CONSISTENCY
- ✅ G-UI-RTL-PASS

### المرحلة 5: Dashboard-Specific (أسبوع 9-10)
- ✅ DASH-ADMIN Guards
- ✅ DASH-FINANCE Guards
- ✅ DASH-OPS Guards
- ✅ DASH-SUPPORT Guards
- ✅ DASH-SECURITY Guards
- ✅ DASH-BI Guards

---

## 7. معايير النجاح

### 7.1 الأداء
- ✅ زمن تفاعل ≤150ms (p75)
- ✅ وقت استعلام ≤2s (p95)
- ✅ First Contentful Paint ≤1s
- ✅ Time to Interactive ≤2.5s

### 7.2 الإتاحة
- ✅ WCAG AA compliance 100%
- ✅ Keyboard navigation كامل
- ✅ Screen reader support كامل
- ✅ Color contrast ≥4.5:1

### 7.3 الأمان
- ✅ RBAC/ABAC على كل عنصر
- ✅ Step-Up للعمليات الحساسة
- ✅ Export مموّه في Sensitive Mode
- ✅ سجل تدقيق كامل

### 7.4 التصميم
- ✅ Design System موحّد
- ✅ RTL support كامل
- ✅ Theme support (Light/Dark)
- ✅ Responsive design

---

## 8. الملفات المطلوبة

```
src/core/guards/dashboard/
├── dash-ia.guard.ts
├── dash-grid.guard.ts
├── dash-components.guard.ts
├── dash-filters.guard.ts
├── dash-tables.guard.ts
├── dash-kpi-cards.guard.ts
├── dash-charts.guard.ts
├── dash-perf.guard.ts
├── dash-empty-error.guard.ts
├── dash-bulk-ops.guard.ts
├── dash-export.guard.ts
├── dash-rbac-link.guard.ts
└── dash-obs.guard.ts

src/core/guards/ui/
├── bar-a11y.guard.ts
├── bar-rbac-abac.guard.ts
├── bar-perf.guard.ts
├── ui-color-tokens.guard.ts
├── ui-contrast-aa.guard.ts
├── ui-theme-modes.guard.ts
├── ui-radius-spacing.guard.ts
├── ui-typography.guard.ts
├── ui-iconography.guard.ts
├── ui-motion.guard.ts
├── ui-branding-consistency.guard.ts
└── ui-rtl-pass.guard.ts
```

---

## 9. الخلاصة

تم تحديد **25 حارس متخصص** لتصميم أقوى لوحة تحكم:

### Dashboard Design Guards (13)
1. G-DASH-IA - Information Architecture
2. G-DASH-GRID - Layout Grid System
3. G-DASH-COMPONENTS - Component Standards
4. G-DASH-FILTERS - Filter Patterns
5. G-DASH-TABLES - Table Standards
6. G-DASH-KPI-CARDS - KPI Card Specifications
7. G-DASH-CHARTS - Chart Rules
8. G-DASH-PERF - Performance Standards
9. G-DASH-EMPTY/ERROR - Empty/Error States
10. G-DASH-BULK-OPS - Bulk Operations
11. G-DASH-EXPORT - Export Security
12. G-DASH-RBAC-LINK - RBAC Linkage
13. G-DASH-OBS - Observability

### UI Bar Guards (3)
1. G-BAR-A11Y - Accessibility
2. G-BAR-RBAC/ABAC - Access Control
3. G-BAR-PERF≤150ms - Performance Budget

### UI Design Guards (9)
1. G-UI-COLOR-TOKENS
2. G-UI-CONTRAST-AA
3. G-UI-THEME-MODES
4. G-UI-RADIUS/SPACING
5. G-UI-TYPOGRAPHY
6. G-UI-ICONOGRAPHY
7. G-UI-MOTION
8. G-UI-BRANDING-CONSISTENCY
9. G-UI-RTL-PASS

**الحالة:** ✅ مكتمل - جاهز للتنفيذ  
**المسؤول:** فريق الحوكمة والأمان  
**آخر تحديث:** 2025-02-16

