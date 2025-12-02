# Operations Dashboard / لوحة العمليات

## Description / الوصف

Live dispatch, fleet, areas, and SLA management. Comprehensive operations control center for delivery, transportation, and specialized services.

إدارة التوزيع المباشر، الأسطول، المناطق، وإدارة اتفاقيات مستوى الخدمة. مركز تحكم شامل للعمليات للتوصيل والنقل والخدمات المتخصصة.

## Files / الملفات

- `HUB_DASH_OPS_OpenAPI.yaml` - API specifications (10 endpoints, 35 schemas)
- `HUB_DASH_OPS_SCREENS_CATALOG.csv` - Screen definitions (18 screens, comprehensive coverage)
- `HUB_DASH_OPS_TRACEABILITY.csv` - Traceability matrix (55 traces, complete linking)
- `HUB_DASH_OPS_RUNTIME_VARS_CATALOG.json` - Runtime variables (33 variables across services)

## Services / الخدمات

DSH (Delivery & Shopping), AMN (Safe Transport), SND (Specialized Services)

## Tags / العلامات

DASH-OPS

## Screen Coverage / تغطية الشاشات

### Core Operations / العمليات الأساسية (7 شاشات)
- **DASH_OPS_DLS_AUDIT_LOGS** - سجلات تدقيق العمليات
- **DASH_OPS_DLS_DISPUTES** - إدارة النزاعات النشطة
- **DASH_OPS_DLS_ORDERS** - إدارة الطلبات المباشرة
- **DASH_OPS_DLS_PARTNERS_ONBOARDING** - تسجيل ومراجعة الشركاء
- **DASH_OPS_DLS_SLA_BREACHES** - مراقبة انتهاكات SLA
- **DASH_OPS_DLS_INBOUND_MESSAGES** - معالجة الرسائل الواردة
- **DASH_OPS_DLS_SLOTS** - إدارة فتحات المستودعات

### Management & Monitoring / الإدارة والمراقبة (8 شاشات)
- **DASH_OPS_OVERVIEW** - نظرة عامة شاملة
- **DASH_OPS_SETTINGS** - إدارة متغيرات العمليات
- **DASH_OPS_REPORTS** - إنشاء وإدارة التقارير
- **DASH_OPS_ALERTS** - مراقبة التنبيهات
- **DASH_OPS_MONITORING** - مراقبة النظام والخدمات
- **DASH_OPS_PERFORMANCE** - تحليل وتحسين الأداء
- **DASH_OPS_BACKUP** - إدارة النسخ الاحتياطية
- **DASH_OPS_LOGS** - مراجعة سجلات النظام

### Specialized Services / الخدمات المتخصصة (3 شاشات)
- **DASH_OPS_AMN_RIDES** - رحلات النقل الآمن
- **DASH_OPS_SND_REQUESTS** - طلبات الخدمات المتخصصة
- **DASH_OPS_HEATMAP** - الخريطة الحرارية للعمليات

## Key Features / المميزات الرئيسية

### Real-time Operations / العمليات المباشرة
- Live order tracking and dispatch
- Real-time fleet management
- SLA monitoring and breach alerts
- Partner communication management

### Analytics & Reporting / التحليلات والتقارير
- Performance metrics and KPIs
- Operational reports and analytics
- Heatmap visualization
- System health monitoring

### Partner Management / إدارة الشركاء
- Partner onboarding and approval
- Partner notifications and communication
- Dispute resolution management
- Partner performance tracking

## Architecture / الهيكل

This dashboard is part of the BThwani Platform's comprehensive dashboard system, providing dedicated functionality for live dispatch, fleet, areas, and SLA management with complete traceability and comprehensive monitoring capabilities.

هذه اللوحة جزء من نظام لوحات التحكم الشامل في منصة بثواني، وتوفر وظائف مخصصة لإدارة التوزيع المباشر والأسطول والمناطق واتفاقيات مستوى الخدمة مع تتبع كامل وإمكانيات مراقبة شاملة.

## Development / التطوير

### API Integration / تكامل API
- All API operations are defined in the OpenAPI specification (10 specialized endpoints)
- Complete RBAC and security guard implementation
- Comprehensive error handling and validation

### UI/UX Implementation / تنفيذ الواجهة
- Screen flows are documented in SCREENS_CATALOG (17 comprehensive screens)
- Runtime configuration is managed through RUNTIME_VARS_CATALOG (33 variables)
- Complete traceability ensures proper linking between UI and backend operations (50+ traces)

### Quality Assurance / ضمان الجودة
- 100% API coverage with UI screens
- Complete traceability matrix
- Comprehensive runtime variable management
- Full RBAC integration

جميع عمليات API معرّفة في مواصفات OpenAPI (10 مسارات متخصصة) والشاشات موثقة في SCREENS_CATALOG (17 شاشة شاملة) وإعدادات وقت التشغيل مدارة من خلال RUNTIME_VARS_CATALOG (33 متغير) والتتبع يضمن الربط الصحيح بين الواجهة والخلفية (50+ تتبع).
