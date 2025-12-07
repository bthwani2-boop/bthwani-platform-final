# MikroORM Configuration Analysis
## تحليل تكوين MikroORM

**التاريخ:** 2025-12-07

---

## 📋 النتائج

### MikroORM Config Location
- **الجذر:** `mikro-orm.config.ts` موجود في جذر الريبو
- **ESF:** لا يوجد `mikro-orm.config.ts` في `services/srv-esf/`
- **MRF:** لا يوجد `mikro-orm.config.ts` في `services/srv-mrf/`

### Migrations Location
- **الموقع الحالي:** `infra/migrations/`
- **ESF Migrations:** موجودة في `infra/migrations/`
  - `Migration20250115000001_CreateEsfTables.ts`
  - `Migration20250115000002_AddIndexesToEsfEntities.ts`
  - `Migration20250115000003_AddDistrictIndexesToEsf.ts`
- **MRF Migrations:** موجودة في `infra/migrations/`
  - `Migration20250215000001_CreateMrfTables.ts`

### MikroORM Config في app.module.ts

#### ESF (`services/srv-esf/src/app.module.ts`)
```typescript
MikroOrmModule.forRootAsync({
  useFactory: () => ({
    entities: [...],
    dbName: process.env.DB_NAME || 'bthwani_esf',
    type: 'postgresql',
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432'),
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'password',
  }),
}),
```

**ملاحظة:** لا يوجد `migrations` path محدد - يستخدم الافتراضي

#### MRF (`services/srv-mrf/src/app.module.ts`)
```typescript
MikroOrmModule.forRoot({
  entities: [...],
  dbName: process.env.DB_NAME || 'bthwani_mrf',
  type: 'postgresql',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'password',
}),
```

**ملاحظة:** لا يوجد `migrations` path محدد - يستخدم الافتراضي

---

## 🔍 التحليل

### المشكلة
1. Migrations موجودة في `infra/migrations/` لكن الخدمات لا تعرف المسار
2. MikroORM config في الجذر يشير إلى `./migrations` (في الجذر)
3. الخدمات تستخدم `MikroOrmModule.forRoot` بدون تحديد migrations path

### الحل المطلوب
1. إما نسخ migrations إلى `services/srv-*/src/migrations/`
2. أو تحديث MikroORM config في كل خدمة ليشير إلى `infra/migrations/`
3. أو استخدام config مشترك من الجذر

---

## ✅ التوصية

**الخيار الأفضل:** تحديث `app.module.ts` في كل خدمة لإضافة migrations path:

```typescript
MikroOrmModule.forRootAsync({
  useFactory: () => ({
    entities: [...],
    dbName: process.env.DB_NAME || 'bthwani_esf',
    type: 'postgresql',
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432'),
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'password',
    migrations: {
      path: './../../infra/migrations', // نسبي من services/srv-esf/src/
      glob: '*Esf*.ts', // فقط migrations ESF
    },
  }),
}),
```

---

**آخر تحديث:** 2025-12-07
