# BThwani Platform - Waves Plan
## خطة الموجات لمنصة بثواني

**تاريخ الإنشاء:** 2025-12-07  
**نوع التحليل:** Reality Scan → Problem Map → Waves Plan  
**المصدر:** `bth-repo-tree-baseline.json`, `bth-problems-raw-scan.json`, `bth-problem-map.json`, `bth-runtime-units-baseline.json`

---

## 📊 الملخص التنفيذي

### الوضع الحالي (Reality Scan)

#### الوحدات (21 وحدة)
- **الخدمات:** 14 خدمة
  - Perfect Score: 3 (DSH, WLT, ARB)
  - Ready: 2 (ESF, KWD)
  - Draft: 9 (AMN, KNZ, MRF, FIN, HR, SND, ASSETS, CONTROLPLANE, SHARED)
- **التطبيقات:** 4 تطبيقات (APP-USER: 100%, APP-PARTNER: 85%, APP-CAPTAIN: 80%, APP-FIELD: 75%)
- **الويب:** 3 واجهات (WEBSITE: 28%, WEBAPP: 60%, DASHBOARDS: 85%)

#### المشاكل (26 مشكلة)
- **حرجة:** 4 مشاكل (ESF, MRF)
- **عالية:** 7 مشاكل (AMN, MRF, ASSETS, CONTROLPLANE, WEBSITE)
- **متوسطة:** 12 مشكلة (AMN, ESF, KWD, WEBSITE, DSH, ALL)
- **منخفضة:** 1 مشكلة (AMN)

#### الأهمية المرجحة (Weighted Importance)
**أهم الخدمات:**
1. **DSH** (Weight: 10) - خدمة الأعمال الأساسية، Perfect Score
2. **WLT** (Weight: 10) - البنية التحتية المالية، Perfect Score
3. **FIN** (Weight: 9) - محرك مالي، أهمية عالية
4. **AMN** (Weight: 8) - خدمة حرجة للسلامة، احتياجات تكامل عالية
5. **HR** (Weight: 8) - HRMS، اكتمال عالي

**أهم التطبيقات:**
1. **APP-USER** (Weight: 10) - التطبيق الأساسي للعملاء، 100% مكتمل
2. **APP-PARTNER** (Weight: 7) - عمليات الشركاء، 85% مكتمل

### خطة الموجات

| الموجة | الاسم | المدة | الأولوية | المشاكل | الخدمات المتأثرة | الجهد المقدر |
|--------|-------|-------|----------|---------|-----------------|--------------|
| **WAVE-0** | البنية التحتية الحرجة والأمن | 1-2 أسبوع | 1 (معوقة) | 8 | ESF, MRF, WEBSITE, KWD | 8-12 يوم |
| **WAVE-1** | التكامل وجودة الكود | 2-3 أسابيع | 2 | 14 | AMN, MRF, ESF, DSH, WEBSITE | 12-17 يوم |
| **WAVE-2** | إكمال الخدمات | 2-3 أسابيع | 3 | 2 | ASSETS, CONTROLPLANE | 10-14 يوم |

**إجمالي الجهد:** 30-43 يوم عمل

---

## 🌊 WAVE-0: Critical Infrastructure & Security
### البنية التحتية الحرجة والأمن

**المدة:** 1-2 أسبوع  
**الأولوية:** 1 (حرجة - معوقة)  
**المخاطر:** عالية  
**الجهات المتأثرة:** ESF, MRF, WEBSITE, KWD  
**الجهد المقدر:** 8-12 يوم

### الأهداف
1. ✅ إصلاح مشاكل قاعدة البيانات الحرجة (ESF, MRF)
2. ✅ إكمال مواصفات API المفقودة (MRF)
3. ✅ إصلاح إعدادات Runtime (MRF, WEBSITE)
4. ✅ معالجة ثغرات الأمن والخصوصية (MRF, KWD)
5. ✅ إصلاح تكوينات البناء (nx.json)

### المهام التفصيلية

#### 1. إصلاح قاعدة البيانات (ESF, MRF) 🔴 CRITICAL
**المشكلة:** DB Migrations not run or missing  
**التأثير:** الخدمات لا يمكن اختبارها أو نشرها  
**البيانات:**
- ESF: migrations folder missing
- MRF: migrations folder missing
- Impact: Services cannot be deployed

**الحل:**
- [ ] إعداد PostgreSQL للبيئة المحلية
- [ ] تشغيل migrations للخدمة ESF (3 migrations)
- [ ] إنشاء migrations للخدمة MRF
- [ ] التحقق من صحة قاعدة البيانات
- [ ] اختبار الاتصال والعمليات الأساسية

**الوقت المقدر:** 2-3 أيام  
**المسؤول:** Backend Team  
**الفئة:** CAT-INFRA

