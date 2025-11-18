# حراس (Guards) منصة BThwani

**تاريخ الإنشاء:** 2025-01-XX  
**الحالة:** توثيق شامل وجاهز للتنفيذ  
**النطاق:** جميع الحراس المطلوبة للمشروع

---

## 📋 نظرة عامة

هذا المجلد يحتوي على التوثيق الشامل لجميع الحراس (Guards) المطلوبة لمنصة BThwani. تم تحليل ملف `GUARDS.md` المرفق والذي يحتوي على **أكثر من 400 حارس** منظمة في فئات متعددة.

### الإحصائيات

- **إجمالي الحراس المحددة:** 400+
- **الحراس المفعلة حالياً:** ~15 (12%)
- **الحراس المطلوبة للتنفيذ:** ~200
- **الحراس المضافة حديثاً:** 45

---

## 📚 الملفات المتوفرة

### 0. [GUARDS_GUIDE.md](./GUARDS_GUIDE.md) ⭐ **دليل إرشادي شامل**
**الوصف:** دليل عملي شامل للبناء، التطوير، الاختبار، التشغيل

**المحتوى:**
- الهدف من الحُرّاس
- المبادئ الثابتة
- بنية الحارس القياسية (GuardIssue Contract)
- الطبقات الأربع للحُرّاس
- دليل الاستخدام عبر مراحل العمل
- تصميم حُرّاس جديدة
- حراس حكام (Meta Guards)
- سياسة تقليل عدد الحُرّاس

**متى تستخدمه:**
- للبدء في استخدام الحراس
- لفهم كيفية عمل الحراس
- عند تصميم حراس جديدة
- لفهم حراس حكام

---

### 1. [GUARDS_ANALYSIS_AND_IMPLEMENTATION.md](./GUARDS_ANALYSIS_AND_IMPLEMENTATION.md)
**الوصف:** تحليل شامل للحراس وتصنيفها حسب الأولوية والطبقة

**المحتوى:**
- تحليل الحراس حسب الفئات
- تصنيف حسب الأولوية (Critical, High, Medium, Low)
- الحراس المضافة والمنشطة
- خطة تنفيذ تفصيلية

**متى تستخدمه:**
- لفهم الحراس المطلوبة للمشروع
- لمعرفة الأولويات
- لفهم حالة التنفيذ الحالية

---

### 2. [GUARDS_ROLES_AND_IMPLEMENTATION.md](./GUARDS_ROLES_AND_IMPLEMENTATION.md)
**الوصف:** شرح تفصيلي لدور كل حارس وتفاصيل التنفيذ

**المحتوى:**
- دور كل حارس بالتفصيل
- الهدف من كل حارس
- تفاصيل التنفيذ
- الملفات المطلوبة

**متى تستخدمه:**
- عند تنفيذ حارس معين
- لفهم دور حارس محدد
- لمعرفة كيفية التنفيذ

---

### 3. [GUARDS_IMPLEMENTATION_PLAN.md](./GUARDS_IMPLEMENTATION_PLAN.md)
**الوصف:** خطة تنفيذ تفصيلية على 14 أسبوع

**المحتوى:**
- خطة أسبوعية مفصلة
- المهام والمخرجات لكل أسبوع
- معايير النجاح
- المخاطر والتحديات

**متى تستخدمه:**
- عند بدء التنفيذ
- لتخطيط العمل
- لمتابعة التقدم

---

### 4. [GUARDS_SUMMARY.md](./GUARDS_SUMMARY.md)
**الوصف:** ملخص تنفيذي شامل

**المحتوى:**
- إحصائيات رئيسية
- الحراس المضافة حديثاً
- الحراس المنشطة حالياً
- الخطوات التالية

**متى تستخدمه:**
- للحصول على نظرة سريعة
- لفهم الحالة العامة
- للعرض على الإدارة

---

### 5. [DASHBOARD_GUARDS_COMPREHENSIVE.md](./DASHBOARD_GUARDS_COMPREHENSIVE.md) ⭐ **جديد**
**الوصف:** حراس شاملة لتصميم أقوى لوحة تحكم

