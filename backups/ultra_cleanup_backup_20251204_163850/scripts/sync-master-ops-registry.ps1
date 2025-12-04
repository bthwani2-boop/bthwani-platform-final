param(
    [switch]$RefreshBaseline
)

# ============================================================
#  BThwani - Sync Master OPS Registry (OpenAPI / Screens / Trace / RuntimeVars)
#  Target folder: registry\master-ops
# ============================================================

$ErrorActionPreference = "Stop"

$RepoRoot   = (Resolve-Path "$PSScriptRoot\..").Path
$ReportsDir = Join-Path $RepoRoot "reports\ops-full"
$MasterDir  = Join-Path $RepoRoot "registry\master-ops"

$runGapsBatches = Join-Path $RepoRoot "scripts\run-ops-gaps-batches.ps1"

Write-Host "============================================================" -ForegroundColor Cyan
Write-Host "  BThwani - Sync Master OPS Registry" -ForegroundColor Cyan
Write-Host "  RepoRoot        : $RepoRoot" -ForegroundColor Cyan
Write-Host "  Reports (ops)   : $ReportsDir" -ForegroundColor Cyan
Write-Host "  MasterDir       : $MasterDir" -ForegroundColor Cyan
Write-Host "  RefreshBaseline : $RefreshBaseline" -ForegroundColor Cyan
Write-Host "  Time            : $(Get-Date)" -ForegroundColor Cyan
Write-Host "============================================================" -ForegroundColor Cyan

# 1) (اختياري) تحديث الـ Baseline قبل التجميع
if ($RefreshBaseline) {
    if (-not (Test-Path $runGapsBatches)) {
        throw "run-ops-gaps-batches.ps1 not found at $runGapsBatches"
    }

    Write-Host ""
    Write-Host "[STEP] Refresh baseline via Wave0 (scan + analyze + summary)..." -ForegroundColor Yellow

    Push-Location $RepoRoot
    try {
        powershell -ExecutionPolicy Bypass -File $runGapsBatches -Wave Wave0
    }
    finally {
        Pop-Location
    }
}

# 2) التأكد من وجود مجلد Master
if (-not (Test-Path $MasterDir)) {
    New-Item -ItemType Directory -Path $MasterDir -Force | Out-Null
    Write-Host "[STEP] Created master registry folder: $MasterDir" -ForegroundColor Green
}

function Get-LatestFile {
    param(
        [string]$DirPath,
        [string]$Pattern
    )
    $files = Get-ChildItem -LiteralPath $DirPath -Filter $Pattern -ErrorAction SilentlyContinue |
        Sort-Object LastWriteTime -Descending
    if (-not $files -or $files.Count -eq 0) {
        Write-Warning "No files found for pattern '$Pattern' in '$DirPath'"
        return $null
    }
    return $files[0]
}

# 3) اختيار آخر الملفات من التقارير
Write-Host ""
Write-Host "[STEP] Locate latest OPS_FULL master files from reports..." -ForegroundColor Yellow

$latestOasOps      = Get-LatestFile -DirPath $ReportsDir -Pattern "MASTER_OAS_OPERATIONS_OPS_FULL_*.csv"
$latestScreens     = Get-LatestFile -DirPath $ReportsDir -Pattern "MASTER_SCREENS_CATALOG_UNION_OPS_FULL_*.csv"
$latestTrace       = Get-LatestFile -DirPath $ReportsDir -Pattern "MASTER_TRACEABILITY_UNION_OPS_FULL_*.csv"
$latestRuntimeVars = Get-LatestFile -DirPath $ReportsDir -Pattern "MASTER_RUNTIME_VARS_KEYS_OPS_FULL_*.csv"

if ($latestOasOps)      { Write-Host "  OAS Operations     : $($latestOasOps.Name)" -ForegroundColor Green }
if ($latestScreens)     { Write-Host "  Screens Catalog    : $($latestScreens.Name)" -ForegroundColor Green }
if ($latestTrace)       { Write-Host "  Traceability       : $($latestTrace.Name)" -ForegroundColor Green }
if ($latestRuntimeVars) { Write-Host "  Runtime Vars Keys  : $($latestRuntimeVars.Name)" -ForegroundColor Green }

