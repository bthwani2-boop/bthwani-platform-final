# لوحة الحوكمة والمنصة / Governance & Platform Dashboard

## الوصف / Description

لوحة شاملة للحوكمة وحكم المنصة، تجمع بين إدارة المنصة، إدارة المستخدمين والصلاحيات، إدارة SSoT، الأمان، التدقيق، والإعدادات العامة للمنصة.

Comprehensive governance dashboard that combines platform management, user access control, SSOT governance, security, audit, and platform-wide settings.

## الملفات / Files

- `HUB_DASH_GOV_PLATFORM_OpenAPI.yaml` - مواصفات API (20 مسار، 30 عملية، 25 مخطط)
- `HUB_DASH_GOV_PLATFORM_SCREENS_CATALOG.csv` - كتالوج الشاشات (20 شاشة، شاملة للحوكمة)
- `HUB_DASH_GOV_PLATFORM_TRACEABILITY.csv` - مصفوفة التتبع (30 تتبع، ربط كامل)
- `HUB_DASH_GOV_PLATFORM_RUNTIME_VARS_CATALOG.json` - إعدادات وقت التشغيل (35 متغير، إعدادات الحوكمة والمنصة)

## الخدمات / Services

GLOBAL, ADMIN, SECURITY, SSOT, AUDIT, GOVERNANCE

## العلامات / Tags

DASH-GOV-PLATFORM

## الهيكل / Architecture

هذه اللوحة هي المركز الرئيسي للحوكمة في منصة بثواني، توفر تحكماً شاملاً في جميع جوانب المنصة من منظور إداري عليا.

This dashboard is the central governance hub for the BThwani Platform, providing comprehensive control over all platform aspects from a high-level administrative perspective.

## التبويبات الرئيسية / Main Tabs

### 1. نظرة عامة | Overview
- **نظرة عامة على الحوكمة** - كروت عامة، حالة الخدمات، تنبيهات الحوكمة، مؤشر التطابق

### 2. الخدمات | Services
- **إدارة الخدمات** - تفعيل/تعطيل الخدمات، مراقبة الصحة، حالة التطابق والحراس

### 3. المستخدمون والصلاحيات | Users & Access
- **إدارة المستخدمين** - الحسابات الإدارية، الجلسات النشطة، إعدادات MFA
- **مصفوفة الصلاحيات** - إدارة الأدوار والصلاحيات (RBAC/ABAC)

### 4. الحوكمة و SSoT | Governance & SSoT
- **سجل القرارات** - إدارة القرارات DEC/ADR، حالة الانتشار
- **إدارة الانتشار** - تتبع تطبيق القرارات على الأسطح المختلفة

### 5. متغيرات التشغيل | Runtime Variables
- **كتالوج المتغيرات** - استعراض هرمي للمتغيرات، عمليات التعديل مع الحماية

### 6. الأمان | Security
- **التكاملات الأمنية** - حالة التكاملات (SMS، Email، Payment، Logging)
- **Webhooks والـ Callbacks** - مراقبة نقاط Webhook وحالة HMAC
- **السياسات الأمنية** - إعدادات الأمان العامة

### 7. التدقيق والسجلات | Audit & Logs
- **سجلات التدقيق** - تدقيق عمليات اللوحة نفسها
- **البحث في السجلات** - إمكانية البحث والتصدير مع احترام الخصوصية

### 8. إعدادات المنصة | Platform Settings
- **إعدادات الهوية** - الدومينات والعلامات التجارية
- **التعريب واللغة** - اللغة الافتراضية، RTL/LTR
- **الميزات العامة** - Feature Flags عالمية
- **الصيانة** - وضع الصيانة، إدارة الخلفية

## التطوير / Development

جميع عمليات API معرّفة في مواصفات OpenAPI (20 مسار، 30 عملية) والشاشات موثقة في SCREENS_CATALOG (20 شاشة) وإعدادات وقت التشغيل مدارة من خلال RUNTIME_VARS_CATALOG (35 متغير) والتتبع يضمن الربط الصحيح بين الواجهة والخلفية (30 تتبع).

All API operations are defined in OpenAPI specifications (20 paths, 30 operations), screens documented in SCREENS_CATALOG (20 screens), runtime settings managed through RUNTIME_VARS_CATALOG (35 variables), and traceability ensures proper linking between frontend and backend (30 traces).

## الأمان والحوكمة / Security & Governance

- **الصلاحيات الإلزامية**: جميع العمليات تتطلب `platform_admin` أو أدوار متخصصة
- **Idempotency**: جميع العمليات المعدّلة تدعم Idempotency-Key
- **التدقيق**: جميع التغييرات مسجّلة في نظام التدقيق
- **الحماية**: المتغيرات الحساسة محمية بدور خاص + Step-Up
- **التطابق**: مراقبة مستمرة لتطابق SSoT عبر جميع الأسطح
