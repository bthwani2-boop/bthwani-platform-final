# 🌊 WAVE-0 — Critical Infrastructure & Security
## Backlog رسمي جاهز للتنفيذ

**المدة:** 1–2 أسبوع  
**الأولوية:** حرجة (معوقة)  
**الخدمات المتأثرة:** ESF, MRF, WEBSITE, KWD  
**المخرجات:** خدمات قابلة للتشغيل محليًا + DB صحيحة + API مكتملة + Runtime صحيح + أمان أساسي + Nx مستقر

---

## EPIC-0.0 — Preparations & Safety Guards

**الهدف:** منع أي ضرر للكود قبل بدء التنفيذ

### Task 0.1 — إنشاء مجلد النسخ الاحتياطية (Backups Folder)

**Subtasks:**
- [ ] إنشاء مجلد: `backups/wave0/` في جذر الريبو
- [ ] إضافة ملف توثيق: `backups/wave0/README.md`
- [ ] تسجيل تاريخ بداية WAVE-0 واسم الفرع الحالي
- [ ] إضافة `.gitignore` في `backups/` لتجاهل الملفات المؤقتة

**الوقت المقدر:** 15 دقيقة

---

### Task 0.2 — نسخ الملفات الحرجة قبل التعديل

**Subtasks:**
- [ ] نسخ `nx.json` إلى `backups/wave0/nx.json.bak`
- [ ] نسخ `runtime/RUNTIME_VARS_CATALOG.csv` إلى `backups/wave0/`
- [ ] نسخ `contracts/services/mrf.openapi.yaml` إلى `backups/wave0/`
- [ ] نسخ `services/srv-esf/package.json` إلى `backups/wave0/esf-package.json.bak`
- [ ] نسخ `services/srv-mrf/package.json` إلى `backups/wave0/mrf-package.json.bak`
- [ ] إضافة تعليق داخل README يوضح سبب النسخ

**الوقت المقدر:** 10 دقائق

---

### Task 0.3 — التحقق من PostgreSQL المحلي

**Subtasks:**
- [ ] التأكد أن PostgreSQL يعمل أو إعداد Docker Postgres:
  ```bash
  # خيار 1: PostgreSQL محلي
  psql --version
  
  # خيار 2: Docker
  docker run --name bthwani-postgres -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=bthwani_dev -p 5432:5432 -d postgres:15
  ```
- [ ] إنشاء قواعد بيانات:
  ```sql
  CREATE DATABASE esf_dev;
  CREATE DATABASE mrf_dev;
  ```
- [ ] تحديث ملفات `.env.local` لكل خدمة لتتوافق مع القواعد الجديدة
- [ ] تنفيذ `psql -l` أو `docker exec` للتحقق من الوجود

**الوقت المقدر:** 30 دقيقة

---

## EPIC-0.1 — Database Migration Repair (ESF + MRF)

🔴 **CRITICAL — Blocker**

### Task 1.0 — التحقق من MikroORM Configuration (قبل Task 1.1)

**Subtasks:**
- [ ] فحص `services/srv-esf/mikro-orm.config.ts` أو `mikro-orm.config.ts`
- [ ] التحقق من مسار migrations في config:
  ```typescript
  migrations: {
    path: './src/migrations', // أو './infra/migrations'
    pattern: /^[\w-]+\d+\.ts$/,
  }
  ```
- [ ] التحقق من DB connection settings:
  ```typescript
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  dbName: process.env.DB_NAME || 'esf_dev',
  ```
- [ ] تكرار نفس الخطوات لـ MRF:
  - [ ] فحص `services/srv-mrf/mikro-orm.config.ts`
  - [ ] التحقق من مسار migrations
  - [ ] التحقق من DB connection settings

**الوقت المقدر:** 30 دقيقة

---

### Task 1.1 — تجهيز هيكل Migrations في ESF

**Subtasks:**
- [ ] التحقق من موقع Migrations الحالي:
  - [ ] فحص `infra/db/MIGRATIONS/` أو `infra/migrations/`
  - [ ] فحص `services/srv-esf/src/migrations/` (إن وجد)
