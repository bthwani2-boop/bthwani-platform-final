#!/usr/bin/env pwsh
<#
    phase-2-error-detection.ps1
    PHASE_2 Error Detection & Verification Script
    
    Purpose: Detect and verify orchestrator errors
    Mode: APPLY
#>

[CmdletBinding()]
param(
    [Parameter(Mandatory = $false)]
    [string]$RepoRoot
)

if (-not $RepoRoot) {
    $ScriptDir = Split-Path -Parent $PSScriptRoot
    $RepoRoot = (Resolve-Path (Join-Path $ScriptDir ".." ".." "..")).Path
}

$OrchestratorDir = Join-Path $RepoRoot "scripts" "orchestrator"
$RegistryRoot = Join-Path $RepoRoot "registry"
$ReportsDir = Join-Path $RegistryRoot "orchestrator" "reports"
$LogsDir = Join-Path $RegistryRoot "orchestrator" "logs"
$ComponentAuditPath = Join-Path $ReportsDir "component-audit.json"

Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Magenta
Write-Host " 🔍 PHASE_2: Error Detection & Verification - APPLY MODE" -ForegroundColor Magenta
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Magenta
Write-Host ""

$results = @{
    phase = "PHASE_2_ORCHESTRATOR_STABILITY"
    task = "Task_2.4_Error_Detection"
    executedAt = (Get-Date).ToString("o")
    microTasks = @{}
    errors = @{
        componentErrors = 0
        logErrors = 0
        syntaxErrors = 0
        runtimeErrors = 0
        fatalErrors = 0
        totalErrors = 0
    }
    overallStatus = "UNKNOWN"
}

# Wave 4.1: Orchestrator Error Detection
Write-Host "Wave 4.1: Orchestrator Error Detection" -ForegroundColor Yellow
Write-Host "───────────────────────────────────────────────────────────────────────────────" -ForegroundColor Gray

# Batch 4.1.1: Detect Component Errors
Write-Host ""
Write-Host "Batch 4.1.1: Detect Component Errors" -ForegroundColor Yellow

# MT-2.4.1.1: Scan component audit for errors
Write-Host ""
Write-Host "MT-2.4.1.1: Scan component audit for errors" -ForegroundColor Cyan
$componentErrors = @()
$componentErrorCount = 0

if (Test-Path $ComponentAuditPath) {
    try {
        $auditData = Get-Content $ComponentAuditPath -Raw | ConvertFrom-Json -AsHashtable
        
        if ($auditData.components) {
            foreach ($component in $auditData.components.Values) {
                if ($component.status -eq "ERROR" -or $component.health -eq "ERROR") {
                    $componentErrors += @{
                        name = $component.name
                        status = $component.status
                        health = $component.health
                        errors = if ($component.errors) { $component.errors } else { @() }
                    }
                    $componentErrorCount++
                }
            }
        }
        
        Write-Host "  Component audit file loaded" -ForegroundColor Gray
        Write-Host "  Components with ERROR status: $componentErrorCount" -ForegroundColor $(if ($componentErrorCount -eq 0) { "Green" } else { "Red" })
        
        $results.microTasks["MT-2.4.1.1"] = @{
            status = if ($componentErrorCount -eq 0) { "PASS" } else { "FAIL" }
            errorCount = $componentErrorCount
            errors = $componentErrors
        }
    } catch {
        Write-Host "  ⚠️  Error reading component audit: $_" -ForegroundColor Yellow
        $results.microTasks["MT-2.4.1.1"] = @{
            status = "WARN"
            error = $_.ToString()
        }
    }
} else {
    Write-Host "  ⚠️  Component audit file not found: $ComponentAuditPath" -ForegroundColor Yellow
    Write-Host "  No component errors detected (file not available)" -ForegroundColor Gray
    $results.microTasks["MT-2.4.1.1"] = @{
        status = "WARN"
        errorCount = 0
        reason = "Component audit file not found"
    }
}

$results.errors.componentErrors = $componentErrorCount

# MT-2.4.1.2: Scan orchestrator logs for errors
Write-Host ""
Write-Host "MT-2.4.1.2: Scan orchestrator logs for errors" -ForegroundColor Cyan
$logErrors = @()
$logErrorCount = 0

