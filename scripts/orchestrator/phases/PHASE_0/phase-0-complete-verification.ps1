#!/usr/bin/env pwsh
<#
    phase-0-complete-verification.ps1
    PHASE_0 Complete Verification
    
    Purpose: Execute all PHASE_0 verifications and generate consolidated report
    
    Description:
    - Executes all verification scripts in sequence
    - Collects results from each script
    - Generates consolidated verification report
    - Determines overall PHASE_0 completion status
    
    Inputs:
    - $RepoRoot - Repository root path (auto-detected)
    
    Outputs:
    - registry/orchestrator/reports/phase-0-complete-verification.json
    - Console output with consolidated results
    
    Files Handled:
    - All PHASE_0 verification scripts
    - All verification report files
    
    Verification Criteria:
    - All tasks completed = TRUE
    - All success criteria met = TRUE
    - Overall completion = 100%
#>

[CmdletBinding()]
param(
    [Parameter(Mandatory = $false)]
    [string]$RepoRoot
)

# Auto-detect repo root if not provided
if (-not $RepoRoot) {
    $ScriptDir = Split-Path -Parent $PSScriptRoot
    $RepoRoot = (Resolve-Path (Join-Path $ScriptDir ".." ".." "..")).Path
}

$PhaseDir = Join-Path $RepoRoot "scripts" "orchestrator" "phases" "PHASE_0"
$RegistryRoot = Join-Path $RepoRoot "registry"
$OrchestratorRegistryDir = Join-Path $RegistryRoot "orchestrator"
$ReportsDir = Join-Path $OrchestratorRegistryDir "reports"

Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host " 🎯 PHASE_0: Complete Verification" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""

$results = @{
    phase = "PHASE_0_BOOTSTRAP_ORC_FILES"
    verifiedAt = (Get-Date).ToString("o")
    tasks = @()
    taskResults = @{}
    overallCompletion = 0
    overallStatus = "UNKNOWN"
    acceptanceCriteria = @{}
    keyMetrics = @{}
}

# Define all verification scripts
$verificationScripts = @(
    @{ Name = "Script Verification"; Script = "phase-0-script-verification.ps1"; Task = "Task_0.1"; Required = $true }
    @{ Name = "State File Verification"; Script = "phase-0-state-file-verification.ps1"; Task = "Task_0.2"; Required = $true }
    @{ Name = "Directory Verification"; Script = "phase-0-directory-verification.ps1"; Task = "Task_0.3"; Required = $true }
    @{ Name = "Core Modules Verification"; Script = "phase-0-core-modules-verification.ps1"; Task = "Core_Modules"; Required = $true }
    @{ Name = "Guards Verification"; Script = "phase-0-guards-verification.ps1"; Task = "Guards"; Required = $true }
    @{ Name = "Pre-flight Verification"; Script = "phase-0-preflight-verification.ps1"; Task = "Task_0.4"; Required = $true }
)

$tasksPassed = 0
$tasksFailed = 0
$tasksTotal = $verificationScripts.Count