#### 2. إكمال مواصفات OpenAPI (MRF) 🔴 CRITICAL
**المشكلة:** OpenAPI specification empty  
**التأثير:** لا يوجد عقد API محدد  
**البيانات:**
- File exists: `contracts/services/mrf.openapi.yaml`
- Status: Needs verification
- Impact: API contract exists but needs parity check

**الحل:**
- [ ] تحليل الكود الموجود للخدمة MRF
- [ ] استخراج endpoints من Controllers
- [ ] إنشاء/تحديث مواصفات OpenAPI كاملة
- [ ] ربط المواصفات بـ Master OpenAPI
- [ ] التحقق من Parity

**الوقت المقدر:** 1 يوم  
**المسؤول:** API Team  
**الفئة:** CAT-API

#### 3. إصلاح إعدادات Runtime (MRF, WEBSITE) 🔴 CRITICAL
**المشكلة:** Runtime variables not registered / missing  
**التأثير:** الخدمات لا يمكن تكوينها بشكل صحيح  
**البيانات:**
- MRF: Runtime variables not registered (1)
- WEBSITE: Runtime variables missing 7/9 (7)
- Impact: Service configuration incomplete

**الحل:**
- [ ] تحديد جميع متغيرات Runtime المطلوبة
- [ ] إضافة المتغيرات إلى `runtime/RUNTIME_VARS_CATALOG.csv`
- [ ] تحديث ملفات التكوين للخدمات
- [ ] التحقق من صحة التكوين

**الوقت المقدر:** 1-2 يوم  
**المسؤول:** DevOps Team  
**الفئة:** CAT-CONFIG

#### 4. معالجة ثغرات الأمن (MRF, KWD) 🟠 HIGH
**المشكلة:** PII Masking not implemented / Security gaps  
**التأثير:** مخاطر انتهاك الخصوصية، ثغرات أمنية  
**البيانات:**
- MRF: PII Masking implemented but needs verification
- KWD: Security/Supply Chain gaps skipped (4)
- Impact: Privacy violations, security gaps

**الحل:**
- [ ] التحقق من تطبيق PII Masking في MRF
- [ ] إضافة Docker build / Hadolint للخدمة KWD
- [ ] إضافة Trivy scan
- [ ] إنشاء SBOM generation
- [ ] إضافة SLSA Provenance

**الوقت المقدر:** 3-4 أيام  
**المسؤول:** Security Team  
**الفئة:** CAT-SEC

#### 5. إصلاح تكوينات البناء (nx.json) 🟡 MEDIUM
**المشكلة:** Duplicate projects in nx.json  
**التأثير:** مشاكل في تكوين البناء  
**البيانات:**
- srv-fin: 2 occurrences (nx.json:29, nx.json:30)
- srv-hr: 2 occurrences (nx.json:28, nx.json:31)
- Impact: Build configuration ambiguity

**الحل:**
- [ ] إزالة التكرارات من nx.json
- [ ] التحقق من صحة التكوين
- [ ] اختبار البناء

**الوقت المقدر:** 1 ساعة  
**المسؤول:** DevOps Team  
**الفئة:** CAT-BUILD

### معايير النجاح
- ✅ جميع الخدمات يمكن اختبارها محليًا
- ✅ جميع مواصفات API مكتملة ومتزامنة
- ✅ جميع متغيرات Runtime مسجلة
- ✅ جميع ثغرات الأمن الحرجة معالجة
- ✅ تكوينات البناء نظيفة

---

## 🌊 WAVE-1: Integration & Code Quality
### التكامل وجودة الكود

**المدة:** 2-3 أسابيع  
**الأولوية:** 2  
**المخاطر:** متوسطة  
**الجهات المتأثرة:** AMN, MRF, ESF, DSH, WEBSITE  
**الجهد المقدر:** 12-17 يوم

### الأهداف
1. ✅ إكمال تكاملات الخدمات الخارجية (AMN, MRF, ESF)
2. ✅ إصلاح مشاكل التبعيات (ESF)
3. ✅ معالجة TODO items (AMN, DSH)
4. ✅ إكمال منصة الويب (WEBSITE)

### المهام التفصيلية

#### 1. إكمال تكاملات AMN 🟠 HIGH
**المشكلة:** Maps, Wallet, Notifications integrations pending  
**التأثير:** ميزات غير مكتملة  
**البيانات:**
- Maps integration: 1 (high)
- Wallet integration: 1 (high)
- Notifications integration: 1 (medium)
- Weight: 8 (high importance service)

**الحل:**
- [ ] إكمال Maps adapter (places autocomplete)
- [ ] إكمال Wallet adapter (charge/payout)
- [ ] إكمال Notifications adapter
- [ ] اختبار التكاملات

**الوقت المقدر:** 3-4 أيام  
**المسؤول:** Backend Team  
**الفئة:** CAT-INTEG