- [ ] إذا كانت موجودة في `infra/`:
  - [ ] نسخها إلى `services/srv-esf/src/migrations/` (للمحلية)
  - [ ] أو تحديث مسار MikroORM config ليشير إلى `infra/migrations/`
- [ ] إذا لم تكن موجودة:
  - [ ] إنشاء مجلد `services/srv-esf/src/migrations/`
  - [ ] استخراج الـ Entities الفعلية من `services/srv-esf/src/infrastructure/entities/`
  - [ ] توليد ملف Migration أولي يعكس:
    - [ ] الجداول الأساسية
    - [ ] المفاتيح الأساسية
    - [ ] العلاقات الأساسية
    - [ ] الفهارس (indexes)
- [ ] مراجعة migration يدويًا قبل التنفيذ

**الوقت المقدر:** 2-3 ساعات

---

### Task 1.2 — تشغيل Migrations لخدمة ESF

**Subtasks:**
- [ ] التحقق من MikroORM config صحيح
- [ ] إنشاء سكربت تشغيل واضح:
  ```bash
  # في services/srv-esf/package.json
  "migration:run": "mikro-orm migration:up"
  ```
- [ ] تشغيل migrations:
  ```bash
  cd services/srv-esf
  pnpm migration:up
  # أو
  nx run srv-esf:migrate (إن كان موجودًا)
  ```
- [ ] التحقق من logs للتأكد من نجاح migrations
- [ ] التحقق داخل PostgreSQL من أن الجداول أنشئت:
  ```sql
  \c esf_dev
  \dt
  ```
- [ ] تشغيل الخدمة ESF للتأكد أنها تعمل دون أخطاء:
  ```bash
  cd services/srv-esf
  pnpm start:dev
  ```

**الوقت المقدر:** 1-2 ساعة

---

### Task 1.3 — تجهيز Migrations لخدمة MRF

**Subtasks:**
- [ ] إنشاء مجلد: `services/srv-mrf/src/migrations/`
- [ ] استخراج الـ Entities من `services/srv-mrf/src/infrastructure/entities/`
- [ ] توليد ملف Migration يعكس:
  - [ ] Reports
  - [ ] MissingItems
  - [ ] FoundItems
  - [ ] Attachments
  - [ ] Notifications relations
  - [ ] جميع العلاقات (Relationships)
  - [ ] الفهارس (Indexes)
- [ ] مراجعة Migration بعناية قبل تنفيذها

**الوقت المقدر:** 3-4 ساعات

---

### Task 1.4 — تشغيل Migrations لخدمة MRF

**Subtasks:**
- [ ] إعداد سكربت تشغيل migration:
  ```bash
  # في services/srv-mrf/package.json
  "migration:run": "mikro-orm migration:up"
  ```
- [ ] تشغيل migrations:
  ```bash
  cd services/srv-mrf
  pnpm migration:up
  ```
- [ ] فحص الجداول الناتجة:
  ```sql
  \c mrf_dev
  \dt
  ```
- [ ] تشغيل الخدمة MRF للتأكد أنها تعمل دون أخطاء:
  ```bash
  cd services/srv-mrf
  pnpm start:dev
  ```

**الوقت المقدر:** 1-2 ساعة

---

### Task 1.5 — Smoke Testing للـ DB

**Subtasks:**
- [ ] تشغيل ESF محليًا:
  ```bash
  cd services/srv-esf
  pnpm start:dev
  ```
- [ ] تجربة endpoint create/read:
  ```bash
  curl -X POST http://localhost:3000/api/esf/requests \
    -H "Content-Type: application/json" \
    -d '{"bloodType": "O+", "urgency": "high"}'
  ```
- [ ] تشغيل MRF محليًا:
  ```bash
  cd services/srv-mrf
  pnpm start:dev
  ```
- [ ] تجربة endpoint create/read:
  ```bash
  curl -X POST http://localhost:3000/api/mrf/reports \
    -H "Content-Type: application/json" \
    -d '{"itemType": "lost", "description": "test"}'
  ```
- [ ] تسجيل النتائج في `backups/wave0/db-test-report.md`

