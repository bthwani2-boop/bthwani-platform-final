# PostgreSQL Setup Guide for WAVE-0
## دليل إعداد PostgreSQL لإكمال WAVE-0

**التاريخ:** 2025-12-07

---

## 🎯 المطلوب

إعداد PostgreSQL لتشغيل migrations للخدمات ESF و MRF

---

## 📋 الخيارات

### الخيار 1: Docker (موصى به)

```bash
# تشغيل PostgreSQL container
docker run --name bthwani-postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=bthwani_dev \
  -p 5432:5432 \
  -d postgres:15

# إنشاء قواعد البيانات
docker exec -it bthwani-postgres psql -U postgres -c "CREATE DATABASE esf_dev;"
docker exec -it bthwani-postgres psql -U postgres -c "CREATE DATABASE mrf_dev;"

# التحقق
docker exec -it bthwani-postgres psql -U postgres -l
```

### الخيار 2: PostgreSQL محلي

```bash
# إنشاء قواعد البيانات
psql -U postgres -c "CREATE DATABASE esf_dev;"
psql -U postgres -c "CREATE DATABASE mrf_dev;"
```

---

## 🔧 تشغيل Migrations

### ESF Service
```bash
cd services/srv-esf
pnpm migration:up
```

### MRF Service
```bash
cd services/srv-mrf
pnpm migration:up
```

---

## ✅ التحقق

```sql
-- التحقق من جداول ESF
\c esf_dev
\dt

-- التحقق من جداول MRF
\c mrf_dev
\dt
```

---

**آخر تحديث:** 2025-12-07
