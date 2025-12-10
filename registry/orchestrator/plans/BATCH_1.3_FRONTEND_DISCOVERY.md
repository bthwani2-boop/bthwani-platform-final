# Batch 1.3: Frontend API Calls Discovery

**الحالة الإجمالية**: ⏳ **لم يبدأ** (0/2 tasks)

---

## Task 1.3.1: Discover Mobile App API Calls ⏳

**الحالة**: ⏳ لم يبدأ  
**السكربت**: `frontend-api-discovery.ps1` (يحتاج إنشاء)  
**المخرجات**: `registry/orchestrator/reports/mobile-api-calls-discovery.json`

### الخطوات التفصيلية:

#### Step 1.3.1.1: Find API Client Files
- [ ] البحث في `apps/app-user/src/**/*`
- [ ] البحث في `apps/app-partner/src/**/*`
- [ ] البحث عن `*api*.ts`, `*client*.ts`, `*service*.ts`
- [ ] حفظ قائمة الملفات

#### Step 1.3.1.2: Extract API Calls
- [ ] لكل ملف:
  - [ ] البحث عن `fetch(`, `axios.`, `api.`
  - [ ] استخراج URLs
  - [ ] استخراج HTTP methods
  - [ ] استخراج operationId (إن وجد)

#### Step 1.3.1.3: Normalize API Calls
- [ ] تطبيع URLs
- [ ] استخراج paths و methods
- [ ] ربط بـ surface (app-user, app-partner)

#### Step 1.3.1.4: Generate Mobile Report
- [ ] تجميع جميع API calls
- [ ] إحصائيات
- [ ] حفظ `mobile-api-calls-discovery.json`

---

## Task 1.3.2: Discover Web App API Calls ⏳

**الحالة**: ⏳ لم يبدأ  
**السكربت**: `frontend-api-discovery.ps1` (يحتاج إنشاء)  
**المخرجات**: `registry/orchestrator/reports/web-api-calls-discovery.json`

### الخطوات التفصيلية:

#### Step 1.3.2.1: Find API Client Files
- [ ] البحث في `web/**/src/**/*`
- [ ] البحث عن `*api*.ts`, `*client*.ts`, `*service*.ts`
- [ ] حفظ قائمة الملفات

#### Step 1.3.2.2: Extract API Calls
- [ ] لكل ملف:
  - [ ] البحث عن `fetch(`, `axios.`, `api.`
  - [ ] استخراج URLs
  - [ ] استخراج HTTP methods
  - [ ] استخراج operationId (إن وجد)

#### Step 1.3.2.3: Normalize API Calls
- [ ] تطبيع URLs
- [ ] استخراج paths و methods
- [ ] ربط بـ surface (web)

#### Step 1.3.2.4: Generate Web Report
- [ ] تجميع جميع API calls
- [ ] إحصائيات
- [ ] حفظ `web-api-calls-discovery.json`

---

## 📊 إحصائيات Batch 1.3

| المقياس | القيمة |
|---------|--------|
| Mobile API Calls | ⏳ قيد التنفيذ |
| Web API Calls | ⏳ قيد التنفيذ |
| Surfaces المغطاة | 0/3 |

---

## 🔗 روابط ذات صلة

- [Phase 1 Overview](./PHASE1_OVERVIEW.md)
- [Phase 1 Status](./PHASE1_STATUS.md)
- [Batch 1.2: Backend Discovery](./BATCH_1.2_BACKEND_DISCOVERY.md)
- [Batch 1.4: Cross-Layer Mapping](./BATCH_1.4_CROSS_LAYER_MAPPING.md)