foreach ($scriptInfo in $verificationScripts) {
    $scriptPath = Join-Path $PhaseDir $scriptInfo.Script
    
    Write-Host ""
    Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Yellow
    Write-Host " Running: $($scriptInfo.Name)" -ForegroundColor Yellow
    Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Yellow
    Write-Host ""
    
    $taskResult = @{
        name = $scriptInfo.Name
        script = $scriptInfo.Script
        task = $scriptInfo.Task
        status = "UNKNOWN"
        exitCode = -1
        duration = 0
        reportPath = $null
        errors = @()
    }
    
    if (-not (Test-Path $scriptPath)) {
        Write-Host "  ❌ Script not found: $scriptPath" -ForegroundColor Red
        $tasksFailed++
        $taskResult.status = "NOT_FOUND"
        $taskResult.errors += "Script file not found"
        $results.tasks += $taskResult
        if ($scriptInfo.Required) {
            Write-Host "  ⚠️  This script is required. PHASE_0 verification may be incomplete." -ForegroundColor Yellow
        }
        continue
    }
    
    try {
        $startTime = Get-Date
        $scriptOutput = & pwsh -NoProfile -ExecutionPolicy Bypass -File $scriptPath -RepoRoot $RepoRoot 2>&1
        $exitCode = $LASTEXITCODE
        $endTime = Get-Date
        $duration = ($endTime - $startTime).TotalSeconds
        
        $taskResult.duration = $duration
        $taskResult.exitCode = $exitCode
        
        if ($exitCode -eq 0 -or $exitCode -eq $null) {
            $taskResult.status = "PASS"
            $tasksPassed++
            Write-Host "  ✅ Task completed successfully (Exit Code: $exitCode, Duration: $([Math]::Round($duration, 2))s)" -ForegroundColor Green
        } else {
            $taskResult.status = "FAIL"
            $tasksFailed++
            Write-Host "  ❌ Task failed (Exit Code: $exitCode, Duration: $([Math]::Round($duration, 2))s)" -ForegroundColor Red
            if ($scriptInfo.Required) {
                Write-Host "  ⚠️  This task is required. PHASE_0 verification may be incomplete." -ForegroundColor Yellow
            }
        }
        
        # Try to find and load the task report
        $reportPattern = "phase-0-$($scriptInfo.Task.ToLower().Replace('_', '-'))*.json"
        $reportFiles = Get-ChildItem -Path $ReportsDir -Filter $reportPattern -ErrorAction SilentlyContinue | Sort-Object LastWriteTime -Descending
        if ($reportFiles) {
            $taskResult.reportPath = $reportFiles[0].FullName
            try {
                $taskReport = Get-Content $reportFiles[0].FullName -Raw | ConvertFrom-Json -ErrorAction Stop
                $results.taskResults[$scriptInfo.Task] = $taskReport
            } catch {
                $taskResult.errors += "Could not load task report: $($_.Exception.Message)"
            }
        }
        
    } catch {
        $taskResult.status = "ERROR"
        $taskResult.errors += $_.Exception.Message
        $tasksFailed++
        Write-Host "  ❌ Task execution error: $_" -ForegroundColor Red
        if ($scriptInfo.Required) {
            Write-Host "  ⚠️  This task is required. PHASE_0 verification may be incomplete." -ForegroundColor Yellow
        }
    }
    
    $results.tasks += $taskResult
}

# Calculate overall completion
$results.overallCompletion = [Math]::Round(($tasksPassed / $tasksTotal) * 100, 2)

# Evaluate acceptance criteria from task reports
$acceptanceCriteriaResults = @{
    "Main script exists and is loadable" = $false
    "State file exists and is readable/writable" = $false
    "All 12 directories exist" = $false
    "All 4 core modules are loadable" = $false
    "All 8 guards are implemented" = $false
    "Pre-flight test passes (or WARN acceptable)" = $false
    "All 4 components are available" = $false
}

# Check Task 0.1 (Script Verification)
if ($results.taskResults.ContainsKey("Task_0.1")) {
    $task01 = $results.taskResults["Task_0.1"]
    if ($task01.overallStatus -eq "PASS") {
        $acceptanceCriteriaResults["Main script exists and is loadable"] = $true
    }
}

# Check Task 0.2 (State File)
if ($results.taskResults.ContainsKey("Task_0.2")) {
    $task02 = $results.taskResults["Task_0.2"]
    if ($task02.overallStatus -eq "PASS") {
        $acceptanceCriteriaResults["State file exists and is readable/writable"] = $true
    }
}

# Check Task 0.3 (Directories)
if ($results.taskResults.ContainsKey("Task_0.3")) {
    $task03 = $results.taskResults["Task_0.3"]
    if ($task03.overallStatus -eq "PASS" -and $task03.found -eq 12) {
        $acceptanceCriteriaResults["All 12 directories exist"] = $true
    }
}

# Check Core Modules
if ($results.taskResults.ContainsKey("Core_Modules")) {
    $coreModules = $results.taskResults["Core_Modules"]
    if ($coreModules.overallStatus -eq "PASS" -and $coreModules.found -eq 4 -and $coreModules.loadable -eq 4) {
        $acceptanceCriteriaResults["All 4 core modules are loadable"] = $true
        $acceptanceCriteriaResults["All 4 components are available"] = $true
    }
}

# Check Guards
if ($results.taskResults.ContainsKey("Guards")) {
    $guards = $results.taskResults["Guards"]
    if ($guards.overallStatus -eq "PASS" -and $guards.found -eq 8) {
        $acceptanceCriteriaResults["All 8 guards are implemented"] = $true
    }
}

