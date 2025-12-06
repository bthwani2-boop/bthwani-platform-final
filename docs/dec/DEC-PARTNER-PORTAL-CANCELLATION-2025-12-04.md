---
status: APPROVED
author: Platform Governance
date: 2025-12-04
decision_id: DEC-PARTNER-PORTAL-CANCELLATION-2025-12-04
---

# DEC-PARTNER-PORTAL-CANCELLATION-2025-12-04 — إلغاء Web Partner Portal

## القرار / Decision

**تم إلغاء `web/partner-portal/` بشكل نهائي.**

The web-based Partner Portal application (`web/partner-portal/`) has been **officially cancelled** and removed from active codebase.

---

## السبب / Rationale

### البدائل الموجودة / Existing Alternatives

المنصة توفر بالفعل **قناتين كاملتين** للشركاء:

1. **تطبيق الشريك (APP-PARTNER)**
   - الموقع: `apps/app-partner/`
   - النوع: React Native (Expo)
   - الوظائف: إدارة كاملة للطلبات، المخزون، الحجوزات، الشؤون المالية
   - الحالة: ✅ نشط ومكتمل
   - الشاشات: 25+ شاشة موثقة
   - Surface ID: `APP-PARTNER`

2. **لوحة الشريك الداخلية (DASH-PARTNER)**
   - الموقع: `web/dashboards/src/components/dashboards/hubs/partner/`
   - النوع: Dashboard Hub (للموظفين الداخليين)
   - الوظائف: مراقبة الشركاء، إدارة العمليات، التقارير
   - الحالة: ✅ نشط - DRAFT
   - الشاشات: 100+ شاشة موثقة
   - Surface ID: `DASH-PARTNER`

### ازدواجية غير ضرورية / Unnecessary Duplication

- تطبيق الشريك (APP-PARTNER) يغطي **100%** من احتياجات الشركاء الخارجيين
- بوابة الويب (WEB-PARTNER-PORTAL) كانت **شبه فارغة** ولم يتم تطويرها:
  - `TRACEABILITY.json`: فارغ
  - `Master_SCREENS`: 0 شاشة
  - الكود: هيكل أساسي فقط

### استراتيجية Mobile-First

- الشركاء يفضلون التطبيقات المحمولة لسرعة الوصول والإشعارات الفورية
- تطبيق الشريك يوفر تجربة أفضل من موقع ويب

---

## الإجراءات المُنفذة / Actions Taken

### 1. نقل المجلد إلى Legacy

```bash
web/partner-portal/ → legacy/web/partner-portal-cancelled-20251204/
```

**المحتوى المنقول:**
- `src/` - كود المصدر
- `package.json` - التبعيات
- `next.config.js` - إعدادات Next.js
- `tailwind.config.js` - إعدادات Tailwind
- `tsconfig.json` - إعدادات TypeScript
- `TRACEABILITY.json` - ملف التتبع (فارغ)

### 2. تحديث الوثائق

- ✅ `registry/SSOT_INDEX.json` - إزالة `WEB-PARTNER-PORTAL`
- ✅ `docs/REPO_STRUCTURE_AND_SSOT.md` - تحديث هيكل المستودع
- ✅ `.github/Cursor/rules/BTHWANI_PLATFORM_RULES.mdc` - تحديث القواعد
- ✅ `registry/APPROVALS_LOG.md` - تسجيل القرار

### 3. تحديث SSoT

- إزالة جميع الإشارات إلى `partner.bthwani.com`
- إزالة Surface ID: `WEB-PARTNER-PORTAL`
- تحديث قوائم Web Surfaces

---

## البنية النهائية المعتمدة / Final Approved Structure

### Surfaces للشركاء / Partner Surfaces

| Surface | النوع | الموقع | الحالة | الاستخدام |
|---------|------|---------|--------|----------|
| **APP-PARTNER** | Mobile App | `apps/app-partner/` | ✅ نشط | الشركاء الخارجيين |
| **DASH-PARTNER** | Dashboard | `web/dashboards/.../partner/` | ✅ نشط | الموظفين الداخليين |
| ~~WEB-PARTNER-PORTAL~~ | ~~Web App~~ | ~~`web/partner-portal/`~~ | ❌ ملغي | - |

---

## التأثير / Impact

### إيجابي / Positive

- ✅ تبسيط الهيكل (إزالة ازدواجية)
- ✅ تقليل التعقيد (صيانة سطحين بدلاً من ثلاثة)
- ✅ تركيز الجهود على التطبيق المحمول
- ✅ توفير موارد التطوير والصيانة

### سلبي / Negative

- لا يوجد - البوابة لم تكن مستخدمة أو مطورة

---

## المراجع / References

- **SSoT Index**: `registry/SSOT_INDEX.json`
- **Repository Structure**: `docs/REPO_STRUCTURE_AND_SSOT.md`
- **Platform Rules**: `.github/Cursor/rules/BTHWANI_PLATFORM_RULES.mdc`
- **Approvals Log**: `registry/APPROVALS_LOG.md`
- **Legacy Location**: `legacy/web/partner-portal-cancelled-20251204/`

---

## الموافقة / Approval

- **التاريخ**: 2025-12-04
- **الحالة**: ✅ **APPROVED**
- **المُوافق**: Platform Governance Committee
- **الأولوية**: High
- **النوع**: Architectural Decision - Simplification

---

**ملاحظات إضافية:**

هذا القرار يتماشى مع استراتيجية المنصة في:
1. Mobile-First Development
2. تجنب الازدواجية
3. تركيز الموارد على القنوات الفعالة
4. تبسيط البنية المعمارية

**الشركاء الآن لديهم:**
- تطبيق محمول متكامل (APP-PARTNER)
- لوحة إدارية داخلية للدعم (DASH-PARTNER)

وهذا كافٍ تماماً لتغطية جميع احتياجات إدارة الشركاء.

