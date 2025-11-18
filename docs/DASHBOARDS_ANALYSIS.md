# تحليل شامل للوحات التحكم — BThwani Platform

**تاريخ التحليل:** 2025-01-XX  
**المصدر:** تحليل ملفات Unified_Admin_Dashboard_Final_Package_v1 و BCCX_Portable_C4Model_v1.0  
**الحالة:** مرجعي — للاستخدام لمرة واحدة فقط

---

## 1. ملخص تنفيذي

هذا المستند يجمع ويصنف جميع لوحات التحكم المقترحة من الملفات المرفقة، مع ربطها بالخدمات والكود الموجود في المنصة. الهدف هو إنشاء مرجع شامل لأسماء ووصف لوحات التحكم قبل البدء في التصميم والتنفيذ.

---

## 2. لوحات التحكم الرئيسية (Core Dashboards)

### 2.1 DASH-ADMIN — لوحة الإدارة العامة
**الكود:** `DASH-ADMIN-00`  
**الوصف:** لوحة حوكمة مركزية لإدارة القرارات، SSoT Registry، VAR Catalog، Artifacts، Change Requests، Gates & Quality  
**الخدمات المرتبطة:** جميع الخدمات  
**الحالة في الكود:** موجود في `docs/explainar/dashboards/dash-admin.md`  
**التبويبات الرئيسية:**
- SSoT Registry
- Decisions & ADR
- Change Requests (CRs)
- VAR Catalog
- Artifacts Store
- Chat Registry
- Gates & Quality
- Releases & Tags
- Policies & Templates
- Legal Hold & Retention
- Audit Log
- Admin Ops

---

### 2.2 DASH-OPS — لوحة العمليات والإرسال
**الكود:** `DASH-OPS-00`  
**الوصف:** إدارة الإرسال اللحظي، الأسطول، المناطق، SLA، الحوادث، PoD، COD  
**الخدمات المرتبطة:** DSH, AMN, SND  
**الحالة في الكود:** موجود في `docs/SERVICES_MATRIX.md`  
**التبويبات الرئيسية:**
- Live Operations (Live Map, Orders Feed, SLA Monitors, Incidents)
- Dispatch (Queues, Auto/Manual Assignment, Stacking Rules, Reassignment)
- Fleet (Captains Directory, Availability/Shifts, Ratings/Infractions)
- Areas & Coverage (Service Areas, Radius, Multistore, Dark-Store Profiles)
- Ops Messaging (Broadcast, Auto-Alerts, Quiet Hours Overrides)
- Ops Reports (SLA & Attempts, No-Show/Cancel, PoD Compliance, Zone Performance)

---

### 2.3 DASH-FIN — لوحة المالية والتسويات
**الكود:** `DASH-FIN-00`  
**الوصف:** Ledger موحّد، تسويات، دفعات بنكية، مطابقة، رسوم، COD، نزاعات  
**الخدمات المرتبطة:** WLT, DSH, ARB  
**الحالة في الكود:** موجود في `docs/SERVICES_MATRIX.md`  
**التبويبات الرئيسية:**
- Unified Ledger (Ledger Viewer, Journal Entries, Reconciliations, Audit Trail)
- Wallet & Transactions (Accounts, Top-ups/Refunds/Holds, Escrow, Limits & Thresholds)
- Pricing & Fees (Pricing Profiles, Fee Strategy, COD Rules, Taxes/Coupons)
- Settlements & Payouts (Vendor Settlements, Rider COD Caps/Float, Cycles/Schedules, Exceptions)
- Banks & Statements (Bank Payouts, Statements Import, Fees Reconciliation)
- Finance Reports (P&L, Aging/Exposure, Settlement KPIs, Refund/Chargeback)

---