# 4) نسخ Master_OpenAPI.yaml نفسه
Write-Host ""
Write-Host "[STEP] Copy Master_OpenAPI.yaml..." -ForegroundColor Yellow

$masterOpenApiSource = Join-Path $RepoRoot "oas\Master_OpenAPI.yaml"
if (-not (Test-Path $masterOpenApiSource)) {
    Write-Warning "Master_OpenAPI.yaml not found at $masterOpenApiSource"
} else {
    $masterOpenApiTarget = Join-Path $MasterDir "Master_OpenAPI.yaml"
    Copy-Item -LiteralPath $masterOpenApiSource -Destination $masterOpenApiTarget -Force
    Write-Host "  Copied Master_OpenAPI.yaml -> $masterOpenApiTarget" -ForegroundColor Green
}

# 5) نسخ ملفات الـ CSV إلى أسماء Master ثابتة
Write-Host ""
Write-Host "[STEP] Copy OPS_FULL CSVs into registry\master-ops..." -ForegroundColor Yellow

if ($latestOasOps) {
    $target = Join-Path $MasterDir "Master_OAS_OPERATIONS.csv"
    Copy-Item -LiteralPath $latestOasOps.FullName -Destination $target -Force
    Write-Host "  Master_OAS_OPERATIONS.csv -> $target" -ForegroundColor Green
}

if ($latestScreens) {
    $target = Join-Path $MasterDir "Master_SCREENS_CATALOG.csv"
    Copy-Item -LiteralPath $latestScreens.FullName -Destination $target -Force
    Write-Host "  Master_SCREENS_CATALOG.csv -> $target" -ForegroundColor Green
}

if ($latestTrace) {
    $target = Join-Path $MasterDir "Master_TRACEABILITY.csv"
    Copy-Item -LiteralPath $latestTrace.FullName -Destination $target -Force
    Write-Host "  Master_TRACEABILITY.csv -> $target" -ForegroundColor Green
}

if ($latestRuntimeVars) {
    # هنا نستخدم الاسم Master_RUNTIME_VARS_CATALOG.csv كـ Registry موحّد
    $target = Join-Path $MasterDir "Master_RUNTIME_VARS_CATALOG.csv"
    Copy-Item -LiteralPath $latestRuntimeVars.FullName -Destination $target -Force
    Write-Host "  Master_RUNTIME_VARS_CATALOG.csv -> $target" -ForegroundColor Green
}

# 6) ملف ميتاداتا بسيط لتوثيق تاريخ التجميع
Write-Host ""
Write-Host "[STEP] Write metadata file..." -ForegroundColor Yellow

$metaPath = Join-Path $MasterDir "OPS_MASTER_METADATA.md"
$tsNow    = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
$baseline = "MN-01"   # يمكنك تغييره لاحقًا لو حبيت

$metaContent = @()
$metaContent += "# BThwani - OPS Master Registry"
$metaContent += ""
$metaContent += "- Generated at     : $tsNow"
$metaContent += "- Baseline Label   : $baseline"
$metaContent += "- RepoRoot         : $RepoRoot"
$metaContent += "- Reports Source   : $ReportsDir"
$metaContent += ""
$metaContent += "Files:"
$metaContent += "- Master_OpenAPI.yaml"
$metaContent += "- Master_OAS_OPERATIONS.csv"
$metaContent += "- Master_SCREENS_CATALOG.csv"
$metaContent += "- Master_TRACEABILITY.csv"
$metaContent += "- Master_RUNTIME_VARS_CATALOG.csv"
$metaContent += ""

$metaContent -join "`r`n" | Set-Content -LiteralPath $metaPath -Encoding UTF8

Write-Host "  Metadata written -> $metaPath" -ForegroundColor Green

Write-Host ""
Write-Host "Sync Master OPS Registry completed successfully." -ForegroundColor Cyan