#### 2. إكمال تكاملات MRF 🟠 HIGH
**المشكلة:** Notifications integration missing  
**التأثير:** إشعارات المستخدم لا تعمل  
**البيانات:**
- Notifications integration: 1 (high)
- Weight: 6

**الحل:**
- [ ] إضافة Notifications adapter
- [ ] ربط الإشعارات بمنطق الخدمة
- [ ] اختبار الإشعارات

**الوقت المقدر:** 1-2 يوم  
**المسؤول:** Backend Team  
**الفئة:** CAT-INTEG

#### 3. تحسينات ESF 🟡 MEDIUM
**المشكلة:** PostGIS optimization pending, missing dependency  
**التأثير:** الأداء غير محسّن، scheduled jobs ستفشل  
**البيانات:**
- PostGIS optimization: 1 (medium)
- Missing @nestjs/schedule: 1 (high)

**الحل:**
- [ ] إضافة @nestjs/schedule إلى package.json
- [ ] تحسين PostGIS queries
- [ ] اختبار الأداء

**الوقت المقدر:** 1-2 يوم  
**المسؤول:** Backend Team  
**الفئة:** CAT-INTEG, CAT-DEP

#### 4. معالجة TODO Items (AMN, DSH) 🟡 MEDIUM
**المشكلة:** Features incomplete  
**التأثير:** دين تقني، ميزات غير مكتملة  
**البيانات:**
- AMN: 3 TODOs (2 medium, 1 low)
- DSH: 3 TODOs (all medium)
- Total: 6 TODO items

**الحل:**
- [ ] AMN: Send notifications to emergency services
- [ ] AMN: Implement negotiation FSM
- [ ] AMN: Add proximity-based matching (low priority)
- [ ] DSH: Admin/partner listing with filters
- [ ] DSH: Implement update logic
- [ ] DSH: Calculate metrics from DSH Orders (6 locations)

**الوقت المقدر:** 4-6 أيام  
**المسؤول:** Backend Team  
**الفئة:** CAT-QUAL

#### 5. إكمال منصة الويب (WEBSITE) 🟡 MEDIUM
**المشكلة:** Tech stack not fully determined, i18n strategy not defined  
**التأثير:** التنفيذ غير واضح، الترجمة غير مكتملة  
**البيانات:**
- Tech stack: 1 (medium)
- i18n strategy: 1 (medium)
- Completeness: 28% (low)

**الحل:**
- [ ] تحديد Tech stack النهائي
- [ ] إكمال i18n strategy
- [ ] تطبيق الاستراتيجية

**الوقت المقدر:** 2-3 أيام  
**المسؤول:** Frontend Team  
**الفئة:** CAT-WEB

### معايير النجاح
- ✅ جميع التكاملات الخارجية مكتملة
- ✅ جميع TODO items الحرجة معالجة
- ✅ جميع التبعيات المفقودة مضافة
- ✅ منصة الويب مكتملة 60%+

---

## 🌊 WAVE-2: Service Completion
### إكمال الخدمات

**المدة:** 2-3 أسابيع  
**الأولوية:** 3  
**المخاطر:** منخفضة  
**الجهات المتأثرة:** ASSETS, CONTROLPLANE  
**الجهد المقدر:** 10-14 يوم

### الأهداف
1. ✅ إكمال خدمة ASSETS (من 40% إلى 100%)
2. ✅ إكمال خدمة CONTROLPLANE (من 40% إلى 100%)

### المهام التفصيلية

#### 1. إكمال خدمة ASSETS 🟠 HIGH
**المشكلة:** Service incomplete - 40% only  
**التأثير:** الخدمة غير قابلة للاستخدام  
**البيانات:**
- Completeness: 40%
- Quality Score: 50
- OpenAPI Parity: 30%
- Surface Coverage: 25%
- Trace Coverage: 20%
- Weight: 3 (low importance)

**الحل:**
- [ ] إكمال Controllers
- [ ] إكمال Services
- [ ] إكمال Repositories
- [ ] إكمال Entities
- [ ] إكمال OpenAPI specification
- [ ] إضافة Tests
- [ ] إضافة Migrations
- [ ] إضافة Docker configuration

**الوقت المقدر:** 5-7 أيام  
**المسؤول:** Backend Team  
**الفئة:** CAT-COMPL

#### 2. إكمال خدمة CONTROLPLANE 🟠 HIGH
**المشكلة:** Service incomplete - 40% only  
**التأثير:** الخدمة غير قابلة للاستخدام  
**البيانات:**
- Completeness: 40%
- Quality Score: 50
- OpenAPI Parity: 30%
- Surface Coverage: 25%
- Trace Coverage: 20%
- Weight: 4 (low-medium importance)

