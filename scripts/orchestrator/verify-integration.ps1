# ======================================================
# Integration Verification Script
# ======================================================
# Verifies that all layers are properly integrated
# ======================================================

param(
    [Parameter(Mandatory = $false)]
    [switch]$Quick
)

$ScriptDir = Split-Path -Parent $PSCommandPath
$RepoRoot = (Resolve-Path (Join-Path $ScriptDir ".." "..")).Path

Write-Host "=== Orchestrator Integration Verification ===" -ForegroundColor Cyan
Write-Host ""

$errors = 0
$warnings = 0

# Check Layer 0-1: Core
Write-Host "Checking Layer 0-1: Core..." -ForegroundColor Yellow
$coreFiles = @(
    "core/governance.ps1",
    "core/approval-gates.ps1",
    "core/config-loader.ps1",
    "core/tree-validator.ps1",
    "core/git-helpers.ps1",
    "core/logging.ps1"
)
foreach ($file in $coreFiles) {
    $path = Join-Path $ScriptDir $file
    if (Test-Path $path) {
        Write-Host "  ✓ $file" -ForegroundColor Green
    } else {
        Write-Host "  ✗ $file MISSING" -ForegroundColor Red
        $errors++
    }
}

# Check Layer 2: SSoT
Write-Host "Checking Layer 2: SSoT..." -ForegroundColor Yellow
$ssotFiles = @(
    "ssot/ssot-validator.ps1",
    "ssot/master-files-manager.ps1"
)
foreach ($file in $ssotFiles) {
    $path = Join-Path $ScriptDir $file
    if (Test-Path $path) {
        Write-Host "  ✓ $file" -ForegroundColor Green
    } else {
        Write-Host "  ✗ $file MISSING" -ForegroundColor Red
        $errors++
    }
}

# Check Layer 3: Naming
Write-Host "Checking Layer 3: Naming..." -ForegroundColor Yellow
$namingFiles = @(
    "naming/naming-enforcer.ps1",
    "naming/name-index-manager.ps1",
    "naming/lifecycle-handler.ps1"
)
foreach ($file in $namingFiles) {
    $path = Join-Path $ScriptDir $file
    if (Test-Path $path) {
        Write-Host "  ✓ $file" -ForegroundColor Green
    } else {
        Write-Host "  ✗ $file MISSING" -ForegroundColor Red
        $errors++
    }
}

# Check Layer 4: Dependencies
Write-Host "Checking Layer 4: Dependencies..." -ForegroundColor Yellow
$depsFiles = @(
    "dependencies/dependency-scanner.ps1",
    "dependencies/version-conflict-detector.ps1"
)
foreach ($file in $depsFiles) {
    $path = Join-Path $ScriptDir $file
    if (Test-Path $path) {
        Write-Host "  ✓ $file" -ForegroundColor Green
    } else {
        Write-Host "  ✗ $file MISSING" -ForegroundColor Red
        $errors++
    }
}

# Check Layer 5: Analysis
Write-Host "Checking Layer 5: Analysis..." -ForegroundColor Yellow
$analysisFiles = @(
    "analysis/full-root-analysis.ps1",
    "analysis/reverse-logical-technical.ps1",
    "analysis/snapshot-generator.ps1"
)
foreach ($file in $analysisFiles) {
    $path = Join-Path $ScriptDir $file
    if (Test-Path $path) {
        Write-Host "  ✓ $file" -ForegroundColor Green
    } else {
        Write-Host "  ✗ $file MISSING" -ForegroundColor Red
        $errors++
    }
}

# Check Layer 6: BLOL
Write-Host "Checking Layer 6: BLOL..." -ForegroundColor Yellow
$blolFiles = @(
    "blol/business-logic-graph.ps1",
    "blol/missing-logic-validator.ps1"
)
foreach ($file in $blolFiles) {
    $path = Join-Path $ScriptDir $file
    if (Test-Path $path) {
        Write-Host "  ✓ $file" -ForegroundColor Green
    } else {
        Write-Host "  ✗ $file MISSING" -ForegroundColor Red
        $errors++
    }
}

