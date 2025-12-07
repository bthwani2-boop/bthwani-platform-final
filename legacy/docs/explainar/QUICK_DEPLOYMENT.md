# Quick Deployment Guide - ARB & SND

**تاريخ الإصدار**: 2025-01-15

---

## 🚀 النشر السريع

### الخطوة 1: Backup (اختياري لكن مُوصى به)

```bash
# Windows PowerShell
$env:PGPASSWORD="your_password"
pg_dump -h localhost -U postgres -d bthwani > backup_$(Get-Date -Format 'yyyyMMdd_HHmmss').sql

# أو بدون كلمة مرور (إذا كان PostgreSQL محلي)
pg_dump -h localhost -U postgres -d bthwani -W > backup.sql
```

### الخطوة 2: تطبيق Migrations

```bash
# باستخدام MikroORM CLI
npm run migration:up

# أو يدوياً باستخدام SQL
psql -h localhost -U postgres -d bthwani -f migrations/sql/snd_providers_migration.sql
psql -h localhost -U postgres -d bthwani -f migrations/sql/snd_requests_update_migration.sql
```

### الخطوة 3: التحقق

```sql
-- في psql
\c bthwani

-- التحقق من snd_providers
SELECT COUNT(*) FROM snd_providers;

-- التحقق من snd_requests محدث
SELECT column_name FROM information_schema.columns 
WHERE table_name = 'snd_requests' 
AND column_name IN ('assigned_captain_id', 'price_min_yer');
-- يجب أن تكون النتيجة فارغة
```

---

## 📝 ملاحظات

1. **ARB Service**: لا يحتاج migrations جديدة - الخدمة مكتملة بالفعل
2. **SND Service**: يحتاج migrations:
   - `snd_providers` table
   - `snd_requests` table update

---

## ✅ Checklist

- [ ] Backup (اختياري)
- [ ] تطبيق migrations
- [ ] التحقق من الجداول
- [ ] اختبار API endpoints

---

**الحالة**: ✅ **جاهز**