### 2.4 DASH-SUPPORT — لوحة الدعم وCRM
**الكود:** `DASH-SUPPORT-00`  
**الوصف:** إدارة التذاكر، المحادثات، قاعدة المعرفة، التصعيد، الجودة  
**الخدمات المرتبطة:** DSH, AMN, ARB, ESF, MRF  
**الحالة في الكود:** موجود في `docs/SERVICES_MATRIX.md`  
**التبويبات الرئيسية:**
- Inbox (Conversations, Priority Queues, SLAs)
- Knowledge (Articles, Macros, Internal Notes)
- Cases & Escalations (Incident Tickets, Escalations, RCA & Actions)
- Quality (QA Scores, Coaching, Canned Responses)
- Reports (Response/Resolution, CSAT/NPS, Topic Trends)

---

### 2.5 DASH-MKT — لوحة التسويق
**الكود:** `DASH-MKT-00`  
**الوصف:** حملات، قنوات، أصول إبداعية، عروض، قسائم، تتبع، مسوقين ميدانيين  
**الخدمات المرتبطة:** KNZ, DSH  
**الحالة في الكود:** موجود في `docs/SERVICES_MATRIX.md`  
**التبويبات الرئيسية:**
- Campaigns (List, Budget/Pacing, Targeting)
- Channels (Push, SMS/WhatsApp, Social)
- Creative (Library, Variants/A-B, Approvals)
- Offers (Offers, Coupons, Eligibility Rules)
- Attribution & Metrics (Funnels, LTV/CAC, Channel Performance)
- Field Marketers (Activations, Payout Rules, Requests & Settlements)

---

### 2.6 DASH-HR — لوحة الموارد البشرية
**الكود:** `DASH-HR-00`  
**الوصف:** إدارة الموظفين، الحضور، الرواتب، الأداء، التقارير  
**الخدمات المرتبطة:** جميع الخدمات (داخلي)  
**الحالة في الكود:** غير موجود في الكود الحالي  
**التبويبات الرئيسية:**
- Directory & Grades (Staff Directory, Grades/Bands, Documents)
- Attendance (Shifts/Rosters, Attendance Rules, Exceptions)
- Payroll & Incentives (Salary Bands, Incentive Pools, Payroll Runs, Approvals)
- Performance & Discipline (Reviews, KPIs, Infractions)
- HR Reports (Payroll Audit, Headcount, Cost per Function)

---

### 2.7 DASH-OBS — لوحة المراقبة والموثوقية
**الكود:** `DASH-OBS-00`  
**الوصف:** صحة النظام، تنبيهات، تتبع، سجلات، CI/CD Governance  
**الخدمات المرتبطة:** جميع الخدمات  
**الحالة في الكود:** غير موجود في الكود الحالي  
**التبويبات الرئيسية:**
- System Health (Uptime, Error Budgets, Latency/Throughput)
- Alerts (Rules, On-Call Rota, Quiet Hours)
- Traces & Logs (Tracing, Logs, Anomaly Detection)
- CI/CD Governance (OPA Policies, Security Gates, SBOM/Signatures)

---

### 2.8 DASH-SEC — لوحة الأمن والامتثال
**الكود:** `DASH-SEC-00`  
**الوصف:** RBAC/ABAC، MFA، مفاتيح وأسرار، حماية البيانات، تدقيق أمني، امتثال  
**الخدمات المرتبطة:** WLT, ESF, MRF, ARB  
**الحالة في الكود:** موجود في `docs/SERVICES_MATRIX.md`  
**التبويبات الرئيسية:**
- Identity Security (RBAC/ABAC, 2FA/MFA, Keys & Secrets, IP Allowlists)
- Data Protection (PII Masking, Field Encryption, Retention Windows, DLP/EDR)
- Security Audit (IAM Audit, Webhook HMAC/Replay, Idempotency Audit, WAF/Rate Limits)
- Compliance (Policies, DPIA Records, Evidence Packs, Data Subject Requests)

---

### 2.9 DASH-DATA — لوحة البيانات والتحليلات
**الكود:** `DASH-DATA-00`  
**الوصف:** كيانات، مستودعات، استعلامات، تقارير، حوكمة البيانات  
**الخدمات المرتبطة:** جميع الخدمات  
**الحالة في الكود:** غير موجود في الكود الحالي  
**التبويبات الرئيسية:**
- Entities (Users, Vendors/Stores, Captains, Orders/Listings/Trips)
- Warehouses (DWH Catalog, Schemas & Lineage, Backups/Snapshots)
- Queries & Reports (Ad-hoc, Scheduled, Exports)
- Data Governance (Data Contracts, Quality Rules, PII Classification)

