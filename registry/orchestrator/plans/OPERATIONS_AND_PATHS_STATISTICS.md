# إحصائيات العمليات والمسارات

**تاريخ التحديث**: 2025-12-08

---

## 📊 ملخص شامل

### إجمالي العمليات

| المصدر | عدد العمليات | عدد المسارات الفريدة |
|--------|--------------|---------------------|
| OpenAPI | سيتم تحديثه من التقارير | سيتم تحديثه |
| Backend | سيتم تحديثه من التقارير | سيتم تحديثه |
| Frontend (Mobile) | سيتم تحديثه من التقارير | - |
| Frontend (Web) | سيتم تحديثه من التقارير | - |
| API Clients | سيتم تحديثه من التقارير | - |
| Master SSOT | سيتم تحديثه من التقارير | سيتم تحديثه |

**ملاحظة**: لتحديث هذه الإحصائيات، قم بتشغيل:
```powershell
pwsh -NoProfile -ExecutionPolicy Bypass -File .\scripts\orchestrator\run-generate-operations-statistics.ps1
```

سيتم عرض الأرقام الدقيقة في تقرير `operations-statistics.json`.

---

## 📊 تفاصيل حسب المصدر

### 1. OpenAPI Operations

**المصدر**: `registry/orchestrator/reports/openapi-normalized.json`

- **إجمالي العمليات**: سيتم تحديثه
- **المسارات الفريدة**: سيتم تحديثه
- **حسب الخدمة**: سيتم تحديثه

---

### 2. Backend Endpoints

**المصدر**: `registry/orchestrator/reports/backend-endpoints-index.json`

- **إجمالي Endpoints**: سيتم تحديثه
- **المسارات الفريدة**: سيتم تحديثه
- **حسب الخدمة**: سيتم تحديثه

---

### 3. Frontend API Calls

#### Mobile Apps
**المصدر**: `registry/orchestrator/reports/frontend-apps-discovery.json`

- **إجمالي API Calls**: سيتم تحديثه
- **حسب التطبيق**: سيتم تحديثه

#### Web Apps
**المصدر**: `registry/orchestrator/reports/frontend-web-discovery.json`

- **إجمالي API Calls**: سيتم تحديثه
- **حسب السطح**: سيتم تحديثه
- **Server-side / Client-side**: سيتم تحديثه

---

### 4. API Client Endpoints

**المصدر**: `registry/orchestrator/reports/api-clients-discovery.json`

- **إجمالي Endpoints**: سيتم تحديثه
- **حسب الخدمة**: سيتم تحديثه

---

### 5. Master SSOT

**المصدر**: `registry/master/Master_OPERATIONS_UNIVERSE.csv`

- **إجمالي العمليات**: سيتم تحديثه
- **المسارات الفريدة**: سيتم تحديثه
- **حسب الخدمة**: سيتم تحديثه

---

## 🔄 التحديث

لتحديث هذه الإحصائيات، قم بتشغيل:

```powershell
pwsh -NoProfile -ExecutionPolicy Bypass -File .\scripts\orchestrator\run-verify-phase1.ps1
```

---

**ملاحظة**: هذه الإحصائيات يتم تحديثها تلقائياً عند تشغيل سكربتات Discovery.
