Param(
    [ValidateSet("Full","ReportOnly","PatchOnly","MergeOnly")]
    [string]$Mode = "Full"
)

$ErrorActionPreference = "Stop"

$scriptRoot = Split-Path -Parent $PSCommandPath
$repoRoot   = Split-Path -Parent $scriptRoot

Write-Host "============================================================"
Write-Host "  BThwani - Ops Coverage Orchestrator"
Write-Host "  RepoRoot: $repoRoot"
Write-Host "  Mode    : $Mode"
Write-Host ("  Time    : {0}" -f (Get-Date -Format "yyyy-MM-dd HH:mm:ss"))
Write-Host "============================================================"

$coverageScript = Join-Path $scriptRoot "ops-coverage-and-sync.ps1"
$mergeScript    = Join-Path $scriptRoot "merge-traceability-patch.ps1"

if (-not (Test-Path $coverageScript)) {
    Write-Host "[ERROR] ops-coverage-and-sync.ps1 not found at: $coverageScript"
    Write-Host "        شغّل السكربت الذي ينشئه أو تأكد من المسار."
    exit 1
}

if (-not (Test-Path $mergeScript)) {
    Write-Host "[WARN] merge-traceability-patch.ps1 not found at: $mergeScript"
    Write-Host "       يمكن إكمال Step Report و Patch فقط (لا يوجد سكربت دمج)."
}

$reportsRoot = Join-Path $repoRoot "registry\master-ops\reports"
$patchRoot   = Join-Path $repoRoot "registry\master-ops\patches"

function Get-LatestFilePath {
    param(
        [string]$Folder,
        [string]$Pattern,
        [string]$Label
    )

    if (-not (Test-Path $Folder)) {
        Write-Host "[INFO] ${Label}: folder not found ($Folder)"
        return $null
    }

    $latest = Get-ChildItem -Path $Folder -Filter $Pattern -ErrorAction SilentlyContinue |
        Sort-Object LastWriteTime -Descending |
        Select-Object -First 1

    if ($null -eq $latest) {
        Write-Host "[INFO] ${Label}: no file matching pattern '$Pattern'"
        return $null
    }

    Write-Host "[INFO] Latest ${Label} file:"
    Write-Host "       $($latest.FullName)"
    return $latest.FullName
}

function Step-Report {
    Write-Host "------------------------------------------------------------"
    Write-Host "[STEP] Running ops-coverage-and-sync.ps1 -Mode Report"
    Write-Host "------------------------------------------------------------"

    & $coverageScript -Mode Report

    Write-Host ""
    Write-Host "------------------------------------------------------------"
    Write-Host "[STEP] Gap reports locations (no automatic Notepad open)"
    Write-Host "------------------------------------------------------------"

    Get-LatestFilePath -Folder $reportsRoot -Pattern "ops_only_in_oas_*.csv"         -Label "OAS-only operations report"      | Out-Null
    Get-LatestFilePath -Folder $reportsRoot -Pattern "ops_only_in_trace_*.csv"       -Label "TRACE-only operations report"    | Out-Null
    Get-LatestFilePath -Folder $reportsRoot -Pattern "screens_only_in_catalog_*.csv" -Label "Screens-only-in-Catalog report" | Out-Null

    Write-Host ""
    Write-Host "يمكنك فتح أي ملف يدويًا عند الحاجة (مثال):"
    Write-Host "  notepad <full-path-to-report.csv>"
}

function Step-Patch {
    Write-Host "------------------------------------------------------------"
    Write-Host "[STEP] Running ops-coverage-and-sync.ps1 -Mode PatchTrace"
    Write-Host "------------------------------------------------------------"

    & $coverageScript -Mode PatchTrace

    Write-Host ""
    Write-Host "------------------------------------------------------------"
    Write-Host "[STEP] TRACEABILITY Patch file info (no automatic Notepad open)"
    Write-Host "------------------------------------------------------------"

    if (-not (Test-Path $patchRoot)) {
        Write-Host "[INFO] Patch folder not found: $patchRoot"
        return
    }

    $latestPatch = Get-ChildItem -Path $patchRoot -Filter "TRACEABILITY_missing_screens_patch_*.csv" -ErrorAction SilentlyContinue |
        Sort-Object LastWriteTime -Descending |
        Select-Object -First 1

    if ($null -eq $latestPatch) {
        Write-Host "[INFO] No TRACEABILITY_missing_screens_patch_*.csv found."
        return
    }

    Write-Host "[INFO] Latest Patch file:"
    Write-Host "       $($latestPatch.FullName)"
    Write-Host ""
    Write-Host "IMPORTANT:"
    Write-Host "  - عدّل كل صف في هذا الملف (يدوياً متى شئت):"
    Write-Host "      * surfaceId  -> السطح الصحيح (APP_USER, DASH_OPS, WEBAPP, ...)"
    Write-Host "      * opId       -> اسم العملية الحقيقي من OAS إذا الشاشة مربوطة بـ API"
    Write-Host "      * للشاشات UI فقط يمكن ترك opId فارغ أو استخدام سياسة خاصة لاحقاً (UI_ONLY_*)"
    Write-Host "  - احذف أو صحح أي TODO_* في opId قبل الدمج."
    Write-Host ""
    Write-Host "لفتحه يدوياً (عند الحاجة فقط):"
    Write-Host "  notepad `"$($latestPatch.FullName)`""
}

function Step-Merge {
    if (-not (Test-Path $mergeScript)) {
        Write-Host "[ERROR] merge-traceability-patch.ps1 not found. Cannot merge."
        return
    }

    Write-Host ""
    Write-Host "------------------------------------------------------------"
    Write-Host "[STEP] Merging TRACEABILITY Patch into Master_TRACEABILITY (no prompt)"
    Write-Host "------------------------------------------------------------"
    Write-Host "سيتم الآن دمج آخر Patch متوفر في Master_TRACEABILITY باستخدام:"
    Write-Host "  $mergeScript"
    Write-Host ""

    & $mergeScript
}

switch ($Mode) {
    "Full" {
        Step-Report
        Step-Patch
        Step-Merge
    }
    "ReportOnly" {
        Step-Report
    }
    "PatchOnly" {
        Step-Patch
    }
    "MergeOnly" {
        Step-Merge
    }
}
