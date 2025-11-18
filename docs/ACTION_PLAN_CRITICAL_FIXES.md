# خطة العمل - الإصلاحات الحرجة

**تاريخ الإنشاء**: 2025-01-XX  
**الأولوية**: 🔴 **CRITICAL**  
**الهدف**: إصلاح جميع المشاكل الحرجة التي تمنع الإنتاج

---

## 🎯 الأهداف

1. ✅ WLT build passing (0 errors)
2. ✅ ESF database setup ومigrations مشغلة
3. ✅ AMN Wave-1 مكتمل (Parity & Vars)

---

## 📋 Phase 1: WLT Build Fixes

### الخطوة 1.1: تحديد الملفات المتأثرة

**الأوامر**:
```bash
# في PowerShell
cd services/srv-wlt
npx tsc --noEmit 2>&1 | Select-String "error TS" | Measure-Object
```

**النتيجة المتوقعة**: ~155 errors

### الخطوة 1.2: إصلاح Optional Property Assignments

**المشكلة**: `exactOptionalPropertyTypes: true` يمنع تعيين `undefined` مباشرة

**الحل**:
```typescript
// ❌ خطأ
entity.optional_field = value; // حيث value قد يكون undefined

// ✅ صحيح
if (value !== undefined) {
  entity.optional_field = value;
}
// أو
entity.optional_field = value ?? undefined;
```

**الملفات المتأثرة**: ~30 ملف

### الخطوة 1.3: إصلاح Parameter Ordering

**المشكلة**: Required parameters يجب أن تأتي قبل optional

**الحل**:
```typescript
// ❌ خطأ
method(@Query('opt') opt?: string, @Param('req') req: string)

// ✅ صحيح
method(@Param('req') req: string, @Query('opt') opt?: string)
```

**الملفات المتأثرة**: ~5 controllers

### الخطوة 1.4: إصلاح Interface Mismatches

**المشكلة**: تعارضات بين interfaces و implementations

**الحل**: مراجعة وتوحيد جميع interfaces

**الملفات المتأثرة**: ~10 ملفات

### الخطوة 1.5: التحقق من Build

```bash
cd services/srv-wlt
npm run build
npx tsc --noEmit
```

**المعيار**: 0 errors

**التقدير**: 30-60 دقيقة

---

## 📋 Phase 2: ESF Database Setup

### الخطوة 2.1: إعداد PostgreSQL

**الخيارات**:
1. Docker Compose (موصى به)
2. Local PostgreSQL installation
3. Remote PostgreSQL server

**Docker Compose** (موصى به):
```yaml
# docker-compose.yml
services:
  postgres:
    image: postgres:15-alpine
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
      POSTGRES_DB: bthwani_dev
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data

volumes:
  postgres_data:
```

**الأوامر**:
```bash
docker-compose up -d postgres
```

### الخطوة 2.2: التحقق من الاتصال

```bash
# اختبار الاتصال
psql -h localhost -p 5432 -U postgres -d bthwani_dev
```

**أو استخدام Environment Variables**:
```env
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=postgres
DB_NAME=bthwani_dev
```

### الخطوة 2.3: تشغيل Migrations

```bash
cd services/srv-esf
npm run migration:up
```

**Migrations المتوقعة**:
1. `Migration20250115000001_CreateEsfTables.ts`
2. `Migration20250115000002_AddIndexesToEsfEntities.ts`
3. `Migration20250115000003_AddDistrictIndexesToEsf.ts`

### الخطوة 2.4: تثبيت @nestjs/schedule

```bash
cd services/srv-esf
npm install @nestjs/schedule
```

**التحقق**: `package.json` يحتوي على `@nestjs/schedule`

### الخطوة 2.5: تفعيل Expiry Service

**الملف**: `services/srv-esf/src/application/services/esf-expiry.service.ts`

**التحقق**:
- ✅ Service موجود
- ✅ Scheduled jobs محددة
- ✅ Module مُسجّل في `esf.module.ts`

**اختبار**:
```bash
npm run start:dev
# مراقبة logs للـ scheduled jobs
```

**التقدير**: 2-4 ساعات

---

## 📋 Phase 3: AMN Wave-1 (Parity & Vars)

### الخطوة 3.1: GAP-AMN-001 - توحيد Trip Status Enum