**الوقت المقدر:** 1 ساعة

---

## EPIC-0.2 — OpenAPI Completion (MRF)

🔴 **CRITICAL**

### Task 2.1 — استخراج كافة Endpoints من كود MRF

**Subtasks:**
- [ ] مراجعة جميع Controllers ضمن:
  - [ ] `services/srv-mrf/src/interfaces/controllers/` (تصحيح: interfaces وليس interface)
- [ ] إنشاء ملف جرد: `docs/mrf_endpoints_inventory.md`
- [ ] توثيق:
  - [ ] كل route (path)
  - [ ] HTTP method (GET, POST, PUT, DELETE, PATCH)
  - [ ] DTOs (request/response)
  - [ ] Response types
  - [ ] Status codes
  - [ ] Authentication requirements

**الوقت المقدر:** 2-3 ساعات

---

### Task 2.2 — تحديث ملف mrf.openapi.yaml

**Subtasks:**
- [ ] مقارنة الجرد مع محتوى `contracts/services/mrf.openapi.yaml`
- [ ] إضافة العمليات المفقودة:
  - [ ] Paths
  - [ ] Operations (GET, POST, etc.)
  - [ ] Request bodies
  - [ ] Response schemas
- [ ] إزالة العمليات غير الموجودة في الكود (إن وجدت)
- [ ] تحديث request/response models:
  - [ ] Schemas
  - [ ] Examples
  - [ ] Descriptions
- [ ] إضافة error responses القياسية:
  - [ ] 400 Bad Request
  - [ ] 401 Unauthorized
  - [ ] 404 Not Found
  - [ ] 500 Internal Server Error

**الوقت المقدر:** 4-6 ساعات

---

### Task 2.3 — ربط MRF مع Master_OpenAPI

**Subtasks:**
- [ ] تحديث `contracts/master/Master_OpenAPI.yaml` لإدراج ملف MRF:
  ```yaml
  paths:
    /mrf/...:
      $ref: '../services/mrf.openapi.yaml#/paths/...'
  ```
- [ ] تشغيل أي سكربت merge إن وجد:
  ```bash
  pnpm build:openapi
  ```
- [ ] التحقق من صحة الـ schema باستخدام Spectral:
  ```bash
  pnpm oas:lint:master
  ```
- [ ] التحقق من عدم وجود conflicts في tags أو operationIds

**الوقت المقدر:** 1-2 ساعة

---

### Task 2.4 — Parity Check نهائي

**Subtasks:**
- [ ] التحقق من أن لا يوجد endpoint في الكود غير موجود في OpenAPI
- [ ] التحقق من أن لا يوجد endpoint في OpenAPI بلا تنفيذ في الكود
- [ ] تشغيل parity check script:
  ```bash
  pnpm check:parity
  ```
- [ ] توثيق parity report في: `docs/mrf_openapi_parity_report.md`
- [ ] إصلاح أي discrepancies

**الوقت المقدر:** 2-3 ساعات

---

## EPIC-0.3 — Runtime Variables Repair (MRF + WEBSITE)

🔴 **CRITICAL**

### Task 3.1 — اكتشاف جميع Runtime vars المطلوبة

**Subtasks:**
- [ ] البحث عن جميع استخدامات:
  - [ ] `process.env.*` في:
    - [ ] `services/srv-mrf/src/**/*.ts`
    - [ ] `web/website/src/**/*.ts`
    - [ ] `web/website/.env.example` (إن وجد)
  - [ ] `ConfigService.get('*')` في:
    - [ ] `services/srv-mrf/src/**/*.ts`
    - [ ] `web/website/src/**/*.ts`
  - [ ] `@nestjs/config` decorators:
    - [ ] `@Inject(ConfigService)`
    - [ ] `@Configurable()`
- [ ] البحث في ملفات التكوين:
  - [ ] `services/srv-mrf/src/config/*.ts`
  - [ ] `web/website/src/config/*.ts`
  - [ ] `web/website/next.config.js`
