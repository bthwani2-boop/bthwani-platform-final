# Service Consoles / لوحات الخدمات

## Description / الوصف

Unified service consoles for all services (DSH, KNZ, AMN, KWD, SND, MRF, ESF, ARB, WLT). This dashboard provides dedicated admin interfaces for managing each service's configuration, policies, runtime variables, and operations.

لوحات تحكم موحّدة لجميع خدمات المنصة (DSH, KNZ, AMN, KWD, SND, MRF, ESF, ARB, WLT). توفر هذه اللوحة واجهات إدارية مخصصة لإدارة إعدادات كل خدمة وسياساتها ومتغيرات وقت التشغيل وعملياتها.

## Files / الملفات

- `HUB_DASH_SERVICES_OpenAPI.yaml` - API specifications (41 endpoints, 40+ schemas, complete service management)
- `HUB_DASH_SERVICES_SCREENS_CATALOG.csv` - Screen definitions (41 screens, comprehensive service management)
- `HUB_DASH_SERVICES_TRACEABILITY.csv` - Traceability matrix (56 traces, complete service operations linking)
- `HUB_DASH_SERVICES_RUNTIME_VARS_CATALOG.json` - Runtime configuration (12 variables, service behavior control)

## Services / الخدمات

DSH, KNZ, AMN, KWD, SND, MRF, ESF, ARB, WLT

## Tags / العلامات

DASH-AMN, DASH-ARB, DASH-ESF, DASH-KNZ, DASH-KWD, DASH-MRF, DASH-SND, DASH-WLT

## Architecture / الهيكل

This dashboard is part of the BThwani Platform's comprehensive dashboard system, providing unified service consoles for all platform services. Each service has dedicated screens for overview, configuration, policies, runtime variables, and operations management.

هذه اللوحة جزء من نظام لوحات التحكم الشامل في منصة بثواني، وتوفر لوحات تحكم موحّدة لجميع خدمات المنصة. كل خدمة لديها شاشات مخصصة للنظرة العامة والإعدادات والسياسات ومتغيرات وقت التشغيل وإدارة العمليات.

## Key Screens / الشاشات الرئيسية

### DSH Service / خدمة التسوّق والتوصيل
- **DASH_SRV_DSH_OVERVIEW** - نظرة عامة مع KPIs وحالات وأخطاء
- **DASH_SRV_DSH_CONFIG** - إعدادات خدمة DSH (سياسات، جداول زمنية، نطاق)
- **DASH_SRV_DSH_CATALOG** - فئات وبنود الخدمة
- **DASH_SRV_DSH_POLICIES** - قواعد التسعير والرسوم والقيود
- **DASH_SRV_DSH_RUNTIME_VARS** - متغيرات وقت التشغيل (VAR_* مع أولوية النطاق)
- **DASH_SRV_DSH_MERCHANTS** - إدارة المتاجر والشركاء
- **DASH_SRV_DSH_OPS** - عمليات وطوابير وحالات واستثناءات
- **DASH_SRV_DSH_FINANCE** - التسويات والرسوم المالية

### KNZ Service / خدمة السوق
- **DASH_SRV_KNZ_OVERVIEW** - نظرة عامة مع KPIs وحالات
- **DASH_SRV_KNZ_CATEGORIES** - إدارة الفئات والتصنيفات
- **DASH_SRV_KNZ_FEES** - إدارة الرسوم والعمولات (نسبة/ثابتة)
- **DASH_SRV_KNZ_MODERATION** - إدارة الإشراف وتقارير الاعتداءات

### AMN Service / خدمة تاكسي آمن
- **DASH_SRV_AMN_OVERVIEW** - نظرة عامة مع KPIs وحالات
- **DASH_SRV_AMN_ZONES** - إدارة النطاقات والأولويات (Zone > City > Region > Global)
- **DASH_SRV_AMN_PRICING** - إعدادات التسعير والرسوم الليلية
- **DASH_SRV_AMN_SAFETY** - ملفات الأمان والسلامة (سائقات إناث، خيار محرم)

### KWD Service / خدمة كوادر
- **DASH_SRV_KWD_OVERVIEW** - نظرة عامة مع KPIs وحالات
- **DASH_SRV_KWD_ENTITIES** - إدارة أنواع الكيانات
- **DASH_SRV_KWD_RANKING** - إعدادات الترتيب والأوزان (ممول/جديد/قرب/نص)
- **DASH_SRV_KWD_APPROVAL** - سير عمل الموافقة الإدارية

### SND Service / خدمة سند
- **DASH_SRV_SND_OVERVIEW** - نظرة عامة مع KPIs وحالات
- **DASH_SRV_SND_REQUESTS** - إدارة أنواع الطلبات
- **DASH_SRV_SND_PRICING** - أنماط التسعير وسير العمل
- **DASH_SRV_SND_ASSIGNMENT** - لوحة الإسناد

### MRF Service / خدمة مفقودات
- **DASH_SRV_MRF_OVERVIEW** - نظرة عامة مع KPIs وحالات
- **DASH_SRV_MRF_CLAIMS** - إدارة المطالبات
- **DASH_SRV_MRF_MATCHING** - إعدادات المطابقة والنطاق
- **DASH_SRV_MRF_EVIDENCE** - إدارة الأدلة وإثبات الاستلام

