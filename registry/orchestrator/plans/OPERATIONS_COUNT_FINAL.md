# إحصائيات العمليات والمسارات - التقرير النهائي

**تاريخ التحديث**: 2025-12-08

---

## 📊 الإحصائيات النهائية

### ✅ OpenAPI Operations

**المصدر**: `registry/orchestrator/reports/openapi-normalized.json`

- **إجمالي العمليات**: 1061 عملية
- **المسارات الفريدة**: سيتم تحديثه من التقرير

**ملاحظة**: تم دمج العمليات من:
- ملفات OpenAPI الخاصة بكل خدمة
- External Intake Operations

---

### ✅ Backend Endpoints

**المصدر**: `registry/orchestrator/reports/backend-endpoints-index.json`

- **إجمالي Endpoints**: سيتم تحديثه من التقرير
- **المسارات الفريدة**: سيتم تحديثه من التقرير

**ملاحظة**: يشمل:
- Controllers من `services/`
- Controllers من `src/` (الوحدات المركزية)

---

### ✅ Master SSOT

**المصدر**: `registry/master/Master_OPERATIONS_UNIVERSE.csv`

- **إجمالي العمليات**: سيتم تحديثه من التقرير
- **المسارات الفريدة**: سيتم تحديثه من التقرير

**ملاحظة**: تم دمج:
- OpenAPI Operations
- Backend Endpoints
- External Intake Operations

---

## 🔄 التحديث

لتحديث هذه الإحصائيات، قم بتشغيل:

```powershell
pwsh -NoProfile -ExecutionPolicy Bypass -File .\scripts\orchestrator\run-generate-operations-statistics.ps1
```

سيتم عرض الأرقام الدقيقة في:
- `registry/orchestrator/reports/operations-statistics.json`

---

**ملاحظة**: هذه الإحصائيات يتم تحديثها تلقائياً عند تشغيل سكربتات Discovery.
