# DASH_ADMIN

> This documentation was automatically migrated from dashboards/ folder
> Source: dashboards/HUB_DASH_ADMIN_README.md
> Migration Date: 2025-12-02

---

# Admin Dashboard / لوحة الإدارة
# HUB_DASH_ADMIN

## Description / الوصف

Comprehensive administrative dashboard providing platform-wide configuration, user management, service administration, audit trails, guards registry, SSOT viewer, and runtime variables management.

لوحة إدارة شاملة توفر إعدادات المنصة على نطاق واسع وإدارة المستخدمين وإدارة الخدمات ومسارات التدقيق وسجل الحراس وعارض SSOT وإدارة متغيرات وقت التشغيل.

## Files / الملفات

- `HUB_DASH_ADMIN_OpenAPI.yaml` - API specifications (comprehensive admin operations)
- `HUB_DASH_ADMIN_SCREENS_CATALOG.csv` - Screen definitions (149 screens, comprehensive admin coverage)
- `HUB_DASH_ADMIN_TRACEABILITY.csv` - Traceability matrix (135 traces, complete admin operations linking)
- `HUB_DASH_ADMIN_RUNTIME_VARS_CATALOG.json` - Runtime variables (50 variables across services)

## Services / الخدمات

ALL, DSH, AMN, ARB, KNZ, KWD, MRF, ESF, SND, FIN, HR, WLT

## Tags / العلامات

DASH-ADMIN

## Key Screens / الشاشات الرئيسية

### Platform Overview / نظرة عامة على المنصة
- **admin.overview.dashboard** - Main platform dashboard
- **admin.params.finance** - Financial parameters management
- **admin.params.hr** - HR parameters management
- **admin.params.assets** - Assets parameters management

### System Administration / إدارة النظام
- **admin.audit.trail** - Comprehensive audit trail
- **admin.guards.registry** - Guards registry viewer
- **admin.ssot.viewer** - SSOT index viewer
- **admin.runtime.vars** - Runtime variables management

### User Management / إدارة المستخدمين
- **APP_USER_*** - All user application screens (addresses, auth, profile, etc.)
- **APP_USER_AMN_*** - AMN service user screens
- **APP_USER_ARB_*** - ARB service user screens
- **APP_USER_KNZ_*** - KNZ service user screens
- **APP_USER_KWD_*** - KWD service user screens
- **APP_USER_MRF_*** - MRF service user screens
- **APP_USER_ESF_*** - ESF service user screens
- **APP_USER_SND_*** - SND service user screens
- **APP_USER_WLT_*** - Wallet service user screens

### Field Operations / عمليات الميدان
- **field.partner.*** - Partner onboarding and management screens

### Dashboard Management / إدارة لوحات التحكم
- **DASH_MARKETING_*** - Marketing dashboard screens
- **DASH_SECURITY_*** - Security dashboard screens
- **ADMIN_CONFIG_*** - Admin configuration screens

## Development / التطوير

- All API operations are defined in the OpenAPI specification
- Screen flows are documented in the SCREENS_CATALOG (149 screens)
- Runtime configuration is managed through RUNTIME_VARS_CATALOG (50 variables)
- Traceability ensures proper linking between UI and backend operations (135 traces)

جميع عمليات API معرّفة في مواصفات OpenAPI والشاشات موثقة في SCREENS_CATALOG (149 شاشة) وإعدادات وقت التشغيل مدارة من خلال RUNTIME_VARS_CATALOG (50 متغير) والتتبع يضمن الربط الصحيح بين الواجهة والخلفية (135 تتبع).
