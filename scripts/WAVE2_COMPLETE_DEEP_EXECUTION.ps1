# Wave 2 - Complete Deep Execution Script
# تنفيذ عميق شامل لجميع عمليات النقل

Write-Host "🚀 Starting Wave 2 - Complete Deep Execution" -ForegroundColor Green
Write-Host "=" * 80

$ErrorActionPreference = "Continue"
$repoRoot = "c:\Users\b\Documents\GitHub\bthwani-platform"

# Ensure output is visible
$PSDefaultParameterValues['Out-File:Encoding'] = 'utf8'

Set-Location $repoRoot
if ($LASTEXITCODE -ne 0) {
    Write-Error "Failed to change directory to $repoRoot"
    exit 1
}

# ========================================
# Phase 1: نقل Master_OpenAPI.yaml
# ========================================
Write-Host "`n📋 Phase 1: Moving Master_OpenAPI.yaml..." -ForegroundColor Cyan

if (Test-Path "oas\Master_OpenAPI.yaml") {
    $targetDir = "contracts\master"
    if (-not (Test-Path $targetDir)) { New-Item -ItemType Directory -Path $targetDir -Force | Out-Null }
    
    git mv "oas\Master_OpenAPI.yaml" "contracts\master\Master_OpenAPI.yaml"
    if ($LASTEXITCODE -eq 0) {
        Write-Host "  ✅ Moved Master_OpenAPI.yaml" -ForegroundColor Green
    } else {
        Write-Host "  ⚠️  Failed to move Master_OpenAPI.yaml" -ForegroundColor Yellow
    }
} else {
    Write-Host "  ⚠️  Master_OpenAPI.yaml not found in oas/" -ForegroundColor Yellow
}

# ========================================
# Phase 2: نقل ملفات OpenAPI للخدمات
# ========================================
Write-Host "`n📦 Phase 2: Moving service OpenAPI files..." -ForegroundColor Cyan

$services = @("amn", "arb", "assets", "bi", "dsh", "esf", "fin", "hr", "knz", "kwd", "mrf", "notif", "partner", "privacy", "snd", "support", "wlt")
$movedCount = 0

foreach ($service in $services) {
    $source = "oas\services\$service\openapi.yaml"
    $target = "contracts\services\$service.openapi.yaml"
    
    if (Test-Path $source) {
        $targetDir = "contracts\services"
        if (-not (Test-Path $targetDir)) { New-Item -ItemType Directory -Path $targetDir -Force | Out-Null }
        
        git mv $source $target
        if ($LASTEXITCODE -eq 0) {
            Write-Host "  ✅ Moved $service.openapi.yaml" -ForegroundColor Green
            $movedCount++
        } else {
            Write-Host "  ⚠️  Failed to move $service" -ForegroundColor Yellow
        }
    } else {
        Write-Host "  ⚠️  Not found: $source" -ForegroundColor Yellow
    }
}

Write-Host "  📊 Moved $movedCount service files" -ForegroundColor Cyan

# ========================================
# Phase 3: نقل Master Files
# ========================================
Write-Host "`n📊 Phase 3: Moving Master files..." -ForegroundColor Cyan

# Master_TRACEABILITY.csv
if (Test-Path "registry\master-ops\Master_TRACEABILITY.csv") {
    $targetDir = "contracts\trace"
    if (-not (Test-Path $targetDir)) { New-Item -ItemType Directory -Path $targetDir -Force | Out-Null }
    git mv "registry\master-ops\Master_TRACEABILITY.csv" "contracts\trace\Master_TRACEABILITY.csv"
    Write-Host "  ✅ Moved Master_TRACEABILITY.csv" -ForegroundColor Green
}

# Master_SCREENS_CATALOG.csv
if (Test-Path "registry\master-ops\Master_SCREENS_CATALOG.csv") {
    $targetDir = "contracts\ui"
    if (-not (Test-Path $targetDir)) { New-Item -ItemType Directory -Path $targetDir -Force | Out-Null }
    git mv "registry\master-ops\Master_SCREENS_CATALOG.csv" "contracts\ui\Master_SCREENS_CATALOG.csv"
    Write-Host "  ✅ Moved Master_SCREENS_CATALOG.csv" -ForegroundColor Green
}

# Master_RUNTIME_VARS_CATALOG.csv
if (Test-Path "registry\master-ops\Master_RUNTIME_VARS_CATALOG.csv") {
    $targetDir = "contracts\runtime"
    if (-not (Test-Path $targetDir)) { New-Item -ItemType Directory -Path $targetDir -Force | Out-Null }
    git mv "registry\master-ops\Master_RUNTIME_VARS_CATALOG.csv" "contracts\runtime\Master_RUNTIME_VARS_CATALOG.csv"
    Write-Host "  ✅ Moved Master_RUNTIME_VARS_CATALOG.csv" -ForegroundColor Green
}

# IA_MAP.json
if (Test-Path "registry\ia\IA_MAP.json") {
    $targetDir = "contracts\ia"
    if (-not (Test-Path $targetDir)) { New-Item -ItemType Directory -Path $targetDir -Force | Out-Null }
    git mv "registry\ia\IA_MAP.json" "contracts\ia\IA_MAP.json"
    Write-Host "  ✅ Moved IA_MAP.json" -ForegroundColor Green
}

# ========================================
# Phase 4: نقل TRACEABILITY.json
# ========================================
Write-Host "`n🔗 Phase 4: Moving TRACEABILITY.json files..." -ForegroundColor Cyan

