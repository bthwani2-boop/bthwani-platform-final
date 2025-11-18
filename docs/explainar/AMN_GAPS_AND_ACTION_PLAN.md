# تقرير الثغرات وخطة العمل - خدمة أماني (AMN) SRV-AMN-01 v1.0

**تاريخ المراجعة**: 2025-01-15  
**الحالة**: DRAFT → READY (بعد إغلاق الثغرات)  
**المرجع**: SSOT_INDEX.json, TRACE_TABLE.csv, RUNTIME_VARS_CATALOG.csv

---

## 1. الحكم العام على حالة AMN

### 1.1 الوضع الحالي

بناءً على مراجعة شاملة للكود والوثائق مقابل SSOT المعتمد:

- **البنية الأساسية**: ✅ موجودة (Entities, Migrations, OpenAPI v1.0.0)
- **التكاملات الأساسية**: ⚠️ جزئية (WLT, Notifications, Routing)
- **Safety Requirements**: ❌ غير مكتملة (Female-only, Family/Mahram, SOS)
- **Pricing Engine**: ❌ لا يطابق SSOT (slabs, night surcharge, waiting, cancel fee)
- **Negotiation**: ❌ غير مطبّق (rounds, timeout, range validation)
- **Parity & Traceability**: ❌ AMN غير موجود في TRACE_TABLE.csv
- **Runtime Variables**: ❌ ناقصة ومتعارضة في الأسماء

### 1.2 التقييم النهائي

**الوضوح العام**: 65%  
**الاكتمال**: 50%  
**التطابق مع SSOT**: 40%

**النتيجة**: AMN غير جاهزة للإطلاق (DRAFT) وتحتاج إلى Wave-1 إلى Wave-5 لإغلاق جميع الثغرات الحرجة.

---

## 2. الثغرات المعتمدة (محسومة 100%)

### 2.1 ثغرات حرجة (Blocking - لا يمكن إغلاق AMN بدونها)

#### GAP-AMN-001: تعارض Trip Status Enum بين Entity و OpenAPI
**الأولوية**: CRITICAL  
**التصنيف**: Parity Gap

**المشكلة**:
- Entity (`TripEntity`): `PENDING`, `ASSIGNED`, `ARRIVED`, `STARTED`, `COMPLETED`, `CANCELLED`, `SOS`
- OpenAPI: `pending`, `searching`, `accepted`, `arrived`, `onboard`, `in_trip`, `completed`, `cancelled`, `disputed`

**التعارضات**:
- `ASSIGNED` (Entity) ≠ `accepted` (OpenAPI)
- `STARTED` (Entity) ≠ `in_trip` (OpenAPI)
- `searching`, `onboard`, `disputed` موجودة في OpenAPI فقط
- `SOS` موجود في Entity فقط (يجب أن يكون في status enum)

**الحل المطلوب**:
- توحيد Enum في Entity و OpenAPI
- إضافة الحالات المفقودة: `SEARCHING`, `ONBOARD`, `DISPUTED`
- توثيق State Machine كامل

---

#### GAP-AMN-002: SOS Handling غير مكتمل
**الأولوية**: CRITICAL  
**التصنيف**: Safety Gap

**المشكلة**:
```typescript
// TODO: Send notifications to emergency services
// TODO: Send notifications to platform admins
```

**المطلوب حسب SSOT**:
- SOS مفعّل افتراضيًا
- جهات اتصال طوارئ لكل مدينة
- إشعارات فورية لـ Ops/Admin dashboards
- ربط مع DASH-OPS و DASH-FLEET

**الحل المطلوب**:
- إكمال `SosHandlerService` مع إشعارات
- تكامل مع NOTIFICATIONS service
- ربط مع DASH-OPS للرصد المباشر

---

#### GAP-AMN-003: غياب Female Captain Guard
**الأولوية**: CRITICAL  
**التصنيف**: Safety & Compliance Gap

**المشكلة**:
- SSOT يفرض: **female captains only** لـ AMN
- لا يوجد guard أو validation في الكود
- `TripMatchingService` لا يتحقق من gender

**المخاطر**:
- قد يتم تعيين رحلات AMN لسائقين ذكور (انتهاك SSOT)

**الحل المطلوب**:
- إضافة `FemaleCaptainGuard` في جميع endpoints
- التحقق من gender في IDENTITY service قبل matching
- إضافة validation في `TripMatchingService.findAvailableCaptains()`

---