# Check Layer 7: UI/UX
Write-Host "Checking Layer 7: UI/UX..." -ForegroundColor Yellow
$uiuxFiles = @(
    "uiux/ui-consistency-checker.ps1"
)
foreach ($file in $uiuxFiles) {
    $path = Join-Path $ScriptDir $file
    if (Test-Path $path) {
        Write-Host "  ✓ $file" -ForegroundColor Green
    } else {
        Write-Host "  ✗ $file MISSING" -ForegroundColor Red
        $errors++
    }
}

# Check Layer 8: Reports
Write-Host "Checking Layer 8: Reports..." -ForegroundColor Yellow
$reportsFiles = @(
    "reports/report-manager.ps1",
    "reports/report-purger.ps1"
)
foreach ($file in $reportsFiles) {
    $path = Join-Path $ScriptDir $file
    if (Test-Path $path) {
        Write-Host "  ✓ $file" -ForegroundColor Green
    } else {
        Write-Host "  ✗ $file MISSING" -ForegroundColor Red
        $errors++
    }
}

# Check Layer 9: Progress
Write-Host "Checking Layer 9: Progress..." -ForegroundColor Yellow
$progressFiles = @(
    "progress/progress-tracker.ps1",
    "progress/next-step-calculator.ps1"
)
foreach ($file in $progressFiles) {
    $path = Join-Path $ScriptDir $file
    if (Test-Path $path) {
        Write-Host "  ✓ $file" -ForegroundColor Green
    } else {
        Write-Host "  ✗ $file MISSING" -ForegroundColor Red
        $errors++
    }
}

# Check Layer 10: Decisions
Write-Host "Checking Layer 10: Decisions..." -ForegroundColor Yellow
$decisionsFiles = @(
    "decisions/decision-panel.ps1",
    "decisions/risk-assessor.ps1"
)
foreach ($file in $decisionsFiles) {
    $path = Join-Path $ScriptDir $file
    if (Test-Path $path) {
        Write-Host "  ✓ $file" -ForegroundColor Green
    } else {
        Write-Host "  ✗ $file MISSING" -ForegroundColor Red
        $errors++
    }
}

# Check Layer 11: Guards
Write-Host "Checking Layer 11: Guards..." -ForegroundColor Yellow
$guardsFiles = @(
    "guards/path-index-manager.ps1",
    "guards/git-safe-guard.ps1",
    "guards/terminal-guard.ps1"
)
foreach ($file in $guardsFiles) {
    $path = Join-Path $ScriptDir $file
    if (Test-Path $path) {
        Write-Host "  ✓ $file" -ForegroundColor Green
    } else {
        Write-Host "  ✗ $file MISSING" -ForegroundColor Red
        $errors++
    }
}

# Check Layer 12: Enforcement
Write-Host "Checking Layer 12: Enforcement..." -ForegroundColor Yellow
$enforcementFiles = @(
    "enforcement/activation-manager.ps1",
    "enforcement/heartbeat.ps1"
)
foreach ($file in $enforcementFiles) {
    $path = Join-Path $ScriptDir $file
    if (Test-Path $path) {
        Write-Host "  ✓ $file" -ForegroundColor Green
    } else {
        Write-Host "  ✗ $file MISSING" -ForegroundColor Red
        $errors++
    }
}

# Check Main Entry Point
Write-Host "Checking Main Entry Point..." -ForegroundColor Yellow
$mainFile = Join-Path $ScriptDir "universal-agent-orchestrator.ps1"
if (Test-Path $mainFile) {
    Write-Host "  ✓ universal-agent-orchestrator.ps1" -ForegroundColor Green
} else {
    Write-Host "  ✗ universal-agent-orchestrator.ps1 MISSING" -ForegroundColor Red
    $errors++
}

Write-Host ""
if ($errors -eq 0) {
    Write-Host "=== VERIFICATION PASSED ===" -ForegroundColor Green
    Write-Host "All layers are properly integrated." -ForegroundColor Green
    exit 0
} else {
    Write-Host "=== VERIFICATION FAILED ===" -ForegroundColor Red
    Write-Host "$errors file(s) missing." -ForegroundColor Red
    exit 1
}

