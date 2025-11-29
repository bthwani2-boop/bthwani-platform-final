# عملية تحديث مصادر الحقيقة الوحيدة / SSoT Update Process

## نظرة عامة / Overview

هذا الدليل يوضح العملية الرسمية لتحديث مصادر الحقيقة الوحيدة (SSoT) في BThwani Platform. جميع تغييرات SSoT تتطلب موافقة governance committee وتتبع عملية محددة.

This guide outlines the official process for updating Single Sources of Truth (SSoT) in BThwani Platform. All SSoT changes require governance committee approval and follow a defined process.

---

## 🎯 **فهم SSoT / Understanding SSoT**

### تعريف SSoT:
**SSoT = Single Source of Truth** - مصدر وحيد موثوق يحتوي على الحقيقة الرسمية لنوع معين من البيانات.

### SSoT في BThwani Platform:

| SSoT | الموقع | المسؤول | التأثير |
|------|--------|----------|----------|
| **API Contracts** | `contracts/master/Master_OpenAPI.yaml` | Platform Governance | جميع الخدمات والعملاء |
| **UI Screens** | `contracts/ui/Master_SCREENS_CATALOG.csv` | UI/UX Team | جميع التطبيقات |
| **Traceability** | `contracts/trace/Master_TRACEABILITY.csv` | Product Team | تتبع الميزات |
| **Runtime Config** | `contracts/runtime/Master_RUNTIME_VARS_CATALOG.csv` | DevOps/Security | إعدادات النظام |
| **IA Maps** | `contracts/ia/IA_MAP.json` | UX Architecture | هيكل التنقل |
| **Repo Structure** | `config/STRUCT_REPO_TREE_TARGET.json` | Architecture | هيكل المستودع |

---

## 🔄 **عملية تحديث SSoT / SSoT Update Process**

### المرحلة 1: التحضير والتقييم

#### 1.1 فهم التغيير المطلوب
```bash
# قراءة دليل SSoT
cat docs/REPO_STRUCTURE_AND_SSOT.md

# فهم المسؤوليات
cat docs/process_guides/ssot_update_process.md
```

#### 1.2 تقييم التأثير
**أسئلة يجب الإجابة عليها:**
- ما نوع التغيير؟ (إضافة/تعديل/حذف)
- ما نطاق التأثير؟ (خدمة واحدة/جميع الخدمات)
- هل يؤثر على الإنتاج؟ (نعم/لا)
- هل يحتاج إلى اختبار إضافي؟

#### 1.3 جمع المعلومات المطلوبة
- **لـ API Contracts:** OpenAPI spec، أمثلة الطلبات
- **لـ UI Screens:** وصف الشاشة، التدفقات، البيانات
- **لـ Traceability:** ربط بالمتطلبات والاختبارات
- **لـ Runtime Config:** قيم افتراضية، validation rules

### المرحلة 2: إنشاء Change Request

#### 2.1 إنشاء إدخال في APPROVALS_LOG.md
```markdown
## PHASE-[CURRENT]-SSOT-UPDATE-[YYYYMMDD]

- **Entity:** [SSoT Type - e.g., API Contracts, UI Screens]
- **Action:** SSOT_UPDATE_REQUEST
- **Status:** ⏳ PENDING_REVIEW
- **Date:** [Current Date]
- **Requester:** [Your Name/Team]
- **Scope:** [Brief description of the change]

- **Change Details:**
  - **Type:** [ADD/MODIFY/DELETE]
  - **SSoT Location:** [contracts/master/Master_OpenAPI.yaml]
  - **Impact Assessment:** [Description of impact]

- **Technical Details:**
  - [Detailed technical information]
  - [Code examples if applicable]
  - [Testing requirements]

- **Rollback Plan:**
  - [How to rollback if needed]
  - [Impact of rollback]

- **Testing Plan:**
  - [How the change will be tested]
  - [Required test environments]
```

#### 2.2 إعداد البيانات الفنية
```bash
# إنشاء فرع للتحضير
git checkout -b ssot-update-preparation

# إعداد الملفات المطلوبة
mkdir -p temp/ssot-update/
# ضع الملفات والوثائق المطلوبة
```