**المحتوى:**
- 13 حارس تصميم لوحات التحكم
- 3 حراس واجهات عامة
- 9 حراس تصميم UI
- خطة تنفيذ تفصيلية

**متى تستخدمه:**
- عند تصميم لوحات التحكم
- لفهم متطلبات التصميم
- لضمان الجودة والأداء

---

### 6. [GUARDS_ACTIVATION_MECHANISMS.md](./GUARDS_ACTIVATION_MECHANISMS.md) ⭐ **جديد**
**الوصف:** آليات تفعيل وتشغيل الحراس

**المحتوى:**
- Global Guards (APP_GUARD)
- Controller/Route Guards (@UseGuards)
- YAML-Based Guards (CI/CD)
- OPA (Open Policy Agent)
- Guards Control Plane
- أمثلة عملية

**متى تستخدمه:**
- لفهم كيفية تفعيل الحراس
- لمعرفة الآلية المناسبة لكل حارس
- عند تنفيذ حراس جديدة

---

### 7. [GUARDS_AUTO_ACTIVATION.md](./GUARDS_AUTO_ACTIVATION.md) ⭐ **جديد**
**الوصف:** التشغيل التلقائي للحراس

**المحتوى:**
- Global Guards (مفعل تلقائياً)
- Auto-Discovery (اكتشاف تلقائي)
- Auto-Registration (تسجيل تلقائي)
- Profile-Based Activation (تفعيل حسب البروفايل)
- أمثلة عملية

**متى تستخدمه:**
- لفهم كيفية جعل الحراس تعمل تلقائياً
- لمعرفة الآليات المتاحة للتشغيل التلقائي
- عند إعداد نظام تفعيل تلقائي

---

### 8. [FINAL_SUMMARY.md](./FINAL_SUMMARY.md) ⭐ **جديد**
**الوصف:** الملخص النهائي الشامل

**المحتوى:**
- جميع الإنجازات
- الإحصائيات الكاملة
- الآليات المعتمدة
- خطة التنفيذ
- الخطوات التالية

**متى تستخدمه:**
- للحصول على نظرة شاملة نهائية
- لفهم كل ما تم إنجازه
- للعرض على الإدارة

---

## 🎯 البدء السريع

### للمطورين

1. **ابدأ بقراءة:** [GUARDS_SUMMARY.md](./GUARDS_SUMMARY.md) للحصول على نظرة عامة
2. **ثم اقرأ:** [GUARDS_IMPLEMENTATION_PLAN.md](./GUARDS_IMPLEMENTATION_PLAN.md) لفهم خطة التنفيذ
3. **عند التنفيذ:** راجع [GUARDS_ROLES_AND_IMPLEMENTATION.md](./GUARDS_ROLES_AND_IMPLEMENTATION.md) لتفاصيل كل حارس

### للمدراء

1. **ابدأ بقراءة:** [GUARDS_SUMMARY.md](./GUARDS_SUMMARY.md) للحصول على نظرة عامة
2. **ثم اقرأ:** [GUARDS_ANALYSIS_AND_IMPLEMENTATION.md](./GUARDS_ANALYSIS_AND_IMPLEMENTATION.md) لفهم الأولويات

---

## 📊 التصنيف حسب الأولوية

### حرجة (Critical) - 85 حارس
- Chat and Governance (63)
- Global Invariants (12)
- Data and DB (13)
- Security and Ops (8)
- Service-Specific (7)

### عالية (High) - 120 حارس
- CI/CD and Supply Chain (7)
- OpenAPI and Contracts (5)
- UI/Web/Mobile (16)
- Attachments and Media (5)
- Performance and Testing (12)
- Build Structure (8)
- وغيرها...

### متوسطة (Medium) - 140 حارس
- Notifications and Observability (9)
- Experiments and Providers (8)
- Advanced RBAC/ABAC (3)
- Final/Operational (15)
- وغيرها...