- [ ] استخراجها في ملف: `docs/runtime-vars-discovery.md`
- [ ] تقسيمها حسب الخدمة: MRF / WEBSITE
- [ ] تصنيفها حسب:
  - [ ] Required vs Optional
  - [ ] Type (string, number, boolean)
  - [ ] Default value (إن وجد)
  - [ ] Description

**الوقت المقدر:** 3-4 ساعات

---

### Task 3.2 — تحديث RUNTIME_VARS_CATALOG.csv

**Subtasks:**
- [ ] فتح `runtime/RUNTIME_VARS_CATALOG.csv`
- [ ] إضافة Runtime vars الناقصة (7/9 لـ WEBSITE)
- [ ] إضافة Runtime vars الناقصة لـ MRF (1)
- [ ] ملء المعلومات لكل var:
  - [ ] `key` (اسم المتغير)
  - [ ] `service_code` (MRF أو WEBSITE)
  - [ ] `description` (وصف واضح)
  - [ ] `default` (القيمة الافتراضية إن وجدت)
  - [ ] `required` (true/false)
  - [ ] `scope` (global, service, zone, city)
  - [ ] `type` (string, number, boolean, json)
- [ ] التحقق من صحة CSV format
- [ ] التحقق من عدم وجود duplicates

**الوقت المقدر:** 2-3 ساعات

---

### Task 3.3 — مزامنة ملفات config مع vars الجديدة

**Subtasks:**
- [ ] تحديث ملفات config في كل خدمة:
  - [ ] `services/srv-mrf/src/config/mrf.config.ts`
  - [ ] `web/website/src/config/*.ts` (إن وجد)
- [ ] تحديث `.env.example`:
  - [ ] `services/srv-mrf/.env.example`
  - [ ] `web/website/.env.example`
- [ ] إنشاء `.env.local` للاختبار:
  - [ ] `services/srv-mrf/.env.local`
  - [ ] `web/website/.env.local`
- [ ] إضافة تعليقات توضيحية لكل var في `.env.example`

**الوقت المقدر:** 1-2 ساعة

---

### Task 3.4 — Runtime Validation Testing

**Subtasks:**
- [ ] تشغيل MRF مع env الجديدة:
  ```bash
  cd services/srv-mrf
  pnpm start:dev
  ```
- [ ] التحقق من عدم وجود أخطاء "Missing environment variable"
- [ ] تشغيل WEBSITE مع env الجديدة:
  ```bash
  cd web/website
  pnpm dev
  ```
- [ ] التحقق من عدم وجود أخطاء "Missing environment variable"
- [ ] تسجيل أي Missing vars في تقرير
- [ ] تحديث report في: `docs/runtime-validation-report.md`
- [ ] إصلاح أي vars مفقودة

**الوقت المقدر:** 1-2 ساعة

---

## EPIC-0.4 — Security & Supply Chain Hardening (MRF + KWD)

🟠 **HIGH**

### Task 4.0 — إصلاح Dependency المفقودة في ESF (قبل Task 4.1)

**Subtasks:**
- [ ] إضافة `@nestjs/schedule` إلى `services/srv-esf/package.json`:
  ```json
  "dependencies": {
    "@nestjs/schedule": "^4.1.2",
    ...
  }
  ```
- [ ] تشغيل `pnpm install` في `services/srv-esf/`:
  ```bash
  cd services/srv-esf
  pnpm install
  ```
- [ ] التحقق من أن `ScheduleModule` مسجل في `esf.module.ts`:
  ```typescript
  import { ScheduleModule } from '@nestjs/schedule';
  
  @Module({
    imports: [
      ScheduleModule.forRoot(),
      // ...
    ],
  })
  ```
- [ ] اختبار أن scheduled jobs تعمل:
  ```bash
  cd services/srv-esf
  pnpm start:dev
  # التحقق من logs أن EsfExpiryService يعمل
  ```

**الوقت المقدر:** 30 دقيقة

---

### Task 4.1 — التحقق من PII Masking في MRF

**Subtasks:**
- [ ] تحديد الحقول الحساسة في DTOs:
  - [ ] `services/srv-mrf/src/interfaces/dto/**/*.ts`
  - [ ] البحث عن: phone, email, name, address, etc.