---

### 2.10 DASH-DEV — لوحة المطورين وAPI
**الكود:** `DASH-DEV-00`  
**الوصف:** مواصفات OpenAPI، مفاتيح API، بيئات اختبار، مراقبة الاستهلاك  
**الخدمات المرتبطة:** جميع الخدمات  
**الحالة في الكود:** غير موجود في الكود الحالي  
**التبويبات الرئيسية:**
- API Specs (OpenAPI Catalog, Changelogs, Breaking Changes)
- API Access (Keys, Rate Limits, Webhooks)
- Test Environments (Sandboxes, Test Data, Mock Servers)
- Consumption (Per-Client Usage, Error Rates, Deprecations)

---

### 2.11 DASH-FLEET — لوحة إدارة الأسطول
**الكود:** `DASH-FLEET-00`  
**الوصف:** إدارة الكباتن، التتبع، الأداء، المناوبات  
**الخدمات المرتبطة:** AMN, DSH  
**الحالة في الكود:** موجود في `docs/SERVICES_MATRIX.md`  
**التبويبات الرئيسية:**
- Captains Directory
- Availability/Shifts
- Ratings/Infractions
- Devices/Versions
- Performance Metrics

---

### 2.12 DASH-PARTNER — بوابة الشريك
**الكود:** `DASH-PARTNER-00`  
**الوصف:** لوحة ويب للشركاء/المتاجر لإدارة المتجر، الطلبات، التسويات، التسويق  
**الخدمات المرتبطة:** DSH, ARB  
**الحالة في الكود:** موجود في `docs/SERVICES_MATRIX.md`  
**التبويبات الرئيسية:**
- Overview
- Store Profile
- Menu/Items
- Orders
- Settlements
- Marketing/Offers
- Staff & Roles
- Support/Tickets

---

### 2.13 DASH-BI — لوحة ذكاء الأعمال
**الكود:** `DASH-BI-00`  
**الوصف:** تحليلات متقدمة، KPIs، تقارير تنفيذية  
**الخدمات المرتبطة:** جميع الخدمات  
**الحالة في الكود:** موجود في `docs/SERVICES_MATRIX.md`  
**التبويبات الرئيسية:**
- Executive Snapshot
- Service-wise Dashboards
- Financial KPIs
- Security & Privacy Scorecards

---

### 2.14 DASH-SSOT — لوحة SSoT Viewer
**الكود:** `DASH-SSOT-00`  
**الوصف:** عرض ومراجعة SSoT Registry، Decisions، Artifacts  
**الخدمات المرتبطة:** جميع الخدمات  
**الحالة في الكود:** موجود في `docs/SERVICES_MATRIX.md`  
**التبويبات الرئيسية:**
- SSoT Registry
- Decisions & ADR
- Artifacts Manifest
- Chat Registry

---

## 3. لوحات التحكم الإضافية (Additional Dashboards)

### 3.1 DASH-WEB/CMS — لوحة الويب والمحتوى
**الكود:** `DASH-WEB-00`  
**الوصف:** صفحات الهبوط، SEO، CDN، تحليلات الويب  
**التبويبات الرئيسية:**
- Landing Pages
- App Links
- Footer/Legal
- SEO Sitemaps/Robots
- CDN & Caching (Rules, Purge, Image Optimization)
- Analytics (Web Analytics, Consent/Cookies)

---

### 3.2 DASH-COMMS — لوحة القنوات والاتصالات
**الكود:** `DASH-COMMS-00`  
**الوصف:** إدارة قوالب الإشعارات، سياسات القنوات، التوجيه  
**التبويبات الرئيسية:**
- Push Templates
- SMS/WhatsApp Policies
- Email Senders
- Voice/WebRTC (in-app)
- Routing & Priority
- Dedup Windows

---

