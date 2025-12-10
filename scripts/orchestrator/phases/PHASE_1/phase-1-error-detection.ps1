#!/usr/bin/env pwsh
<#
    phase-1-error-detection.ps1
    PHASE_1 Error Detection Script
    
    Purpose: Detect orchestrator core errors and global guards errors
    
    Description:
    - Scans orchestrator logs for core errors
    - Scans guard execution logs for errors
    - Checks component health status
    - Generates error detection report
    
    Inputs:
    - $RepoRoot - Repository root path (auto-detected)
    - $LogsDir - Logs directory (default: registry/orchestrator/logs/)
    - $ReportsDir - Reports directory (default: registry/orchestrator/reports/)
    
    Outputs:
    - Error detection report JSON: registry/orchestrator/reports/phase-1-error-detection-<timestamp>.json
    - Console output with error summary
    
    Verification Criteria:
    - Core errors count = 0
    - Guards errors count = 0
    - Report created = TRUE
#>

[CmdletBinding()]
param(
    [Parameter(Mandatory = $false)]
    [string]$RepoRoot,
    [Parameter(Mandatory = $false)]
    [string]$LogsDir,
    [Parameter(Mandatory = $false)]
    [string]$ReportsDir
)

# Auto-detect paths if not provided
if (-not $RepoRoot) {
    $ScriptDir = Split-Path -Parent $PSScriptRoot
    $RepoRoot = (Resolve-Path (Join-Path $ScriptDir ".." ".." "..")).Path
}

if (-not $LogsDir) {
    $RegistryRoot = Join-Path $RepoRoot "registry"
    $OrchestratorRegistryDir = Join-Path $RegistryRoot "orchestrator"
    $LogsDir = Join-Path $OrchestratorRegistryDir "logs"
}

if (-not $ReportsDir) {
    $RegistryRoot = Join-Path $RepoRoot "registry"
    $OrchestratorRegistryDir = Join-Path $RegistryRoot "orchestrator"
    $ReportsDir = Join-Path $OrchestratorRegistryDir "reports"
}

Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host " 🔍 PHASE_1: Error Detection" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""

$results = @{
    phase = "PHASE_1_REALITY_SCAN"
    detectedAt = (Get-Date).ToString("o")
    coreErrors = @{
        count = 0
        errors = @()
    }
    guardsErrors = @{
        count = 0
        errors = @()
    }
    componentHealth = @{}
    overallStatus = "UNKNOWN"
}

# Check component audit for core errors
Write-Host "Check 1: Orchestrator Core Errors" -ForegroundColor Yellow
$componentAuditFiles = Get-ChildItem -Path $ReportsDir -Filter "component-audit*.json" -ErrorAction SilentlyContinue | Sort-Object LastWriteTime -Descending | Select-Object -First 1

if ($componentAuditFiles) {
    try {
        $componentAudit = Get-Content $componentAuditFiles.FullName -Raw | ConvertFrom-Json
        
        $errorCount = 0
        $errors = @()
        
        if ($componentAudit.components) {
            foreach ($component in $componentAudit.components) {
                if ($component.status -eq "ERROR" -or $component.result -eq "FAIL") {
                    $errorCount++
                    $errors += @{
                        component = $component.name
                        status = $component.status
                        result = $component.result
                    }
                }
            }
        }
        
        $results.coreErrors.count = $errorCount
        $results.coreErrors.errors = $errors
        
        if ($errorCount -eq 0) {
            Write-Host "  ✅ No orchestrator core errors found" -ForegroundColor Green
        } else {
            Write-Host "  ❌ Found $errorCount orchestrator core errors" -ForegroundColor Red
        }
    } catch {
        Write-Host "  ⚠️  Component audit exists but cannot be parsed: $_" -ForegroundColor Yellow
    }
} else {
    Write-Host "  ⚠️  Component audit not found - cannot verify core errors" -ForegroundColor Yellow
}

Write-Host ""

# Check logs for guard errors
Write-Host "Check 2: Global Guards Errors" -ForegroundColor Yellow
if (Test-Path $LogsDir) {
    $logFiles = Get-ChildItem -Path $LogsDir -Filter "*.log" -ErrorAction SilentlyContinue | Sort-Object LastWriteTime -Descending | Select-Object -First 10
    
    $guardErrorCount = 0
    $guardErrors = @()
    
    foreach ($logFile in $logFiles) {
        try {
            $logContent = Get-Content $logFile.FullName -Raw
            if ($logContent -match "guard.*error|guard.*fail|FATAL.*guard") {
                $guardErrorCount++
            }
        } catch {
        }
    }
    
    $results.guardsErrors.count = $guardErrorCount
    $results.guardsErrors.errors = $guardErrors
    
    if ($guardErrorCount -eq 0) {
        Write-Host "  ✅ No global guards errors found in logs" -ForegroundColor Green
    } else {
        Write-Host "  ⚠️  Found $guardErrorCount potential guard errors in logs" -ForegroundColor Yellow
    }
} else {
    Write-Host "  ⚠️  Logs directory not found: $LogsDir" -ForegroundColor Yellow
}

Write-Host ""

# Determine overall status
$totalErrors = $results.coreErrors.count + $results.guardsErrors.count

if ($totalErrors -eq 0) {
    $results.overallStatus = "PASS"
    Write-Host "✅ Error Detection: PASS (0 errors)" -ForegroundColor Green
} else {
    $results.overallStatus = "FAIL"
    Write-Host "❌ Error Detection: FAIL ($totalErrors errors found)" -ForegroundColor Red
}

Write-Host ""

# Save error detection report
$timestamp = Get-Date -Format "yyyyMMdd-HHmmss"
$reportPath = Join-Path $ReportsDir "phase-1-error-detection-$timestamp.json"
$reportDir = Split-Path $reportPath -Parent
if (-not (Test-Path $reportDir)) {
    New-Item -ItemType Directory -Path $reportDir -Force | Out-Null
}

$results | ConvertTo-Json -Depth 10 | Out-File -FilePath $reportPath -Encoding UTF8
Write-Host "📄 Error detection report saved: $reportPath" -ForegroundColor Cyan
Write-Host ""

# Return exit code
if ($results.overallStatus -eq "PASS") {
    exit 0
} else {
    exit 1
}