- [ ] التأكد أن Interceptor فعال:
  - [ ] Global interceptor في `mrf.module.ts`
  - [ ] أو على مستوى Controllers
- [ ] التحقق من وجود PII Masking utility:
  - [ ] `services/srv-mrf/src/infrastructure/utils/pii-masker.util.ts`
- [ ] اختبار Response قبل masking:
  ```bash
  curl http://localhost:3000/api/mrf/reports/123
  # التحقق من أن البيانات حساسة موجودة
  ```
- [ ] اختبار Response بعد masking:
  ```bash
  # نفس الطلب - التحقق من أن البيانات محجوبة
  # مثال: phone: "05**-***-1234"
  ```
- [ ] توثيق النتائج في: `docs/mrf_pii_audit.md`

**الوقت المقدر:** 2-3 ساعات

---

### Task 4.2 — تجهيز خط الأمن لخدمة KWD

**Subtasks:**
- [ ] إضافة فحص Hadolint لملف Docker:
  ```yaml
  # في .github/workflows/security-checks.yml
  - name: Run Hadolint
    uses: hadolint/hadolint-action@v2.0.0
    with:
      dockerfile: services/srv-kwd/Dockerfile
      failure-threshold: error
  ```
- [ ] إضافة فحص Trivy (image أو filesystem):
  ```yaml
  - name: Run Trivy vulnerability scanner
    uses: aquasecurity/trivy-action@master
    with:
      scan-type: 'fs'
      scan-ref: 'services/srv-kwd'
      format: 'sarif'
      output: 'trivy-results.sarif'
  ```
- [ ] توليد SBOM باستخدام Syft/CycloneDX:
  ```bash
  syft packages services/srv-kwd -o cyclonedx-json > sbom.json
  ```
- [ ] إضافة خطوة SLSA Provenance في GitHub Actions:
  ```yaml
  - name: Generate SLSA Provenance
    uses: slsa-framework/slsa-github-generator@v1.4.0
  ```
- [ ] تحديد سياسة:
  - [ ] أي High/Critical → يمنع الـ build
  - [ ] Medium → warning فقط
- [ ] توثيق الإعداد في `docs/security-pipeline.md`

**الوقت المقدر:** 4-6 ساعات

---

### Task 4.3 — Security CI Integration

**Subtasks:**
- [ ] تحديث `.github/workflows/security-checks.yml` لإضافة security pipeline
- [ ] إضافة خطوات:
  - [ ] Hadolint
  - [ ] Trivy
  - [ ] SBOM generation
  - [ ] SLSA Provenance
- [ ] اختبار الـ pipeline محليًا إن أمكن:
  ```bash
  act -j security-checks
  ```
- [ ] التحقق من أن Pipeline يعمل في GitHub Actions
- [ ] توثيق الإعداد في `docs/security-pipeline.md`

**الوقت المقدر:** 2-3 ساعات

---

## EPIC-0.5 — Build Configuration Cleanup (nx.json)

🟡 **MEDIUM**

### Task 5.1 — تحليل ازدواج الـ entries في nx.json

**Subtasks:**
- [ ] فتح `nx.json`
- [ ] استخراج كل entries الخاصة بـ `srv-fin`:
  - [ ] السطر 29
  - [ ] السطر 30
- [ ] استخراج entries الخاصة بـ `srv-hr`:
  - [ ] السطر 28
  - [ ] السطر 31
- [ ] تحديد أيهما الصحيح حسب:
  - [ ] المسار (`services/srv-fin`)
  - [ ] الـ targets (build, test, etc.)
  - [ ] أي تكوينات إضافية

**الوقت المقدر:** 15 دقيقة

---

### Task 5.2 — إزالة التكرارات مع الحفاظ على السجل الصحيح

**Subtasks:**
- [ ] استخدام نسخة النسخ الاحتياطي من `nx.json`:
  ```bash
  cp backups/wave0/nx.json.bak nx.json
  ```
- [ ] حذف الـ entries الزائدة فقط:
  - [ ] حذف `srv-fin` من السطر 30 (الحفاظ على 29)
  - [ ] حذف `srv-hr` من السطر 31 (الحفاظ على 28)