### 3.3 DASH-INTG — لوحة المزوّدات والتكاملات
**الكود:** `DASH-INTG-00`  
**الوصف:** إدارة مزوّدي الدفع، الرسائل، الخرائط، Webhooks  
**التبويبات الرئيسية:**
- Payment/Wallet Providers
- Messaging Providers
- Maps/Geo
- Identity/SSO
- Webhooks Directory
- Schedulers/Jobs

---

### 3.4 DASH-IAM/SSO — لوحة الهوية المؤسسية
**الكود:** `DASH-IAM-00`  
**الوصف:** SSO/IdP، SCIM، سياسات كلمات المرور، إدارة الأجهزة  
**التبويبات الرئيسية:**
- SSO/IdP
- SCIM/Directory Sync
- Password Policies
- Session Policies
- Device Management

---

### 3.5 DASH-INFRA/RELEASE — لوحة البنية والإصدارات
**الكود:** `DASH-INFRA-00`  
**الوصف:** البيئات، النشر، إدارة الإصدارات، النوافذ الصيانة، التكلفة  
**التبويبات الرئيسية:**
- Environments
- Deployments
- Release Management
- Maintenance Windows
- Cost/Usage (Infra)

---

### 3.6 DASH-DR/BCP — لوحة النسخ والطوارئ
**الكود:** `DASH-DR-00`  
**الوصف:** خطط النسخ الاحتياطي، اختبارات الاستعادة، Runbooks، DR Regions  
**التبويبات الرئيسية:**
- Backup Plans
- Restore Drills
- Runbooks
- DR Regions/Failover
- RPO/RTO

---

### 3.7 DASH-EXP/FF — لوحة التجارب والميزات
**الكود:** `DASH-EXP-00`  
**الوصف:** Feature Flags، التجارب، خطط النشر، Kill-Switches  
**التبويبات الرئيسية:**
- Feature Flags
- Experiments
- Rollout Plans
- Kill-Switches

---

### 3.8 DASH-RISK/DISPUTES — لوحة المخاطر والنزاعات
**الكود:** `DASH-RISK-00`  
**الوصف:** إشارات الاحتيال، قواعد المخاطر، النزاعات، Chargebacks  
**التبويبات الرئيسية:**
- Fraud Signals
- Risk Rules
- Disputes/Chargebacks
- Case Review
- Sanctions/Blocklists

---

### 3.9 DASH-LEGAL/TAX — لوحة القانونية والضرائب
**الكود:** `DASH-LEGAL-00`  
**الوصف:** السياسات، الشروط، ملفات الضرائب، قواعد الفوترة  
**التبويبات الرئيسية:**
- Policies & Notices
- Terms/Privacy
- Tax Profiles
- Invoicing Rules
- Localization Rules

---

### 3.10 DASH-QA/GATES — لوحة الجودة والحواجز
**الكود:** `DASH-QA-00`  
**الوصف:** تغطية Parity/Trace، Security Gates، Readiness، Orphans & Gaps  
**التبويبات الرئيسية:**
- Parity Coverage
- Trace Coverage
- Security Gates
- Readiness PASS/FAIL
- Orphans & Gaps

---

### 3.11 DASH-CATALOGS — لوحة القوائم المرجعية
**الكود:** `DASH-CATALOGS-00`  
**الوصف:** الفئات، المهارات، القوائم الحساسة، المرادفات  
**التبويبات الرئيسية:**
- Categories/Subcategories
- Skills (KWD)
- Sensitive Catalog
- Synonyms/Stopwords
- SEO Indexable Lists

---

## 4. لوحات الخدمات (Service Consoles)

كل خدمة لها لوحة تحكم خاصة بنفس الهيكل الموحّد:

### 4.1 SRV-DSH Console — التسوّق والتوصيل
**الكود:** `SRV-DSH-01`  
**التبويبات القياسية:**
- Overview (KPIs، حالات، أخطاء)
- Config (سياسات الخدمة، الجداول الزمنية، النطاق)
- Catalog (فئات/بنود الخدمة)
- Policies (قواعد التسعير/الرسوم/القيود)
- Runtime Vars (VAR_* مع أولوية النطاق)
- Integrations (مزوّدات خاصة بالخدمة)
- Ops (طوابير، حالات، استثناءات)
- Evidence (PoD/صور/أكواد تسليم)
- Finance (تسويات، رسوم)
- Reports (تقارير تشغيلية)
- Audit (سجلات، قرارات)