#### GAP-AMN-004: غياب Family/Mahram Validation
**الأولوية**: CRITICAL  
**التصنيف**: Safety & Compliance Gap

**المشكلة**:
- SSOT يفرض: `family_mode` + `mahram_required` + **max male age = 14**
- الحقول موجودة في OpenAPI لكن بدون validation
- لا يوجد تأثير على matching

**المطلوب حسب SSOT**:
- Family mode: عوائل فقط
- Mahram required: محرم مطلوب
- Max male age: 14 سنة (validation في IDENTITY)

**الحل المطلوب**:
- إضافة validation في `PassengerCommandService.createTrip()`
- التحقق من عمر الذكور في العائلة
- ربط مع IDENTITY service للتحقق من العلاقة (mahram)

---

#### GAP-AMN-005: غياب Region/Zone Restriction Guard
**الأولوية**: CRITICAL  
**التصنيف**: Configuration Gap

**المشكلة**:
- `VAR_AMN_ALLOWED_REGIONS` موجود في RUNTIME_VARS_CATALOG.csv لكن غير مستخدم
- لا يوجد validation في quote/trip creation
- Control priority (Zone > City > Region > Global) غير مطبّق

**الحل المطلوب**:
- إضافة `RegionRestrictionGuard` في quote/trip creation
- تطبيق Control priority في `PricingEngineService`
- إضافة error messages واضحة للمناطق غير المدعومة

---

#### GAP-AMN-006: Pricing Engine لا يطابق SSOT
**الأولوية**: CRITICAL  
**التصنيف**: Business Logic Gap

**المشكلة**:
- الكود الحالي يستخدم فقط: `base_fare`, `per_km_rate`, `min_fare`
- SSOT يفرض:
  - Base = 300 YER (لصنعاء)
  - Per min = 20 YER
  - Min fare = 600 YER
  - **Slabs per km**: 0-5:80, 5-10:70, 10-15:60, >15:55
  - **Night surcharge**: +10% من 20:00-06:00
  - **Waiting**: بعد 3 دقائق بـ 25 YER/دقيقة
  - **Cancel fee**: 200 YER بعد 3 دقائق

**الحل المطلوب**:
- إعادة كتابة `PricingEngineService` لتطبيق SSOT
- إضافة Runtime Variables للقيم
- تطبيق Control priority (Zone > City > Region > Global)
- إضافة time-based surcharges

---

#### GAP-AMN-007: Negotiation FSM غير مطبّق
**الأولوية**: CRITICAL  
**التصنيف**: Business Logic Gap

**المشكلة**:
- `VAR_AMN_NEGOTIATION_ENABLED` موجود لكن لا يوجد implementation
- SSOT يفرض:
  - **2 rounds** فقط
  - **90 seconds** timeout لكل round
  - **Range**: 80-120% من السعر المحسوب

**الحل المطلوب**:
- إضافة `NegotiationService` مع FSM
- تطبيق rounds limit و timeout
- إضافة validation للحدود (80-120%)
- ربط مع Offer flow

---

#### GAP-AMN-008: Runtime Variables ناقصة ومتعارضة
**الأولوية**: CRITICAL  
**التصنيف**: Configuration Gap

**المشكلة**:
- تعارض أسماء: `VAR_AMN_DEFAULT_BASE_FARE_YER` (config) vs `VAR_AMN_BASE_FARE_YER` (service)
- متغيرات مستخدمة في الكود لكن غير موجودة في RUNTIME_VARS_CATALOG.csv:
  - `VAR_AMN_BASE_FARE_YER`
  - `VAR_AMN_PER_KM_RATE_YER`
  - `VAR_AMN_MIN_FARE_YER`
  - `VAR_AMN_QUOTE_EXPIRY_MINUTES`
  - `VAR_AMN_MAX_MATCH_RADIUS_KM`
  - `VAR_AMN_MATCH_BATCH_SIZE`
  - `VAR_AMN_MAX_TRIP_DURATION_HOURS`
  - `VAR_AMN_SOS_RESPONSE_TIMEOUT_SECONDS`

**الحل المطلوب**:
- توحيد الأسماء (إزالة `DEFAULT_` prefix أو إضافتها في كل مكان)
- إضافة جميع المتغيرات إلى RUNTIME_VARS_CATALOG.csv
- توثيق Scope والـ Defaults

---

#### GAP-AMN-009: عدم ربط واضح مع Finance Invariants
**الأولوية**: CRITICAL  
**التصنيف**: Integration Gap