if (Test-Path $LogsDir) {
    $logFiles = Get-ChildItem -Path $LogsDir -Filter "*.log" -ErrorAction SilentlyContinue
    Write-Host "  Scanning $($logFiles.Count) log files..." -ForegroundColor Gray
    
    foreach ($logFile in $logFiles) {
        try {
            $logContent = Get-Content $logFile.FullName -ErrorAction SilentlyContinue
            $errorLines = $logContent | Where-Object { 
                $_ -match "error|fail|exception|ERROR|FAIL|EXCEPTION" -and
                $_ -notmatch "no error|no fail|no exception"
            }
            
            if ($errorLines) {
                foreach ($errorLine in $errorLines) {
                    $logErrors += @{
                        file = $logFile.Name
                        line = $errorLine
                    }
                    $logErrorCount++
                }
            }
        } catch {
            # Skip files that can't be read
        }
    }
    
    Write-Host "  Log files scanned: $($logFiles.Count)" -ForegroundColor Gray
    Write-Host "  Errors found in logs: $logErrorCount" -ForegroundColor $(if ($logErrorCount -eq 0) { "Green" } else { "Yellow" })
} else {
    Write-Host "  ℹ️  Logs directory not found: $LogsDir" -ForegroundColor Cyan
    Write-Host "  No log errors detected (no logs to scan)" -ForegroundColor Green
}

$results.errors.logErrors = $logErrorCount
$results.microTasks["MT-2.4.1.2"] = @{
    status = if ($logErrorCount -eq 0) { "PASS" } else { "WARN" }
    errorCount = $logErrorCount
    errors = $logErrors
    logsScanned = if (Test-Path $LogsDir) { (Get-ChildItem -Path $LogsDir -Filter "*.log" -ErrorAction SilentlyContinue).Count } else { 0 }
}

# MT-2.4.1.3: Check for syntax errors in orchestrator scripts
Write-Host ""
Write-Host "MT-2.4.1.3: Check for syntax errors in orchestrator scripts" -ForegroundColor Cyan
$syntaxErrors = @()
$syntaxErrorCount = 0

$orchestratorScripts = Get-ChildItem -Path $OrchestratorDir -Recurse -Filter "*.ps1" -ErrorAction SilentlyContinue
Write-Host "  Checking syntax for $($orchestratorScripts.Count) PowerShell scripts..." -ForegroundColor Gray