**التبويبات الخاصة:**
- Merchants/Stores
- Menus/Items
- Pricing Profiles
- Fee Strategy
- Attempts/Stacking Rules
- PoD Settings (RBAC/TTL/Masking)
- Notifications (accepted/arrived)
- COD Caps & Float Rules
- Multistore & Radius
- Dark-Store WMS-Lite (Flag)

---

### 4.2 SRV-KNZ Console — السوق
**الكود:** `SRV-KNZ-01`  
**التبويبات الخاصة:**
- Categories/Subcategories
- Listing Limits by Level
- Media Limits & Moderation
- Sensitive Categories View-Only
- Fees (percent/flat)
- Escrow Bridge Settings
- Delivery Proof & Code Length
- SEO Indexability

---

### 4.3 SRV-AMN Console — تاكسي آمن
**الكود:** `SRV-AMN-01`  
**التبويبات الخاصة:**
- Zones Priority: Zone > City > Region > Global
- Pricing Defaults & Night Uplift
- Negotiation Window
- Safety Profiles (female captains, mahram option)
- SOS & Contacts
- Waiting/Cancel Fees
- Payment Modes (cash+wallet)

---

### 4.4 SRV-KWD Console — كوادر
**الكود:** `SRV-KWD-01`  
**التبويبات الخاصة:**
- Entity Types (job/poster)
- Fields & Attachments
- Ranking Weights (Sponsored/Freshness/Proximity/Text)
- Admin Approval Flow
- Reports & Retention
- Messaging Internal-Only

---

### 4.5 SRV-SND Console — سند
**الكود:** `SRV-SND-01`  
**التبويبات الخاصة:**
- Standard vs Specialized Requests
- Pricing Modes & Review Flow
- No Free-Cancel Window
- Closure Proof (6-digit code + recipient name)
- Instant Delivery Bridge to DSH (toggle)
- Assignment Console

---

### 4.6 SRV-MRF Console — مفقودات
**الكود:** `SRV-MRF-01`  
**التبويبات الخاصة:**
- Claim Intake
- Matching & Radius
- Evidence & PoD
- Dispute Handling
- Retention Rules

---

### 4.7 SRV-ESF Console — اسعِفني
**الكود:** `SRV-ESF-01`  
**التبويبات الخاصة:**
- ABO/Rh Strict Matching
- Donor Availability & Cooldown
- Radius by City
- Push-Only Notifications, Quiet Hours
- Chat Field-Level Encryption
- SLA Match Minutes

---

### 4.8 SRV-ARB Console — الحجز/الضمان
**الكود:** `SRV-ARB-01`  
**التبويبات الخاصة:**
- Escrow Windows & Release Days
- Deposits & No-Show Policy
- Scheduling & Reschedule
- Dispute/ARB Rules
- Sensitive Categories Disabled (if applicable)

---

### 4.9 SRV-WLT Console — المحفظة/المدفوعات
**الكود:** `SRV-WLT-01`  
**التبويبات الخاصة:**
- Wallet=Ledger Rules
- Providers (primary kuraimi_epay)
- Webhook HMAC + Replay Window
- Idempotency Policies
- Dual-Sign Bank Payout
- Limits & KYC Thresholds
- Settlement Schedules

---

## 5. لوحات التطبيقات (App Consoles)

### 5.1 APP-USER Console
**الوصف:** إعدادات واجهة المستخدم، التجارب، الإشعارات، التغذية الراجعة  
**التبويبات:**
- Feature Toggles
- UI Config
- Notifications
- Experiments
- Feedback

---

### 5.2 APP-PARTNER Console
**الوصف:** Onboarding، Inventory، Orders/Settlements، Staff/Devices، Promotions  
**التبويبات:**
- Onboarding
- Catalog/Inventory
- Orders & Settlements
- Staff & Devices
- Promotions

