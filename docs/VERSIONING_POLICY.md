# BThwani Platform - Versioning Policy

**تاريخ الإنشاء:** 2025-11-23
**الإصدار:** 1.0.0
**الحالة:** ACTIVE

---

## الهدف (Objective)

توحيد نظام إدارة الإصدارات عبر جميع مكونات BThwani Platform لضمان:
- عدم الالتباس في الإصدارات
- توافق التبعيات
- تتبع التغييرات بدقة
- تسهيل عمليات النشر والتراجع

## سياسة الإصدارات (Versioning Policy)

### 1. Semantic Versioning (SemVer)

يتبع جميع المكونات معيار [Semantic Versioning 2.0.0](https://semver.org/):

```
MAJOR.MINOR.PATCH[-PRERELEASE][+BUILD]
```

**أمثلة:**
- `1.0.0` - إصدار إنتاجي مستقر
- `1.1.0` - إضافة ميزات جديدة متوافقة
- `1.0.1` - إصلاح أخطاء
- `2.0.0` - تغييرات غير متوافقة
- `1.0.0-alpha.1` - إصدار تجريبي

### 2. أنواع المكونات (Component Types)

#### أ) الخدمات (Services)
- **نطاق التسمية:** `@bthwani/srv-*`
- **مثال:** `@bthwani/srv-dsh`
- **دليل:** `services/srv-*/`
- **إصدارات أولية:** تبدأ من `1.0.0`

#### ب) المكتبات المشتركة (Shared Libraries)
- **نطاق التسمية:** `@bthwani/*`
- **أمثلة:**
  - `@bthwani/api-types`
  - `@bthwani/api-clients`
  - `@bthwani/http-core`
- **دليل:** `libs/shared/*/`
- **إصدارات أولية:** تبدأ من `1.0.0`

#### ج) التطبيقات (Applications)
- **نطاق التسمية:** `app-*`
- **أمثلة:** `app-user`, `app-partner`
- **دليل:** `apps/*/`
- **إصدارات أولية:** تبدأ من `1.0.0`

#### د) المشروع الرئيسي (Monorepo Root)
- **الاسم:** `bthwani-platform`
- **إصدار:** `1.0.0`
- **يُحدث عند:** تغييرات كبيرة في البنية التحتية

### 3. قواعد رفع الإصدارات (Version Bump Rules)

#### Breaking Changes (زيادة MAJOR)
```
X.0.0
```
- تغييرات API غير متوافقة
- إزالة ميزات
- تغييرات في البيانات المخزنة
- تغييرات في التبعيات الأساسية

#### New Features (زيادة MINOR)
```
x.Y.0
```
- إضافة ميزات جديدة متوافقة
- تحسينات كبيرة
- إضافة endpoints جديدة
- توسيع الوظائف

#### Bug Fixes (زيادة PATCH)
```
x.y.Z
```
- إصلاح أخطاء
- تحسينات أمنية
- تحسينات أداء صغيرة
- إصلاحات في التوثيق

### 4. إدارة الإصدارات بالأتمتة (Automated Versioning)

#### Nx Release
- **الأداة:** Nx Release Plugin
- **التكوين:** في `nx.json`
- **الأمر:** `npx nx release`

#### عملية الإصدار التلقائية:
```bash
# 1. بناء جميع المشاريع
npx nx run-many -t build

# 2. رفع الإصدارات تلقائياً
npx nx release --dry-run  # للمعاينة
npx nx release           # للتطبيق

# 3. نشر الإصدارات
npx nx release --publish
```

### 5. إدارة التبعيات (Dependency Management)

#### Workspace Dependencies
```json
{
  "dependencies": {
    "@bthwani/api-clients": "workspace:*",
    "@bthwani/http-core": "workspace:*"
  }
}
```

#### External Dependencies
- تُحدد الإصدارات بدقة (no ranges)
- تُحدث فقط عند الحاجة
- تُختبر التوافقية قبل التحديث

### 6. تتبع التغييرات (Changelog Management)

#### Conventional Commits
```bash
feat: add user authentication
fix: resolve payment processing bug
docs: update API documentation
refactor: optimize database queries
test: add unit tests for user service
```

#### Automatic Changelog
- **الأداة:** Nx Release
- **المخرجات:** `CHANGELOG.md` لكل مشروع
- **التنسيق:** Keep a Changelog

### 7. إدارة الإصدارات التجريبية (Pre-release Versions)

#### أنواع الإصدارات التجريبية:
- `alpha` - تجارب أولية
- `beta` - اختبارات متقدمة
- `rc` - Release Candidate

#### أمثلة:
```
1.0.0-alpha.1
1.0.0-beta.2
1.0.0-rc.1
```

### 8. Guards والتحقق من الإصدارات (Version Guards)

#### أنواع التحقق:
- **Version Compatibility:** التأكد من توافق الإصدارات
- **Dependency Resolution:** حل التبعيات بشكل صحيح
- **Breaking Changes Detection:** كشف التغييرات المكسورة

#### تنفيذ Guards:
```typescript
// guards/version-compatibility.guard.ts
export class VersionCompatibilityGuard {
  checkServiceVersions(services: ServiceVersion[]): ValidationResult
  validateDependencyGraph(): boolean
}
```

### 9. إستراتيجية النشر (Release Strategy)

#### Release Channels:
- **Stable:** إصدارات إنتاجية
- **Beta:** إصدارات تجريبية
- **Alpha:** إصدارات تطوير

#### Deployment Strategy:
```mermaid
graph TD
    A[Development] --> B[Alpha Release]
    B --> C[Beta Release]
    C --> D[Stable Release]
    D --> E[Production]
```

### 10. التعامل مع الأخطاء (Error Handling)

#### Version Conflicts:
- **الكشف:** عبر Guards
- **الحل:** تحديث التبعيات أو downgrade
- **التوثيق:** في `VERSION_CONFLICTS.md`

#### Rollback Strategy:
- **الاحتفاظ:** بـ 3 إصدارات سابقة
- **الوقت:** 24 ساعة للتراجع
- **الإجراء:** automated rollback scripts

### 11. المسؤوليات (Responsibilities)

#### Platform Team:
- تحديث سياسة الإصدارات
- صيانة أدوات الإصدار
- مراجعة الإصدارات الكبيرة

#### Service Owners:
- رفع إصدارات خدماتهم
- كتابة changelogs
- اختبار التوافق

#### DevOps Team:
- إعداد CI/CD pipelines
- إدارة artifact repositories
- مراقبة عمليات النشر

### 12. الأدوات والأتمتة (Tools & Automation)

#### Core Tools:
- **Nx Release:** إدارة الإصدارات
- **Changesets:** تتبع التغييرات
- **Semantic Release:** أتمتة الإصدارات

#### CI/CD Integration:
```yaml
# .github/workflows/release.yml
name: Release
on:
  push:
    branches: [main]

jobs:
  release:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: nrwl/nx-release-action@v1
        with:
          version: true
          publish: true
```

### 13. المراجع (References)

- [Semantic Versioning](https://semver.org/)
- [Nx Release Documentation](https://nx.dev/features/manage-releases)
- [Conventional Commits](https://conventionalcommits.org/)
- [Keep a Changelog](https://keepachangelog.com/)

---

**آخر تحديث:** 2025-11-23
**المؤلف:** BThwani Platform Team
