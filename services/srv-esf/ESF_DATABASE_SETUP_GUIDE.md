# ESF Database Setup Guide

**تاريخ الإنشاء**: 2025-01-XX  
**الهدف**: إعداد PostgreSQL وتشغيل ESF migrations

---

## 📋 المتطلبات

### 1. PostgreSQL

**الخيارات**:
- Docker Compose (موصى به)
- Local PostgreSQL installation
- Remote PostgreSQL server

### 2. Environment Variables

```env
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=postgres
DB_NAME=bthwani_dev
```

---

## 🐳 Option 1: Docker Compose (موصى به)

### الخطوة 1: إنشاء docker-compose.yml

```yaml
version: '3.8'

services:
  postgres:
    image: postgres:15-alpine
    container_name: bthwani-postgres
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
      POSTGRES_DB: bthwani_dev
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 10s
      timeout: 5s
      retries: 5

volumes:
  postgres_data:
```

### الخطوة 2: تشغيل PostgreSQL

```bash
docker-compose up -d postgres
```

### الخطوة 3: التحقق من الاتصال

```bash
# اختبار الاتصال
docker exec -it bthwani-postgres psql -U postgres -d bthwani_dev

# أو من خارج Docker
psql -h localhost -p 5432 -U postgres -d bthwani_dev
```

---

## 💻 Option 2: Local PostgreSQL

### الخطوة 1: تثبيت PostgreSQL

**Windows**:
- تحميل من [postgresql.org](https://www.postgresql.org/download/windows/)
- أو استخدام Chocolatey: `choco install postgresql`

**macOS**:
```bash
brew install postgresql@15
brew services start postgresql@15
```

**Linux**:
```bash
sudo apt-get update
sudo apt-get install postgresql-15
sudo systemctl start postgresql
```

### الخطوة 2: إنشاء Database

```bash
# تسجيل الدخول كـ postgres user
psql -U postgres

# إنشاء database
CREATE DATABASE bthwani_dev;

# إنشاء user (اختياري)
CREATE USER bthwani_user WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE bthwani_dev TO bthwani_user;

# الخروج
\q
```

---

## 🔧 تشغيل Migrations

### الخطوة 1: التحقق من Environment Variables

تأكد من أن `.env` يحتوي على:

```env
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=postgres
DB_NAME=bthwani_dev
```

### الخطوة 2: تشغيل Migrations

```bash
cd services/srv-esf
npm run migration:up
```

**Migrations المتوقعة**:
1. `Migration20250115000001_CreateEsfTables.ts`
2. `Migration20250115000002_AddIndexesToEsfEntities.ts`
3. `Migration20250115000003_AddDistrictIndexesToEsf.ts`

### الخطوة 3: التحقق من النجاح

```bash
# التحقق من الجداول
psql -h localhost -p 5432 -U postgres -d bthwani_dev -c "\dt"

# يجب أن ترى:
# - esf_requests
# - esf_matches
# - esf_donors
# - esf_chat_messages
# - وغيرها...
```

---

## 📦 تثبيت @nestjs/schedule

### الخطوة 1: تثبيت Package

```bash
cd services/srv-esf
npm install @nestjs/schedule
```

### الخطوة 2: التحقق من التثبيت

```bash
# التحقق من package.json
cat package.json | grep "@nestjs/schedule"
```

### الخطوة 3: التحقق من Module Registration

تأكد من أن `ScheduleModule` مسجّل في `esf.module.ts`:

```typescript
import { ScheduleModule } from '@nestjs/schedule';

@Module({
  imports: [
    ScheduleModule.forRoot(),
    // ... other modules
  ],
  // ...
})
export class EsfModule {}
```

---

## ✅ تفعيل Expiry Service

### الخطوة 1: التحقق من Service

تأكد من أن `EsfExpiryService` موجود في:
- `services/srv-esf/src/application/services/esf-expiry.service.ts`

### الخطوة 2: التحقق من Module Registration

تأكد من أن `EsfExpiryService` مسجّل في `esf.module.ts`:

```typescript
import { EsfExpiryService } from './application/services/esf-expiry.service';

@Module({
  providers: [
    EsfExpiryService,
    // ... other services
  ],
  // ...
})
export class EsfModule {}
```

### الخطوة 3: اختبار Service

```bash
cd services/srv-esf
npm run start:dev
```

**مراقبة Logs**:
- يجب أن ترى logs للـ scheduled jobs كل 30 دقيقة
- يجب أن ترى logs لإغلاق الطلبات المنتهية
- يجب أن ترى logs لانتهاء صلاحية المطابقات

---

## 🔍 Troubleshooting

### خطأ: ECONNREFUSED ::1:5432

**السبب**: PostgreSQL غير قيد التشغيل

**الحل**:
1. التحقق من أن PostgreSQL قيد التشغيل:
   ```bash
   # Docker
   docker ps | grep postgres
   
   # Local
   # Windows: Services → PostgreSQL
   # macOS/Linux: systemctl status postgresql
   ```

2. التحقق من المنفذ:
   ```bash
   # Windows
   netstat -an | findstr 5432
   
   # macOS/Linux
   lsof -i :5432
   ```

### خطأ: authentication failed

**السبب**: كلمة مرور خاطئة أو user غير موجود

**الحل**:
1. التحقق من Environment Variables
2. التحقق من PostgreSQL users:
   ```bash
   psql -U postgres -c "\du"
   ```

### خطأ: database does not exist

**السبب**: Database غير موجود

**الحل**:
```bash
psql -U postgres -c "CREATE DATABASE bthwani_dev;"
```

---

## ✅ Checklist

- [ ] PostgreSQL قيد التشغيل
- [ ] Database `bthwani_dev` موجود
- [ ] Environment Variables محددة بشكل صحيح
- [ ] Migrations مشغلة بنجاح (3 migrations)
- [ ] `@nestjs/schedule` مثبت
- [ ] `ScheduleModule` مسجّل في `esf.module.ts`
- [ ] `EsfExpiryService` مسجّل في `esf.module.ts`
- [ ] Service يعمل و logs تظهر scheduled jobs

---

## 📊 Runtime Variables المطلوبة

تأكد من أن هذه المتغيرات موجودة في `runtime/RUNTIME_VARS_CATALOG.csv`:

- `VAR_ESF_MATCH_EXPIRY_HOURS` (default: 24)
- `VAR_ESF_REMATCH_MAX_ATTEMPTS` (default: 3)
- `VAR_ESF_REQUEST_EXPIRY_HOURS` (default: 24)

---

**آخر تحديث**: 2025-01-XX

