# Migrations Status Report
## تقرير حالة Migrations

**التاريخ:** 2025-12-07

---

## ✅ التحقق من Migrations

### ESF Migrations
- **الموقع:** `infra/migrations/`
- **الملفات:**
  - ✅ `Migration20250115000001_CreateEsfTables.ts`
  - ✅ `Migration20250115000002_AddIndexesToEsfEntities.ts`
  - ✅ `Migration20250115000003_AddDistrictIndexesToEsf.ts`

### MRF Migrations
- **الموقع:** `infra/migrations/`
- **الملفات:**
  - ✅ `Migration20250215000001_CreateMrfTables.ts`

---

## ⚠️ ملاحظة مهمة

MikroORM migrations تحتاج:
1. **MikroORM config file** في كل خدمة، أو
2. **استخدام config من app.module.ts** (لكن CLI يحتاج config file)

**الحل المطلوب:**
- إنشاء `mikro-orm.config.ts` في كل خدمة يشير إلى `infra/migrations/`
- أو استخدام root `mikro-orm.config.ts` مع تحديد DB name

---

## 📋 الإجراءات المطلوبة

### Option 1: إنشاء config files في الخدمات
```typescript
// services/srv-esf/mikro-orm.config.ts
export default {
  migrations: {
    path: './../../infra/migrations',
    glob: '*Esf*.ts',
  },
  // ... rest of config
}
```

### Option 2: استخدام root config مع env vars
```bash
DB_NAME=esf_dev pnpm migration:up
```

---

**آخر تحديث:** 2025-12-07