### منخفضة (Low) - 55 حارس
- حراس اختيارية ومكملة

---

## 🚀 خطة التنفيذ

### المرحلة 1: الأساسيات (أسبوع 1-4)
- ✅ Chat Governance - قبل/أثناء/بعد التنفيذ
- ✅ Security and Data
- ✅ Service-Specific

### المرحلة 2: التكامل (أسبوع 5-8)
- ✅ CI/CD and Contracts
- ✅ Data and Performance
- ✅ UI and Web
- ✅ Mobile and Attachments

### المرحلة 3: التخصص (أسبوع 9-12)
- ✅ Notifications and Observability
- ✅ Fraud and Legal
- ✅ Performance and Testing
- ✅ Advanced Features

### المرحلة 4: التحسين (أسبوع 13-14)
- ✅ RBAC/ABAC المتقدم
- ✅ المراجعة والتحسين

---

## 📁 هيكل الملفات

```
docs/guards/
├── README.md (هذا الملف)
├── GUARDS_ANALYSIS_AND_IMPLEMENTATION.md
├── GUARDS_ROLES_AND_IMPLEMENTATION.md
├── GUARDS_IMPLEMENTATION_PLAN.md
├── GUARDS_SUMMARY.md
├── IMPLEMENTATION_COMPLETE.md
├── GUARDS_ACTIVATION_STATUS.md
├── GUARDS_ACTIVATION_MECHANISMS.md ⭐ جديد
├── GUARDS_AUTO_ACTIVATION.md ⭐ جديد
├── DASHBOARD_GUARDS_COMPREHENSIVE.md ⭐ جديد
├── DASHBOARD_GUARDS_QUICK_REFERENCE.md ⭐ جديد
└── FINAL_SUMMARY.md ⭐ جديد

registry/
└── GUARDS_REGISTRY.json (سجل الحراس)

src/core/guards/
├── chat/ (حراس الدردشة والحوكمة)
├── security/ (حراس الأمان)
├── data/ (حراس البيانات)
└── performance/ (حراس الأداء)

services/srv-*/src/core/guards/
└── (حراس خاصة بكل خدمة)
```

---

## 🔗 روابط مفيدة

- **`GUARDS.md`** - القائمة الكاملة للحراس (الملف المرفق)
- **`guards/`** - المجلد الرئيسي للحراس ⭐ جديد
- **`guards/META_GUARDS/`** - حراس حكام ⭐ جديد
- **`guards/GUARDS_INVENTORY.csv`** - سجل جميع الحراس ⭐ جديد
- **`guards/CRITICAL_GUARDS.json`** - الحراس الحرجة ⭐ جديد
- **`registry/GUARDS_REGISTRY.json`** - سجل الحراس
- **`src/core/guards/`** - الحراس الحالية
- **`dashboards/guards/`** - حراس لوحات التحكم
- **`scripts/guards/run_all_guards.ts`** - تشغيل جميع الحراس ⭐ جديد

---

## ✅ الحراس المنشطة حالياً

تم تفعيل **12 حارس** في الكود الحالي:

1. ✅ `G-IDEMPOTENCY` - مفاتيح Idempotency
2. ✅ `G-RBAC` - Role-Based Access Control
3. ✅ `G-ABAC` - Attribute-Based Access Control
4. ✅ `G-STEPUP-GUARD` - مصادقة معززة
5. ✅ `G-JWT-AUTH` - مصادقة JWT
6. ✅ `G-RATE-LIMIT` - حدود المعدل
7. ✅ `G-WEBHOOK-HMAC≤300s` - توقيع الويبهوكس
8. ✅ `G-LEDGER-INVARIANTS` - ثوابت الدفتر
9. ✅ `G-CORS-ALLOWLIST` - قائمة السماح CORS
10. ✅ `G-PAGINATION-HARD-LIMIT` - حدود الصفحة
11. ✅ `G-AMN-FEMALE-CAPTAINS` - قائدة أنثى فقط (AMN)
12. ✅ `G-AMN-REGION-RESTRICTION` - قيود المنطقة (AMN)