---

### 5.3 APP-CAPTAIN Console
**الوصف:** Onboarding/KYC، Shifts/Availability، Device/Version، Earnings/COD، Incidents  
**التبويبات:**
- Onboarding/KYC
- Shifts/Availability
- Device/Version
- Earnings & COD
- Incidents

---

### 5.4 APP-MARKETER Console
**الوصف:** Leads/Prospects، Activations، Payouts، Materials، Requests  
**التبويبات:**
- Leads/Prospects
- Activations
- Payouts
- Materials
- Requests

---

## 6. لوحات متخصصة إضافية

### 6.1 Cockpit التنفيذي
**الكود:** `DASH-COCKPIT-00`  
**الوصف:** KPI تنفيذية، Gate A، صحة الأنظمة، قرارات بانتظار توقيع، مخاطر  
**التبويبات:**
- لمحة (KPI، Gate A، صحة الأنظمة)
- القرارات (قرارات بانتظار توقيع، أثرها)
- المخاطر (سجل المخاطر والتنبيهات)

---

### 6.2 مركز الأعمال الموحَّد
**الكود:** `DASH-BUSINESS-00`  
**الوصف:** عمليات، مالية، نزاعات، CRM، شركاء، تسويق  
**التبويبات:**
- العمليات (طلبات حيّة، إسناد، SLAs، إلغاء مضبوط)
- المالية (Ledger، فواتير، تسويات، صرف بتوقيعين)
- النزاعات (Cases، Escrow، No-Show، قرارات)
- CRM (تذاكر، قوالب، تصعيد، ربط بالسجلات)
- الشركاء (متاجر، مزوّدون، عقود، امتثال)
- التسويق (حملات، قسائم، ROAS، ثيمات ومحتوى)

---

### 6.3 Universal Record — السجل الموحَّد
**الكود:** `DASH-UNIVERSAL-00`  
**الوصف:** بحث برمز المستخدم/الهويّة/الطلب/التذكرة، عرض موحّد للكيانات  
**التبويبات:**
- Overview
- Attributes
- Ledger/Transactions
- Relations
- Files
- History/Audit
- Risks/Policies

---

## 7. ملاحظات مهمة

1. **الحالة الحالية:** معظم اللوحات في حالة DRAFT ولم يتم تنفيذها بعد
2. **الربط بالكود:** بعض اللوحات موجودة في الكود كمراجع فقط (DASH-ADMIN, DASH-OPS, DASH-FIN, DASH-SUPPORT, DASH-MKT, DASH-FLEET, DASH-PARTNER, DASH-BI, DASH-SSOT, DASH-SEC)
3. **اللوحات المفقودة في الكود:** DASH-HR, DASH-OBS, DASH-DATA, DASH-DEV, DASH-WEB, DASH-COMMS, DASH-INTG, DASH-IAM, DASH-INFRA, DASH-DR, DASH-EXP, DASH-RISK, DASH-LEGAL, DASH-QA, DASH-CATALOGS
4. **لوحات الخدمات:** كل خدمة تحتاج لوحة Console خاصة بها بنفس الهيكل الموحّد
5. **لوحات التطبيقات:** APP-USER, APP-PARTNER, APP-CAPTAIN, APP-MARKETER تحتاج تصميم منفصل

---

## 8. التوصيات

1. البدء باللوحات الأساسية: DASH-ADMIN, DASH-OPS, DASH-FIN, DASH-SUPPORT
2. إنشاء قالب موحّد للوحات الخدمات (Service Consoles)
3. تصميم Universal Record كأداة بحث وفحص موحّدة
4. تطوير Cockpit التنفيذي كواجهة رئيسية للمدراء
5. ربط جميع اللوحات بنظام SSoT وVAR Catalog

---

**ملاحظة:** هذا المستند للاستخدام لمرة واحدة فقط كمرجع أثناء التصميم والتنفيذ. بعد الانتهاء، يجب حذف أي إشارات إلى الملفات المرفقة من الكود.