$traceMoves = @(
    @{Source = "apps\app-user\TRACEABILITY.json"; Target = "TRACEABILITY\apps\app-user\TRACEABILITY.json"},
    @{Source = "apps\app-partner\TRACEABILITY.json"; Target = "TRACEABILITY\apps\app-partner\TRACEABILITY.json"},
    @{Source = "apps\app-captain\TRACEABILITY.json"; Target = "TRACEABILITY\apps\app-captain\TRACEABILITY.json"},
    @{Source = "apps\app-field\TRACEABILITY.json"; Target = "TRACEABILITY\apps\app-field\TRACEABILITY.json"},
    @{Source = "web\website\TRACEABILITY.json"; Target = "TRACEABILITY\web\website\TRACEABILITY.json"},
    @{Source = "web\webapp\TRACEABILITY.json"; Target = "TRACEABILITY\web\webapp\TRACEABILITY.json"},
    @{Source = "web\dashboards\TRACEABILITY.json"; Target = "TRACEABILITY\web\dashboards\TRACEABILITY.json"}
)

foreach ($move in $traceMoves) {
    if (Test-Path $move.Source) {
        $targetDir = Split-Path $move.Target -Parent
        if (-not (Test-Path $targetDir)) {
            New-Item -ItemType Directory -Path $targetDir -Force | Out-Null
        }
        git mv $move.Source $move.Target
        if ($LASTEXITCODE -eq 0) {
            Write-Host "  ✅ Moved $(Split-Path $move.Source -Leaf)" -ForegroundColor Green
        }
    }
}

# ========================================
# Phase 5: نقل ملفات Backup
# ========================================
Write-Host "`n📦 Phase 5: Moving backup files..." -ForegroundColor Cyan

# Backup files in apps/
$appBackups = @(
    "apps\app-user\TRACEABILITY.json.backup2",
    "apps\app-partner\TRACEABILITY.json.backup2",
    "apps\app-captain\TRACEABILITY.json.backup2",
    "apps\app-field\TRACEABILITY.json.backup2"
)

foreach ($backup in $appBackups) {
    if (Test-Path $backup) {
        $targetDir = "legacy\app_legacy"
        if (-not (Test-Path $targetDir)) { New-Item -ItemType Directory -Path $targetDir -Force | Out-Null }
        $targetFile = Join-Path $targetDir (Split-Path $backup -Leaf)
        git mv $backup $targetFile
        Write-Host "  ✅ Moved $(Split-Path $backup -Leaf)" -ForegroundColor Green
    }
}

# Backup files in web/
$webBackups = @(
    "web\website\TRACEABILITY.json.backup2",
    "web\webapp\TRACEABILITY.json.backup2",
    "web\dashboards\TRACEABILITY.json.backup2"
)

foreach ($backup in $webBackups) {
    if (Test-Path $backup) {
        $targetDir = "legacy\web_legacy"
        if (-not (Test-Path $targetDir)) { New-Item -ItemType Directory -Path $targetDir -Force | Out-Null }
        $targetFile = Join-Path $targetDir (Split-Path $backup -Leaf)
        git mv $backup $targetFile
        Write-Host "  ✅ Moved $(Split-Path $backup -Leaf)" -ForegroundColor Green
    }
}

# ========================================
# Phase 6: نقل المجلدات الزائدة
# ========================================
Write-Host "`n📂 Phase 6: Moving extra directories..." -ForegroundColor Cyan

# OFFICIAL_PLATFORM_REPORT.md
if (Test-Path "OFFICIAL_PLATFORM_REPORT.md") {
    $targetDir = "legacy\reports"
    if (-not (Test-Path $targetDir)) { New-Item -ItemType Directory -Path $targetDir -Force | Out-Null }
    git mv "OFFICIAL_PLATFORM_REPORT.md" "legacy\reports\OFFICIAL_PLATFORM_REPORT.md"
    Write-Host "  ✅ Moved OFFICIAL_PLATFORM_REPORT.md" -ForegroundColor Green
}

# backups/
if (Test-Path "backups") {
    $targetDir = "legacy\backups"
    if (-not (Test-Path $targetDir)) { New-Item -ItemType Directory -Path $targetDir -Force | Out-Null }
    git mv "backups" "legacy\backups\backups-root-20251205"
    Write-Host "  ✅ Moved backups/" -ForegroundColor Green
}

# snapshots/
if (Test-Path "snapshots") {
    $targetDir = "legacy\snapshots"
    if (-not (Test-Path $targetDir)) { New-Item -ItemType Directory -Path $targetDir -Force | Out-Null }
    git mv "snapshots" "legacy\snapshots\snapshots-root-20251205"
    Write-Host "  ✅ Moved snapshots/" -ForegroundColor Green
}

# ========================================
# Summary
# ========================================
Write-Host "`n" + ("=" * 80) -ForegroundColor Green
Write-Host "✅ Wave 2 Deep Execution Script Completed!" -ForegroundColor Green
Write-Host "=" * 80
Write-Host "`nPlease review changes: git status" -ForegroundColor Cyan
Write-Output "Wave 2 Deep Execution Script Completed!"
Write-Output "Please review changes: git status"

# Final status check
try {
    $gitStatus = git status --short 2>&1
    if ($gitStatus) {
        Write-Host "`nModified files:" -ForegroundColor Yellow
        Write-Output $gitStatus
    } else {
        Write-Host "`nNo changes detected" -ForegroundColor Green
    }
} catch {
    Write-Warning "Could not check git status: $_"
}