**المشكلة**:
- Entity: `PENDING`, `ASSIGNED`, `ARRIVED`, `STARTED`, `COMPLETED`, `CANCELLED`, `SOS`
- OpenAPI: `pending`, `searching`, `accepted`, `arrived`, `onboard`, `in_trip`, `completed`, `cancelled`, `disputed`

**الحل**:
1. تحديث Entity enum لتشمل جميع الحالات:
```typescript
enum TripStatus {
  PENDING = 'PENDING',
  SEARCHING = 'SEARCHING',
  ASSIGNED = 'ASSIGNED', // أو ACCEPTED
  ARRIVED = 'ARRIVED',
  ONBOARD = 'ONBOARD',
  STARTED = 'STARTED', // أو IN_TRIP
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
  DISPUTED = 'DISPUTED',
  SOS = 'SOS'
}
```

2. تحديث OpenAPI schema لتطابق Entity
3. توثيق State Machine

**الملفات**:
- `services/srv-amn/src/infrastructure/entities/trip.entity.ts`
- `oas/services/amn/openapi.yaml`

### الخطوة 3.2: GAP-AMN-008 - توحيد Runtime Variables

**المشكلة**:
- تعارض أسماء: `VAR_AMN_DEFAULT_BASE_FARE_YER` vs `VAR_AMN_BASE_FARE_YER`
- متغيرات مستخدمة لكن غير موجودة في RUNTIME_VARS_CATALOG.csv

**الحل**:
1. توحيد الأسماء (إزالة `DEFAULT_` أو إضافتها في كل مكان)
2. إضافة جميع المتغيرات إلى `runtime/RUNTIME_VARS_CATALOG.csv`:
   - `VAR_AMN_BASE_FARE_YER`
   - `VAR_AMN_PER_KM_RATE_YER`
   - `VAR_AMN_MIN_FARE_YER`
   - `VAR_AMN_QUOTE_EXPIRY_MINUTES`
   - `VAR_AMN_MAX_MATCH_RADIUS_KM`
   - `VAR_AMN_MATCH_BATCH_SIZE`
   - `VAR_AMN_MAX_TRIP_DURATION_HOURS`
   - `VAR_AMN_SOS_RESPONSE_TIMEOUT_SECONDS`

3. تحديث `amn.config.ts` و `pricing-engine.service.ts`

**الملفات**:
- `runtime/RUNTIME_VARS_CATALOG.csv`
- `services/srv-amn/src/infrastructure/config/amn.config.ts`
- `services/srv-amn/src/application/services/pricing-engine.service.ts`

### الخطوة 3.3: GAP-AMN-014 - إضافة AMN إلى TRACE/PARITY

**المطلوب**:
1. إضافة screens إلى `traces/TRACE_TABLE.csv`
2. إنشاء `traces/PARITY_AMN.csv`
3. تحديث `registry/SSOT_INDEX.json` مع artifacts

**الملفات**:
- `traces/TRACE_TABLE.csv`
- `traces/PARITY_AMN.csv` (جديد)
- `registry/SSOT_INDEX.json`

**التقدير**: 1-2 أيام

---

## ✅ معايير الإغلاق

### Phase 1: WLT Build
- [ ] `npx tsc --noEmit` = 0 errors
- [ ] `npm run build` = success
- [ ] جميع optional assignments مُصلحة
- [ ] جميع parameter ordering مُصلحة

### Phase 2: ESF Database
- [ ] PostgreSQL قيد التشغيل
- [ ] جميع migrations مشغلة (3 migrations)
- [ ] `@nestjs/schedule` مثبت
- [ ] Expiry Service يعمل (logs تظهر scheduled jobs)

### Phase 3: AMN Wave-1
- [ ] Trip Status Enum موحّد (Entity = OpenAPI)
- [ ] جميع Runtime Variables موجودة في RUNTIME_VARS_CATALOG.csv
- [ ] AMN موجود في TRACE_TABLE.csv
- [ ] PARITY_AMN.csv موجود
- [ ] SSOT_INDEX.json محدّث

---

## 📊 Progress Tracking

| Phase | Status | Progress | Estimated Time |
|-------|--------|----------|----------------|
| Phase 1: WLT Build | ⏳ Pending | 0% | 30-60 min |
| Phase 2: ESF DB | ⏳ Pending | 0% | 2-4 hours |
| Phase 3: AMN Wave-1 | ⏳ Pending | 0% | 1-2 days |

**Total Estimated Time**: 2-3 days

---

**آخر تحديث**: 2025-01-XX