### المرحلة 3: المراجعة والموافقة

#### 3.1 مراجعة الفريق المسؤول
**لكل نوع SSoT:**
- **API Contracts:** Platform Governance Committee
- **UI Screens:** UI/UX Team + Product
- **Traceability:** Product Team + QA
- **Runtime Config:** DevOps + Security
- **IA Maps:** UX Architecture Team
- **Repo Structure:** Architecture Committee

#### 3.2 معايير الموافقة
- **تأثير منخفض:** موافقة الفريق المسؤول
- **تأثير متوسط:** موافقة governance + testing
- **تأثير عالي:** موافقة جميع الأطراف + UAT

#### 3.3 الجدول الزمني
- **تغييرات بسيطة:** 1-2 أيام
- **تغييرات متوسطة:** 3-5 أيام
- **تغييرات كبيرة:** 1-2 أسابيع

### المرحلة 4: التطبيق

#### 4.1 إعداد البيئة
```bash
# إنشاء فرع للتطبيق
git checkout -b ssot-update-implementation

# نسخ من APPROVALS_LOG
cp registry/APPROVALS_LOG.md temp/backup/
```

#### 4.2 تطبيق التغيير
```bash
# تحديث SSoT
edit contracts/[category]/Master_[FILE].*

# تشغيل الحراس
node scripts/guards/contracts-integrity-guard.js

# إذا كان API contract
pnpm oas:lint
pnpm oas:all  # generate types and clients
```

#### 4.3 التحقق من التغيير
```bash
# فحص الحراس
node scripts/guards/contracts-integrity-guard.js
node scripts/guards/legacy-files-guard.js
node scripts/guards/reports-naming-guard.js

# فحص التكامل
pnpm build  # or appropriate build command
pnpm test   # run relevant tests
```

### المرحلة 5: الاختبار والتحقق

#### 5.1 اختبار التكامل
```bash
# اختبار الخدمات المتأثرة
cd services/srv-[affected]/
npm test

# اختبار التطبيقات المتأثرة
cd apps/app-[affected]/
npm test
```

#### 5.2 اختبار UAT (إذا لزم الأمر)
```bash
# نشر لبيئة staging
# اختبار من قبل business users
# جمع التغذية الراجعة
```

#### 5.3 تحديث الوثائق
```bash
# تحديث README أو docs حسب الحاجة
edit docs/[relevant]/README.md

# تحديث API documentation
pnpm oas:docs
```

### المرحلة 6: النشر والمتابعة

#### 6.1 تحديث APPROVALS_LOG.md
```markdown
## PHASE-[CURRENT]-SSOT-UPDATE-[YYYYMMDD]

- **Status:** ✅ APPROVED - IMPLEMENTED
- **Implementation Date:** [Date]
- **Approver:** [Governance Committee]
- **Test Results:** [Summary of testing]
- **Rollback Status:** [Available/Not needed]
```

#### 6.2 دمج التغييرات
```bash
# دمج للفرع الرئيسي
git checkout main
git merge ssot-update-implementation

# نشر للإنتاج
git tag v[X.Y.Z] -m "SSoT Update: [brief description]"
git push origin main --tags
```

#### 6.3 مراقبة ما بعد النشر
```bash
# مراقبة المقاييس
# فحص logs للأخطاء
# متابعة مع المستخدمين
```

---

## 📋 **أمثلة عملية / Practical Examples**

### مثال 1: إضافة API endpoint جديد

#### 1. إنشاء Change Request
```markdown
## PHASE-21-SSOT-API-UPDATE-20251130

- **Entity:** API Contracts
- **Action:** SSOT_UPDATE_REQUEST
- **Status:** ⏳ PENDING_REVIEW
- **Requester:** Backend Team
- **Scope:** Add new user profile endpoint

- **Change Details:**
  - **Type:** ADD
  - **SSoT Location:** contracts/master/Master_OpenAPI.yaml
  - **Impact Assessment:** New endpoint for user profile management

- **Technical Details:**
  - Endpoint: GET /api/users/{id}/profile
  - Response: UserProfile schema
  - Authentication: Bearer token required
```

