# استخراج الشاشات والـ Traceability من المصدر الخارجي

## التنفيذ

### الطريقة 1: PowerShell Script (الأسهل)
```powershell
.\scripts\orchestrator\run-extract-screens-traces.ps1
```

### الطريقة 2: PowerShell Command مباشر
```powershell
pwsh -NoProfile -ExecutionPolicy Bypass -Command {
    $RepoRoot = (Get-Location).Path
    . "$RepoRoot\scripts\orchestrator\analysis\extract-screens-traces.ps1"
    
    Invoke-ExternalScreensTraceExtraction `
        -RepoRoot $RepoRoot `
        -ExternalSourcePath "$RepoRoot\bthwani-platform-semi-organized\bthwani-platform-semi-organized" `
        -IncludeApps @("APP-USER","APP-PARTNER","APP-CAPTAIN","APP-FIELD") `
        -IncludeWeb @("web","webapp","partner-portal","website") `
        -IncludeDashboards @("DASH-OPS","DASH-FINANCE","DASH-HR","DASH-ADMIN","DASH-SSOT","DASH-FLEET","DASH-BI","DASH-MKT","DASH-SEC","DASH-PARTNER") `
        -ExtractScreens $true `
        -ExtractTraceability $true `
        -ExtractTraces $true `
        -OutputJson "$RepoRoot\registry\orchestrator\extracted\screens_traces_full.json" `
        -OutputCsv "$RepoRoot\registry\orchestrator\extracted\screens_traces_full.csv" `
        -Verbose
}
```

## المخرجات

جميع الملفات ستُحفظ في: `registry/orchestrator/extracted/`

### الملفات المستخرجة:

1. **screens_traces_full.json**
   - جميع الشاشات من SCREENS_CATALOG.csv
   - جميع TRACEABILITY entries من JSON و CSV
   - ملخص شامل

2. **screens_traces_full.csv**
   - جدول موحد بجميع البيانات
   - مناسب للتحليل في Excel أو أدوات أخرى

## ما يتم استخراجه

### 1. SCREENS_CATALOG
- جميع ملفات `SCREENS_CATALOG.csv` من:
  - `apps/*/SCREENS_CATALOG.csv`
  - `dashboards/*/SCREENS_CATALOG.csv`
  - `registry/master-ops/Master_SCREENS_CATALOG.csv`
  - أي ملف يحتوي على `SCREENS_CATALOG.csv`

### 2. TRACEABILITY (JSON)
- جميع ملفات `TRACEABILITY.json` من:
  - `apps/*/TRACEABILITY.json`
  - `web/*/TRACEABILITY.json`

### 3. TRACEABILITY (CSV)
- جميع ملفات `*TRACEABILITY*.csv` من:
  - `apps/*/TRACEABILITY_APIS_*.csv`
  - `traces/patches/TRACEABILITY_*.csv`
  - أي ملف يحتوي على `TRACEABILITY` في الاسم

## التحقق من الاستخراج

بعد تشغيل الاستخراج، تحقق من النجاح:

```powershell
.\scripts\orchestrator\run-verify-extraction.ps1
```

أو:

```powershell
.\scripts\orchestrator\analysis\verify-extraction.ps1
```

## بعد الاستخراج

بعد التأكد من استخراج جميع البيانات بنجاح (100%)، يمكن حذف المصدر الخارجي:

```powershell
Remove-Item -Path "bthwani-platform-semi-organized" -Recurse -Force
```

## ملاحظات

- السكربت يستخدم المسار النسبي من موقع الملف
- تأكد من وجود المجلد `bthwani-platform-semi-organized/bthwani-platform-semi-organized`
- جميع الملفات ستُحفظ بتنسيق UTF-8
- استخدم `-Verbose` لعرض تفاصيل أكثر
