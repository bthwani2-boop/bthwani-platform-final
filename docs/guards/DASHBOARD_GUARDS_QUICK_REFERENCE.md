# مرجع سريع لحراس لوحات التحكم

**تاريخ الإنشاء:** 2025-01-XX  
**الحالة:** مرجع سريع للاستخدام اليومي

---

## 🎯 الحراس الأساسية (13 حارس)

| الحارس | الوصف | الأولوية | الحالة |
|--------|-------|---------|--------|
| **G-DASH-IA** | هيكل معلومات موحّد | Critical | ❌ مطلوب |
| **G-DASH-GRID** | شبكة تخطيط موحّدة | Critical | ❌ مطلوب |
| **G-DASH-COMPONENTS** | مكوّنات معتمدة فقط | Critical | ❌ مطلوب |
| **G-DASH-FILTERS** | أنماط بحث/تصفية/فرز | High | ❌ مطلوب |
| **G-DASH-TABLES** | جداول افتراضية | High | ❌ مطلوب |
| **G-DASH-KPI-CARDS** | بطاقات KPI | High | ❌ مطلوب |
| **G-DASH-CHARTS** | قواعد الرسوم | High | ❌ مطلوب |
| **G-DASH-PERF** | أداء ≤150ms | Critical | ❌ مطلوب |
| **G-DASH-EMPTY/ERROR** | حالات فارغة/خطأ | Medium | ❌ مطلوب |
| **G-DASH-BULK-OPS** | عمليات جماعية | High | ❌ مطلوب |
| **G-DASH-EXPORT** | تصدير آمن | Critical | ❌ مطلوب |
| **G-DASH-RBAC-LINK** | ربط RBAC | Critical | ❌ مطلوب |
| **G-DASH-OBS** | مراقبة | High | ❌ مطلوب |

---

## 🎨 حراس UI (12 حارس)

| الحارس | الوصف | الأولوية | الحالة |
|--------|-------|---------|--------|
| **G-BAR-A11Y** | إتاحة WCAG AA | Critical | ❌ مطلوب |
| **G-BAR-RBAC/ABAC** | تحكم في الوصول | Critical | ✅ مفعل |
| **G-BAR-PERF≤150ms** | أداء ≤150ms | Critical | ❌ مطلوب |
| **G-UI-COLOR-TOKENS** | Design Tokens فقط | High | ❌ مطلوب |
| **G-UI-CONTRAST-AA** | تباين WCAG AA | High | ❌ مطلوب |
| **G-UI-THEME-MODES** | Light/Dark | Medium | ❌ مطلوب |
| **G-UI-RADIUS/SPACING** | نصف القطر والمسافات | High | ❌ مطلوب |
| **G-UI-TYPOGRAPHY** | Typography موحّد | High | ❌ مطلوب |
| **G-UI-ICONOGRAPHY** | أيقونات معتمدة | Medium | ❌ مطلوب |
| **G-UI-MOTION** | حدود حركة | Medium | ❌ مطلوب |
| **G-UI-BRANDING-CONSISTENCY** | هوية بصرية موحّدة | High | ❌ مطلوب |
| **G-UI-RTL-PASS** | دعم RTL كامل | Critical | ❌ مطلوب |

---

## 📋 قائمة سريعة للتنفيذ

### المرحلة 1: الأساسيات (أسبوع 1-2)
- [ ] G-DASH-IA
- [ ] G-DASH-GRID
- [ ] G-DASH-COMPONENTS
- [ ] G-DASH-PERF
- [ ] G-BAR-A11Y
- [ ] G-BAR-RBAC/ABAC (✅ موجود)
- [ ] G-BAR-PERF≤150ms
- [ ] G-UI-RTL-PASS

### المرحلة 2: المكونات (أسبوع 3-4)
- [ ] G-DASH-FILTERS
- [ ] G-DASH-TABLES
- [ ] G-DASH-KPI-CARDS
- [ ] G-DASH-CHARTS
- [ ] G-DASH-EMPTY/ERROR

### المرحلة 3: العمليات (أسبوع 5-6)
- [ ] G-DASH-BULK-OPS
- [ ] G-DASH-EXPORT
- [ ] G-DASH-RBAC-LINK
- [ ] G-DASH-OBS

### المرحلة 4: UI Guards (أسبوع 7-8)
- [ ] G-UI-COLOR-TOKENS
- [ ] G-UI-CONTRAST-AA
- [ ] G-UI-THEME-MODES
- [ ] G-UI-RADIUS/SPACING
- [ ] G-UI-TYPOGRAPHY
- [ ] G-UI-ICONOGRAPHY
- [ ] G-UI-MOTION
- [ ] G-UI-BRANDING-CONSISTENCY

---

## 🔗 روابط سريعة

- **التفاصيل الكاملة:** [DASHBOARD_GUARDS_COMPREHENSIVE.md](./DASHBOARD_GUARDS_COMPREHENSIVE.md)
- **أدوار الحراس:** [GUARDS_ROLES_AND_IMPLEMENTATION.md](./GUARDS_ROLES_AND_IMPLEMENTATION.md)
- **خطة التنفيذ:** [GUARDS_IMPLEMENTATION_PLAN.md](./GUARDS_IMPLEMENTATION_PLAN.md)

---

**آخر تحديث:** 2025-01-XX