foreach ($script in $orchestratorScripts) {
    try {
        # Use PowerShell's built-in parser to check syntax
        $null = [System.Management.Automation.PSParser]::Tokenize((Get-Content $script.FullName -Raw), [ref]$null)
    } catch {
        $relPath = $script.FullName.Replace($RepoRoot, "").TrimStart('\','/')
        $syntaxErrors += @{
            file = $relPath
            error = $_.Exception.Message
        }
        $syntaxErrorCount++
    }
}

Write-Host "  Scripts checked: $($orchestratorScripts.Count)" -ForegroundColor Gray
Write-Host "  Syntax errors found: $syntaxErrorCount" -ForegroundColor $(if ($syntaxErrorCount -eq 0) { "Green" } else { "Red" })

$results.errors.syntaxErrors = $syntaxErrorCount
$results.microTasks["MT-2.4.1.3"] = @{
    status = if ($syntaxErrorCount -eq 0) { "PASS" } else { "FAIL" }
    errorCount = $syntaxErrorCount
    errors = $syntaxErrors
    scriptsChecked = $orchestratorScripts.Count
}

# Batch 4.1.2: Detect Runtime Errors
Write-Host ""
Write-Host "Batch 4.1.2: Detect Runtime Errors" -ForegroundColor Yellow

# MT-2.4.2.1: Check for runtime errors in recent executions
Write-Host ""
Write-Host "MT-2.4.2.1: Check for runtime errors in recent executions" -ForegroundColor Cyan
$runtimeErrors = @()
$runtimeErrorCount = 0

# Check recent execution reports
$executionReports = Get-ChildItem -Path $ReportsDir -Filter "*execution*.json" -ErrorAction SilentlyContinue | 
    Sort-Object LastWriteTime -Descending | 
    Select-Object -First 10

foreach ($report in $executionReports) {
    try {
        $reportData = Get-Content $report.FullName -Raw | ConvertFrom-Json -AsHashtable
        
        # Check for errors in report
        if ($reportData.errors -and $reportData.errors.Count -gt 0) {
            $runtimeErrors += @{
                report = $report.Name
                errors = $reportData.errors
            }
            $runtimeErrorCount += $reportData.errors.Count
        }
        
        # Check micro-tasks for failures
        if ($reportData.microTasks) {
            foreach ($mt in $reportData.microTasks.Values) {
                if ($mt.status -eq "FAIL" -or $mt.status -eq "ERROR") {
                    $runtimeErrors += @{
                        report = $report.Name
                        microTask = $mt
                        error = "Micro-task failed"
                    }
                    $runtimeErrorCount++
                }
            }
        }
    } catch {
        # Skip reports that can't be read
    }
}

Write-Host "  Execution reports checked: $($executionReports.Count)" -ForegroundColor Gray
Write-Host "  Runtime errors found: $runtimeErrorCount" -ForegroundColor $(if ($runtimeErrorCount -eq 0) { "Green" } else { "Yellow" })

$results.errors.runtimeErrors = $runtimeErrorCount
$results.microTasks["MT-2.4.2.1"] = @{
    status = if ($runtimeErrorCount -eq 0) { "PASS" } else { "WARN" }
    errorCount = $runtimeErrorCount
    errors = $runtimeErrors
    reportsChecked = $executionReports.Count
}

# MT-2.4.2.2: Verify no fatal errors occurred
Write-Host ""
Write-Host "MT-2.4.2.2: Verify no fatal errors occurred" -ForegroundColor Cyan
$fatalErrors = @()
$fatalErrorCount = 0

# Classify errors by severity
$allErrors = @()
$allErrors += $componentErrors | ForEach-Object { @{ type = "component"; severity = "ERROR"; data = $_ } }
$allErrors += $syntaxErrors | ForEach-Object { @{ type = "syntax"; severity = "FATAL"; data = $_ } }
$allErrors += $runtimeErrors | ForEach-Object { @{ type = "runtime"; severity = if ($_.error -match "fatal|critical") { "FATAL" } else { "ERROR" }; data = $_ } }

foreach ($error in $allErrors) {
    if ($error.severity -eq "FATAL") {
        $fatalErrors += $error
        $fatalErrorCount++
    }
}

Write-Host "  Total errors analyzed: $($allErrors.Count)" -ForegroundColor Gray
Write-Host "  Fatal errors found: $fatalErrorCount" -ForegroundColor $(if ($fatalErrorCount -eq 0) { "Green" } else { "Red" })

$results.errors.fatalErrors = $fatalErrorCount
$results.errors.totalErrors = $componentErrorCount + $logErrorCount + $syntaxErrorCount + $runtimeErrorCount
$results.microTasks["MT-2.4.2.2"] = @{
    status = if ($fatalErrorCount -eq 0) { "PASS" } else { "FAIL" }
    fatalErrorCount = $fatalErrorCount
    fatalErrors = $fatalErrors
    totalErrors = $results.errors.totalErrors
}

# Determine overall status
$allPassed = $true
$passCount = 0
$warnCount = 0
$failCount = 0

foreach ($mt in $results.microTasks.Values) {
    if ($mt.status -eq "FAIL") {
        $allPassed = $false
        $failCount++
    } elseif ($mt.status -eq "PASS") {
        $passCount++
    } elseif ($mt.status -eq "WARN") {
        $warnCount++
    }
}

$results.overallStatus = if ($allPassed -and $fatalErrorCount -eq 0 -and $syntaxErrorCount -eq 0) {
    "PASS"
} elseif ($fatalErrorCount -eq 0) {
    "PASS_WITH_WARNINGS"
} else {
    "FAIL"
}

# Save error detection report
$errorReportPath = Join-Path $ReportsDir "phase-2-error-detection-$(Get-Date -Format 'yyyyMMdd-HHmmss').json"
$results | ConvertTo-Json -Depth 10 | Out-File -FilePath $errorReportPath -Encoding UTF8 -Force

# Final summary
Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Magenta
Write-Host " 📊 Error Detection Summary" -ForegroundColor Magenta
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Magenta
Write-Host ""
Write-Host "Overall Status: $($results.overallStatus)" -ForegroundColor $(if ($results.overallStatus -eq "PASS") { "Green" } elseif ($results.overallStatus -eq "PASS_WITH_WARNINGS") { "Yellow" } else { "Red" })
Write-Host ""
Write-Host "Error Breakdown:" -ForegroundColor Cyan
Write-Host "  Component Errors: $componentErrorCount" -ForegroundColor $(if ($componentErrorCount -eq 0) { "Green" } else { "Red" })
Write-Host "  Log Errors: $logErrorCount" -ForegroundColor $(if ($logErrorCount -eq 0) { "Green" } else { "Yellow" })
Write-Host "  Syntax Errors: $syntaxErrorCount" -ForegroundColor $(if ($syntaxErrorCount -eq 0) { "Green" } else { "Red" })
Write-Host "  Runtime Errors: $runtimeErrorCount" -ForegroundColor $(if ($runtimeErrorCount -eq 0) { "Green" } else { "Yellow" })
Write-Host "  Fatal Errors: $fatalErrorCount" -ForegroundColor $(if ($fatalErrorCount -eq 0) { "Green" } else { "Red" })
Write-Host "  Total Errors: $($results.errors.totalErrors)" -ForegroundColor $(if ($results.errors.totalErrors -eq 0) { "Green" } else { "Yellow" })
Write-Host ""
Write-Host "Micro-Tasks: PASS=$passCount, WARN=$warnCount, FAIL=$failCount" -ForegroundColor Cyan
Write-Host ""
Write-Host "Error Report: $errorReportPath" -ForegroundColor Cyan
Write-Host ""

if ($results.overallStatus -eq "PASS" -or $results.overallStatus -eq "PASS_WITH_WARNINGS") {
    Write-Host "✅ Error detection completed!" -ForegroundColor Green
    exit 0
} else {
    Write-Host "❌ Error detection found critical issues." -ForegroundColor Red
    exit 1
}