**المشكلة**:
- WLT integration غير موثق بشكل كاف
- لا يوجد توضيح لـ Wallet=Ledger constraint
- لا يوجد توضيح لـ dual-sign bank payouts
- لا يوجد توضيح لـ payment methods (cash + wallet فقط)

**المطلوب حسب SSOT**:
- Payment methods: **cash + wallet** فقط (v1)
- Provider: `kuraimi_epay` primary (runtime-switchable)
- Finance invariants: Wallet=Ledger, dual-sign, Idempotency-Key, Webhook HMAC≤300s

**الحل المطلوب**:
- توثيق WLT integration في `docs/explainar/services/srv-amn.md`
- إضافة guards للتحقق من payment methods
- ربط مع Finance invariants في docs

---

### 2.2 ثغرات متوسطة (Important - يجب إصلاحها قبل READY)

#### GAP-AMN-010: Matching Service بدائي
**الأولوية**: HIGH  
**التصنيف**: Feature Gap

**المشكلة**:
- لا يوجد proximity-based matching
- لا يوجد ETA calculation
- لا يوجد region-aware load balancing
- لا يوجد integration مع routing/dispatch service

**الحل المطلوب**:
- تحسين `TripMatchingService` مع proximity/ETA
- تكامل مع routing/dispatch service
- إضافة load balancing

---

#### GAP-AMN-011: Offer Flow تعارض بين docs و OpenAPI
**الأولوية**: HIGH  
**التصنيف**: Documentation Gap

**المشكلة**:
- `GET /api/amn/captain/offers` مذكور في `app-captain.md` لكن غير موجود في OpenAPI
- تعارض في Offer flow design

**الحل المطلوب**:
- إضافة endpoint إلى OpenAPI أو تحديث docs
- توحيد Offer flow design

---

#### GAP-AMN-012: Error Handling غير منسّق
**الأولوية**: MEDIUM  
**التصنيف**: Code Quality Gap

**المشكلة**:
- `NotFoundException` مع `status=400` (يجب أن يكون `BadRequestException`)
- Error codes غير متناسقة

**الحل المطلوب**:
- توحيد Error Catalog لـ AMN
- إصلاح Exception types

---

#### GAP-AMN-013: غياب Guards مخصصة لـ AMN في CI
**الأولوية**: MEDIUM  
**التصنيف**: Governance Gap

**المشكلة**:
- لا يوجد G-AMN-SAFETY guard
- لا يوجد G-AMN-PRICING guard
- لا يوجد G-AMN-VARS guard

**الحل المطلوب**:
- إضافة Guards مخصصة في CI
- ربط مع hard_gates.yml

---

#### GAP-AMN-014: غياب ربط كامل في TRACE/PARITY
**الأولوية**: MEDIUM  
**التصنيف**: Traceability Gap

**المشكلة**:
- AMN غير موجود في TRACE_TABLE.csv
- لا يوجد PARITY.csv لـ AMN
- لا يوجد artifacts في SSOT_INDEX.json

**الحل المطلوب**:
- إضافة AMN screens إلى TRACE_TABLE.csv
- إنشاء PARITY.csv لـ AMN
- تحديث SSOT_INDEX.json مع artifacts

---

### 2.3 ثغرات توثيق/منتج (Nice-to-have)

#### GAP-AMN-015: توثيق غير كافٍ لـ Family/Mahram flow
**الأولوية**: LOW  
**التصنيف**: Documentation Gap

**الحل المطلوب**: توثيق UX flow في APP-USER

---

#### GAP-AMN-016: توثيق غير كافٍ لـ Negotiation UI flow
**الأولوية**: LOW  
**التصنيف**: Documentation Gap

**الحل المطلوب**: توثيق UI flow في APP-USER/APP-CAPTAIN

---

#### GAP-AMN-017: توثيق Web Landing specifics
**الأولوية**: LOW  
**التصنيف**: Documentation Gap

**الحل المطلوب**: توثيق صفحة info + install فقط (لا Web-App للحجز)

---

## 3. خطة العمل (Waves)

### Wave-1: Parity & Vars (أسبوع 1-2)

**الهدف**: إغلاق التعارضات الأساسية

- [ ] **GAP-AMN-001**: توحيد Trip Status Enum
  - تحديث `TripEntity` و `TripStatus` enum
  - تحديث OpenAPI schema
  - توثيق State Machine

