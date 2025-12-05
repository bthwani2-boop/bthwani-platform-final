# Wave 2 Execution Script - Full Tree Cleanup & Reconciliation
# This script executes all file moves according to TASK_01_ANALYSIS_REPORT.md

Write-Host "🚀 Starting Wave 2 Execution - Full Tree Cleanup & Reconciliation" -ForegroundColor Green
Write-Host "=" * 80

$ErrorActionPreference = "Stop"

# Change to repository root
Set-Location "c:\Users\b\Documents\GitHub\bthwani-platform"

# ========================================
# Phase 1: Create Missing Directories
# ========================================
Write-Host "`n📁 Phase 1: Creating missing directories..." -ForegroundColor Cyan

$directories = @(
    "contracts\master",
    "contracts\services", 
    "contracts\ui",
    "contracts\trace",
    "contracts\runtime",
    "contracts\ia",
    "TRACEABILITY\apps",
    "TRACEABILITY\web",
    "TRACEABILITY\services",
    "legacy\backups",
    "legacy\snapshots",
    "legacy\reports"
)

foreach ($dir in $directories) {
    if (-not (Test-Path $dir)) {
        New-Item -ItemType Directory -Path $dir -Force | Out-Null
        Write-Host "  ✅ Created: $dir" -ForegroundColor Green
    } else {
        Write-Host "  ✓ Already exists: $dir" -ForegroundColor Yellow
    }
}

# ========================================
# Phase 2: Move OFFICIAL_PLATFORM_REPORT.md
# ========================================
Write-Host "`n📄 Phase 2: Moving OFFICIAL_PLATFORM_REPORT.md..." -ForegroundColor Cyan

if (Test-Path "OFFICIAL_PLATFORM_REPORT.md") {
    git mv "OFFICIAL_PLATFORM_REPORT.md" "legacy\reports\OFFICIAL_PLATFORM_REPORT.md"
    Write-Host "  ✅ Moved OFFICIAL_PLATFORM_REPORT.md to legacy/reports/" -ForegroundColor Green
} else {
    Write-Host "  ⚠️  OFFICIAL_PLATFORM_REPORT.md not found in root" -ForegroundColor Yellow
}

# ========================================
# Phase 3: Move Master_OpenAPI.yaml
# ========================================
Write-Host "`n📋 Phase 3: Moving Master_OpenAPI.yaml..." -ForegroundColor Cyan

if (Test-Path "oas\Master_OpenAPI.yaml") {
    git mv "oas\Master_OpenAPI.yaml" "contracts\master\Master_OpenAPI.yaml"
    Write-Host "  ✅ Moved Master_OpenAPI.yaml to contracts/master/" -ForegroundColor Green
} else {
    Write-Host "  ⚠️  Master_OpenAPI.yaml not found in oas/" -ForegroundColor Yellow
}

# ========================================
# Phase 4: Move Service OpenAPI Files
# ========================================
Write-Host "`n📦 Phase 4: Moving service OpenAPI files..." -ForegroundColor Cyan

$services = @(
    "amn", "arb", "assets", "bi", "dsh", "esf", "fin", "hr",
    "knz", "kwd", "mrf", "notif", "partner", "privacy", "snd", "support", "wlt"
)

$movedCount = 0
foreach ($service in $services) {
    $sourcePath = "oas\services\$service\openapi.yaml"
    $targetPath = "contracts\services\$service.openapi.yaml"
    
    if (Test-Path $sourcePath) {
        git mv $sourcePath $targetPath
        Write-Host "  ✅ Moved $service.openapi.yaml" -ForegroundColor Green
        $movedCount++
    } else {
        Write-Host "  ⚠️  Not found: $sourcePath" -ForegroundColor Yellow
    }
}

Write-Host "  📊 Moved $movedCount service OpenAPI files" -ForegroundColor Cyan

# ========================================
# Phase 5: Move Master Files from registry
# ========================================
Write-Host "`n📊 Phase 5: Moving Master files from registry..." -ForegroundColor Cyan

$masterMoves = @(
    @{Source = "registry\master-ops\Master_TRACEABILITY.csv"; Target = "contracts\trace\Master_TRACEABILITY.csv"},
    @{Source = "registry\master-ops\Master_SCREENS_CATALOG.csv"; Target = "contracts\ui\Master_SCREENS_CATALOG.csv"},
    @{Source = "registry\master-ops\Master_RUNTIME_VARS_CATALOG.csv"; Target = "contracts\runtime\Master_RUNTIME_VARS_CATALOG.csv"}
)