# Check Task 0.4 (Pre-flight)
if ($results.taskResults.ContainsKey("Task_0.4")) {
    $task04 = $results.taskResults["Task_0.4"]
    if ($task04.overallStatus -eq "PASS" -and $task04.fatalErrors -eq 0) {
        $acceptanceCriteriaResults["Pre-flight test passes (or WARN acceptable)"] = $true
    }
}

$results.acceptanceCriteria = $acceptanceCriteriaResults
$acceptanceCriteriaMet = ($acceptanceCriteriaResults.Values | Where-Object { $_ -eq $true }).Count
$acceptanceCriteriaTotal = $acceptanceCriteriaResults.Count

# Calculate key metrics
$results.keyMetrics = @{
    fileExistence = if ($acceptanceCriteriaResults["Main script exists and is loadable"] -and $acceptanceCriteriaResults["State file exists and is readable/writable"]) { "100%" } else { "UNKNOWN" }
    loadability = if ($acceptanceCriteriaResults["Main script exists and is loadable"] -and $acceptanceCriteriaResults["All 4 core modules are loadable"]) { "100%" } else { "UNKNOWN" }
    guardImplementation = if ($results.taskResults.ContainsKey("Guards")) {
        $guards = $results.taskResults["Guards"]
        "$($guards.found)/8 ($([Math]::Round(($guards.found / 8) * 100, 1))%)"
    } else { "UNKNOWN" }
    componentAvailability = if ($results.taskResults.ContainsKey("Core_Modules")) {
        $coreModules = $results.taskResults["Core_Modules"]
        "$($coreModules.found)/4 ($([Math]::Round(($coreModules.found / 4) * 100, 1))%)"
    } else { "UNKNOWN" }
}

# Determine overall status
if ($tasksPassed -eq $tasksTotal -and $acceptanceCriteriaMet -eq $acceptanceCriteriaTotal) {
    $results.overallStatus = "PASS"
} elseif ($tasksPassed -eq $tasksTotal) {
    $results.overallStatus = "PARTIAL"
} else {
    $results.overallStatus = "FAIL"
}

# Save consolidated report
$reportPath = Join-Path $ReportsDir "phase-0-complete-verification.json"
$reportDir = Split-Path $reportPath -Parent
if (-not (Test-Path $reportDir)) {
    New-Item -ItemType Directory -Path $reportDir -Force | Out-Null
}

$results | ConvertTo-Json -Depth 10 | Out-File -FilePath $reportPath -Encoding UTF8

Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host " 📊 PHASE_0 Complete Verification Summary" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""
Write-Host "Tasks:" -ForegroundColor White
Write-Host "  Total: $tasksTotal" -ForegroundColor White
Write-Host "  ✅ Passed: $tasksPassed" -ForegroundColor Green
Write-Host "  ❌ Failed: $tasksFailed" -ForegroundColor $(if ($tasksFailed -gt 0) { "Red" } else { "Gray" })
Write-Host "  Completion: $($results.overallCompletion)%" -ForegroundColor $(if ($results.overallCompletion -eq 100) { "Green" } else { "Yellow" })
Write-Host ""
Write-Host "Acceptance Criteria:" -ForegroundColor White
Write-Host "  Met: $acceptanceCriteriaMet/$acceptanceCriteriaTotal" -ForegroundColor $(if ($acceptanceCriteriaMet -eq $acceptanceCriteriaTotal) { "Green" } else { "Yellow" })
Write-Host ""
Write-Host "Key Metrics:" -ForegroundColor White
foreach ($metric in $results.keyMetrics.GetEnumerator()) {
    Write-Host "  $($metric.Key): $($metric.Value)" -ForegroundColor Gray
}
Write-Host ""
Write-Host "Overall Status: $($results.overallStatus)" -ForegroundColor $(if ($results.overallStatus -eq "PASS") { "Green" } else { "Red" })
Write-Host ""
Write-Host "📄 Consolidated report saved: $reportPath" -ForegroundColor Cyan
Write-Host ""

if ($results.overallStatus -eq "PASS") {
    Write-Host "✅ PHASE_0 verification complete! All criteria met." -ForegroundColor Green
    exit 0
} else {
    Write-Host "⚠️  PHASE_0 verification incomplete. Please review errors above." -ForegroundColor Yellow
    exit 1
}