**الحل:**
- [ ] إكمال Controllers
- [ ] إكمال Services
- [ ] إكمال Repositories
- [ ] إكمال Entities
- [ ] إكمال OpenAPI specification
- [ ] إضافة Tests
- [ ] إضافة Migrations
- [ ] إضافة Docker configuration

**الوقت المقدر:** 5-7 أيام  
**المسؤول:** Backend Team  
**الفئة:** CAT-COMPL

### معايير النجاح
- ✅ جميع الخدمات مكتملة 100%
- ✅ جميع الخدمات لديها OpenAPI parity 100%
- ✅ جميع الخدمات لديها tests coverage 80%+
- ✅ جميع الخدمات جاهزة للإنتاج

---

## 📈 المقاييس والقياسات

### قبل الموجات
- **Perfect Score Services:** 3/14 (21.4%)
- **Ready Services:** 2/14 (14.3%)
- **Average Completeness:** 72.5%
- **Average Quality Score:** 78.2%
- **Critical Issues:** 8
- **Total Issues:** 26

### بعد WAVE-0
- **Critical Issues:** 0 (من 8)
- **Blocking Issues:** 0 (من 8)
- **Deployable Services:** +2 (ESF, MRF)

### بعد WAVE-1
- **Integration Issues:** 0 (من 5)
- **TODO Items:** 0 (من 6)
- **Dependency Issues:** 0 (من 1)
- **Web Platform Issues:** 0 (من 2)

### بعد WAVE-2
- **Incomplete Services:** 0 (من 2)
- **Perfect Score Services:** 5/14 (35.7%)
- **Average Completeness:** 85%+
- **Average Quality Score:** 85%+

---

## 🎯 الأولويات حسب الأهمية والوزن

### أهم الوحدات (Top 5)
1. **DSH** (Weight: 10) - Perfect Score، 411 operations، 100% complete
2. **WLT** (Weight: 10) - Perfect Score، Financial infrastructure، 133 operations
3. **FIN** (Weight: 9) - Financial engine، 70% complete
4. **AMN** (Weight: 8) - Safety-critical، 65% complete، 6 issues
5. **HR** (Weight: 8) - HRMS، 75% complete

### أهم فئات المشاكل (Top 5)
1. **Infrastructure & Database** (2 critical) - ESF, MRF - WAVE-0
2. **Integration** (5 high/medium) - AMN, MRF, ESF - WAVE-1
3. **Security** (2 high) - MRF, KWD - WAVE-0
4. **Completeness** (2 high) - ASSETS, CONTROLPLANE - WAVE-2
5. **Code Quality** (6 medium/low) - AMN, DSH - WAVE-1

### ما يجب معالجته في WAVE-0 أولًا
1. **Database Migrations (ESF, MRF)** - Critical blocker
2. **OpenAPI Specification (MRF)** - Critical blocker
3. **Runtime Variables (MRF, WEBSITE)** - Critical blocker
4. **Security Gaps (MRF, KWD)** - High risk
5. **Build Configuration (nx.json)** - Quick fix

**الأسباب المنطقية:**
- هذه المشاكل **معوقة** (blocking) - تمنع النشر والاختبار
- **ESF و MRF** لديهما أعلى عدد من المشاكل الحرجة (3 و 4 على التوالي)
- **MRF** لديه 4 مشاكل حرجة - أعلى أولوية
- **WEBSITE** لديه 7 runtime variables مفقودة - يحتاج إصلاح فوري
- **nx.json duplicates** - إصلاح سريع (1 ساعة) لكن مهم للبناء

---

## 📝 ملاحظات نهائية

### البيانات المستخدمة
- `bth-repo-tree-baseline.json`: هيكل المستودع، عدد الملفات، حالة الخدمات
- `bth-tooling-baseline.json`: الأدوات، الإصدارات، الصراعات
- `bth-runtime-units-baseline.json`: حالة كل وحدة، مؤشرات الاكتمال
- `bth-problems-raw-scan.json`: المشاكل الخام مع التصنيف
- `bth-problem-map.json`: تصنيف المشاكل حسب الفئة والموجة

### المنهجية
- **Forward Analysis:** من الواقع (Reality Scan) إلى المشاكل إلى الحلول
- **Backward Analysis:** من الأهداف (Perfect Score) إلى المتطلبات إلى المهام
- **Multi-faceted:** قياس الأعداد، النسب، الأنماط، التناقضات، الارتباطات
- **Data-driven:** جميع القرارات مبنية على بيانات قابلة للقياس

### التحذيرات
- ⚠️ لا توجد إصلاحات في الكود - هذا تحليل فقط
- ⚠️ التقديرات الزمنية تقريبية وتعتمد على الفريق
- ⚠️ قد تظهر مشاكل جديدة أثناء التنفيذ
- ⚠️ الأولويات قد تتغير حسب متطلبات العمل

---

**آخر تحديث:** 2025-12-07T12:00:00.000Z  
**الإصدار:** 2.0
