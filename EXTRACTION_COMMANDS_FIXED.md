# أوامر استخراج الشاشات والـ Traceability (مصححة)

## 📋 الأوامر الجاهزة

### 1️⃣ أمر الاستخراج

**الطريقة 1: استخدام الملف الجاهز (الأسهل)**
```powershell
.\RUN_EXTRACT_SCREENS_TRACES.ps1
```

**الطريقة 2: الأمر المباشر (مصحح)**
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

**ملاحظة مهمة**: معاملات `switch` لا تحتاج `$true` - فقط اكتب `-ExtractScreens` بدلاً من `-ExtractScreens $true`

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

**الطريقة 3: التحقق السريع**
```powershell
$jsonPath = "registry\orchestrator\extracted\screens_traces_full.json"
if (Test-Path $jsonPath) {
    $data = Get-Content $jsonPath | ConvertFrom-Json
    Write-Host "✅ Extraction file exists" -ForegroundColor Green
    Write-Host "Screens files: $($data.screens.PSObject.Properties.Count)" -ForegroundColor Cyan
    Write-Host "Traceability files: $($data.traceability.PSObject.Properties.Count)" -ForegroundColor Cyan
    Write-Host "Traces files: $($data.traces.PSObject.Properties.Count)" -ForegroundColor Cyan
    Write-Host "Total Screens: $($data.summary.totalScreens)" -ForegroundColor Cyan
    Write-Host "Total Traceability: $($data.summary.totalTraceabilityEntries)" -ForegroundColor Cyan
    Write-Host "Total Traces: $($data.summary.totalTraceEntries)" -ForegroundColor Cyan
} else {
    Write-Host "❌ Extraction file not found" -ForegroundColor Red
}
```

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

## 🔧 الإصلاحات المطبقة

✅ إصلاح معاملات `switch` - إزالة القيم الافتراضية المباشرة  
✅ إضافة معالجة داخلية للقيم الافتراضية  
✅ تحديث الأوامر لاستخدام الصيغة الصحيحة

---

## 📝 ملاحظات مهمة

- **معاملات switch**: استخدم `-ExtractScreens` بدلاً من `-ExtractScreens $true`
- تأكد من وجود المجلد `bthwani-platform-semi-organized/bthwani-platform-semi-organized`
- جميع الملفات ستُحفظ بتنسيق UTF-8
