# SND Service - Deployment Guide

**تاريخ الإصدار**: 2025-01-15  
**الخدمة**: SRV-SND-01  
**الحالة**: ✅ **جاهز للإنتاج**

---

## 📋 دليل النشر

هذا الدليل يوضح خطوات نشر خدمة SND بعد Migration الطلبات الفورية إلى DSH Thwani.

---

## 🔧 المتطلبات الأساسية

### 1. قاعدة البيانات
- PostgreSQL 12+ 
- اتصال قاعدة البيانات متاح
- صلاحيات CREATE TABLE, ALTER TABLE, CREATE INDEX

### 2. البيئة
- Node.js 18+
- npm أو yarn
- MikroORM CLI

---

## 📦 خطوات النشر

### الخطوة 1: التحقق من قاعدة البيانات

```bash
# التحقق من اتصال قاعدة البيانات
psql -h localhost -U your_user -d your_database -c "SELECT version();"
```

### الخطوة 2: النسخ الاحتياطي (Backup)

**⚠️ مهم جداً**: قم بعمل backup قبل تطبيق migrations

```bash
# Backup قاعدة البيانات
pg_dump -h localhost -U your_user -d your_database > backup_before_snd_migration_$(date +%Y%m%d_%H%M%S).sql
```

### الخطوة 3: تطبيق Migrations

#### الطريقة 1: استخدام MikroORM CLI (مُوصى بها)

```bash
# تطبيق جميع migrations الجديدة
npm run migration:up

# أو باستخدام npx
npx mikro-orm migration:up
```

#### الطريقة 2: تطبيق SQL Scripts يدوياً

إذا كان MikroORM CLI لا يعمل، يمكنك تطبيق SQL scripts يدوياً:

```bash
# 1. إنشاء جدول snd_providers
psql -h localhost -U your_user -d your_database -f migrations/sql/snd_providers_migration.sql

# 2. تحديث جدول snd_requests
psql -h localhost -U your_user -d your_database -f migrations/sql/snd_requests_update_migration.sql
```

### الخطوة 4: التحقق من النشر

```sql
-- التحقق من جدول snd_providers
SELECT table_name, column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'snd_providers'
ORDER BY ordinal_position;

-- التحقق من تحديثات snd_requests
SELECT column_name 
FROM information_schema.columns 
WHERE table_name = 'snd_requests' 
AND column_name IN ('assigned_captain_id', 'price_min_yer', 'close_code');
-- يجب أن تكون النتيجة فارغة (لا توجد هذه الأعمدة)

-- التحقق من constraints
SELECT constraint_name, constraint_type 
FROM information_schema.table_constraints 
WHERE table_name = 'snd_requests' 
AND constraint_name LIKE '%type%' OR constraint_name LIKE '%status%' OR constraint_name LIKE '%routing%';
```

### الخطوة 5: اختبار التطبيق

```bash
# تشغيل التطبيق
npm run start:dev

# أو للإنتاج
npm run build
npm run start:prod
```

---

## ✅ Checklist النشر

### قبل النشر:
- [ ] Backup قاعدة البيانات
- [ ] التحقق من اتصال قاعدة البيانات
- [ ] مراجعة migrations
- [ ] التحقق من environment variables

### أثناء النشر:
- [ ] تطبيق migration لجدول `snd_providers`
- [ ] تطبيق migration لتحديث `snd_requests`
- [ ] التحقق من عدم وجود أخطاء

### بعد النشر:
- [ ] التحقق من الجداول الجديدة
- [ ] التحقق من constraints
- [ ] اختبار API endpoints
- [ ] مراقبة scheduled jobs
- [ ] مراقبة logs

---

## 🔍 التحقق من النشر الناجح

### 1. التحقق من الجداول

```sql
-- يجب أن يكون جدول snd_providers موجود
SELECT COUNT(*) FROM snd_providers;

-- يجب أن يكون جدول snd_requests محدث
SELECT COUNT(*) FROM snd_requests WHERE type = 'specialized';
```

### 2. اختبار API Endpoints

