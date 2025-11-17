# 🔍 تحليل: إضافة منطق المطابقة بناءً على المديرية والمنطقة (District/Subdistrict)

**التاريخ:** 2025-01-15  
**الخدمة:** ESF (اسعفني)

---

## 📊 الوضع الحالي

### 1. الحقول المتاحة في Database

#### EsfRequestEntity:
```typescript
city!: string;                    // ✅ مطلوب
district?: string;                // ✅ موجود (اختياري)
location?: { lat: number; lon: number };  // ✅ موجود (اختياري)
```

#### EsfDonorProfileEntity:
```typescript
city?: string;                    // ✅ موجود (اختياري)
district?: string;                // ✅ موجود (اختياري)
location?: { lat: number; lon: number };  // ✅ موجود (اختياري)
```

### 2. منطق المطابقة الحالي

**الملف:** `esf-matching.service.ts`

```typescript
if (request.location) {
  // يستخدم findAvailableDonorsInRadius() - بحث جغرافي
  donors = await this.donorProfileRepository.findAvailableDonorsInRadius(
    request.abo_type,
    request.rh_factor,
    request.location.lat,
    request.location.lon,
    this.maxRadiusKm,
    ...
  );
} else {
  // يستخدم findAvailableDonors() - بحث بالمدينة فقط
  donors = await this.donorProfileRepository.findAvailableDonors(
    request.abo_type,
    request.rh_factor,
    request.city,  // فقط المدينة
    ...
  );
}
```

**المشكلة:**
- ❌ لا يستخدم `district` في البحث
- ❌ إذا لم يكن هناك `location`، البحث يكون على `city` فقط
- ❌ لا يوجد دعم لـ `subdistrict`

---

## ✅ ما هو متاح حالياً

### 1. Database Schema
- ✅ `district` موجود في كلا الجدولين
- ✅ `city` موجود في كلا الجدولين
- ✅ `location` موجود (lat/lon)

### 2. DTOs
- ✅ `CreateRequestDto` يقبل `district` (اختياري)
- ✅ `UpdateAvailabilityDto` يقبل `district` (اختياري)

### 3. Indexes
- ✅ Index على `city` في `esf_requests`
- ✅ Index على `city` في `esf_donor_profiles`
- ❌ **لا يوجد index على `district`**

---

## 🎯 ما يريده المستخدم

### السيناريو:
1. المستخدم يدخل منطقته كـ **district** أو **subdistrict**
2. النظام يتعرف عليها كـ **مديرية ومنطقة** (وليس موقع محدد بالإحداثيات)
3. البحث يكون على أساس **district/subdistrict** بدلاً من location الجغرافي

### الفرق:
- **الحالي:** البحث على `city` فقط إذا لم يكن هناك `location`
- **المطلوب:** البحث على `district` أو `subdistrict` إذا تم إدخالهما

---

## 💡 الحل المقترح

### الخيار 1: استخدام `district` الموجود (الأسهل)

**المزايا:**
- ✅ لا يحتاج migration (الحقل موجود)
- ✅ سريع التنفيذ
- ✅ متوافق مع البيانات الحالية

**التعديلات المطلوبة:**
1. إضافة index على `district` في كلا الجدولين
2. تعديل `findAvailableDonors()` ليقبل `district` كمعامل
3. تعديل منطق المطابقة في `esf-matching.service.ts`
4. إضافة `district` filter في Repository

### الخيار 2: إضافة `subdistrict` كحقل جديد

**المزايا:**
- ✅ أكثر دقة (district + subdistrict)
- ✅ يدعم التسلسل الهرمي (city → district → subdistrict)

**التعديلات المطلوبة:**
1. إضافة `subdistrict` في Entities
2. Migration لإضافة الحقل
3. إضافة index على `subdistrict`
4. تعديل DTOs
5. تعديل منطق المطابقة

---

## 🔧 التعديلات المطلوبة (الخيار 1 - الأسهل)

### 1. إضافة Index على District

**Migration جديدة:**
```sql
CREATE INDEX IF NOT EXISTS idx_esf_requests_district 
ON esf_requests(district, city, status);

CREATE INDEX IF NOT EXISTS idx_esf_donor_profiles_district 
ON esf_donor_profiles(district, city, is_available);
```

### 2. تعديل Repository

**الملف:** `esf-donor-profile.repository.ts`

```typescript
async findAvailableDonors(
  requesterAboType: BloodType,
  requesterRhFactor: RhFactor,
  city?: string,
  district?: string,  // ✅ إضافة district
  options?: { excludeUserIds?: string[]; limit?: number },
): Promise<EsfDonorProfileEntity[]> {
  const where: Record<string, unknown> = {
    is_available: true,
  };

  if (city) {
    where.city = city;
  }

  // ✅ إضافة filter على district
  if (district) {
    where.district = district;
  }

  // ... باقي الكود
}
```