- [ ] الحفاظ على أول entry الصحيح لكل خدمة
- [ ] التأكد من أن مسارات المشاريع لم تتغير:
  ```json
  "srv-fin": "services/srv-fin",
  "srv-hr": "services/srv-hr"
  ```
- [ ] التحقق من صحة JSON syntax:
  ```bash
  cat nx.json | jq .
  ```

**الوقت المقدر:** 15 دقيقة

---

### Task 5.3 — اختبار Nx

**Subtasks:**
- [ ] تنفيذ: `pnpm nx graph` للتحقق من dependency graph
- [ ] تنفيذ build لبعض الخدمات:
  ```bash
  nx build srv-fin
  nx build srv-hr
  nx build srv-esf
  nx build srv-mrf
  ```
- [ ] التحقق من عدم وجود أخطاء تكوين:
  ```bash
  nx run-many --target=build --projects=srv-fin,srv-hr,srv-esf,srv-mrf
  ```
- [ ] التحقق من أن Nx يعرف جميع المشاريع:
  ```bash
  nx show projects
  ```
- [ ] تسجيل النتائج في `backups/wave0/nx-test-report.md`

**الوقت المقدر:** 30 دقيقة

---

## ✔️ معايير النجاح (Exit Criteria)

### Database
- [ ] ✅ جميع الـ migrations تعمل بدون أخطاء
- [ ] ✅ خدمات ESF و MRF تعمل على قواعد بيانات نظيفة
- [ ] ✅ جميع الجداول موجودة وصحيحة
- [ ] ✅ Smoke tests تمر بنجاح

### OpenAPI
- [ ] ✅ ملف OpenAPI لـ MRF مكتمل ومتطابق 100%
- [ ] ✅ Parity check يمر بدون أخطاء
- [ ] ✅ Master OpenAPI محدث ومتزامن

### Runtime Variables
- [ ] ✅ جميع Runtime vars مسجلة وصحيحة
- [ ] ✅ WEBSITE و MRF يعملان مع env كامل بلا نقص
- [ ] ✅ جميع vars موثقة في RUNTIME_VARS_CATALOG.csv

### Security
- [ ] ✅ PII Masking فعال ومثبت في MRF
- [ ] ✅ خط أمان KWD فعال (Hadolint + Trivy + SBOM + SLSA)
- [ ] ✅ @nestjs/schedule مثبت في ESF

### Build Configuration
- [ ] ✅ جميع أخطاء Nx بسبب التكرار مختفية
- [ ] ✅ نجاح جميع خطوات build والاختبار الأساسية
- [ ] ✅ Nx graph يعمل بدون أخطاء

### General
- [ ] ✅ جميع الخدمات يمكن اختبارها محليًا
- [ ] ✅ جميع مواصفات API مكتملة ومتزامنة
- [ ] ✅ جميع ثغرات الأمن الحرجة معالجة
- [ ] ✅ تكوينات البناء نظيفة

---

## 📊 تقدير الوقت الإجمالي

| EPIC | الوقت المقدر |
|------|--------------|
| EPIC-0.0 | 1 ساعة |
| EPIC-0.1 | 2-3 أيام |
| EPIC-0.2 | 1 يوم |
| EPIC-0.3 | 1-2 يوم |
| EPIC-0.4 | 3-4 أيام |
| EPIC-0.5 | 1 ساعة |
| **الإجمالي** | **8-12 يوم** |

---

## 📝 ملاحظات التنفيذ

1. **الترتيب مهم:** ابدأ بـ EPIC-0.0 ثم EPIC-0.1
2. **النسخ الاحتياطي:** لا تنسَ إنشاء backups قبل أي تعديل
3. **الاختبار المستمر:** اختبر بعد كل Task رئيسي
4. **التوثيق:** وثّق أي مشاكل أو انحرافات عن الخطة
5. **التواصل:** أبلغ الفريق بأي blockers أو delays

---

**آخر تحديث:** 2025-12-07  
**الإصدار:** 2.0 (محدث مع التصحيحات)  
**الحالة:** ✅ جاهز للتنفيذ
