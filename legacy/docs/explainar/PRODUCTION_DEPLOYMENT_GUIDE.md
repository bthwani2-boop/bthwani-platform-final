# Production Deployment Guide - ARB & SND Services

**تاريخ الإصدار**: 2025-01-15  
**الخدمات**: SRV-ARB-01, SRV-SND-01  
**الحالة**: ✅ **جاهز للإنتاج**

---

## 📋 نظرة عامة

هذا الدليل يوضح خطوات نشر خدمات ARB (عربون) و SND (سند) في بيئة الإنتاج.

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

### 3. Environment Variables
```bash
# Database
DATABASE_URL=postgresql://user:password@localhost:5432/database

# ARB Service
VAR_ARB_ESCROW_TIMEOUT_MINUTES=1440
VAR_ARB_RELEASE_DAYS=3
VAR_ARB_CHAT_RETENTION_DAYS=30
VAR_ARB_QUIET_HOURS=22:00-08:00

# SND Service
VAR_SND_CHAT_RETENTION_DAYS=30
VAR_SND_REQUEST_EXPIRY_HOURS=48
VAR_SND_CHAT_ENCRYPTION_KEY=your_encryption_key_here
```

---

## 📦 خطوات النشر

### الخطوة 1: النسخ الاحتياطي (Backup) ⚠️

**مهم جداً**: قم بعمل backup قبل تطبيق أي migrations

```bash
# Backup قاعدة البيانات
pg_dump -h localhost -U your_user -d your_database > backup_before_production_$(date +%Y%m%d_%H%M%S).sql

# أو باستخدام pg_dump مع compression
pg_dump -h localhost -U your_user -d your_database | gzip > backup_before_production_$(date +%Y%m%d_%H%M%S).sql.gz
```

### الخطوة 2: التحقق من قاعدة البيانات

```bash
# التحقق من اتصال قاعدة البيانات
psql -h localhost -U your_user -d your_database -c "SELECT version();"

# التحقق من الجداول الموجودة
psql -h localhost -U your_user -d your_database -c "\dt" | grep -E "(arb|snd)"
```

### الخطوة 3: تطبيق Migrations

#### الطريقة 1: باستخدام MikroORM CLI (مُوصى بها)

```bash
# تطبيق جميع migrations الجديدة
npm run migration:up

# أو باستخدام npx
npx mikro-orm migration:up

# للتحقق من migrations المعلقة
npx mikro-orm migration:status
```

#### الطريقة 2: تطبيق SQL Scripts يدوياً

إذا كان MikroORM CLI لا يعمل، يمكنك تطبيق SQL scripts يدوياً:

**ARB Service** (إذا كانت هناك migrations جديدة):
```bash
# لا توجد migrations جديدة لـ ARB - الخدمة مكتملة بالفعل
```

**SND Service**:
```bash
# 1. إنشاء جدول snd_providers
psql -h localhost -U your_user -d your_database -f migrations/sql/snd_providers_migration.sql

# 2. تحديث جدول snd_requests
psql -h localhost -U your_user -d your_database -f migrations/sql/snd_requests_update_migration.sql
```

### الخطوة 4: التحقق من النشر

#### التحقق من ARB Service

```sql
-- التحقق من جدول booking_amendments
SELECT COUNT(*) FROM booking_amendments;

-- التحقق من booking_entities
SELECT COUNT(*) FROM bookings WHERE escrow_status = 'HOLD';
```

#### التحقق من SND Service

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
AND (constraint_name LIKE '%type%' OR constraint_name LIKE '%status%' OR constraint_name LIKE '%routing%');
```

### الخطوة 5: اختبار التطبيق

```bash
# تشغيل التطبيق في وضع development
npm run start:dev

# أو للإنتاج
npm run build
npm run start:prod
```

### الخطوة 6: اختبار API Endpoints

#### ARB Service

```bash
# اختبار Amendments endpoints
curl -X GET http://localhost:3000/api/arb/bookings/:booking_id/amendments \
  -H "Authorization: Bearer YOUR_TOKEN"

# اختبار Bookings endpoints
curl -X GET http://localhost:3000/api/arb/bookings \
  -H "Authorization: Bearer YOUR_TOKEN"
```

#### SND Service

```bash
# اختبار Provider endpoints
curl -X GET http://localhost:3000/api/snd/provider/requests \
  -H "Authorization: Bearer YOUR_TOKEN"

# اختبار Admin Provider Management
curl -X GET http://localhost:3000/api/snd/admin/providers \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

---

## ✅ Checklist النشر

### قبل النشر:
- [ ] Backup قاعدة البيانات
- [ ] التحقق من اتصال قاعدة البيانات
- [ ] مراجعة migrations
- [ ] التحقق من environment variables
- [ ] مراجعة logs في بيئة development