### 3. تعديل Matching Service

**الملف:** `esf-matching.service.ts`

```typescript
async matchRequest(requestId: string): Promise<void> {
  const request = await this.requestRepository.findOne(requestId);
  if (!request || request.status !== EsfRequestStatus.PENDING) {
    return;
  }

  let donors: Awaited<ReturnType<typeof this.donorProfileRepository.findAvailableDonors>>;

  if (request.location) {
    // ✅ البحث الجغرافي (كما هو)
    donors = await this.donorProfileRepository.findAvailableDonorsInRadius(
      request.abo_type,
      request.rh_factor,
      request.location.lat,
      request.location.lon,
      this.maxRadiusKm,
      {
        excludeUserIds: [request.requester_id],
        limit: this.batchSize,
      },
    );
  } else if (request.district) {
    // ✅ البحث على district (جديد)
    donors = await this.donorProfileRepository.findAvailableDonors(
      request.abo_type,
      request.rh_factor,
      request.city,
      request.district,  // ✅ تمرير district
      {
        excludeUserIds: [request.requester_id],
        limit: this.batchSize,
      },
    );
  } else {
    // ✅ البحث على city فقط (كما هو)
    donors = await this.donorProfileRepository.findAvailableDonors(
      request.abo_type,
      request.rh_factor,
      request.city,
      undefined,  // لا district
      {
        excludeUserIds: [request.requester_id],
        limit: this.batchSize,
      },
    );
  }

  // ... باقي الكود
}
```

### 4. تعديل DTO (اختياري - للتوضيح)

**الملف:** `create-request.dto.ts`

```typescript
export class CreateRequestDto {
  // ... الحقول الموجودة

  @IsString()
  @IsOptional()
  @MaxLength(255)
  district?: string;  // ✅ موجود بالفعل

  // يمكن إضافة validation أو documentation
  // @ApiProperty({ description: 'District name (e.g., مديرية الصافية)' })
}
```

---

## 📋 الخيار 2: إضافة Subdistrict

إذا أردت إضافة `subdistrict` كحقل منفصل:

### 1. Migration
```sql
ALTER TABLE esf_requests 
ADD COLUMN IF NOT EXISTS subdistrict VARCHAR(255);

ALTER TABLE esf_donor_profiles 
ADD COLUMN IF NOT EXISTS subdistrict VARCHAR(255);

CREATE INDEX IF NOT EXISTS idx_esf_requests_subdistrict 
ON esf_requests(subdistrict, district, city);

CREATE INDEX IF NOT EXISTS idx_esf_donor_profiles_subdistrict 
ON esf_donor_profiles(subdistrict, district, city, is_available);
```

### 2. Entities
```typescript
@Property({ type: 'varchar', length: 255, nullable: true })
subdistrict?: string;
```

### 3. منطق المطابقة
```typescript
// الأولوية: location > subdistrict > district > city
if (request.location) {
  // بحث جغرافي
} else if (request.subdistrict) {
  // بحث على subdistrict
} else if (request.district) {
  // بحث على district
} else {
  // بحث على city
}
```

---

## ✅ التوصية

### الخيار الموصى به: **الخيار 1 (استخدام district الموجود)**

**الأسباب:**
1. ✅ سريع التنفيذ (لا يحتاج migration للـ schema)
2. ✅ متوافق مع البيانات الحالية
3. ✅ يغطي معظم حالات الاستخدام
4. ✅ يمكن إضافة subdistrict لاحقاً إذا لزم الأمر

**التعديلات المطلوبة:**
- ✅ Migration للـ indexes (بسيطة)
- ✅ تعديل Repository method
- ✅ تعديل Matching Service logic
- ✅ اختبارات

**الوقت المتوقع:** 1-2 ساعة

---

## 🚀 خطوات التنفيذ

### 1. Migration للـ Indexes
```bash
# إنشاء migration جديدة
npm run migration:create AddDistrictIndexesToEsf
```

### 2. تعديل Repository
- إضافة `district` parameter
- إضافة filter في where clause

### 3. تعديل Matching Service
- إضافة else-if للـ district
- تحديث method call

### 4. Tests
- اختبار مع district
- اختبار مع district + city
- اختبار بدون district (backward compatibility)

---

## 📊 ملخص

### ✅ ما هو متاح:
- `district` موجود في Entities
- `district` موجود في DTOs
- البنية جاهزة تقريباً

### ❌ ما هو مفقود:
- Index على `district`
- منطق البحث على `district` في Repository
- منطق المطابقة على `district` في Service

### ✅ الحل:
- **نعم، يمكن إضافتها بسهولة!**
- التعديلات بسيطة ومباشرة
- لا يحتاج تغييرات كبيرة في البنية

---

**هل تريد البدء بالتنفيذ؟**

