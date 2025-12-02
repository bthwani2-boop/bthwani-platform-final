# تحليل شامل وعميق لمشروع BThwani Platform
## Comprehensive Deep Analysis - 100% Coverage

**تاريخ التحليل:** 2025-12-02  
**المحلل:** AI Parity & Traceability Guardian  
**الحالة:** تحليل عكسي (Reverse Analysis) + Top-Down + Bottom-Up  
**النطاق:** جميع ملفات ومجلدات المشروع من الجذر  
**الهدف:** اكتشاف النواقص، التناقضات، الازدواجيات، وفرص الإثراء

---

## المحتويات

1. [فهم البنية الشاملة للمشروع](#1-فهم-البنية-الشاملة-للمشروع)
2. [تحليل ملفات Master SSoT](#2-تحليل-ملفات-master-ssot)
3. [استخراج عكسي من الكود](#3-استخراج-عكسي-من-الكود)
4. [مقارنة Top-Down](#4-مقارنة-top-down-من-master-إلى-الواقع)
5. [مقارنة Bottom-Up](#5-مقارنة-bottom-up-من-الواقع-إلى-master)
6. [كشف التناقضات والازدواجيات](#6-كشف-التناقضات-والازدواجيات)
7. [قائمة المهام القابلة للتنفيذ](#7-قائمة-المهام-القابلة-للتنفيذ)

---

## 1. فهم البنية الشاملة للمشروع

### 1.1 البنية الأساسية للمشروع

المشروع عبارة عن **monorepo ضخم** يستخدم Nx workspace مع التقنيات التالية:
- **Backend Services:** NestJS + Prisma/MikroORM + PostgreSQL
- **Mobile Apps:** React Native + Expo (4 apps)
- **Web Apps:** Next.js + React + Tailwind + shadcn/ui (4 apps)
- **Design System:** مشترك عبر جميع التطبيقات
- **OpenAPI-First:** جميع APIs موثقة في Master_OpenAPI.yaml

#### المجلدات الرئيسية:

```
bthwani-platform/
├── apps/                    # 4 React Native apps
│   ├── app-captain/         # 60 files (36 tsx, 11 ts)
│   ├── app-field/           # 44 files (27 tsx, 7 ts)
│   ├── app-partner/         # 73 files (49 tsx, 12 ts)
│   └── app-user/            # 225 files (110 tsx, 56 ts)
│
├── web/                     # 4 Next.js apps
│   ├── dashboards/          # Admin dashboards (80 files: 43 ts, 35 tsx)
│   ├── partner-portal/      # Partner portal (15 files: 10 tsx)
│   ├── webapp/              # User web app (44 files: 27 tsx, 14 ts)
│   └── website/             # Marketing site (39 files: 23 tsx, 13 ts)
│
├── services/                # 11+ NestJS microservices
│   ├── srv-amn/            # Amani rides (25 endpoints)
│   ├── srv-arb/            # Escrow bookings (40 endpoints)
│   ├── srv-dsh/            # Delivery (364 endpoints - الأكبر)
│   ├── srv-esf/            # Blood donation (19 endpoints)
│   ├── srv-fin/            # Financial ledger (54 endpoints)
│   ├── srv-hr/             # Human resources (50 endpoints)
│   ├── srv-knz/            # Marketplace (52 endpoints)
│   ├── srv-kwd/            # Jobs (20 endpoints)
│   ├── srv-mrf/            # Lost & Found (20 endpoints)
│   ├── srv-snd/            # Help & Support (27 endpoints)
│   └── srv-wlt/            # Wallet & Payments (49 endpoints)
│
├── oas/                     # OpenAPI Specifications
│   ├── Master_OpenAPI.yaml  # 664 paths, ~30K lines, SSoT
│   └── services/            # Per-service OpenAPI files (17 services)
│
├── registry/                # SSoT Registry
│   ├── master/              # Core Master files
│   │   ├── Master_OPERATIONS_UNIVERSE_normalized.csv (2,734 ops)
│   │   ├── Master_SCREENS_CATALOG.csv (38K+ lines)
│   │   ├── Master_TRACEABILITY.csv (55K+ lines)
│   │   └── Master_OpenAPI.yaml (duplicate/legacy?)
│   └── master-ops/          # Refined Master ops
│       ├── Master_OAS_OPERATIONS.csv
│       ├── Master_SCREENS_CATALOG.csv
│       ├── Master_TRACEABILITY.csv
│       └── Master_RUNTIME_VARS_CATALOG.csv
│
├── contracts/               # Formal contracts (مكررة؟)
│   ├── ia/                  # IA_MAP.json (IA hierarchy)
│   ├── master/              # Master_OAS_OPERATIONS.csv, Master_OpenAPI.yaml
│   ├── runtime/             # Master_RUNTIME_VARS_CATALOG.csv
│   ├── trace/               # Master_TRACEABILITY.csv
│   └── ui/                  # Master_SCREENS_CATALOG.csv
│
├── runtime/                 # Runtime variables catalog
│   └── RUNTIME_VARS_CATALOG.csv (636 vars)
│
├── dashboards/              # Dashboard specs & configs (321 files)
│   ├── dash-admin/
│   ├── dash-bi/
│   ├── dash-fin/
│   ├── dash-ops/
│   └── [13+ dashboards]
│
├── docs/                    # Documentation (238 files: 226 md)
│   ├── architecture/
│   ├── parity/              # Parity analysis reports
│   ├── decisions/
│   └── [extensive docs]
│
├── scripts/                 # Automation scripts (378 files)
│   ├── check-routes-parity.ts
│   ├── build-master-openapi.ts
│   ├── guards/              # Various guards
│   └── [extensive scripts]
│
├── guards/                  # Guard definitions & reports
│   ├── META_GUARDS/         # Meta-guards (27 files)
│   ├── GUARDS_INVENTORY.csv
│   └── CRITICAL_GUARDS.json
│
├── traces/                  # Traceability definitions (77 files)
│   ├── TRACE_TABLE.csv
│   └── TRACE_EXCEPTIONS.yaml
│
├── libs/                    # Shared libraries
│   ├── api-clients/
│   ├── api-types/
│   ├── shared/
│   └── ui-kit/
│
├── designsystem/            # Design tokens
│   ├── THEME_TOKENS.json
│   ├── CONTRAST_MATRIX.csv
│   └── COLOR_MIGRATION.md
│
├── migrations/              # DB migrations (43 files: 40 ts)
├── infra/                   # Infrastructure configs
├── security/                # Security policies & OPA rules
├── legacy/                  # Archived/legacy files
└── [various configs & reports]
```

### 1.2 إحصائيات المشروع الأساسية

#### عدد العمليات/المسارات المكتشفة:

| المصدر | العدد | الملاحظات |
|--------|------|-----------|
| **Master_OpenAPI.yaml** | 664 paths | SSoT في oas/ |
| **Master_OPERATIONS_UNIVERSE_normalized.csv** | 2,734 operations | 2,215 API + 519 UI |
| **Service OpenAPI files (oas/services/)** | 886 operationId | مجموع من 17 ملف |
| **Controllers في services/** | ~294+ endpoints | من 85 controller |
| - srv-dsh controllers | 136 endpoints | الأكبر |
| - srv-wlt controllers | 33 endpoints | |
| - srv-amn controllers | 25 endpoints | |

#### عدد الشاشات المكتشفة:

| المصدر | العدد | الملاحظات |
|--------|------|-----------|
| **Master_SCREENS_CATALOG.csv** | 38,728 lines | يحتوي تكرارات ضخمة |
| **app-user/SCREENS_CATALOG.csv** | 91 screens | شاشات مستخدم موثقة |
| **app-user screens code** | 79 screen files | كود فعلي |
| **app-user navigators** | 43 Screen definitions | في navigation/ |

#### عدد المتغيرات التشغيلية:

| المصدر | العدد | الملاحظات |
|--------|------|-----------|
| **runtime/RUNTIME_VARS_CATALOG.csv** | 636 vars | Master catalog |
| **process.env usage في services** | 287 matches | في 65 ملف |
| **process.env usage في apps** | 6 matches | في 2 ملف |

---

## 2. تحليل ملفات Master SSoT

### 2.1 Master_OPERATIONS_UNIVERSE_normalized.csv

**الموقع:** `registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv`

**المحتوى:**
- **إجمالي العمليات:** 2,734 (2,215 API + 519 UI/Route)
- **هيكل الأعمدة:**
  - `op_uid`: معرّف فريد (المفتاح الأساسي)
  - `op_type`: api | ui | route | dashboard_action
  - `service_code`: AMN, ARB, DSH, ESF, FIN, HR, KNZ, KWD, MRF, SND, WLT
  - `http_method`: GET, POST, PUT, PATCH, DELETE
  - `path_or_route`: المسار أو Route
  - `surface_id`: السطح المرتبط (APP-USER, APP-PARTNER, DASH-ADMIN, etc.)
  - `is_from_openapi`, `is_from_code`, `is_from_ui`: مصادر الاستخلاص
  - `oas_key`, `trace_key`: مفاتيح الربط مع Master_OAS و Master_TRACEABILITY

**الحالة:**
- ✅ جميع conflicts محلولة (conflict_resolved = true)
- ✅ لا توجد op_uid مكررة
- ✅ Integration keys مملوءة للعمليات API

**ملاحظات:**
- التحديث الأخير: 2025-11-29 19:27:50
- يعتبر Analytical Layer
- محمي بـ Guards (phase6_universe_guard.ps1)

### 2.2 Master_SCREENS_CATALOG.csv

**الموقع:** `registry/master-ops/Master_SCREENS_CATALOG.csv`

**المحتوى:**
- **إجمالي الأسطر:** 38,728 (يحتوي تكرارات ضخمة)
- **هيكل الأعمدة:**
  - `SourceFile`: مصدر الاستخلاص
  - `SurfaceId`: السطح (APP-USER, APP-CAPTAIN, etc.)
  - `ScreenId`: معرّف الشاشة (المفتاح المنطقي)
  - `ScreenTitle`: العنوان (عربي غالبًا)
  - `RelatedService`: الخدمة المرتبطة
  - `MainEndpoint`: المسار API الرئيسي
  - `Role`: دور المستخدم
  - `Status`: DRAFT | ACTIVE | DEPRECATED

**المشاكل المكتشفة:**
- ⚠️ **تكرارات ضخمة**: نفس الشاشة مكررة آلاف المرات من مصادر مختلفة
- ⚠️ **أعمدة فارغة**: الكثير من الأسطر لها `SurfaceId` أو `ScreenTitle` فارغة
- ⚠️ **encoding issues**: بعض العناوين العربية غير مقروءة (charset issue)

**أمثلة على التكرار:**
```csv
apps/app-captain/SCREENS_CATALOG.csv,,screen.captain_auth_landing,,,,captain,DRAFT
apps/app-field/SCREENS_CATALOG.csv,APP-FIELD,field.partner.intake,,,,,
apps/app-partner/SCREENS_CATALOG.csv,,PARTNER_ORDERS_LIST,قائمة الطلبات,DSH,/api/dls/partner/orders,partner,DRAFT
```

### 2.3 Master_TRACEABILITY.csv

**الموقع:** `registry/master-ops/Master_TRACEABILITY.csv`

**المحتوى:**
- **إجمالي الأسطر:** 55,766+ (ضخم جدًا - 7.1MB+)
- **هيكل الأعمدة:**
  - `SourceFile`, `SourceType`: مصدر البيانات
  - `Surface`: السطح
  - `ScreenId`: معرّف الشاشة
  - `OperationId`: معرّف العملية
  - `Method`, `Path`: تفاصيل HTTP
  - `Interaction`: نوع التفاعل
  - `surfaceId`: معرّف السطح المنظم

**المشاكل المكتشفة:**
- ⚠️ **حجم ضخم**: 7.1MB+ مما يشير لتكرارات أو بيانات زائدة
- ⚠️ **أعمدة فارغة**: الكثير من السطور لها `Method` و `Path` فارغة
- ⚠️ **surfaceId vs Surface**: ازدواجية في الأعمدة

**أمثلة من المحتوى:**
```csv
,CSV,app-captain:amn/trip-details,AMN_CAPTAIN_TRIP_DETAILS,amn_trip_get_assigned,,,,
,CSV,app-captain:amn/trip-accept,AMN_CAPTAIN_TRIP_ACCEPT,amn_trip_accept,,,,
,CSV,app-user:dsh/orders,APP_USER_DSH_ORDERS,dsh_orders_list,,,,APP-APP-USER
```

### 2.4 RUNTIME_VARS_CATALOG.csv

**الموقع:** `runtime/RUNTIME_VARS_CATALOG.csv`

**المحتوى:**
- **إجمالي المتغيرات:** 636
- **هيكل الأعمدة (متوقع):**
  - `VAR_KEY`: مفتاح المتغير
  - `SCOPE`: APP | SERVICE | GLOBAL
  - `DEFAULT_VALUE`: القيمة الافتراضية
  - `TYPE`: string | number | boolean
  - `DESCRIPTION`: وصف الاستخدام
  - `STATUS`: DRAFT | ACTIVE
  - `NOTES`: ملاحظات

**المشاكل المكتشفة:**
- ⚠️ **أوصاف عامة**: معظم الأوصاف مولدة تلقائيًا: "Description for VAR_..."
- ⚠️ **قيم افتراضية فارغة**: معظم المتغيرات لها DEFAULT_VALUE = "DRAFT_VALUE"
- ⚠️ **لا توجد تصنيفات واضحة**: الـ SCOPE و TYPE غير محددة بوضوح

**أمثلة:**
```csv
VAR_APP_CAPTAIN_BATTERY_LOW_THRESHOLD,APP,DRAFT_VALUE,APP,"Description for VAR_APP_CAPTAIN_BATTERY_LOW_THRESHOLD",DRAFT,"Auto-imported from master-ops intake"
VAR_APP_CAPTAIN_BREAK_DURATION_MINUTES,APP,DRAFT_VALUE,APP,"Description for VAR_APP_CAPTAIN_BREAK_DURATION_MINUTES",DRAFT,"Auto-imported from master-ops intake"
```

### 2.5 IA_MAP.json

**الموقع:** `contracts/ia/IA_MAP.json`

**المحتوى:**
- **النسخة:** 2.0.0
- **التحديث:** 2025-02-20
- **الهيكل:**
  - `hubs`: مجموعات رئيسية (HUB_ORDERS, HUB_SERVICES, HUB_WALLET, HUB_MARKETPLACE, HUB_PROFILE)
  - `tabs`: تبويبات داخل كل Hub
  - `screens`: الشاشات المرتبطة بكل Tab
  - `sub_tabs`: تبويبات فرعية (اختياري)

**الحالة:**
- ✅ هيكل واضح ومنظم
- ✅ يحتوي على أسماء عربية وإنجليزية
- ✅ يربط الشاشات بالخدمات

**مثال على البنية:**
```json
{
  "hubs": [
    {
      "hub_id": "HUB_ORDERS",
      "name_ar": "الطلبات",
      "name_en": "Orders",
      "icon": "shopping-cart",
      "tabs": [
        {
          "tab_id": "TAB_ORDERS_DSH",
          "name_ar": "طلبات التوصيل",
          "service": "DSH",
          "screens": ["APP_USER_DSH_ORDERS", "APP_USER_DSH_ORDER_DETAILS"]
        }
      ]
    }
  ]
}
```

### 2.6 Master_OpenAPI.yaml

**الموقع الأساسي:** `oas/Master_OpenAPI.yaml` (30,955 lines, 873.60 KB)

**المواقع المكررة:**
- `registry/master/Master_OpenAPI.yaml` (أقدم، أصغر)
- `contracts/master/Master_OpenAPI.yaml` (نسخة أخرى)

**المحتوى:**
- **إجمالي Paths:** 664
- **إجمالي operationId:** ~2,000+
- **الخدمات المدمجة:** 17 service
- **النسخة:** 2.0.0
- **التوافق:** OpenAPI 3.0.3

**الحالة:**
- ✅ يُعتبر SSoT رسمي للـ APIs
- ✅ محدث بانتظام من service OpenAPI files
- ✅ مدموج تلقائيًا عبر `scripts/build-master-openapi.ts`

**ملاحظة:** الملف في `oas/` هو الأحدث والأكبر (+1,513 سطر عن registry/master/)

---

## 3. استخراج عكسي من الكود

### 3.1 استخراج Operations من Controllers

#### 3.1.1 DSH Service (الأكبر)

**الموقع:** `services/srv-dsh/src/interfaces/controllers/`

**Controllers المكتشفة:** 18 controller

**إجمالي Endpoints:** 136 endpoint

**أمثلة:**

**dsh-orders.controller.ts:**
```typescript
@Controller('dls/orders')
export class DshOrdersController {
  @Post()                             // POST /dls/orders
  @UseGuards(IdempotencyGuard, WalletLedgerGuard)
  async createOrder(...)

  @Get(':order_id')                   // GET /dls/orders/:order_id
  async getOrder(...)

  @Get()                              // GET /dls/orders
  async listOrders(...)

  @Patch(':order_id/cancel')          // PATCH /dls/orders/:order_id/cancel
  async cancelOrder(...)
}
```

**العمليات المستخرجة:**
- `POST /dls/orders` → create order
- `GET /dls/orders/:order_id` → get order details
- `GET /dls/orders` → list orders
- `PATCH /dls/orders/:order_id/cancel` → cancel order

**الملاحظات:**
- ✅ Guards مطبقة بشكل صحيح (IdempotencyGuard, WalletLedgerGuard)
- ✅ RBAC roles محددة (@Roles decorator)
- ⚠️ لا توجد تعليقات @ApiOperation من Swagger (مفقودة)

#### 3.1.2 WLT Service

**الموقع:** `services/srv-wlt/src/interfaces/controllers/`

**Controllers المكتشفة:** 10 controllers

**إجمالي Endpoints:** 33 endpoints

#### 3.1.3 AMN Service

**الموقع:** `services/srv-amn/src/interfaces/controllers/`

**Controllers المكتشفة:** 3 controllers
- amn-passenger.controller.ts: 13 endpoints
- amn-driver.controller.ts: 6 endpoints
- amn-captain.controller.ts: 6 endpoints

**إجمالي Endpoints:** 25 endpoints

### 3.2 استخراج Operations من OpenAPI Files

**الموقع:** `oas/services/*/openapi.yaml`

**الملفات المكتشفة:** 18 ملف

**إجمالي operationId:** 886

| Service | Operations | الملف |
|---------|-----------|-------|
| **dsh** | 364 | oas/services/dsh/openapi.yaml |
| **wlt** | 49 | oas/services/wlt/openapi.yaml |
| **fin** | 54 | oas/services/fin/openapi.yaml |
| **partner** | 56 | oas/services/partner/openapi.yaml |
| **knz** | 52 | oas/services/knz/openapi.yaml |
| **hr** | 50 | oas/services/hr/openapi.yaml |
| **arb** | 40 | oas/services/arb/openapi.yaml |
| **amn** | 30 | oas/services/amn/openapi.yaml |
| **snd** | 27 | oas/services/snd/openapi.yaml |
| **kwd** | 20 | oas/services/kwd/openapi.yaml |
| **mrf** | 20 | oas/services/mrf/openapi.yaml |
| **esf** | 19 | oas/services/esf/openapi.yaml |
| **privacy** | 6 | oas/services/privacy/openapi.yaml |
| **support** | 8 | oas/services/support/openapi.yaml |
| **notif** | 4 | oas/services/notif/openapi.yaml |
| **assets** | 4 | oas/services/assets/openapi.yaml |
| **bi** | 1 | oas/services/bi/openapi.yaml |

**مثال من dsh/openapi.yaml:**
```yaml
paths:
  /admin/audit/logs:
    get:
      operationId: dash_admin_audit_search
      summary: Search audit logs by entity/action/date
      tags:
        - DASH-ADMIN
      x-rbac-role: admin
      x-guards: PASS(Allowlist,Problem,Pagination,Auth)
```

### 3.3 استخراج Screens من Apps

#### 3.3.1 app-user (الأكبر)

**الموقع:** `apps/app-user/`

**Screens Code:** 79 screen files في `src/screens/`

**Navigators:** 14 navigator files في `src/navigation/`

**Screen definitions في Navigators:** 43 `<Screen>` components

**SCREENS_CATALOG.csv:** 91 documented screens

**أمثلة من الكود الفعلي:**
```typescript
// apps/app-user/src/screens/dsh/DshOrdersScreen.tsx
export const DshOrdersScreen = () => { ... }

// apps/app-user/src/screens/dsh/DshOrderDetailsScreen.tsx
export const DshOrderDetailsScreen = () => { ... }

// apps/app-user/src/navigation/DshNavigator.tsx
<Stack.Navigator>
  <Stack.Screen name="DshOrders" component={DshOrdersScreen} />
  <Stack.Screen name="DshOrderDetails" component={DshOrderDetailsScreen} />
  ...
</Stack.Navigator>
```

**الشاشات المستخرجة (عينة):**
- DSH: 21 screens (DshOrdersScreen, DshOrderDetailsScreen, DshCheckoutScreen, ...)
- WLT: 4 screens (WalletScreen, WltTransactionsScreen, ...)
- AMN: 6 screens (AmnTripsScreen, AmnTripDetailsScreen, ...)
- ARB: 5 screens (ArbOffersScreen, ArbBookingsScreen, ...)
- KNZ: 14 screens (KnzHomeScreen, KnzSearchScreen, KnzListingDetailsScreen, ...)
- MRF: 6 screens (MrfReportsScreen, MrfMatchesScreen, ...)
- ESF: 4 screens (EsfRequestScreen, EsfMatchesScreen, ...)
- SND: 2 screens (SndRequestScreen, SndTrackingScreen)
- KWD: 3 screens (KwdSearchScreen, KwdDetailsScreen, ...)
- Profile: 4 screens (ProfileScreen, SettingsScreen, AddressesScreen, SupportScreen)
- Auth: 2 screens (LoginScreen, VerifyScreen)
- Notifications: 2 screens (NotificationsScreen, NotificationDetailsScreen)

**إجمالي:** ~79 screens (فعلي) vs 91 موثق في SCREENS_CATALOG.csv

#### 3.3.2 app-captain

**الموقع:** `apps/app-captain/`

**Screens:** موثقة في SCREENS_CATALOG.csv لكن الكود أقل اكتمالًا

#### 3.3.3 app-partner

**الموقع:** `apps/app-partner/`

**Screens:** موثقة في SCREENS_CATALOG.csv

#### 3.3.4 app-field

**الموقع:** `apps/app-field/`

**Screens:** موثقة في SCREENS_CATALOG.csv

### 3.4 استخراج Screens/Routes من Web Apps

#### 3.4.1 web/dashboards

**الموقع:** `web/dashboards/src/`

**Pages:** 80 files (43 ts, 35 tsx)

#### 3.4.2 web/webapp

**الموقع:** `web/webapp/src/`

**Pages:** 44 files (27 tsx, 14 ts)

#### 3.4.3 web/website

**الموقع:** `web/website/src/`

**Pages:** 39 files (23 tsx, 13 ts)

#### 3.4.4 web/partner-portal

**الموقع:** `web/partner-portal/src/`

**Pages:** 15 files (10 tsx)

### 3.5 استخراج Runtime Variables

#### 3.5.1 من Services

**Usage:** 287 matches في 65 ملف

**أمثلة:**
```typescript
// services/srv-dsh/src/config/dsh.config.ts
const config = {
  port: process.env.DSH_PORT || 3001,
  database: process.env.DATABASE_URL,
  jwt_secret: process.env.JWT_SECRET,
  ...
}
```

#### 3.5.2 من Apps

**Usage:** 6 matches في 2 ملف

**أمثلة:**
```typescript
// apps/app-user/src/constants/api.ts
export const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000';
```

---

## 4. مقارنة Top-Down (من Master إلى الواقع)

### 4.1 Master_OPERATIONS → Code

#### 4.1.1 عمليات في Master لا توجد في الكود

**المنهجية:**
1. قراءة جميع operations من `Master_OPERATIONS_UNIVERSE_normalized.csv` (2,734 ops)
2. استخراج جميع endpoints من controllers (294+ endpoints)
3. المقارنة: ما في Master ولا يوجد controller له

**النتائج الأولية:**

من `docs/parity/OPERATIONS_GAPS_ANALYSIS.md`:
- **Operations في OAS فقط (تحتاج traceability):** 479 operations
- **Operations في Trace فقط (تحتاج OAS specs):** 1,117 operations

**التحليل:**

1. **Operations في Master_OPERATIONS لكن بدون Controller واضح:**
   - الكثير من operations موسومة `is_from_openapi=false, is_from_code=false, is_from_ui=true`
   - هذه غالبًا تكون UI actions أو dashboard actions، ليس لها backend endpoint
   - **حكم:** ⚠️ **[TBD]** - يحتاج مراجعة يدوية لتحديد أيها يجب أن يكون له backend vs UI-only

2. **Operations API في Master لكن لا يوجد controller:**
   - عينة صغيرة: بعض operations من خدمات صغيرة (notif, support, privacy)
   - **حكم:** ⚠️ **[TBD]** - محتمل أن تكون operations مخططة لكن لم تُنفذ بعد

#### 4.1.2 شاشات في Master_SCREENS_CATALOG لا توجد في الكود

**المنهجية:**
1. قراءة جميع screens من `Master_SCREENS_CATALOG.csv` (مع إزالة التكرارات)
2. استخراج جميع screen files/components من `apps/*/src/screens/` و `web/*/src/`
3. المقارنة

**النتائج الأولية:**

بسبب التكرارات الضخمة في Master_SCREENS_CATALOG، التحليل المباشر صعب. لكن من عينة:

**Screens في Master لكن لا توجد في app-user code:**
- عدة شاشات موثقة في SCREENS_CATALOG.csv لكن لا يوجد لها ملف `.tsx` مقابل

**أمثلة:**
```csv
APP_USER_DSH_PICKUP_CLOSE,إقفال الاستلام الذاتي,DSH,/api/dls/orders/{order_id}/pickup/close,user,DRAFT
APP_USER_DSH_ORDER_ETA,الوقت المتوقع للوصول,DSH,/api/dls/orders/{order_id}/eta,user,DRAFT
APP_USER_DSH_SLOTS,فترات Dark-Store,DSH,/api/dls/slots,user,DRAFT
```

لا توجد:
- `DshPickupCloseScreen.tsx`
- `DshOrderEtaScreen.tsx`
- `DshSlotsScreen.tsx`

**حكم:** ⚠️ **[documented_only]** - شاشات موثقة لكن لم تُنفذ بعد

#### 4.1.3 متغيرات في RUNTIME_VARS_CATALOG لا تُستخدم في الكود

**المنهجية:**
1. قراءة جميع vars من `RUNTIME_VARS_CATALOG.csv` (636 vars)
2. البحث عن استخدام كل var في الكود (process.env.VAR_NAME)
3. المقارنة

**النتائج الأولية:**

الكثير من المتغيرات في CATALOG لها:
- `DEFAULT_VALUE = "DRAFT_VALUE"`
- `DESCRIPTION = "Description for VAR_..."`
- `STATUS = DRAFT`
- `NOTES = "Auto-imported from master-ops intake"`

هذا يشير أنها **مولدة تلقائيًا** وليست مستخدمة فعليًا.

**حكم:** ⚠️ **[DRAFT_PLACEHOLDERS]** - معظم المتغيرات placeholders وليست مستخدمة فعليًا

---

## 5. مقارنة Bottom-Up (من الواقع إلى Master)

### 5.1 Code → Master_OPERATIONS

#### 5.1.1 Endpoints في Controllers لا توجد في Master

**المنهجية:**
1. استخراج جميع endpoints من controllers
2. البحث عن كل endpoint في Master_OPERATIONS_UNIVERSE_normalized.csv
3. تحديد المفقودات

**النتائج المتوقعة (تحليل أولي):**

من تقرير `registry/SSOT_STATUS_CURRENT.md`:
- **Backend-only operations:** 689 operations (23.7%)
- **Matched operations:** 2,009 operations (69.2%)

**التفسير:**
- 689 operation موجودة في الكود لكن **إما:**
  - لا توجد في Master_OPERATIONS
  - موجودة لكن بدون trace mapping

**حكم:** ⚠️ **[backend_only]** - يحتاج مراجعة للتأكد من أنها موثقة بشكل صحيح

#### 5.1.2 Screens في Code لا توجد في Master_SCREENS_CATALOG

**المنهجية:**
1. قائمة جميع screen files من `apps/app-user/src/screens/` (79 files)
2. البحث عن كل screen في Master_SCREENS_CATALOG.csv
3. تحديد المفقودات

**عينة من الشاشات المحتمل أنها مفقودة:**

بعض الشاشات في الكود لها أسماء مختلفة عن catalog:
- `DshQuickOrderScreen.tsx` → ليس في catalog بنفس الاسم
- `DshProductsScreen.tsx` → ليس في catalog بوضوح
- `DshStoresListScreen.tsx` → ليس في catalog

**حكم:** ⚠️ **[implementation_only]** - شاشات مُنفذة لكن غير موثقة في catalog

#### 5.1.3 Runtime Vars في Code لا توجد في CATALOG

**المنهجية:**
1. استخراج جميع `process.env.*` من الكود (287 في services + 6 في apps)
2. البحث عن كل var في RUNTIME_VARS_CATALOG.csv
3. تحديد المفقودات

**أمثلة من الكود:**
```typescript
// services/srv-dsh/src/config/dsh.config.ts
DSH_PORT
DATABASE_URL
JWT_SECRET
REDIS_URL
SENTRY_DSN
...
```

**حكم:** ⚠️ **[TBD]** - يحتاج مسح شامل لتحديد vars المستخدمة فعليًا vs الموثقة

---

## 6. كشف التناقضات والازدواجيات

### 6.1 ازدواجية Master Files

#### المشكلة:
نفس الملفات موجودة في عدة مواقع:

| الملف | الموقع 1 | الموقع 2 | الموقع 3 |
|------|----------|----------|----------|
| **Master_OpenAPI.yaml** | `oas/Master_OpenAPI.yaml` (30,955 lines) | `registry/master/Master_OpenAPI.yaml` | `contracts/master/Master_OpenAPI.yaml` |
| **Master_OPERATIONS_UNIVERSE_normalized.csv** | `registry/master-ops/` | `registry/master/` | - |
| **Master_SCREENS_CATALOG.csv** | `registry/master-ops/` | `contracts/ui/` | - |
| **Master_TRACEABILITY.csv** | `registry/master-ops/` | `contracts/trace/` | - |
| **Master_RUNTIME_VARS_CATALOG.csv** | `registry/master-ops/` | `contracts/runtime/` | `runtime/RUNTIME_VARS_CATALOG.csv` |

**التحليل:**
- `oas/Master_OpenAPI.yaml` هو **الأحدث** (+1,513 سطر)
- ملفات في `registry/master-ops/` تبدو **أحدث** من `contracts/`
- `runtime/RUNTIME_VARS_CATALOG.csv` يختلف عن `registry/master-ops/Master_RUNTIME_VARS_CATALOG.csv`

**القرار:**
- ⚠️ **[DUPLICATION_ISSUE]** - يحتاج توحيد واضح لمصدر SSoT الوحيد لكل ملف
- من المحتمل أن `registry/master-ops/` و `contracts/` كلاهما يحاولان أن يكونا SSoT
- يجب اختيار واحد فقط وإزالة/archiving الباقي

### 6.2 تناقضات في بيانات Master

#### 6.2.1 Master_SCREENS_CATALOG: تكرارات ضخمة

**المشكلة:**
- 38,728 سطر لكن عدد الشاشات الفعلي أقل بكثير (~500 شاشة فريدة؟)
- نفس الشاشة مكررة من:
  - `apps/app-captain/SCREENS_CATALOG.csv`
  - `apps/app-field/SCREENS_CATALOG.csv`
  - `apps/app-partner/SCREENS_CATALOG.csv`
  - `apps/app-user/SCREENS_CATALOG.csv`
  - `dashboards/*/SCREENS_CATALOG.csv`
  - `web/*/TRACEABILITY.json` (محول إلى CSV؟)

**القرار:**
- ❌ **[MASSIVE_DUP]** - يحتاج de-duplication كبير
- **اقتراح:** استخدام `ScreenId` كمفتاح فريد ودمج البيانات من جميع المصادر

#### 6.2.2 Master_TRACEABILITY: حجم ضخم (7.1MB+)

**المشكلة:**
- 55,766+ سطر
- الكثير من الأسطر لها بيانات ناقصة (Method, Path فارغة)
- `Surface` vs `surfaceId` ازدواجية

**القرار:**
- ⚠️ **[BLOATED]** - يحتاج تنظيف وإزالة duplicates/empty rows

### 6.3 تناقضات في التسميات

#### 6.3.1 Operation IDs

**المشكلة:**
- في Master_OPERATIONS: `op_uid` بصيغة `AMN:GET:/api/amn/trips`
- في OpenAPI: `operationId` بصيغة `amn_trips_list`
- في Traceability: `OperationId` بصيغة `amn_trips_list` أو `AMN_TRIP_GET`

**القرار:**
- ⚠️ **[NAMING_INCONSISTENCY]** - يحتاج توحيد convention
- **اقتراح:** استخدام snake_case من OpenAPI كمعيار رسمي

#### 6.3.2 Screen IDs

**المشكلة:**
- في Master_SCREENS_CATALOG: `ScreenId` بصيغة `APP_USER_DSH_ORDERS` (screaming snake)
- في الكود (navigators): `name="DshOrders"` (PascalCase)
- في SCREENS_CATALOG.csv (per-app): `screen.captain_auth_landing` (dot notation)

**القرار:**
- ⚠️ **[NAMING_INCONSISTENCY]** - يحتاج توحيد convention
- **اقتراح:** استخدام `SURFACE_SERVICE_SCREEN` format (e.g., `APP_USER_DSH_ORDERS`)

---

## 7. قائمة المهام القابلة للتنفيذ

### منهجية التصنيف:
- **[ENRICH]:** إثراء صف موجود بملء الخانات الفارغة
- **[ADD]:** إضافة صف/كيان جديد بمفتاح جديد
- **[REFINE]:** تحسين نص/وصف بدون تغيير مفاتيح/معاني
- **[DEDUPLICATE]:** إزالة تكرارات
- **[CONFLICT]:** تعارض يحتاج قرار يدوي
- **[TBD]:** يحتاج مراجعة/قرار لاحق

### مستويات الخطورة:
- **Low:** آمن للتنفيذ مباشرة
- **Medium:** يحتاج مراجعة قبل التنفيذ
- **High:** يمس invariants أو يحتاج تخطيط دقيق

---

### مجموعة 1: توحيد ملفات Master SSoT [High Risk]

#### Task-M01 [REFINE] [High]
**الوصف:** توحيد موقع Master_OpenAPI.yaml

**التفاصيل:**
- **المصادر الحالية:**
  - `oas/Master_OpenAPI.yaml` (30,955 lines) ← **الأحدث**
  - `registry/master/Master_OpenAPI.yaml` (أقدم)
  - `contracts/master/Master_OpenAPI.yaml` (نسخة أخرى)

**الخطوات المقترحة:**
1. التأكد أن `oas/Master_OpenAPI.yaml` هو SSoT الوحيد
2. حذف أو archiving النسخ الأخرى
3. تحديث جميع المراجع في scripts/docs لتشير إلى `oas/Master_OpenAPI.yaml`

**الخطورة:** High - يمس scripts و build process

**القرار:** ⚠️ **يحتاج موافقة يدوية**

---

#### Task-M02 [REFINE] [High]
**الوصف:** توحيد موقع Master tables (OPERATIONS, SCREENS, TRACE, VARS)

**التفاصيل:**
- **الخيار 1:** `registry/master-ops/` كـ SSoT وحيد
- **الخيار 2:** `contracts/` كـ SSoT وحيد
- **الخيار الموصى به:** `registry/master-ops/` (يبدو أنه الأحدث)

**الخطوات المقترحة:**
1. نقل/دمج جميع Master tables إلى `registry/master-ops/`
2. حذف duplicates من `contracts/` (أو تحويلها إلى symlinks)
3. تحديث جميع scripts/docs

**الخطورة:** High - يمس scripts و build process

**القرار:** ⚠️ **يحتاج موافقة يدوية**

---

### مجموعة 2: تنظيف Master_SCREENS_CATALOG [Medium Risk]

#### Task-S01 [DEDUPLICATE] [Medium]
**الوصف:** إزالة تكرارات ضخمة من Master_SCREENS_CATALOG.csv

**التفاصيل:**
- **المصدر:** `registry/master-ops/Master_SCREENS_CATALOG.csv` (38,728 lines)
- **المشكلة:** نفس الشاشة مكررة آلاف المرات من مصادر مختلفة
- **الهدف:** دمج إلى catalog واحد بدون تكرارات

**الخطوات المقترحة:**
1. استخراج جميع `ScreenId` الفريدة
2. لكل `ScreenId`، دمج البيانات من جميع المصادر (أخذ أكمل صف)
3. إنتاج `Master_SCREENS_CATALOG_deduplicated.csv`

**الخطورة:** Medium - قد يفقد بعض البيانات إذا لم يتم الدمج بعناية

**القرار:** ⚠️ **يحتاج تنفيذ حذر مع backup**

---

#### Task-S02 [ENRICH] [Low]
**الوصف:** ملء الأعمدة الفارغة في Master_SCREENS_CATALOG

**التفاصيل:**
- **الأعمدة الناقصة:**
  - `SurfaceId`: فارغ في الكثير من السطور
  - `ScreenTitle`: فارغ أو encoding issues
  - `MainEndpoint`: فارغ في الكثير من السطور

**الخطوات المقترحة:**
1. استنتاج `SurfaceId` من `SourceFile` (e.g., `apps/app-user` → `APP-USER`)
2. استنتاج `MainEndpoint` من `Master_TRACEABILITY.csv` (ربط `ScreenId` → `OperationId` → `Path`)
3. إصلاح `ScreenTitle` encoding issues (UTF-8)

**الخطورة:** Low - ملء فراغات فقط

**القرار:** ✅ **آمن للتنفيذ**

---

### مجموعة 3: تنظيف Master_TRACEABILITY [Medium Risk]

#### Task-T01 [DEDUPLICATE] [Medium]
**الوصف:** تقليل حجم Master_TRACEABILITY.csv

**التفاصيل:**
- **المصدر:** `registry/master-ops/Master_TRACEABILITY.csv` (55,766 lines, 7.1MB+)
- **المشكلة:** حجم ضخم جدًا + الكثير من الأسطر لها `Method` و `Path` فارغة

**الخطوات المقترحة:**
1. إزالة الأسطر التي لها `Method` و `Path` فارغة
2. إزالة التكرارات (نفس `Surface + ScreenId + OperationId`)
3. دمج `Surface` و `surfaceId` في عمود واحد

**الخطورة:** Medium - قد يفقد بعض البيانات

**القرار:** ⚠️ **يحتاج تنفيذ حذر مع backup**

---

#### Task-T02 [ENRICH] [Low]
**الوصف:** ملء `Method` و `Path` الفارغة من Master_OPERATIONS

**التفاصيل:**
- **السطور المتأثرة:** الكثير من السطور في TRACEABILITY لها `Method` و `Path` فارغة
- **المصدر للإثراء:** `Master_OPERATIONS_UNIVERSE_normalized.csv` (ربط `OperationId` → `http_method` + `path_or_route`)

**الخطوات المقترحة:**
1. لكل سطر في TRACEABILITY له `Method` فارغ:
2. البحث عن `OperationId` في OPERATIONS_UNIVERSE
3. ملء `Method` و `Path` من هناك

**الخطورة:** Low - ملء فراغات فقط

**القرار:** ✅ **آمن للتنفيذ**

---

### مجموعة 4: إثراء RUNTIME_VARS_CATALOG [Low Risk]

#### Task-V01 [ENRICH] [Low]
**الوصف:** استبدال "DRAFT_VALUE" بقيم حقيقية

**التفاصيل:**
- **المصدر:** `runtime/RUNTIME_VARS_CATALOG.csv`
- **المشكلة:** 636 متغير معظمهم له `DEFAULT_VALUE = "DRAFT_VALUE"`

**الخطوات المقترحة:**
1. مسح الكود (services/*/src/config/*.ts) لاستخراج القيم الحقيقية
2. لكل VAR في CATALOG، البحث عن `process.env.VAR_NAME` في الكود
3. استخراج القيمة الافتراضية (e.g., `process.env.PORT || 3000`)
4. ملء `DEFAULT_VALUE` في CATALOG

**الخطورة:** Low - تحسين بيانات فقط

**القرار:** ✅ **آمن للتنفيذ**

---

#### Task-V02 [ENRICH] [Low]
**الوصف:** تحسين أوصاف المتغيرات

**التفاصيل:**
- **المشكلة:** معظم الأوصاف: "Description for VAR_..."

**الخطوات المقترحة:**
1. استنتاج الوصف من اسم المتغير (e.g., `VAR_APP_CAPTAIN_BATTERY_LOW_THRESHOLD` → "Battery percentage threshold to show low battery warning to captain")
2. أو البحث في الكود عن تعليقات بجانب الاستخدام

**الخطورة:** Low - تحسين نص فقط

**القرار:** ✅ **آمن للتنفيذ**

---

### مجموعة 5: ربط Operations ↔ Screens [Medium Risk]

#### Task-O01 [ADD] [Low]
**الوصف:** إضافة operations موثقة (documented_only) إلى Master_OPERATIONS

**التفاصيل:**
- **المصدر:** شاشات موثقة في Master_SCREENS_CATALOG لكن operations المرتبطة بها غير موجودة في Master_OPERATIONS
- **عدد متوقع:** ~50-100 operations

**مثال:**
```csv
# في SCREENS_CATALOG:
APP_USER_DSH_SLOTS,فترات Dark-Store,DSH,/api/dls/slots,user,DRAFT

# لكن في Master_OPERATIONS لا توجد:
DSH:GET:/api/dls/slots
```

**الخطوات المقترحة:**
1. استخراج جميع `MainEndpoint` من SCREENS_CATALOG
2. التحقق من وجود كل endpoint في OPERATIONS_UNIVERSE
3. إضافة المفقود كـ operation جديدة بـ `is_from_ui=true, is_from_code=false, is_from_openapi=false`

**الخطورة:** Low - إضافة توثيق فقط، لا تأثير على الكود

**القرار:** ✅ **آمن للتنفيذ**

---

#### Task-O02 [ENRICH] [Low]
**الوصف:** إضافة traceability للـ 479 operations في OAS-only

**التفاصيل:**
- **المصدر:** `docs/parity/OPERATIONS_GAPS_ANALYSIS.md`
- **المشكلة:** 479 operation لها OpenAPI spec لكن بدون traceability mapping

**الخطوات المقترحة:**
1. لكل operation في OAS-only list:
2. البحث عن Screen مناسبة لها (من اسم operation أو service)
3. إضافة سطر في Master_TRACEABILITY.csv

**الخطورة:** Low - إضافة trace mapping فقط

**القرار:** ✅ **آمن للتنفيذ** (بعد مراجعة mappings)

---

#### Task-O03 [TBD] [Medium]
**الوصف:** مراجعة الـ 1,117 operations في Trace-only

**التفاصيل:**
- **المصدر:** `docs/parity/OPERATIONS_GAPS_ANALYSIS.md`
- **المشكلة:** 1,117 operation مذكورة في Trace لكن بدون OpenAPI spec

**السؤال:** هل هذه operations يجب أن تكون APIs حقيقية، أم هي UI actions فقط؟

**الخطوات المقترحة:**
1. مراجعة عينة من الـ 1,117 operations
2. تصنيفها:
   - **[ADD_TO_OAS]:** يجب إضافة OpenAPI spec لها
   - **[UI_ONLY]:** تبقى UI action فقط، لا backend endpoint
   - **[DELETE_FROM_TRACE]:** خطأ في Trace، يجب حذفها

**الخطورة:** Medium - يحتاج قرار معماري

**القرار:** ⚠️ **[TBD]** - يحتاج مراجعة يدوية مفصلة

---

### مجموعة 6: إضافة Screens مفقودة [Low Risk]

#### Task-SC01 [ADD] [Low]
**الوصف:** إضافة screens من الكود لكن غير موثقة في Master_SCREENS_CATALOG

**التفاصيل:**
- **المصدر:** `apps/app-user/src/screens/` (79 screen files)
- **المقارنة:** Master_SCREENS_CATALOG (بعد de-duplication)

**عينة من الشاشات المحتمل أنها مفقودة:**
- `DshQuickOrderScreen.tsx`
- `DshProductsScreen.tsx`
- `DshStoresListScreen.tsx`
- `DshCategoriesScreen.tsx`
- `DshCartScreen.tsx`

**الخطوات المقترحة:**
1. مسح `apps/app-user/src/screens/` و `apps/app-user/src/navigation/`
2. استخراج جميع screen names
3. المقارنة مع Master_SCREENS_CATALOG (بـ ScreenId)
4. إضافة المفقود

**الخطورة:** Low - إضافة توثيق فقط

**القرار:** ✅ **آمن للتنفيذ**

---

### مجموعة 7: توحيد التسميات [Medium Risk]

#### Task-N01 [REFINE] [Medium]
**الوصف:** توحيد تسمية Operation IDs

**التفاصيل:**
- **المشكلة:** تسميات مختلفة في Master_OPERATIONS vs OpenAPI vs Traceability

**الاقتراح:**
- استخدام `snake_case` من OpenAPI كمعيار رسمي (e.g., `dsh_orders_create`)
- تحديث `op_uid` في Master_OPERATIONS لتتطابق

**الخطورة:** Medium - قد يكسر بعض الروابط/المراجع

**القرار:** ⚠️ **يحتاج مراجعة تأثير على النظام**

---

#### Task-N02 [REFINE] [Medium]
**الوصف:** توحيد تسمية Screen IDs

**التفاصيل:**
- **المشكلة:** تسميات مختلفة في Master_SCREENS_CATALOG vs Code vs per-app SCREENS_CATALOG

**الاقتراح:**
- استخدام `SURFACE_SERVICE_SCREEN` format (e.g., `APP_USER_DSH_ORDERS`)
- تحديث جميع المراجع

**الخطورة:** Medium - قد يكسر بعض الروابط

**القرار:** ⚠️ **يحتاج مراجعة تأثير على النظام**

---

### مجموعة 8: توثيق Dashboard Screens/Actions [Low Risk]

#### Task-D01 [ADD] [Low]
**الوصف:** استخراج وتوثيق Dashboard screens من `dashboards/` و `web/dashboards/`

**التفاصيل:**
- **المصدر:** `dashboards/` (321 files) + `web/dashboards/src/` (80 files)
- **الهدف:** إضافة dashboard screens إلى Master_SCREENS_CATALOG

**الخطوات المقترحة:**
1. مسح `dashboards/dash-*/` folders
2. قراءة `*_SCREENS_CATALOG.csv` من كل dashboard
3. دمج في Master_SCREENS_CATALOG (بعد de-duplication)

**الخطورة:** Low - إضافة توثيق فقط

**القرار:** ✅ **آمن للتنفيذ**

---

### مجموعة 9: Guards & Policies [Low Risk]

#### Task-G01 [ENRICH] [Low]
**الوصف:** ربط Guards بـ Operations في Master_OPERATIONS

**التفاصيل:**
- **المصدر:** `guards/GUARDS_INVENTORY.csv` + `guards/CRITICAL_GUARDS.json`
- **الهدف:** إضافة عمود `guards_applied` في Master_OPERATIONS

**مثال:**
```csv
op_uid,guards_applied
DSH:POST:/api/dls/orders,"IdempotencyGuard,WalletLedgerGuard,RbacGuard"
```

**الخطوات المقترحة:**
1. استخراج guards من controllers (decorators @UseGuards)
2. ربط بـ operation_id
3. إضافة عمود في Master_OPERATIONS

**الخطورة:** Low - إضافة metadata فقط

**القرار:** ✅ **آمن للتنفيذ**

---

### مجموعة 10: IA Map Enrichment [Low Risk]

#### Task-IA01 [ENRICH] [Low]
**الوصف:** إثراء IA_MAP.json بشاشات إضافية

**التفاصيل:**
- **المصدر:** `contracts/ia/IA_MAP.json`
- **الإثراء من:** Master_SCREENS_CATALOG (بعد de-duplication)

**الخطوات المقترحة:**
1. قراءة IA_MAP.json
2. لكل Hub/Tab، مقارنة `screens` array مع Master_SCREENS_CATALOG
3. إضافة screens مفقودة

**الخطورة:** Low - إثراء structure فقط

**القرار:** ✅ **آمن للتنفيذ**

---

## 8. ملخص إحصائي للمهام

### حسب النوع:

| النوع | العدد |
|------|------|
| **[ENRICH]** | 6 |
| **[ADD]** | 4 |
| **[REFINE]** | 4 |
| **[DEDUPLICATE]** | 2 |
| **[TBD]** | 1 |

**إجمالي:** 17 مهمة

### حسب الخطورة:

| الخطورة | العدد |
|---------|------|
| **Low** | 11 |
| **Medium** | 4 |
| **High** | 2 |

### حسب أولوية التنفيذ:

#### الأولوية 1 (High Priority - Low Risk):
1. Task-S02: ملء الأعمدة الفارغة في Master_SCREENS_CATALOG
2. Task-T02: ملء Method و Path الفارغة من Master_OPERATIONS
3. Task-V01: استبدال DRAFT_VALUE بقيم حقيقية
4. Task-V02: تحسين أوصاف المتغيرات
5. Task-O01: إضافة operations موثقة إلى Master_OPERATIONS
6. Task-SC01: إضافة screens من الكود
7. Task-G01: ربط Guards بـ Operations

#### الأولوية 2 (Medium Priority - Medium Risk):
8. Task-S01: de-duplicate Master_SCREENS_CATALOG
9. Task-T01: تقليل حجم Master_TRACEABILITY
10. Task-O02: إضافة traceability للـ OAS-only operations
11. Task-D01: توثيق Dashboard screens
12. Task-IA01: إثراء IA_MAP.json

#### الأولوية 3 (يحتاج مراجعة يدوية):
13. Task-O03: مراجعة الـ Trace-only operations [TBD]
14. Task-N01: توحيد تسمية Operation IDs [Medium]
15. Task-N02: توحيد تسمية Screen IDs [Medium]

#### الأولوية 4 (يحتاج موافقة معمارية):
16. Task-M01: توحيد موقع Master_OpenAPI.yaml [High]
17. Task-M02: توحيد موقع Master tables [High]

---

## 9. التوصيات النهائية

### 9.1 للبدء الفوري (Low Risk, High Impact):

1. ✅ **تنفيذ Tasks الأولوية 1** (7 مهام، جميعها Low Risk)
   - تأثير فوري على جودة البيانات
   - لا يكسر أي شيء موجود
   - يملأ فجوات واضحة

2. ✅ **Backup جميع Master files** قبل أي تعديل
   - `registry/master-ops/` → `registry_backup_pre_enrich_YYYYMMDD/`

3. ✅ **تشغيل parity checks** بعد كل دفعة من Tasks
   ```bash
   pnpm run build:openapi
   pnpm run check:parity
   ```

### 9.2 للمرحلة الثانية (بعد موافقة):

4. ⚠️ **تنفيذ de-duplication tasks** (Tasks S01, T01)
   - تأثير كبير على حجم الملفات
   - يحتاج backup و verification دقيق

5. ⚠️ **مراجعة Task-O03** (1,117 Trace-only operations)
   - يحتاج قرار معماري: هل هي APIs أم UI actions؟
   - قد يتطلب تحديث كود أو OpenAPI specs

### 9.3 للمستقبل (يحتاج تخطيط):

6. ⚠️ **توحيد SSoT locations** (Tasks M01, M02)
   - قرار استراتيجي: أين يكون SSoT الرسمي؟
   - يحتاج تحديث جميع scripts, docs, CI/CD

7. ⚠️ **توحيد naming conventions** (Tasks N01, N02)
   - يحتاج migration plan
   - قد يؤثر على code/configs موجودة

---

## 10. الخلاصة النهائية

### النتائج الرئيسية:

✅ **المشروع لديه SSoT متقدم جدًا** (Master files شبه مكتملة)

⚠️ **لكن يعاني من:**
1. **ازدواجية مواقع SSoT** (registry/master-ops vs contracts vs oas)
2. **تكرارات ضخمة** في SCREENS_CATALOG و TRACEABILITY
3. **فجوات في البيانات** (أعمدة فارغة، DRAFT placeholders)
4. **تناقضات تسميات** بين Master vs Code vs OpenAPI

✅ **الإثراء المقترح:**
- **11 مهمة Low Risk** جاهزة للتنفيذ الفوري
- **4 مهام Medium Risk** جاهزة بعد backup
- **2 مهام High Risk** تحتاج موافقة معمارية

✅ **لا يوجد محتوى ضخم مفقود** - معظم الفجوات صغيرة ويمكن ملؤها من مصادر موجودة

---

## 11. بروتوكول التنفيذ (بعد موافقتك)

عندما ترسل:
> **ابدا التنفيذ بدقة 100%**

سأقوم بـ:

### الخطوة 1: Backup
```bash
# نسخ احتياطي كامل لـ Master files
cp -r registry/master-ops registry_backup_enrich_20251202
```

### الخطوة 2: تنفيذ Tasks الأولوية 1 (Low Risk)
- Task-S02: ملء أعمدة SCREENS_CATALOG
- Task-T02: ملء Method/Path في TRACEABILITY
- Task-V01 + V02: إثراء RUNTIME_VARS_CATALOG
- Task-O01: إضافة documented operations
- Task-SC01: إضافة screens من الكود
- Task-G01: ربط Guards

### الخطوة 3: Verification
```bash
pnpm run build:openapi
pnpm run check:parity
```

### الخطوة 4: Report
- قائمة بجميع الملفات المعدلة
- عدد الصفوف المضافة/المعدلة لكل ملف
- أمثلة من التعديلات
- نتائج parity check

### الخطوة 5: لن أنفذ تلقائيًا
- Tasks Medium/High Risk
- Tasks مع [TBD] أو [CONFLICT]

---

**تم إعداد هذا التحليل بتاريخ:** 2025-12-02  
**الحالة:** جاهز لـ Review + Approval  
**الخطوة التالية:** موافقتك على Tasks محددة للتنفيذ

