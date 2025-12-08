# أوامر استخراج الشاشات والـ Traceability

## 📋 الأوامر الجاهزة

### 1️⃣ أمر الاستخراج

**الطريقة 1: استخدام الملف الجاهز (الأسهل)**
```powershell
.\RUN_EXTRACT_SCREENS_TRACES.ps1
```

**الطريقة 2: الأمر المباشر**
```powershell
pwsh -NoProfile -ExecutionPolicy Bypass -Command {
    $RepoRoot = (Get-Location).Path
    . "$RepoRoot\scripts\orchestrator\analysis\extract-screens-traces.ps1"
    
    $outputDir = "$RepoRoot\registry\orchestrator\extracted"
    New-Item -ItemType Directory -Force -Path $outputDir | Out-Null
    
    Invoke-ExternalScreensTraceExtraction `
        -RepoRoot $RepoRoot `
        -ExternalSourcePath "$RepoRoot\bthwani-platform-semi-organized\bthwani-platform-semi-organized" `
        -IncludeApps @("APP-USER","APP-PARTNER","APP-CAPTAIN","APP-FIELD") `
        -IncludeWeb @("web","webapp","partner-portal","website") `
        -IncludeDashboards @("DASH-OPS","DASH-FINANCE","DASH-HR","DASH-ADMIN","DASH-SSOT","DASH-FLEET","DASH-BI","DASH-MKT","DASH-SEC","DASH-PARTNER") `
        -ExtractScreens `
        -ExtractTraceability `
        -ExtractTraces `
        -OutputJson "$outputDir\screens_traces_full.json" `
        -OutputCsv "$outputDir\screens_traces_full.csv" `
        -Verbose
}
```

---

### 2️⃣ أمر التحقق من النجاح

**الطريقة 1: استخدام الملف الجاهز (الأسهل)**
```powershell
.\VERIFY_EXTRACTION.ps1
```

**الطريقة 2: الأمر المباشر**
```powershell
pwsh -NoProfile -ExecutionPolicy Bypass -Command {
    $RepoRoot = (Get-Location).Path
    . "$RepoRoot\scripts\orchestrator\analysis\verify-extraction.ps1"
}
```

**الطريقة 3: التحقق المباشر**
```powershell
$jsonPath = "registry\orchestrator\extracted\screens_traces_full.json"
if (Test-Path $jsonPath) {
    $data = Get-Content $jsonPath | ConvertFrom-Json
    Write-Host "✅ Extraction file exists" -ForegroundColor Green
    Write-Host "Screens files: $($data.screens.PSObject.Properties.Count)" -ForegroundColor Cyan
    Write-Host "Traceability files: $($data.traceability.PSObject.Properties.Count)" -ForegroundColor Cyan
    Write-Host "Traces files: $($data.traces.PSObject.Properties.Count)" -ForegroundColor Cyan
} else {
    Write-Host "❌ Extraction file not found" -ForegroundColor Red
}
```

---

## 📊 ما يتم استخراجه

### SCREENS_CATALOG
- جميع ملفات `SCREENS_CATALOG.csv` من:
  - `apps/*/SCREENS_CATALOG.csv`
  - `dashboards/*/SCREENS_CATALOG.csv`
  - `registry/master-ops/Master_SCREENS_CATALOG.csv`

### TRACEABILITY (JSON)
- جميع ملفات `TRACEABILITY.json` من:
  - `apps/*/TRACEABILITY.json`
  - `web/*/TRACEABILITY.json`

### TRACEABILITY (CSV)
- جميع ملفات `*TRACEABILITY*.csv` من:
  - `apps/*/TRACEABILITY_APIS_*.csv`
  - `traces/patches/TRACEABILITY_*.csv`

---

## 📁 المخرجات

جميع الملفات ستُحفظ في: `registry/orchestrator/extracted/`

1. **screens_traces_full.json** - JSON شامل بجميع البيانات
2. **screens_traces_full.csv** - CSV موحد للتحليل
3. **extraction_verification.json** - تقرير التحقق (بعد تشغيل VERIFY_EXTRACTION.ps1)

---

## ✅ خطوات التنفيذ

### الخطوة 1: الاستخراج
```powershell
.\RUN_EXTRACT_SCREENS_TRACES.ps1
```

### الخطوة 2: التحقق من النجاح
```powershell
.\VERIFY_EXTRACTION.ps1
```

### الخطوة 3: بعد التأكد من النجاح (100%)
```powershell
# حذف المصدر الخارجي
Remove-Item -Path "bthwani-platform-semi-organized" -Recurse -Force
```

---

## 🔍 معايير النجاح

الاستخراج يعتبر ناجحاً (100%) إذا:

- ✅ **Screens**: عدد ملفات > 0 وعدد شاشات > 0
- ✅ **Traceability**: عدد ملفات > 0 وعدد entries > 0
- ✅ **Traces**: عدد ملفات > 0 وعدد entries > 0 (أو Traceability موجود)

---

## 📝 ملاحظات

- تأكد من وجود المجلد `bthwani-platform-semi-organized/bthwani-platform-semi-organized`
- جميع الملفات ستُحفظ بتنسيق UTF-8
- استخدم `-Verbose` لعرض تفاصيل أكثر أثناء الاستخراج
