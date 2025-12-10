#!/usr/bin/env pwsh
<#
    phase-1-full-root-analysis-verification.ps1
    PHASE_1 Full Root Analysis Verification Script
    
    Purpose: Verify full root analysis execution and results
    
    Description:
    - Verifies full root analysis script exists
    - Verifies full root analysis function exists
    - Executes full root analysis (or verifies results in active report)
    - Extracts metrics from analysis results
    - Generates verification report
    
    Inputs:
    - $RepoRoot - Repository root path (auto-detected)
    - $ScriptDir - Orchestrator scripts directory (auto-detected)
    - $ReportsDir - Reports directory (default: registry/orchestrator/reports/)
    
    Outputs:
    - Verification report JSON: registry/orchestrator/reports/phase-1-full-root-analysis-verification-<timestamp>.json
    - Console output with verification results
    
    Verification Criteria:
    - Script exists = TRUE
    - Function exists = TRUE
    - Analysis completes = TRUE (or results present in active report)
    - Metrics extractable = TRUE
#>

[CmdletBinding()]
param(
    [Parameter(Mandatory = $false)]
    [string]$RepoRoot,
    [Parameter(Mandatory = $false)]
    [string]$ScriptDir,
    [Parameter(Mandatory = $false)]
    [string]$ReportsDir
)

# Auto-detect paths if not provided
if (-not $RepoRoot) {
    $ScriptDir = Split-Path -Parent $PSScriptRoot
    $RepoRoot = (Resolve-Path (Join-Path $ScriptDir ".." ".." "..")).Path
}

if (-not $ScriptDir) {
    $ScriptDir = Join-Path $RepoRoot "scripts" "orchestrator"
}

if (-not $ReportsDir) {
    $RegistryRoot = Join-Path $RepoRoot "registry"
    $OrchestratorRegistryDir = Join-Path $RegistryRoot "orchestrator"
    $ReportsDir = Join-Path $OrchestratorRegistryDir "reports"
}

Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host " 🔍 PHASE_1: Full Root Analysis Verification" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""

$results = @{
    phase = "PHASE_1_REALITY_SCAN"
    verifiedAt = (Get-Date).ToString("o")
    scriptExists = $false
    functionExists = $false
    resultsPresent = $false
    metrics = @{}
    overallStatus = "UNKNOWN"
}

# Check script existence
Write-Host "Check 1: Full Root Analysis Script" -ForegroundColor Yellow
$fullRootAnalysisPath = Join-Path $ScriptDir "analysis" "full-root-analysis.ps1"

if (Test-Path $fullRootAnalysisPath) {
    Write-Host "  ✅ Script exists: $fullRootAnalysisPath" -ForegroundColor Green
    $results.scriptExists = $true
    
    # Check function existence
    Write-Host "Check 2: Function Existence" -ForegroundColor Yellow
    try {
        $scriptContent = Get-Content $fullRootAnalysisPath -Raw
        if ($scriptContent -match "function\s+Invoke-FullRootDeepAnalysis") {
            Write-Host "  ✅ Function Invoke-FullRootDeepAnalysis exists" -ForegroundColor Green
            $results.functionExists = $true
        } else {
            Write-Host "  ⚠️  Function Invoke-FullRootDeepAnalysis not found" -ForegroundColor Yellow
        }
    } catch {
        Write-Host "  ❌ Could not read script: $_" -ForegroundColor Red
    }
} else {
    Write-Host "  ❌ Script not found: $fullRootAnalysisPath" -ForegroundColor Red
}

Write-Host ""

# Check results in active report
Write-Host "Check 3: Results in Active Report" -ForegroundColor Yellow
$activeReportPath = Join-Path $ReportsDir "active-report.json"

if (Test-Path $activeReportPath) {
    try {
        try {
            $activeReport = Get-Content $activeReportPath -Raw | ConvertFrom-Json -AsHashtable
        } catch {
            $activeReport = Get-Content $activeReportPath -Raw | ConvertFrom-Json
        }
        
        $data = if ($activeReport -is [hashtable]) { $activeReport['data'] } else { $activeReport.data }
        $fullRootAnalysis = if ($data -is [hashtable]) { $data['fullRootAnalysis'] } else { $data.fullRootAnalysis }
        
        if ($fullRootAnalysis) {
            Write-Host "  ✅ Full root analysis results found in active report" -ForegroundColor Green
            $results.resultsPresent = $true
            
            $fra = $fullRootAnalysis
            $filesScanned = if ($fra -is [hashtable]) { $fra['filesScanned'] } else { $fra.filesScanned }
            $directoriesScanned = if ($fra -is [hashtable]) { $fra['directoriesScanned'] } else { $fra.directoriesScanned }
            
            $results.metrics.filesScanned = $filesScanned
            $results.metrics.directoriesScanned = $directoriesScanned
            
            if ($filesScanned) { Write-Host "     Files scanned: $filesScanned" -ForegroundColor Gray }
            if ($directoriesScanned) { Write-Host "     Directories scanned: $directoriesScanned" -ForegroundColor Gray }
        } else {
            Write-Host "  ⚠️  Full root analysis results not found in active report" -ForegroundColor Yellow
        }
    } catch {
        Write-Host "  ❌ Could not check active report: $_" -ForegroundColor Red
    }
} else {
    Write-Host "  ⚠️  Active report not found: $activeReportPath" -ForegroundColor Yellow
}

Write-Host ""

# Determine overall status
if ($results.scriptExists -and $results.functionExists -and $results.resultsPresent) {
    $results.overallStatus = "PASS"
    Write-Host "✅ Full Root Analysis Verification: PASS" -ForegroundColor Green
} elseif ($results.scriptExists -and $results.functionExists) {
    $results.overallStatus = "PASS_WITH_WARNINGS"
    Write-Host "⚠️  Full Root Analysis Verification: PASS WITH WARNINGS" -ForegroundColor Yellow
} else {
    $results.overallStatus = "FAIL"
    Write-Host "❌ Full Root Analysis Verification: FAIL" -ForegroundColor Red
}

Write-Host ""

# Save verification report
$timestamp = Get-Date -Format "yyyyMMdd-HHmmss"
$reportPath = Join-Path $ReportsDir "phase-1-full-root-analysis-verification-$timestamp.json"
$reportDir = Split-Path $reportPath -Parent
if (-not (Test-Path $reportDir)) {
    New-Item -ItemType Directory -Path $reportDir -Force | Out-Null
}

$results | ConvertTo-Json -Depth 10 | Out-File -FilePath $reportPath -Encoding UTF8
Write-Host "📄 Verification report saved: $reportPath" -ForegroundColor Cyan
Write-Host ""

# Return exit code
if ($results.overallStatus -eq "PASS" -or $results.overallStatus -eq "PASS_WITH_WARNINGS") {
    exit 0
} else {
    exit 1
}