### أثناء النشر:
- [ ] تطبيق migrations لـ SND (snd_providers, snd_requests update)
- [ ] التحقق من عدم وجود أخطاء في migrations
- [ ] التحقق من الجداول الجديدة والمحدثة

### بعد النشر:
- [ ] التحقق من الجداول الجديدة
- [ ] التحقق من constraints
- [ ] اختبار API endpoints
- [ ] مراقبة scheduled jobs
- [ ] مراقبة logs
- [ ] التحقق من performance

---

## 🔍 التحقق من النشر الناجح

### 1. التحقق من الجداول

```sql
-- ARB Tables
SELECT 'ARB Tables' as service, COUNT(*) as count FROM bookings
UNION ALL
SELECT 'ARB Amendments', COUNT(*) FROM booking_amendments
UNION ALL
SELECT 'SND Providers', COUNT(*) FROM snd_providers
UNION ALL
SELECT 'SND Requests', COUNT(*) FROM snd_requests WHERE type = 'specialized';
```

### 2. التحقق من Scheduled Jobs

```bash
# التحقق من logs
tail -f logs/app.log | grep -E "(ArbScheduledJobsService|SndScheduledJobsService)"

# يجب أن ترى:
# ARB:
# - "Starting escrow timeout job" (كل ساعة)
# - "Starting release days job" (كل 6 ساعات)
# - "Starting chat retention cleanup job" (يومياً الساعة 2 صباحاً)
# - "Starting amendment expiration job" (كل 12 ساعة)
#
# SND:
# - "Starting expired requests processing job" (كل ساعة)
# - "Starting chat retention cleanup job" (يومياً الساعة 2 صباحاً)
```

### 3. مراقبة Metrics

```sql
-- ARB Metrics
SELECT 
  status, 
  COUNT(*) as count,
  AVG(EXTRACT(EPOCH FROM (completed_at - created_at))/3600) as avg_hours
FROM bookings
WHERE created_at > NOW() - INTERVAL '7 days'
GROUP BY status;

-- SND Metrics
SELECT 
  status, 
  COUNT(*) as count
FROM snd_requests
WHERE type = 'specialized'
  AND created_at > NOW() - INTERVAL '7 days'
GROUP BY status;
```

---

## 🔄 Rollback (التراجع)

### Rollback SND Migrations

راجع `docs/explainar/SND_DEPLOYMENT_GUIDE.md` لخطوات Rollback.

### Rollback ARB

ARB لا يحتاج rollback - الخدمة مكتملة بالفعل ولا توجد migrations جديدة.

---

## 🐛 Troubleshooting

### مشكلة: Migration فشل

**الحل**:
1. تحقق من logs
2. تحقق من اتصال قاعدة البيانات
3. تحقق من صلاحيات المستخدم
4. استخدم SQL scripts يدوياً
5. راجع backup واستعد إذا لزم الأمر

### مشكلة: Scheduled Jobs لا تعمل

**الحل**:
1. تحقق من `ScheduleModule.forRoot()` في modules
2. تحقق من environment variables
3. تحقق من logs
4. تحقق من أن التطبيق يعمل

### مشكلة: API Endpoints لا تعمل

**الحل**:
1. تحقق من authentication tokens
2. تحقق من CORS settings
3. تحقق من logs
4. تحقق من database connections

---

## 📊 Monitoring بعد النشر

### 1. مراقبة Scheduled Jobs

```bash
# ARB Jobs
grep "ArbScheduledJobsService" logs/app.log | tail -20

# SND Jobs
grep "SndScheduledJobsService" logs/app.log | tail -20
```

### 2. مراقبة Errors

```bash
# ARB Errors
grep "ARB" logs/app.log | grep -i error | tail -20

# SND Errors
grep "SND" logs/app.log | grep -i error | tail -20
```

### 3. مراقبة Performance

```sql
-- Slow queries
SELECT 
  query,
  calls,
  total_time,
  mean_time
FROM pg_stat_statements
WHERE query LIKE '%arb%' OR query LIKE '%snd%'
ORDER BY mean_time DESC
LIMIT 10;
```

---

## 📝 ملاحظات

1. **Backup**: دائماً قم بعمل backup قبل النشر
2. **Testing**: اختبر في بيئة development أولاً
3. **Monitoring**: راقب logs بعد النشر
4. **Rollback**: احتفظ بخطة rollback جاهزة
5. **Documentation**: وثق أي تغييرات إضافية

---

## 📞 الدعم

إذا واجهت أي مشاكل:
1. راجع logs
2. راجع documentation:
   - `docs/explainar/ARB_IMPLEMENTATION_COMPLETE.md`
   - `docs/explainar/SND_DEPLOYMENT_GUIDE.md`
3. تحقق من migrations
4. اتصل بفريق التطوير

---

**آخر تحديث**: 2025-01-15  
**الحالة**: ✅ **جاهز للنشر**