foreach ($move in $masterMoves) {
    if (Test-Path $move.Source) {
        git mv $move.Source $move.Target
        Write-Host "  ✅ Moved $(Split-Path $move.Source -Leaf) to $(Split-Path $move.Target -Parent)" -ForegroundColor Green
    } else {
        Write-Host "  ⚠️  Not found: $($move.Source)" -ForegroundColor Yellow
    }
}

# Move IA_MAP.json
if (Test-Path "registry\ia\IA_MAP.json") {
    git mv "registry\ia\IA_MAP.json" "contracts\ia\IA_MAP.json"
    Write-Host "  ✅ Moved IA_MAP.json to contracts/ia/" -ForegroundColor Green
}

# ========================================
# Phase 6: Move TRACEABILITY.json files
# ========================================
Write-Host "`n🔗 Phase 6: Moving TRACEABILITY.json files..." -ForegroundColor Cyan

$traceabilityMoves = @(
    @{Source = "apps\app-user\TRACEABILITY.json"; Target = "TRACEABILITY\apps\app-user\TRACEABILITY.json"},
    @{Source = "apps\app-partner\TRACEABILITY.json"; Target = "TRACEABILITY\apps\app-partner\TRACEABILITY.json"},
    @{Source = "apps\app-captain\TRACEABILITY.json"; Target = "TRACEABILITY\apps\app-captain\TRACEABILITY.json"},
    @{Source = "apps\app-field\TRACEABILITY.json"; Target = "TRACEABILITY\apps\app-field\TRACEABILITY.json"},
    @{Source = "web\website\TRACEABILITY.json"; Target = "TRACEABILITY\web\website\TRACEABILITY.json"},
    @{Source = "web\webapp\TRACEABILITY.json"; Target = "TRACEABILITY\web\webapp\TRACEABILITY.json"},
    @{Source = "web\dashboards\TRACEABILITY.json"; Target = "TRACEABILITY\web\dashboards\TRACEABILITY.json"}
)

foreach ($move in $traceabilityMoves) {
    if (Test-Path $move.Source) {
        $targetDir = Split-Path $move.Target -Parent
        if (-not (Test-Path $targetDir)) {
            New-Item -ItemType Directory -Path $targetDir -Force | Out-Null
        }
        git mv $move.Source $move.Target
        Write-Host "  ✅ Moved $(Split-Path $move.Source -Parent)\TRACEABILITY.json" -ForegroundColor Green
    } else {
        Write-Host "  ⚠️  Not found: $($move.Source)" -ForegroundColor Yellow
    }
}

# ========================================
# Phase 7: Move backup folders
# ========================================
Write-Host "`n📦 Phase 7: Moving backup folders..." -ForegroundColor Cyan

if (Test-Path "backups") {
    git mv "backups" "legacy\backups\backups-root-20251205"
    Write-Host "  ✅ Moved backups/ to legacy/backups/" -ForegroundColor Green
} else {
    Write-Host "  ⚠️  backups/ not found" -ForegroundColor Yellow
}

if (Test-Path "snapshots") {
    git mv "snapshots" "legacy\snapshots\snapshots-root-20251205"
    Write-Host "  ✅ Moved snapshots/ to legacy/snapshots/" -ForegroundColor Green
} else {
    Write-Host "  ⚠️  snapshots/ not found" -ForegroundColor Yellow
}

# ========================================
# Phase 8: Move other folders (after content moved)
# ========================================
Write-Host "`n📂 Phase 8: Moving other folders..." -ForegroundColor Cyan

# Move oas/ to legacy/ (after all content moved)
if (Test-Path "oas") {
    $remainingFiles = Get-ChildItem "oas" -Recurse -File | Where-Object { $_.Extension -in ".yaml", ".yml", ".cjs", ".md" }
    if ($remainingFiles.Count -eq 0) {
        Write-Host "  ⚠️  oas/ folder still contains files, skipping move" -ForegroundColor Yellow
    } else {
        Write-Host "  ℹ️  oas/ still contains $($remainingFiles.Count) files, will move after content review" -ForegroundColor Yellow
    }
}

# ========================================
# Summary
# ========================================
Write-Host "`n" + ("=" * 80) -ForegroundColor Green
Write-Host "✅ Wave 2 Execution Script Completed!" -ForegroundColor Green
Write-Host "=" * 80
Write-Host "`nPlease review the changes using: git status" -ForegroundColor Cyan
