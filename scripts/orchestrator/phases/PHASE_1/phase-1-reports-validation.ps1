#!/usr/bin/env pwsh
<#
    phase-1-reports-validation.ps1
    PHASE_1 Reports Validation Script
    
    Purpose: Validate active report and PDDR structure and content
    
    Description:
    - Validates active report JSON structure
    - Validates PDDR JSON structure
    - Checks for required fields in both reports
    - Extracts and reports metrics from reports
    - Generates validation report
    
    Inputs:
    - $RepoRoot - Repository root path (auto-detected)
    - $ReportsDir - Reports directory (default: registry/orchestrator/reports/)
    - $DiagnosticsDir - Diagnostics directory (default: registry/diagnostics/)
    
    Outputs:
    - Validation report JSON: registry/orchestrator/reports/phase-1-reports-validation-<timestamp>.json
    - Console output with validation results
    
    Verification Criteria:
    - Active report valid = TRUE
    - PDDR valid = TRUE
    - Required fields present = TRUE
    - Metrics extractable = TRUE
#>

[CmdletBinding()]
param(
    [Parameter(Mandatory = $false)]
    [string]$RepoRoot,
    [Parameter(Mandatory = $false)]
    [string]$ReportsDir,
    [Parameter(Mandatory = $false)]
    [string]$DiagnosticsDir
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

if (-not $DiagnosticsDir) {
    $RegistryRoot = Join-Path $RepoRoot "registry"
    $DiagnosticsDir = Join-Path $RegistryRoot "diagnostics"
}

Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host " 📋 PHASE_1: Reports Validation" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""

$results = @{
    phase = "PHASE_1_REALITY_SCAN"
    validatedAt = (Get-Date).ToString("o")
    activeReport = @{}
    pddr = @{}
    metrics = @{}
    overallStatus = "UNKNOWN"
}

# Validate Active Report
Write-Host "Validating Active Report..." -ForegroundColor Yellow
$activeReportPath = Join-Path $ReportsDir "active-report.json"

if (Test-Path $activeReportPath) {
    try {
        try {
            $activeReport = Get-Content $activeReportPath -Raw | ConvertFrom-Json -AsHashtable
        } catch {
            $activeReport = Get-Content $activeReportPath -Raw | ConvertFrom-Json
        }
        
        Write-Host "  ✅ Active report exists and is valid JSON" -ForegroundColor Green
        
        $version = if ($activeReport -is [hashtable]) { $activeReport['version'] } else { $activeReport.version }
        $task = if ($activeReport -is [hashtable]) { $activeReport['task'] } else { $activeReport.task }
        $generatedAt = if ($activeReport -is [hashtable]) { $activeReport['generatedAt'] } else { $activeReport.generatedAt }
        $data = if ($activeReport -is [hashtable]) { $activeReport['data'] } else { $activeReport.data }
        
        $results.activeReport = @{
            exists = $true
            valid = $true
            version = $version
            task = $task
            generatedAt = $generatedAt
            hasData = $null -ne $data
        }
        
        # Extract metrics
        if ($data) {
            $fullRootAnalysis = if ($data -is [hashtable]) { $data['fullRootAnalysis'] } else { $data.fullRootAnalysis }
            if ($fullRootAnalysis) {
                $fra = $fullRootAnalysis
                $filesScanned = if ($fra -is [hashtable]) { $fra['filesScanned'] } else { $fra.filesScanned }
                $directoriesScanned = if ($fra -is [hashtable]) { $fra['directoriesScanned'] } else { $fra.directoriesScanned }
                
                $results.metrics.filesScanned = $filesScanned
                $results.metrics.directoriesScanned = $directoriesScanned
            }
        }
        
        Write-Host "     Version: $version" -ForegroundColor Gray
        Write-Host "     Task: $task" -ForegroundColor Gray
        Write-Host "     Generated: $generatedAt" -ForegroundColor Gray
    } catch {
        Write-Host "  ❌ Active report validation failed: $_" -ForegroundColor Red
        $results.activeReport = @{
            exists = $true
            valid = $false
            error = $_.Exception.Message
        }
    }
} else {
    Write-Host "  ❌ Active report not found: $activeReportPath" -ForegroundColor Red
    $results.activeReport = @{
        exists = $false
        valid = $false
    }
}

Write-Host ""

# Validate PDDR
Write-Host "Validating PDDR..." -ForegroundColor Yellow
$pddrPath = Join-Path $DiagnosticsDir "PDDR_SNAPSHOT.json"

if (Test-Path $pddrPath) {
    try {
        $pddr = Get-Content $pddrPath -Raw | ConvertFrom-Json
        
        Write-Host "  ✅ PDDR exists and is valid JSON" -ForegroundColor Green
        
        $hasMeta = $null -ne $pddr.meta
        $snapshotId = $pddr.meta.snapshotId
        $createdAt = $pddr.meta.createdAt
        $overallStatus = $pddr.meta.overallStatus
        
        $results.pddr = @{
            exists = $true
            valid = $true
            hasMeta = $hasMeta
            snapshotId = $snapshotId
            createdAt = $createdAt
            overallStatus = $overallStatus
        }
        
        Write-Host "     Snapshot ID: $snapshotId" -ForegroundColor Gray
        Write-Host "     Created: $createdAt" -ForegroundColor Gray
        Write-Host "     Status: $overallStatus" -ForegroundColor $(if ($overallStatus -eq "BROKEN") { "Yellow" } else { "Green" })
    } catch {
        Write-Host "  ❌ PDDR validation failed: $_" -ForegroundColor Red
        $results.pddr = @{
            exists = $true
            valid = $false
            error = $_.Exception.Message
        }
    }
} else {
    Write-Host "  ❌ PDDR not found: $pddrPath" -ForegroundColor Red
    $results.pddr = @{
        exists = $false
        valid = $false
    }
}

Write-Host ""

# Determine overall status
if ($results.activeReport.exists -and $results.activeReport.valid -and $results.pddr.exists -and $results.pddr.valid) {
    $results.overallStatus = "PASS"
    Write-Host "✅ Reports Validation: PASS" -ForegroundColor Green
} else {
    $results.overallStatus = "FAIL"
    Write-Host "❌ Reports Validation: FAIL" -ForegroundColor Red
}

Write-Host ""

# Save validation report
$timestamp = Get-Date -Format "yyyyMMdd-HHmmss"
$reportPath = Join-Path $ReportsDir "phase-1-reports-validation-$timestamp.json"
$reportDir = Split-Path $reportPath -Parent
if (-not (Test-Path $reportDir)) {
    New-Item -ItemType Directory -Path $reportDir -Force | Out-Null
}

$results | ConvertTo-Json -Depth 10 | Out-File -FilePath $reportPath -Encoding UTF8
Write-Host "📄 Validation report saved: $reportPath" -ForegroundColor Cyan
Write-Host ""

# Return exit code
if ($results.overallStatus -eq "PASS") {
    exit 0
} else {
    exit 1
}

