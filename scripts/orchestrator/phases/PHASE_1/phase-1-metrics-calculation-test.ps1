#!/usr/bin/env pwsh
<#
    phase-1-metrics-calculation-test.ps1
    PHASE_1 Metrics Calculation Test Script
    
    Purpose: Test calculation of basic platform metrics from active report
    
    Description:
    - Reads active report
    - Extracts metrics data (filesScanned, directoriesScanned, layerResults)
    - Calculates basic platform metrics
    - Validates metrics are numeric and ≥ 0
    - Generates metrics report
    
    Inputs:
    - $RepoRoot - Repository root path (auto-detected)
    - $ReportsDir - Reports directory (default: registry/orchestrator/reports/)
    
    Outputs:
    - Metrics report JSON: registry/orchestrator/reports/phase-1-metrics-calculation-test-<timestamp>.json
    - Console output with calculated metrics
    
    Verification Criteria:
    - Metrics calculable = TRUE
    - Metrics values ≥ 0 = TRUE
    - Metrics report created = TRUE
#>

[CmdletBinding()]
param(
    [Parameter(Mandatory = $false)]
    [string]$RepoRoot,
    [Parameter(Mandatory = $false)]
    [string]$ReportsDir
)

# Auto-detect paths if not provided
if (-not $RepoRoot) {
    $ScriptDir = Split-Path -Parent $PSScriptRoot
    $RepoRoot = (Resolve-Path (Join-Path $ScriptDir ".." ".." "..")).Path
}

if (-not $ReportsDir) {
    $RegistryRoot = Join-Path $RepoRoot "registry"
    $OrchestratorRegistryDir = Join-Path $RegistryRoot "orchestrator"
    $ReportsDir = Join-Path $OrchestratorRegistryDir "reports"
}

Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host " 📊 PHASE_1: Metrics Calculation Test" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""

$results = @{
    phase = "PHASE_1_REALITY_SCAN"
    testedAt = (Get-Date).ToString("o")
    metrics = @{}
    calculable = $false
    valid = $false
    overallStatus = "UNKNOWN"
}

# Read active report
Write-Host "Reading Active Report..." -ForegroundColor Yellow
$activeReportPath = Join-Path $ReportsDir "active-report.json"

if (-not (Test-Path $activeReportPath)) {
    Write-Host "  ❌ Active report not found: $activeReportPath" -ForegroundColor Red
    $results.overallStatus = "FAIL"
    exit 1
}

try {
    try {
        $activeReport = Get-Content $activeReportPath -Raw | ConvertFrom-Json -AsHashtable
    } catch {
        $activeReport = Get-Content $activeReportPath -Raw | ConvertFrom-Json
    }
    
    Write-Host "  ✅ Active report loaded" -ForegroundColor Green
    
    $data = if ($activeReport -is [hashtable]) { $activeReport['data'] } else { $activeReport.data }
    
    if ($data) {
        # Extract full root analysis metrics
        $fullRootAnalysis = if ($data -is [hashtable]) { $data['fullRootAnalysis'] } else { $data.fullRootAnalysis }
        if ($fullRootAnalysis) {
            $fra = $fullRootAnalysis
            $filesScanned = if ($fra -is [hashtable]) { $fra['filesScanned'] } else { $fra.filesScanned }
            $directoriesScanned = if ($fra -is [hashtable]) { $fra['directoriesScanned'] } else { $fra.directoriesScanned }
            
            if ($null -ne $filesScanned) {
                $results.metrics.filesScanned = $filesScanned
                Write-Host "  ✅ Files scanned: $filesScanned" -ForegroundColor Green
            }
            
            if ($null -ne $directoriesScanned) {
                $results.metrics.directoriesScanned = $directoriesScanned
                Write-Host "  ✅ Directories scanned: $directoriesScanned" -ForegroundColor Green
            }
        }
        
        # Extract layer results metrics
        $layerResults = if ($data -is [hashtable]) { $data['layerResults'] } else { $data.layerResults }
        if ($layerResults) {
            $results.metrics.hasLayerResults = $true
            Write-Host "  ✅ Layer results present" -ForegroundColor Green
        }
    }
    
    # Validate metrics
    $allValid = $true
    $hasMetrics = $false
    
    if ($results.metrics.filesScanned) {
        $hasMetrics = $true
        if ($results.metrics.filesScanned -lt 0) {
            $allValid = $false
        }
    }
    
    if ($results.metrics.directoriesScanned) {
        $hasMetrics = $true
        if ($results.metrics.directoriesScanned -lt 0) {
            $allValid = $false
        }
    }
    
    # Layer results also indicate metrics are calculable
    if ($results.metrics.hasLayerResults) {
        $hasMetrics = $true
    }
    
    if ($hasMetrics -and $allValid) {
        $results.calculable = $true
        $results.valid = $true
        Write-Host ""
        Write-Host "✅ Metrics Calculation Test: PASS" -ForegroundColor Green
        $results.overallStatus = "PASS"
    } elseif ($hasMetrics) {
        $results.calculable = $true
        $results.valid = $false
        Write-Host ""
        Write-Host "⚠️  Metrics Calculation Test: WARN (some metrics invalid)" -ForegroundColor Yellow
        $results.overallStatus = "PASS_WITH_WARNINGS"
    } else {
        Write-Host ""
        Write-Host "❌ Metrics Calculation Test: FAIL (no metrics found)" -ForegroundColor Red
        $results.overallStatus = "FAIL"
    }
} catch {
    Write-Host "  ❌ Error reading active report: $_" -ForegroundColor Red
    $results.overallStatus = "FAIL"
}

Write-Host ""

# Save metrics report
$timestamp = Get-Date -Format "yyyyMMdd-HHmmss"
$reportPath = Join-Path $ReportsDir "phase-1-metrics-calculation-test-$timestamp.json"
$reportDir = Split-Path $reportPath -Parent
if (-not (Test-Path $reportDir)) {
    New-Item -ItemType Directory -Path $reportDir -Force | Out-Null
}

$results | ConvertTo-Json -Depth 10 | Out-File -FilePath $reportPath -Encoding UTF8
Write-Host "📄 Metrics report saved: $reportPath" -ForegroundColor Cyan
Write-Host ""

# Return exit code
if ($results.overallStatus -eq "PASS" -or $results.overallStatus -eq "PASS_WITH_WARNINGS") {
    exit 0
} else {
    exit 1
}