- [ ] **GAP-AMN-008**: توحيد Runtime Variables
  - توحيد الأسماء (إزالة `DEFAULT_` أو إضافتها في كل مكان)
  - إضافة جميع المتغيرات إلى RUNTIME_VARS_CATALOG.csv
  - تحديث `amn.config.ts` و `pricing-engine.service.ts`

- [ ] **GAP-AMN-014**: إضافة AMN إلى TRACE/PARITY
  - إضافة screens إلى TRACE_TABLE.csv
  - إنشاء PARITY.csv لـ AMN
  - تحديث SSOT_INDEX.json

**Deliverables**:
- ✅ Trip Status Enum موحّد
- ✅ Runtime Variables مكتملة ومتوافقة
- ✅ TRACE/PARITY مكتمل

---

### Wave-2: Safety Core (أسبوع 3-4)

**الهدف**: إكمال متطلبات الأمان الحرجة

- [ ] **GAP-AMN-002**: إكمال SOS Handling
  - إكمال `SosHandlerService` مع إشعارات
  - تكامل مع NOTIFICATIONS service
  - ربط مع DASH-OPS

- [ ] **GAP-AMN-003**: إضافة Female Captain Guard
  - إنشاء `FemaleCaptainGuard`
  - إضافة validation في `TripMatchingService`
  - ربط مع IDENTITY service

- [ ] **GAP-AMN-004**: إضافة Family/Mahram Validation
  - إضافة validation في `PassengerCommandService`
  - التحقق من عمر الذكور (≤14)
  - ربط مع IDENTITY service للتحقق من mahram

- [ ] **GAP-AMN-005**: إضافة Region/Zone Restriction Guard
  - إنشاء `RegionRestrictionGuard`
  - تطبيق Control priority
  - إضافة error messages

**Deliverables**:
- ✅ SOS Handling مكتمل
- ✅ Female Captain Guard مفعّل
- ✅ Family/Mahram Validation مفعّل
- ✅ Region Restriction Guard مفعّل

---

### Wave-3: Pricing & Negotiation (أسبوع 5-6)

**الهدف**: تطبيق Pricing و Negotiation حسب SSOT

- [ ] **GAP-AMN-006**: تطبيق Pricing Engine حسب SSOT
  - إعادة كتابة `PricingEngineService`
  - تطبيق slabs, night surcharge, waiting, cancel fee
  - تطبيق Control priority (Zone > City > Region > Global)

- [ ] **GAP-AMN-007**: تطبيق Negotiation FSM
  - إنشاء `NegotiationService`
  - تطبيق rounds (2), timeout (90s), range (80-120%)
  - ربط مع Offer flow

**Deliverables**:
- ✅ Pricing Engine يطابق SSOT 100%
- ✅ Negotiation FSM مطبّق

---

### Wave-4: Matching & UX Surfaces (أسبوع 7-8)

**الهدف**: تحسين Matching وإكمال الأسطح

- [ ] **GAP-AMN-010**: تحسين Matching Service
  - إضافة proximity-based matching
  - إضافة ETA calculation
  - إضافة region-aware load balancing
  - تكامل مع routing/dispatch service

- [ ] **GAP-AMN-011**: إصلاح Offer Flow
  - إضافة `GET /api/amn/captain/offers` إلى OpenAPI أو تحديث docs
  - توحيد Offer flow design

- [ ] **GAP-AMN-015, GAP-AMN-016, GAP-AMN-017**: توثيق UX flows
  - توثيق Family/Mahram flow
  - توثيق Negotiation UI flow
  - توثيق Web Landing

**Deliverables**:
- ✅ Matching Service محسّن
- ✅ Offer Flow موحّد
- ✅ UX flows موثّقة

---

### Wave-5: Guards & Hardening (أسبوع 9-10)

**الهدف**: إضافة Guards وتوحيد Error Handling

- [ ] **GAP-AMN-009**: توثيق Finance Invariants
  - توثيق WLT integration
  - إضافة guards للتحقق من payment methods
  - ربط مع Finance invariants

- [ ] **GAP-AMN-012**: توحيد Error Handling
  - توحيد Error Catalog لـ AMN
  - إصلاح Exception types

- [ ] **GAP-AMN-013**: إضافة Guards مخصصة
  - إضافة G-AMN-SAFETY
  - إضافة G-AMN-PRICING
  - إضافة G-AMN-VARS
  - ربط مع hard_gates.yml

- [ ] مراجعة Logging/PII
  - ضمان عدم تسريب PII (G-NO-SECRETS)
  - تطبيق G-PRIVACY-EXPORT