---

## 🆕 الحراس المضافة حديثاً

تم إضافة **45 حارس جديد** لم تكن موجودة في الكود الحالي:

### Chat and Governance (10)
- G-CHAT-FAILURE-LIVE-NARRATE
- G-CHAT-AUTO-PROPAGATE-ON-APPROVE
- G-CHAT-FAILURE-DRILLDOWN
- G-BUILD-STRUCTURE-STRICT
- G-SOURCE-KIT-READINESS
- G-AUTO-GUIDANCE
- G-OPS-SIM-E2E
- G-BUILD-STEP-GATE
- G-SSOT-INVENTORY-360
- G-MICRO-DETAIL-NO-LOSS

### Security (8)
- G-SIGNED-COMMIT-REQUIRED
- G-ADMIN-HARDWARE-KEY
- G-IMAGE-BASELINE-PIN
- G-ARTIFACT-PROVENANCE-VERIFY
- G-CROSS-BORDER-DATA-BLOCK
- G-RBAC-PRIV-ESCALATION-DETECT
- G-TENANT-ISOLATION
- G-LEDGER-DOUBLE-SPEND-GUARD

### Data and Privacy (7)
- G-PII-RETENTION-ENFORCE
- G-LOG-PII-SCRUB-BLOCK
- G-PRIV-ACCESS-JOURNAL
- G-SEED-ANONYMIZATION-REQUIRED
- G-BACKUP-ENCRYPTION-VERIFY
- G-REGION-FENCE-ENFORCE
- G-IMPORT-SANITY-GUARD

### Performance (6)
- G-ENDPOINT-SLO-BUDGET
- G-QUEUE-BACKLOG-SHED
- G-OBS-SAMPLING-CONSISTENT
- G-CLIENT-RATE-LIMITS
- G-DNS-SSL-HEALTH
- G-JOB-SCHEDULE-LOCK

### Compliance (5)
- G-ALERT-RUNBOOK-LINK
- G-ALERT-STORM-GUARD
- G-FLAG-EXPIRY-OWNER
- G-I18N-MISSING-BLOCK
- G-NOTIF-OPT-OUT-COMPLIANCE

### Quality (4)
- G-ANALYTICS-EVENT-E2E
- G-JOURNEY-CRITICAL-FLOWS
- G-A11Y-BLOCKERS-FAIL
- G-DOCS-COVERAGE-GUARD

### Operations (5)
- G-GLOBAL-KILL-SWITCH
- G-COST-ANOMALY-DETECT
- G-RELEASE-MAINTENANCE-WINDOW
- G-ENV-PROD-DEBUG-BLOCK
- G-PROVIDER-BILLING-AUDIT

---

## 📝 ملاحظات مهمة

1. **الأولوية:** ركز على الحراس الحرجة أولاً
2. **التنفيذ:** اتبع خطة التنفيذ الأسبوعية
3. **الاختبار:** تأكد من اختبار كل حارس قبل التفعيل
4. **التوثيق:** حدث التوثيق مع كل حارس جديد
5. **القياس:** راقب تأثير الحراس على الأداء

---

## 🤝 المساهمة

عند إضافة حارس جديد:

1. ✅ أضف الحارس إلى `registry/GUARDS_REGISTRY.json`
2. ✅ وثق الحارس في `GUARDS_ROLES_AND_IMPLEMENTATION.md`
3. ✅ أضف اختبارات وحدة
4. ✅ حدث هذا الملف

---

## 📞 الدعم

للمساعدة أو الاستفسارات:
- راجع الملفات التوثيقية أعلاه
- راجع `registry/GUARDS_REGISTRY.json`
- اتصل بفريق الحوكمة والأمان

---

**آخر تحديث:** 2025-01-XX  
**المسؤول:** فريق الحوكمة والأمان  
**الحالة:** جاهز للتنفيذ