#### 2. تطبيق التغيير
```bash
# تحديث OpenAPI spec
edit contracts/master/Master_OpenAPI.yaml
# أضف path و schema جديدة

# توليد types و clients
pnpm oas:all

# تشغيل الحراس
node scripts/guards/contracts-integrity-guard.js
```

#### 3. اختبار التنفيذ
```bash
# اختبار الخدمة
cd services/srv-users/
npm test

# اختبار العميل
cd apps/app-user/
npm test
```

### مثال 2: إضافة شاشة UI جديدة

#### 1. Change Request
```markdown
## PHASE-22-SSOT-UI-UPDATE-20251130

- **Entity:** UI Screens Catalog
- **Action:** SSOT_UPDATE_REQUEST
- **Status:** ⏳ PENDING_REVIEW
- **Requester:** Frontend Team
- **Scope:** Add order tracking screen

- **Change Details:**
  - **Type:** ADD
  - **SSoT Location:** contracts/ui/Master_SCREENS_CATALOG.csv
  - **Impact Assessment:** New screen in user app
```

#### 2. تطبيق التغيير
```csv
# إضافة صف جديد في Master_SCREENS_CATALOG.csv
screen_order_tracking,app-user,Order Tracking,High,Active,2025-11-30
```

#### 3. تحديث Traceability
```bash
edit contracts/trace/Master_TRACEABILITY.csv
# أضف traceability records للشاشة الجديدة
```

---

## ⚠️ **معالجة الأخطاء / Error Handling**

### Rollback Procedure
```bash
# في حالة فشل النشر
git revert [commit-hash]
git push origin main

# تحديث APPROVALS_LOG
## Status: ❌ ROLLED_BACK
## Reason: [Failure reason]
## Rollback Date: [Date]
```

### Conflict Resolution
```bash
# في حالة تعارض التغييرات
git status
git diff

# حل التعارضات
# اختبار الحل
node scripts/guards/contracts-integrity-guard.js

# إعادة الدمج
git add .
git commit -m "fix: resolve SSoT update conflicts"
```

---

## 📊 **المقاييس والمتابعة / Metrics & Monitoring**

### مقاييس النجاح
- **Compliance Rate:** 100% guard pass rate
- **Downtime:** Zero production downtime
- **Rollback Rate:** <5% rollback frequency
- **Lead Time:** <1 week for simple changes

### التقارير المطلوبة
- **Weekly:** SSoT health report
- **Monthly:** Governance effectiveness report
- **Quarterly:** Process improvement assessment

---

## 🎯 **أفضل الممارسات / Best Practices**

### 1. التخطيط المسبق
- فهم التأثير الكامل قبل البدء
- جمع جميع المعلومات المطلوبة
- مناقشة مع الأطراف المعنية

### 2. التوثيق الشامل
- وثائق فنية مفصلة
- أمثلة واستخدامات
- خطط rollback

### 3. الاختبار الشامل
- اختبار في جميع البيئات
- UAT للتغييرات الكبيرة
- مراقبة ما بعد النشر

### 4. التواصل المستمر
- تحديثات منتظمة للفريق
- توثيق القرارات
- مشاركة المعرفة

---

## 📞 **الدعم والمساعدة / Support & Help**

### Governance Committee
- **Chair:** platform-governance@bthwani.com
- **Technical Review:** architecture@bthwani.com
- **Security Review:** security@bthwani.com

### Emergency Contacts
- **Production Issues:** devops@bthwani.com
- **Rollback Requests:** platform-governance@bthwani.com

### Documentation
- [`registry/APPROVALS_LOG.md`](../../registry/APPROVALS_LOG.md)
- [`docs/REPO_STRUCTURE_AND_SSOT.md`](../REPO_STRUCTURE_AND_SSOT.md)
- [`training/team_training_guide.md`](../../training/team_training_guide.md)

---

**SSoT Update Process - Version 1.0**
**Last Updated:** November 30, 2025
**Governance Level:** Critical** 🏛️
