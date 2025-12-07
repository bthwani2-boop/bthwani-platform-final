# لوحة التقنية والتجربة / Technology & Experience Dashboard

## الوصف / Description

لوحة شاملة للتقنية والتجربة تجمع بين مراقبة الصحة التقنية، إدارة النشر والتكامل، إدارة المحتوى والشاشات، وإدارة التجارب والميزات.

Comprehensive technology and user experience dashboard combining technical health monitoring, deployment management, content administration, and feature experimentation.

## الملفات / Files

- `HUB_DASH_TECH_XP_OpenAPI.yaml` - مواصفات API (16 مسار، 23 عملية، 25 مخطط)
- `HUB_DASH_TECH_XP_SCREENS_CATALOG.csv` - كتالوج الشاشات (18 شاشة، شاملة للتقنية والتجربة)
- `HUB_DASH_TECH_XP_TRACEABILITY.csv` - مصفوفة التتبع (23 تتبع، ربط كامل)
- `HUB_DASH_TECH_XP_RUNTIME_VARS_CATALOG.json` - إعدادات وقت التشغيل (40 متغير، إعدادات التقنية والتجربة)

## الخدمات / Services

GLOBAL, TECH, CONTENT, EXPERIMENTS, MONITORING, DEPLOYMENT

## العلامات / Tags

DASH-TECH-XP

## الهيكل / Architecture

هذه اللوحة هي المركز التقني لمنصة بثواني، توفر مراقبة شاملة للصحة التقنية وإدارة التجارب والمحتوى من منظور التقنية والمستخدم.

This dashboard is the technical hub for the BThwani Platform, providing comprehensive technical health monitoring and user experience management from technical and user perspectives.

## التبويبات الرئيسية / Main Tabs

### 1. الصحة التقنية | Tech Health
- **نظرة عامة على الصحة التقنية** - حالة عامة، مؤشرات الأداء، الحوادث النشطة
- **صحة الخدمات التقنية** - مراقبة فنية مفصلة للخدمات (Latency, Error Rate, Uptime)

### 2. النشر والتكامل | CI/CD & Deployments
- **تاريخ النشر** - آخر عمليات النشر والبناء لكل خدمة
- **حالة CI/CD** - خطوط الأنابيب والحالة العامة للتكامل المستمر
- **تشغيل النشر** - إمكانية تشغيل عمليات النشر يدوياً

### 3. السجلات والأخطاء | Logs & Errors
- **سجلات الأخطاء** - تدفق الأخطاء الهامة والحوادث
- **البحث في السجلات** - إمكانية البحث والتصفية المتقدمة
- **كتم التنبيهات** - إمكانية كتم تنبيهات الأخطاء المعروفة

### 4. إدارة الصفحات والمحتوى | Pages & Content
- **محتوى الصفحات** - إدارة محتوى موقع bthwani.com
- **محتوى شاشات التطبيق** - إدارة النصوص والمحتوى في التطبيقات
- **دعم التعدد اللغوي** - إدارة المحتوى بالعربية والإنجليزية

### 5. تجربة المستخدم والتجارب | UX Features & Experiments
- **إدارة Feature Flags** - تفعيل/تعطيل الميزات وتحديد نسب الطرح
- **إدارة تجارب A/B** - إنشاء ومراقبة تجارب المستخدم
- **تحليلات التجارب** - مؤشرات الأداء وتحديد الفائز

### 6. مساحة المطورين | Dev Workspace
- **الموارد التقنية** - روابط المستودعات والتوثيق
- **اختصارات سريعة** - روابط مهمة للمطورين والأدوات

## التطوير / Development

جميع عمليات API معرّفة في مواصفات OpenAPI (16 مسار، 23 عملية) والشاشات موثقة في SCREENS_CATALOG (18 شاشة) وإعدادات وقت التشغيل مدارة من خلال RUNTIME_VARS_CATALOG (40 متغير) والتتبع يضمن الربط الصحيح بين الواجهة والخلفية (23 تتبع).

All API operations are defined in OpenAPI specifications (52 paths, 56 operations), screens documented in SCREENS_CATALOG (18 screens), runtime settings managed through RUNTIME_VARS_CATALOG (28 variables), and traceability ensures proper linking between frontend and backend (56 traces).

## الأمان والحوكمة / Security & Governance

- **الصلاحيات المختلفة**: أدوار متخصصة لكل منطقة (tech_viewer, content_admin, experiment_admin, developer)
- **Idempotency**: جميع العمليات المعدّلة تدعم Idempotency-Key
- **التسجيل**: جميع التغييرات مسجّلة في نظام التدقيق التقني
- **الحماية**: حماية المحتوى الحساس والتجارب النشطة
- **التطابق**: مراقبة مستمرة لصحة النظام التقني