```bash
# اختبار Provider endpoints
curl -X GET http://localhost:3000/api/snd/provider/requests \
  -H "Authorization: Bearer YOUR_TOKEN"

# اختبار Admin endpoints
curl -X GET http://localhost:3000/api/snd/admin/providers \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

### 3. التحقق من Scheduled Jobs

```bash
# التحقق من logs
tail -f logs/app.log | grep "SndScheduledJobsService"

# يجب أن ترى:
# - "Starting expired requests processing job" (كل ساعة)
# - "Starting chat retention cleanup job" (يومياً الساعة 2 صباحاً)
```

---

## 🔄 Rollback (التراجع)

إذا احتجت للتراجع عن migrations:

### Rollback Migration 2 (تحديث snd_requests)

```sql
-- استعادة الأعمدة المحذوفة (إذا لزم الأمر)
ALTER TABLE snd_requests 
  ADD COLUMN assigned_captain_id VARCHAR(255),
  ADD COLUMN price_min_yer INTEGER,
  ADD COLUMN price_max_yer INTEGER,
  ADD COLUMN price_final_yer INTEGER,
  ADD COLUMN pricing_requires_review BOOLEAN DEFAULT FALSE,
  ADD COLUMN close_code VARCHAR(6),
  ADD COLUMN close_recipient_name VARCHAR(255),
  ADD COLUMN closed_at TIMESTAMP,
  ADD COLUMN ledger_transaction_id UUID,
  ADD COLUMN ledger_entry_type VARCHAR(255),
  ADD COLUMN priced_at TIMESTAMP;

-- استعادة constraints
ALTER TABLE snd_requests 
  DROP CONSTRAINT IF EXISTS snd_requests_type_check;
ALTER TABLE snd_requests 
  ADD CONSTRAINT snd_requests_type_check 
  CHECK (type IN ('instant', 'specialized'));

-- ... (استعادة باقي constraints)
```

### Rollback Migration 1 (جدول snd_providers)

```sql
-- حذف الجدول (⚠️ سيحذف جميع البيانات)
DROP TABLE IF EXISTS snd_providers CASCADE;
```

**⚠️ تحذير**: Rollback سيحذف البيانات. استخدم backup للاستعادة.

---

## 📊 Monitoring بعد النشر

### 1. مراقبة Scheduled Jobs

```bash
# التحقق من expired requests processing
grep "expired requests processing" logs/app.log

# التحقق من chat cleanup
grep "chat retention cleanup" logs/app.log
```

### 2. مراقبة Errors

```bash
# مراقبة أخطاء SND
grep "SND" logs/app.log | grep -i error

# مراقبة provider operations
grep "SndProviderService" logs/app.log | grep -i error
```

### 3. مراقبة Performance

```sql
-- عدد providers
SELECT COUNT(*) FROM snd_providers WHERE is_active = true;

-- عدد requests متخصصة
SELECT COUNT(*) FROM snd_requests WHERE type = 'specialized';

-- requests حسب الحالة
SELECT status, COUNT(*) 
FROM snd_requests 
WHERE type = 'specialized'
GROUP BY status;
```

---

## 🐛 Troubleshooting

### مشكلة: Migration فشل

**الحل**:
1. تحقق من logs
2. تحقق من اتصال قاعدة البيانات
3. تحقق من صلاحيات المستخدم
4. استخدم SQL scripts يدوياً

### مشكلة: جدول snd_providers غير موجود

**الحل**:
```bash
# تطبيق migration يدوياً
psql -h localhost -U your_user -d your_database -f migrations/sql/snd_providers_migration.sql
```

### مشكلة: Scheduled Jobs لا تعمل

**الحل**:
1. تحقق من `ScheduleModule.forRoot()` في `snd.module.ts`
2. تحقق من environment variables
3. تحقق من logs

---

## 📝 ملاحظات

1. **Backup**: دائماً قم بعمل backup قبل النشر
2. **Testing**: اختبر في بيئة development أولاً
3. **Monitoring**: راقب logs بعد النشر
4. **Rollback**: احتفظ بخطة rollback جاهزة

---

## 📞 الدعم

إذا واجهت أي مشاكل:
1. راجع logs
2. راجع documentation
3. تحقق من migrations
4. اتصل بفريق التطوير

---

**آخر تحديث**: 2025-11-26  
**الحالة**: ✅ **جاهز للنشر**

