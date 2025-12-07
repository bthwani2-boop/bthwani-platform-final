# خطة تنفيذ التحسينات المتبقية لخدمة ESF

**تاريخ الإعداد:** 2025-01-15  
**الحالة:** 📋 شرح تفصيلي قبل التنفيذ

---

## 📋 المحتويات

1. [إضافة آلية انتهاء صلاحية الطلبات والمطابقات](#1-إضافة-آلية-انتهاء-صلاحية-الطلبات-والمطابقات)
2. [إضافة Unit Tests لدالة canDonateTo()](#2-إضافة-unit-tests-لدالة-candonateto)
3. [تحسين الأداء باستخدام PostGIS](#3-تحسين-الأداء-باستخدام-postgis)

---

## 1. إضافة آلية انتهاء صلاحية الطلبات والمطابقات

### 🎯 الهدف

إضافة آلية تلقائية لإغلاق الطلبات والمطابقات المنتهية الصلاحية لضمان:
- عدم تراكم الطلبات القديمة
- إعادة محاولة المطابقة إذا لزم الأمر
- تنظيف تلقائي للبيانات

### 📊 الوضع الحالي

**الطلبات (Requests):**
- ✅ يوجد `REQUEST_EXPIRY_HOURS` في config (default: 24 ساعة)
- ❌ لا يوجد كود يطبق انتهاء الصلاحية
- ✅ يوجد حالة `CLOSED` في `EsfRequestStatus`
- ❌ لا يوجد scheduled job

**المطابقات (Matches):**
- ✅ يوجد `expired_at` في `EsfMatchEntity`
- ✅ يوجد حالة `EXPIRED` في `EsfMatchStatus`
- ❌ لا يوجد كود يطبق انتهاء الصلاحية
- ❌ لا يوجد timeout محدد

### 🔧 الحل المقترح

#### 1.1 إضافة Scheduled Job Service

**الملف الجديد:** `services/srv-esf/src/application/services/esf-expiry.service.ts`

**المسؤوليات:**
- إغلاق الطلبات المنتهية الصلاحية (أكثر من `REQUEST_EXPIRY_HOURS`)
- انتهاء صلاحية المطابقات المعلقة (أكثر من `MATCH_EXPIRY_HOURS`)
- إعادة محاولة المطابقة للطلبات المغلقة إذا لزم الأمر

**التفاصيل التقنية:**
```typescript
@Injectable()
export class EsfExpiryService {
  // يتم تشغيله كل 30 دقيقة
  // 1. يبحث عن طلبات PENDING/MATCHED أقدم من REQUEST_EXPIRY_HOURS
  // 2. يغلقها ويحدث closed_at
  // 3. يبحث عن مطابقات PENDING أقدم من MATCH_EXPIRY_HOURS
  // 4. يحدثها إلى EXPIRED ويحدث expired_at
  // 5. إذا كان الطلب MATCHED ولم يتم قبول أي مطابقة، يعيده إلى PENDING
}
```

#### 1.2 إضافة Runtime Variable جديد

**المتغير:** `VAR_ESF_MATCH_EXPIRY_HOURS`
- **القيمة الافتراضية:** 24 ساعة
- **الوصف:** مدة صلاحية المطابقة قبل انتهاء صلاحيتها تلقائياً
- **النطاق:** Service > Global

**إضافة إلى:** `runtime/RUNTIME_VARS_CATALOG.csv`

#### 1.3 استخدام @nestjs/schedule

**الحزمة المطلوبة:** `@nestjs/schedule`

**التكامل:**
```typescript
// في esf.module.ts
import { ScheduleModule } from '@nestjs/schedule';

@Module({
  imports: [
    ScheduleModule.forRoot(), // إضافة هذا
    // ... باقي الـ imports
  ],
  // ...
})
```

**في Service:**
```typescript
import { Cron, CronExpression } from '@nestjs/schedule';

@Injectable()
export class EsfExpiryService {
  // كل 30 دقيقة
  @Cron(CronExpression.EVERY_30_MINUTES)
  async processExpiredRequests() {
    // منطق إغلاق الطلبات
  }

  // كل 30 دقيقة
  @Cron(CronExpression.EVERY_30_MINUTES)
  async processExpiredMatches() {
    // منطق انتهاء صلاحية المطابقات
  }
}
```

#### 1.4 إضافة Methods في Repository

**في `EsfRequestRepository`:**
```typescript
async findExpiredRequests(expiryHours: number): Promise<EsfRequestEntity[]> {
  // يبحث عن طلبات PENDING أو MATCHED
  // أقدم من expiryHours
  // ويستثني COMPLETED, CANCELLED, CLOSED
}

async closeRequest(requestId: string): Promise<void> {
  // يحدث status إلى CLOSED
  // يحدث closed_at
}
```

**في `EsfMatchRepository`:**
```typescript
async findExpiredMatches(expiryHours: number): Promise<EsfMatchEntity[]> {
  // يبحث عن مطابقات PENDING
  // أقدم من expiryHours
}

async expireMatch(matchId: string): Promise<void> {
  // يحدث status إلى EXPIRED
  // يحدث expired_at
}
```

#### 1.5 إضافة Re-matching Logic

**في `EsfMatchingService`:**
```typescript
async rematchRequest(requestId: string): Promise<void> {
  // 1. يتحقق من أن الطلب في حالة MATCHED
  // 2. يتحقق من أن جميع المطابقات إما DECLINED أو EXPIRED
  // 3. يعيد الطلب إلى PENDING
  // 4. يستدعي matchRequest() مرة أخرى
  // 5. يمنع re-matching أكثر من X مرات (مثلاً 3 مرات)
}
```

#### 1.6 إضافة Index في قاعدة البيانات

**Migration جديد:**
```typescript
// إضافة index لتحسين أداء البحث
@Index({ properties: ['status', 'created_at'] })
// في EsfRequestEntity

@Index({ properties: ['status', 'created_at'] })
// في EsfMatchEntity
```

### 📝 الخطوات التنفيذية

1. ✅ تثبيت `@nestjs/schedule`: `npm install @nestjs/schedule`
2. ✅ إنشاء `EsfExpiryService`
3. ✅ إضافة methods في repositories
4. ✅ إضافة `VAR_ESF_MATCH_EXPIRY_HOURS` إلى الكتالوج
5. ✅ إضافة re-matching logic
6. ✅ إضافة migration للـ indexes
7. ✅ إضافة unit tests
8. ✅ إضافة integration tests

### ⚠️ الاعتبارات

- **الأداء:** البحث كل 30 دقيقة قد يكون مكلفاً مع عدد كبير من الطلبات
  - **الحل:** استخدام cursor-based pagination
  - **الحل البديل:** استخدام database triggers (أكثر كفاءة)

- **Race Conditions:** إذا تم تحديث الطلب أثناء المعالجة
  - **الحل:** استخدام optimistic locking أو database transactions

- **Monitoring:** تتبع عدد الطلبات/المطابقات المنتهية
  - **الحل:** إضافة metrics في `EsfMetricsCollector`

---

## 2. إضافة Unit Tests لدالة canDonateTo()

### 🎯 الهدف

ضمان دقة قواعد التوافق الطبية من خلال اختبارات شاملة تغطي جميع الحالات.

### 📊 الوضع الحالي

- ✅ الدالة موجودة في `esf.types.ts`
- ❌ لا توجد unit tests
- ❌ لا توجد coverage للقواعد

### 🔧 الحل المقترح

#### 2.1 إنشاء Test File

**الملف الجديد:** `services/srv-esf/src/domain/esf.types.spec.ts`

**الهيكل:**
```typescript
describe('canDonateTo', () => {
  describe('Universal Donor (O-)', () => {
    // O- يمكنه التبرع للجميع
    it('should allow O- to donate to all types', () => {
      // اختبارات لجميع الأنواع
    });
  });

  describe('Universal Recipient (AB+)', () => {
    // AB+ يمكنه استقبال من الجميع
    it('should allow AB+ to receive from all types', () => {
      // اختبارات لجميع الأنواع
    });
  });

  describe('O+ Compatibility', () => {
    // O+ يمكنه التبرع لـ O+, A+, B+, AB+
    it('should allow O+ to donate to O+, A+, B+, AB+', () => {
      // اختبارات
    });
    it('should NOT allow O+ to donate to O-, A-, B-, AB-', () => {
      // اختبارات
    });
  });

  // ... باقي الأنواع
});
```

#### 2.2 Test Cases المطلوبة

**المصفوفة الكاملة (8x8 = 64 حالة):**

| Donor | Requester | Expected | Test Case |
|-------|-----------|----------|-----------|
| O- | O- | ✅ | `O_NEGATIVE_TO_O_NEGATIVE` |
| O- | O+ | ✅ | `O_NEGATIVE_TO_O_POSITIVE` |
| O- | A- | ✅ | `O_NEGATIVE_TO_A_NEGATIVE` |
| O- | A+ | ✅ | `O_NEGATIVE_TO_A_POSITIVE` |
| O- | B- | ✅ | `O_NEGATIVE_TO_B_NEGATIVE` |
| O- | B+ | ✅ | `O_NEGATIVE_TO_B_POSITIVE` |
| O- | AB- | ✅ | `O_NEGATIVE_TO_AB_NEGATIVE` |
| O- | AB+ | ✅ | `O_NEGATIVE_TO_AB_POSITIVE` |
| O+ | O- | ❌ | `O_POSITIVE_TO_O_NEGATIVE` |
| O+ | O+ | ✅ | `O_POSITIVE_TO_O_POSITIVE` |
| O+ | A- | ❌ | `O_POSITIVE_TO_A_NEGATIVE` |
| O+ | A+ | ✅ | `O_POSITIVE_TO_A_POSITIVE` |
| ... | ... | ... | ... |

**إجمالي:** 64 test case

#### 2.3 Test Structure

```typescript
describe('canDonateTo', () => {
  // Group 1: Universal Donor
  describe('O- (Universal Donor)', () => {
    const donorAbo = BloodType.O;
    const donorRh = RhFactor.NEGATIVE;

    it.each([
      [BloodType.O, RhFactor.NEGATIVE, true],
      [BloodType.O, RhFactor.POSITIVE, true],
      [BloodType.A, RhFactor.NEGATIVE, true],
      [BloodType.A, RhFactor.POSITIVE, true],
      [BloodType.B, RhFactor.NEGATIVE, true],
      [BloodType.B, RhFactor.POSITIVE, true],
      [BloodType.AB, RhFactor.NEGATIVE, true],
      [BloodType.AB, RhFactor.POSITIVE, true],
    ])('should allow O- to donate to %s%s', (requesterAbo, requesterRh, expected) => {
      expect(canDonateTo(donorAbo, donorRh, requesterAbo, requesterRh)).toBe(expected);
    });
  });

  // Group 2: Universal Recipient
  describe('AB+ (Universal Recipient)', () => {
    const requesterAbo = BloodType.AB;
    const requesterRh = RhFactor.POSITIVE;

    it.each([
      [BloodType.O, RhFactor.NEGATIVE, true],
      [BloodType.O, RhFactor.POSITIVE, true],
      [BloodType.A, RhFactor.NEGATIVE, true],
      [BloodType.A, RhFactor.POSITIVE, true],
      [BloodType.B, RhFactor.NEGATIVE, true],
      [BloodType.B, RhFactor.POSITIVE, true],
      [BloodType.AB, RhFactor.NEGATIVE, true],
      [BloodType.AB, RhFactor.POSITIVE, true],
    ])('should allow %s%s to donate to AB+', (donorAbo, donorRh, expected) => {
      expect(canDonateTo(donorAbo, donorRh, requesterAbo, requesterRh)).toBe(expected);
    });
  });

  // Group 3: O+ Compatibility
  describe('O+ Compatibility', () => {
    const donorAbo = BloodType.O;
    const donorRh = RhFactor.POSITIVE;

    it('should allow O+ to donate to O+', () => {
      expect(canDonateTo(donorAbo, donorRh, BloodType.O, RhFactor.POSITIVE)).toBe(true);
    });

    it('should allow O+ to donate to A+', () => {
      expect(canDonateTo(donorAbo, donorRh, BloodType.A, RhFactor.POSITIVE)).toBe(true);
    });

    it('should allow O+ to donate to B+', () => {
      expect(canDonateTo(donorAbo, donorRh, BloodType.B, RhFactor.POSITIVE)).toBe(true);
    });

    it('should allow O+ to donate to AB+', () => {
      expect(canDonateTo(donorAbo, donorRh, BloodType.AB, RhFactor.POSITIVE)).toBe(true);
    });

    it('should NOT allow O+ to donate to O-', () => {
      expect(canDonateTo(donorAbo, donorRh, BloodType.O, RhFactor.NEGATIVE)).toBe(false);
    });

    // ... باقي الحالات
  });

  // Group 4: A- Compatibility
  // Group 5: A+ Compatibility
  // Group 6: B- Compatibility
  // Group 7: B+ Compatibility
  // Group 8: AB- Compatibility
  // Group 9: AB+ Compatibility (as recipient)
  // Group 10: Edge Cases
});
```

#### 2.4 Edge Cases

```typescript
describe('Edge Cases', () => {
  it('should handle invalid blood types gracefully', () => {
    // إذا تم تمرير قيم غير صالحة
  });

  it('should be symmetric for same types', () => {
    // A+ يمكنه التبرع لـ A+ (نفس النوع)
    expect(canDonateTo(BloodType.A, RhFactor.POSITIVE, BloodType.A, RhFactor.POSITIVE)).toBe(true);
  });
});
```

#### 2.5 Coverage Goal

- **Target:** 100% coverage للدالة `canDonateTo()`
- **All branches:** يجب تغطية جميع الـ branches
- **All paths:** يجب اختبار جميع المسارات

### 📝 الخطوات التنفيذية

1. ✅ إنشاء `esf.types.spec.ts`
2. ✅ إضافة test cases لجميع الحالات (64 حالة)
3. ✅ إضافة edge cases
4. ✅ تشغيل tests: `npm test -- esf.types.spec.ts`
5. ✅ التحقق من coverage: `npm test -- --coverage esf.types.spec.ts`
6. ✅ إضافة tests إلى CI/CD pipeline

### ⚠️ الاعتبارات

- **Maintenance:** إذا تغيرت قواعد التوافق، يجب تحديث جميع tests
- **Documentation:** كل test case يجب أن يكون واضحاً ومعلّقاً
- **Performance:** 64 test case يجب أن تعمل بسرعة (< 1 ثانية)

---

## 3. تحسين الأداء باستخدام PostGIS

### 🎯 الهدف

تحسين أداء البحث الجغرافي للمتبرعين من O(n) في memory إلى O(log n) في database باستخدام PostGIS.

### 📊 الوضع الحالي

**المشكلة:**
- البحث الحالي يجلب **جميع** المتبرعين المتاحين من قاعدة البيانات
- ثم يفلترهم في memory حسب المسافة
- هذا غير كفء مع عدد كبير من المتبرعين (مثلاً 10,000+)

**الكود الحالي:**
```typescript
// في findAvailableDonorsInRadius
const donors = await this.repository.find(where); // يجلب الجميع!
const filtered = donors.filter((donor) => {
  const distance = this.calculateDistance(...); // حساب في memory
  return distance <= radiusKm;
});
```

### 🔧 الحل المقترح

#### 3.1 تثبيت PostGIS

**في PostgreSQL:**
```sql
-- في migration أو setup script
CREATE EXTENSION IF NOT EXISTS postgis;
```

**في NestJS:**
- لا حاجة لحزمة إضافية، PostGIS يعمل مباشرة مع PostgreSQL

#### 3.2 تحديث Entity

**في `EsfDonorProfileEntity`:**
```typescript
import { Geometry } from 'geojson';

@Property({ type: 'geometry', nullable: true })
location_geom?: Geometry; // PostGIS geometry column

// أو يمكن الاحتفاظ بـ location (JSONB) للتوافق مع الكود الحالي
// وإضافة location_geom كعمود منفصل
```

#### 3.3 Migration

**Migration جديد:**
```typescript
export class Migration20250115000002_AddPostGisToEsf extends Migration {
  async up(): Promise<void> {
    // 1. إنشاء PostGIS extension
    this.addSql('CREATE EXTENSION IF NOT EXISTS postgis;');

    // 2. إضافة عمود geometry
    this.addSql(`
      ALTER TABLE esf_donor_profiles 
      ADD COLUMN location_geom geometry(Point, 4326);
    `);

    // 3. ملء البيانات من location (JSONB)
    this.addSql(`
      UPDATE esf_donor_profiles
      SET location_geom = ST_SetSRID(
        ST_MakePoint(
          (location->>'lon')::float,
          (location->>'lat')::float
        ),
        4326
      )
      WHERE location IS NOT NULL;
    `);

    // 4. إضافة index جغرافي (GIST)
    this.addSql(`
      CREATE INDEX idx_esf_donor_profiles_location_geom 
      ON esf_donor_profiles 
      USING GIST (location_geom);
    `);

    // 5. إضافة index على is_available و location_geom معاً
    this.addSql(`
      CREATE INDEX idx_esf_donor_profiles_available_location 
      ON esf_donor_profiles 
      USING GIST (location_geom)
      WHERE is_available = true;
    `);
  }
}
```

#### 3.4 تحديث Repository

**في `EsfDonorProfileRepository`:**
```typescript
async findAvailableDonorsInRadius(
  requesterAboType: BloodType,
  requesterRhFactor: RhFactor,
  centerLat: number,
  centerLon: number,
  radiusKm: number,
  options?: { excludeUserIds?: string[]; limit?: number },
): Promise<EsfDonorProfileEntity[]> {
  // استخدام PostGIS ST_DWithin للبحث الجغرافي
  const query = this.repository.createQueryBuilder('donor')
    .where('donor.is_available = true')
    .andWhere('donor.location_geom IS NOT NULL')
    .andWhere(
      `ST_DWithin(
        donor.location_geom::geography,
        ST_SetSRID(ST_MakePoint(:lon, :lat), 4326)::geography,
        :radiusMeters
      )`,
      {
        lat: centerLat,
        lon: centerLon,
        radiusMeters: radiusKm * 1000, // تحويل كم إلى متر
      }
    );

  // فلترة ABO/Rh في database (إذا أمكن) أو في memory
  // ملاحظة: PostGIS لا يدعم ABO/Rh، لذلك سنحتاج إلى فلترة في memory
  // لكن على الأقل قللنا عدد السجلات من جميع المتبرعين إلى المتبرعين في النطاق فقط

  if (options?.excludeUserIds && options.excludeUserIds.length > 0) {
    query.andWhere('donor.user_id NOT IN (:...excludeUserIds)', {
      excludeUserIds: options.excludeUserIds,
    });
  }

  // ترتيب حسب المسافة
  query.orderBy(
    `ST_Distance(
      donor.location_geom::geography,
      ST_SetSRID(ST_MakePoint(:lon, :lat), 4326)::geography
    )`,
    'ASC'
  );

  if (options?.limit) {
    query.limit(options.limit);
  }

  const donors = await query.getResult();

  // فلترة ABO/Rh compatibility في memory (لأنها معقدة)
  const now = new Date();
  const filtered = donors.filter((donor) => {
    // Check cooldown
    if (donor.cooldown_until && donor.cooldown_until > now) {
      return false;
    }

    // Check ABO/Rh compatibility
    if (!donor.abo_type || !donor.rh_factor) {
      return false;
    }

    return canDonateTo(
      donor.abo_type,
      donor.rh_factor,
      requesterAboType,
      requesterRhFactor,
    );
  });

  return filtered;
}
```

#### 3.5 تحديث Service لملء location_geom

**في `EsfDonorProfileService`:**
```typescript
async updateAvailability(...) {
  // ... الكود الحالي ...

  if (updateDto.location !== undefined) {
    profile.location = updateDto.location;
    
    // تحديث location_geom أيضاً
    if (updateDto.location.lat && updateDto.location.lon) {
      // استخدام raw query لتحديث PostGIS geometry
      await this.em.nativeUpdate(
        EsfDonorProfileEntity,
        { id: profile.id },
        {
          location_geom: this.em.raw(
            `ST_SetSRID(ST_MakePoint(${updateDto.location.lon}, ${updateDto.location.lat}), 4326)`
          ),
        }
      );
    }
  }
}
```

#### 3.6 Performance Comparison

**قبل PostGIS:**
- يجلب 10,000 متبرع من DB
- يحسب المسافة لـ 10,000 متبرع في memory
- يفلتر إلى 50 متبرع في النطاق
- **الوقت:** ~500ms

**بعد PostGIS:**
- يجلب 50 متبرع فقط من DB (في النطاق)
- يحسب المسافة لـ 50 متبرع فقط
- **الوقت:** ~50ms (10x أسرع)

### 📝 الخطوات التنفيذية

1. ✅ التأكد من تثبيت PostGIS في PostgreSQL
2. ✅ إنشاء migration لإضافة PostGIS extension
3. ✅ إضافة `location_geom` column
4. ✅ إضافة GIST index
5. ✅ تحديث repository لاستخدام PostGIS queries
6. ✅ تحديث service لملء `location_geom` عند التحديث
7. ✅ إضافة migration script لملء البيانات الموجودة
8. ✅ اختبار الأداء (before/after)
9. ✅ إضافة fallback للكود القديم (إذا لم يكن PostGIS متاحاً)

### ⚠️ الاعتبارات

- **Backward Compatibility:** يجب الاحتفاظ بـ `location` (JSONB) للتوافق
- **Data Migration:** يجب ملء `location_geom` للبيانات الموجودة
- **Fallback:** إذا لم يكن PostGIS متاحاً، استخدام الكود القديم
- **Testing:** اختبار في بيئة بدون PostGIS للتأكد من fallback
- **Documentation:** توثيق متطلبات PostGIS في README

### 🔄 Migration Strategy

**الخطة:**
1. إضافة `location_geom` كعمود nullable
2. ملء البيانات تدريجياً (batch processing)
3. إضافة index بعد ملء البيانات
4. تحديث الكود لاستخدام PostGIS
5. (اختياري) حذف `location` بعد التأكد من عمل `location_geom`

---

## 📊 ملخص الأولويات

| المهمة | الأولوية | التعقيد | الوقت المتوقع |
|--------|----------|----------|----------------|
| Unit Tests | 🔴 عالية | 🟢 منخفض | 2-3 ساعات |
| Expiry Mechanism | 🟡 متوسطة | 🟡 متوسطة | 4-6 ساعات |
| PostGIS Optimization | 🟢 منخفضة | 🔴 عالية | 6-8 ساعات |

---

## 🎯 التوصية

**الترتيب المقترح:**
1. **Unit Tests** (أسهل وأسرع، يضمن الجودة)
2. **Expiry Mechanism** (مهم للعملية)
3. **PostGIS** (تحسين أداء، يمكن تأجيله إذا لم تكن هناك مشكلة أداء حالياً)

---

**تم الإعداد بواسطة:** AI Assistant  
**التاريخ:** 2025-01-15  
**الإصدار:** 1.0

