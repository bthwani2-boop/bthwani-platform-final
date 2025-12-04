# Full Operations Suite Runner
# Comprehensive workflow for maintaining 100% operations parity
# Run this daily or before major development work

param(
    [ValidateSet("full", "scan", "repair")]
    [string]$Mode = "full"
)

$ErrorActionPreference = "Stop"

function Write-Header {
    param([string]$Text)
    Write-Host "`n$Text" -ForegroundColor Cyan
    Write-Host ("=" * $Text.Length) -ForegroundColor Cyan
}

function Write-Step {
    param([string]$Text)
    Write-Host "`n📋 $Text" -ForegroundColor Yellow
}

function Run-Phase {
    param(
        [string]$PhaseName,
        [string]$Description,
        [scriptblock]$Action
    )

    Write-Step "$PhaseName : $Description"
    try {
        & $Action
        Write-Host "   ✅ $PhaseName completed successfully" -ForegroundColor Green
    } catch {
        Write-Host "   ❌ $PhaseName failed: $_" -ForegroundColor Red
        throw
    }
}

Write-Header "BThwani Platform - Full Operations Suite"
Write-Host "Mode: $Mode" -ForegroundColor Magenta
Write-Host "Started at: $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')" -ForegroundColor Gray

# Phase 0: Environment Check
Run-Phase "Phase 0" "Environment & SSoT Validation" {
    if (!(Test-Path "registry/master/Master_OpenAPI.yaml")) {
        throw "Master_OpenAPI.yaml not found in registry/master/"
    }

    $openApiFiles = Get-ChildItem -Path "registry/master" -Filter "Master_OpenAPI*.yaml"
    if ($openApiFiles.Count -gt 1) {
        Write-Warning "Multiple Master_OpenAPI files found. Consider running check:ops-parity:fix"
    }

    Write-Host "   📁 Master directory structure validated" -ForegroundColor Gray
}

# Phase 1: Comprehensive Extraction
Run-Phase "Phase 1" "Comprehensive Operations Extraction" {
    $extractionScripts = @(
        @{Name = "Backend Routes"; Script = "scripts/extract-backend-routes.py"},
        @{Name = "OpenAPI Operations"; Script = "scripts/extract-openapi-operations.py"},
        @{Name = "Frontend Routes"; Script = "scripts/extract-frontend-routes.py"},
        @{Name = "Dashboard Actions"; Script = "scripts/extract-dashboard-actions.py"},
        @{Name = "Background Operations"; Script = "scripts/extract-background-operations.py"}
    )

    foreach ($scriptInfo in $extractionScripts) {
        if (Test-Path $scriptInfo.Script) {
            Write-Host "   🔍 Extracting $($scriptInfo.Name.ToLower())..." -ForegroundColor Gray
            $result = & python $scriptInfo.Script 2>&1
            if ($LASTEXITCODE -ne 0) {
                Write-Host "   Output: $result" -ForegroundColor Red
                throw "$($scriptInfo.Name) extraction failed"
            }
        } else {
            Write-Warning "   Script $($scriptInfo.Script) not found, skipping $($scriptInfo.Name)"
        }
    }
}

# Phase 2: Operations Universe
Run-Phase "Phase 2" "Build Operations Universe" {
    if (Test-Path "scripts/build-operations-universe.py") {
        $result = & python scripts/build-operations-universe.py 2>&1
        if ($LASTEXITCODE -ne 0) {
            Write-Host "   Output: $result" -ForegroundColor Red
            throw "Operations universe build failed"
        }

        # Check results
        if (Test-Path "reports/gaps/gap_summary.txt") {
            $gaps = Get-Content "reports/gaps/gap_summary.txt"
            Write-Host "   📊 Gap Analysis:" -ForegroundColor Gray
            $gaps | ForEach-Object { Write-Host "      $_" -ForegroundColor Gray }
        }
    }
}

# Phase 3: Screen-Operation Linking
Run-Phase "Phase 3" "Link Operations to Screens" {
    if (Test-Path "scripts/link-operations-screens.py") {
        $result = & python scripts/link-operations-screens.py 2>&1
        if ($LASTEXITCODE -ne 0) {
            Write-Host "   Output: $result" -ForegroundColor Red
            throw "Screen-operation linking failed"
        }

        # Check coverage
        if (Test-Path "reports/mapping/coverage_summary.txt") {
            $coverage = Get-Content "reports/mapping/coverage_summary.txt"
            $coveragePercent = [regex]::Match($coverage, 'coverage_percentage:\s*([\d.]+)').Groups[1].Value
            Write-Host "   📊 Screen coverage: ${coveragePercent}%" -ForegroundColor Gray
        }
    }
}

# Phase 4: Traceability Rebuild
Run-Phase "Phase 4" "Rebuild Traceability" {
    if (Test-Path "scripts/rebuild-traceability.py") {
        $result = & python scripts/rebuild-traceability.py 2>&1
        if ($LASTEXITCODE -ne 0) {
            Write-Host "   Output: $result" -ForegroundColor Red
            throw "Traceability rebuild failed"
        }

        # Check coverage
        if (Test-Path "reports/traceability/traceability_summary.txt") {
            $traceSummary = Get-Content "reports/traceability/traceability_summary.txt"
            $opsCoverage = [regex]::Match($traceSummary, 'traceability_coverage_ops:\s*([\d.]+)').Groups[1].Value
            Write-Host "   📊 Operations traceability: ${opsCoverage}%" -ForegroundColor Gray
        }
    }
}

# Phase 5: Final Parity Check
Run-Phase "Phase 5" "Final Parity Validation" {
    # Run the guard script in scan-only mode
    $result = & powershell -ExecutionPolicy Bypass -File scripts/check-all-ops-parity.ps1 -ScanOnly 2>&1
    if ($LASTEXITCODE -ne 0) {
        Write-Host "   Output: $result" -ForegroundColor Red
        throw "Parity validation failed"
    }
}

# Summary
Write-Header "Operations Suite Completed Successfully"

Write-Host "`n📊 Final Status:" -ForegroundColor Cyan

# Read final summaries
$files = @(
    @{Path = "reports/gaps/gap_summary.txt"; Label = "Operations Universe Gaps"},
    @{Path = "reports/mapping/coverage_summary.txt"; Label = "Screen Coverage"},
    @{Path = "reports/traceability/traceability_summary.txt"; Label = "Traceability Coverage"}
)

foreach ($file in $files) {
    if (Test-Path $file.Path) {
        Write-Host "`n📄 $($file.Label):" -ForegroundColor Yellow
        Get-Content $file.Path | ForEach-Object { Write-Host "   $_" -ForegroundColor Gray }
    }
}

Write-Host "`n🎯 Recommendations:" -ForegroundColor Cyan
Write-Host "   • Review reports/ directory for detailed analysis" -ForegroundColor Gray
Write-Host "   • Run 'npm run check:ops-parity' for CI validation" -ForegroundColor Gray
Write-Host "   • Run 'npm run build:openapi' to update OpenAPI specification" -ForegroundColor Gray
Write-Host "   • Run 'npm run check:parity' for additional route validation" -ForegroundColor Gray

Write-Host "`n✅ Operations parity maintenance completed at $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')" -ForegroundColor Green

if ($Mode -eq "repair") {
    Write-Host "`n🔧 Running repair mode - fixing any auto-fixable issues..." -ForegroundColor Yellow
    & powershell -ExecutionPolicy Bypass -File scripts/check-all-ops-parity.ps1 -Fix
}