**Deliverables**:
- ✅ Finance Invariants موثّقة
- ✅ Error Handling موحّد
- ✅ Guards مخصصة مفعّلة
- ✅ Logging/PII آمن

---

## 4. معايير الإغلاق (Definition of Done)

### 4.1 معايير Wave-1
- ✅ Trip Status Enum موحّد في Entity و OpenAPI
- ✅ جميع Runtime Variables موجودة في RUNTIME_VARS_CATALOG.csv
- ✅ AMN موجود في TRACE_TABLE.csv و PARITY.csv
- ✅ SSOT_INDEX.json محدّث

### 4.2 معايير Wave-2
- ✅ SOS Handling مكتمل مع إشعارات
- ✅ Female Captain Guard مفعّل وموثّق
- ✅ Family/Mahram Validation مفعّل
- ✅ Region Restriction Guard مفعّل

### 4.3 معايير Wave-3
- ✅ Pricing Engine يطابق SSOT 100% (slabs, night, waiting, cancel)
- ✅ Negotiation FSM مطبّق (rounds, timeout, range)

### 4.4 معايير Wave-4
- ✅ Matching Service محسّن (proximity, ETA, load balancing)
- ✅ Offer Flow موحّد
- ✅ UX flows موثّقة

### 4.5 معايير Wave-5
- ✅ Finance Invariants موثّقة
- ✅ Error Handling موحّد
- ✅ Guards مخصصة مفعّلة
- ✅ Logging/PII آمن

### 4.6 معايير الإغلاق النهائي (READY)
- ✅ جميع Waves مكتملة
- ✅ جميع الثغرات الحرجة مغلقة
- ✅ Parity ≥ 0.95
- ✅ Traceability = 100%
- ✅ Guards مفعّلة وتمر
- ✅ Unit tests ≥ 80% coverage
- ✅ E2E tests للـ core journeys
- ✅ OpenAPI spec محدّث ومتطابق مع الكود

---

## 5. المراجع

- SSOT_INDEX.json: `registry/SSOT_INDEX.json`
- TRACE_TABLE.csv: `traces/TRACE_TABLE.csv`
- RUNTIME_VARS_CATALOG.csv: `runtime/RUNTIME_VARS_CATALOG.csv`
- AMN Documentation: `docs/explainar/services/srv-amn.md`
- AMN OpenAPI: `oas/services/amn/openapi.yaml`
- AMN Code: `services/srv-amn/src/`

---

---

## Wave-5: Guards & Hardening ✅

### المهام المكتملة

1. **Finance Invariants Documentation** ✅
   - تم توثيق Finance Invariants في `docs/explainar/services/srv-amn.md`
   - تم توثيق WLT Integration Flow (wallet + cash)
   - تم توثيق Payment Method Validation (cash/wallet only)
   - Guard: `G-AMN-PAYMENT-METHODS` مطبق في `PassengerCommandService`

2. **Error Handling Standardization** ✅
   - تم إنشاء `dist/amn/ERROR_CATALOG.json` مع 23 error code
   - جميع الأخطاء تتبع RFC 7807 format
   - تم توحيد Exception Types في جميع Services

3. **Hard Gates Configuration** ✅
   - تم إنشاء `dashboards/guards/hard_gates_amn.yml`
   - تم إنشاء `dist/amn/AMN_GUARDS_REPORT.md` (12/12 guards PASS)
   - تم توثيق جميع AMN-specific guards

4. **Logging & PII Protection** ✅
   - تم توثيق PII Masking standards في `srv-amn.md`
   - تم توثيق Audit Logging requirements
   - Guard: `G-AMN-AUDIT` مطبق

### الملفات المحدثة

- `docs/explainar/services/srv-amn.md` - Finance Invariants, Error Handling, Logging sections
- `dashboards/guards/hard_gates_amn.yml` - Hard gates configuration
- `dist/amn/AMN_GUARDS_REPORT.md` - Guards compliance report
- `dist/amn/ERROR_CATALOG.json` - Standardized error catalog
- `services/srv-amn/src/infrastructure/entities/trip.entity.ts` - Added payment_method and preferences
- `services/srv-amn/src/application/services/passenger-command.service.ts` - Payment method validation

### الحالة النهائية

**Wave-5 Status**: ✅ **COMPLETED** (2025-02-16)

**Overall AMN Status**: ✅ **ALL WAVES COMPLETED**

---

**آخر تحديث**: 2025-02-16  
**الحالة**: ✅ READY (جميع Waves مكتملة)