### ESF Service / خدمة اسعِفني
- **DASH_SRV_ESF_OVERVIEW** - نظرة عامة مع KPIs وحالات
- **DASH_SRV_ESF_MATCHING** - إعدادات المطابقة الصارمة ABO/Rh
- **DASH_SRV_ESF_DONORS** - إدارة المتبرعين والتوفر
- **DASH_SRV_ESF_NOTIFICATIONS** - إعدادات الإشعارات وساعات الهدوء

### ARB Service / خدمة العربون
- **DASH_SRV_ARB_OVERVIEW** - نظرة عامة مع KPIs وحالات
- **DASH_SRV_ARB_ESCROW** - إعدادات الضمان ونوافذ الإفراج
- **DASH_SRV_ARB_DEPOSITS** - إدارة الودائع وسياسة عدم الحضور
- **DASH_SRV_ARB_SCHEDULING** - إعدادات الجدولة وإعادة الجدولة

### WLT Service / خدمة المحفظة
- **DASH_SRV_WLT_OVERVIEW** - نظرة عامة مع KPIs وحالات
- **DASH_SRV_WLT_PROVIDERS** - إدارة مزودي الدفع
- **DASH_SRV_WLT_WEBHOOKS** - إعدادات Webhook وHMAC
- **DASH_SRV_WLT_LIMITS** - الحدود وعتبات KYC
- **DASH_SRV_WLT_SETTLEMENTS** - جداول التسويات

## Development / التطوير

- All API operations are defined in the OpenAPI specification (41 endpoints, 40+ schemas)
- Screen flows are documented in the SCREENS_CATALOG (41 screens)
- Runtime configuration is managed through RUNTIME_VARS_CATALOG (12 variables)
- Traceability ensures proper linking between UI and backend operations (56 traces)

جميع عمليات API معرّفة في مواصفات OpenAPI (41 endpoint، 40+ schema) والشاشات موثقة في SCREENS_CATALOG (41 شاشة) وإعدادات وقت التشغيل مدارة من خلال RUNTIME_VARS_CATALOG (12 متغير) والتتبع يضمن الربط الصحيح بين الواجهة والخلفية (56 تتبع).

## Service Management Features / ميزات إدارة الخدمات

### Standard Tabs / التبويبات القياسية (لكل خدمة)
- **Overview** - KPIs, حالات, أخطاء
- **Config** - سياسات الخدمة, الجداول الزمنية, النطاق
- **Catalog** - فئات/بنود الخدمة
- **Policies** - قواعد التسعير/الرسوم/القيود
- **Runtime Vars** - VAR_* مع أولوية النطاق
- **Integrations** - مزوّدات خاصة بالخدمة
- **Ops** - طوابير, حالات, استثناءات
- **Finance** - تسويات, رسوم
- **Reports** - تقارير تشغيلية
- **Audit** - سجلات, قرارات

### Service-Specific Features / ميزات خاصة بكل خدمة

#### DSH
- Merchants/Stores management
- Menus/Items management
- Pricing Profiles
- Fee Strategy
- PoD Settings (RBAC/TTL/Masking)

#### KNZ
- Categories/Subcategories
- Listing Limits by Level
- Media Limits & Moderation
- Fees (percent/flat)
- Escrow Bridge Settings

#### AMN
- Zones Priority (Zone > City > Region > Global)
- Pricing Defaults & Night Uplift
- Safety Profiles (female captains, mahram option)
- SOS & Contacts

#### KWD
- Entity Types (job/poster)
- Ranking Weights (Sponsored/Freshness/Proximity/Text)
- Admin Approval Flow

#### SND
- Standard vs Specialized Requests
- Pricing Modes & Review Flow
- Assignment Console

#### MRF
- Claim Intake
- Matching & Radius
- Evidence & PoD

#### ESF
- ABO/Rh Strict Matching
- Donor Availability & Cooldown
- Push-Only Notifications, Quiet Hours

#### ARB
- Escrow Windows & Release Days
- Deposits & No-Show Policy
- Scheduling & Reschedule

#### WLT
- Wallet=Ledger Rules
- Providers (primary kuraimi_epay)
- Webhook HMAC + Replay Window
- Dual-Sign Bank Payout
- Limits & KYC Thresholds

## Security & Guards / الأمان والحماية

- **RBAC**: Role-based access control (service_admin role required)
- **Step-Up**: Required for critical operations (config updates, policy changes)
- **Idempotency-Key**: Required on all mutating operations
- **Audit Logging**: All admin actions logged with full context
- **Privacy**: PII masking in exports and reports

## Runtime Variables / متغيرات وقت التشغيل

- `VAR_SVC_*_ENABLED` - Service enable/disable flags for all services
- `VAR_SERVICES_CONSOLE_REFRESH_INTERVAL` - Dashboard refresh interval
- `VAR_SERVICES_ADMIN_STEP_UP_REQUIRED` - Step-Up requirement flag
- `VAR_SERVICES_AUDIT_RETENTION_DAYS` - Audit log retention period

All runtime variables are documented in `HUB_DASH_SERVICES_RUNTIME_VARS_CATALOG.json`.

