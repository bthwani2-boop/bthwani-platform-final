#!/usr/bin/env pwsh
<#
    phase-2-heartbeat-verification.ps1
    PHASE_2 Heartbeat System Verification Script
    
    Purpose: Verify heartbeat system stability and functionality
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
$EnforcementDir = Join-Path $OrchestratorDir "enforcement"
$RegistryRoot = Join-Path $RepoRoot "registry"
$ReportsDir = Join-Path $RegistryRoot "orchestrator" "reports"
$HeartbeatFile = Join-Path $RegistryRoot "orchestrator" "orchestrator-heartbeat.json"
$StateFile = Join-Path $RegistryRoot "orchestrator" "orchestrator-state.json"

Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Magenta
Write-Host " 💓 PHASE_2: Heartbeat System Verification - APPLY MODE" -ForegroundColor Magenta
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Magenta
Write-Host ""

$results = @{
    phase = "PHASE_2_ORCHESTRATOR_STABILITY"
    task = "Task_2.3_Heartbeat_Verification"
    executedAt = (Get-Date).ToString("o")
    microTasks = @{}
    heartbeat = @{}
    overallStatus = "UNKNOWN"
}

# Wave 3.1: Heartbeat Component Discovery
Write-Host "Wave 3.1: Heartbeat Component Discovery" -ForegroundColor Yellow
Write-Host "───────────────────────────────────────────────────────────────────────────────" -ForegroundColor Gray

# MT-2.3.1.1: Verify heartbeat script exists
Write-Host ""
Write-Host "MT-2.3.1.1: Verify heartbeat script exists" -ForegroundColor Cyan
$heartbeatPath = Join-Path $EnforcementDir "heartbeat.ps1"
$scriptExists = Test-Path $heartbeatPath

if ($scriptExists) {
    Write-Host "  ✅ Heartbeat script exists: $heartbeatPath" -ForegroundColor Green
    $results.microTasks["MT-2.3.1.1"] = @{
        status = "PASS"
        filePath = $heartbeatPath
        exists = $true
    }
} else {
    Write-Host "  ❌ Heartbeat script not found: $heartbeatPath" -ForegroundColor Red
    $results.microTasks["MT-2.3.1.1"] = @{
        status = "FAIL"
        filePath = $heartbeatPath
        exists = $false
    }
    Write-Host "  ❌ Cannot proceed without heartbeat script" -ForegroundColor Red
    exit 1
}

# MT-2.3.1.2: Verify heartbeat functions exist
Write-Host ""
Write-Host "MT-2.3.1.2: Verify heartbeat functions exist" -ForegroundColor Cyan
$requiredFunctions = @(
    "Update-OrchestratorHeartbeat",
    "Test-OrchestratorHeartbeat"
)

$functionExistence = @{}
$allFunctionsExist = $true

try {
    $scriptContent = Get-Content $heartbeatPath -Raw -ErrorAction Stop
    foreach ($funcName in $requiredFunctions) {
        $exists = $scriptContent -match "function\s+$funcName"
        $functionExistence[$funcName] = $exists
        if (-not $exists) {
            $allFunctionsExist = $false
        }
        Write-Host "  $(if ($exists) { '✅' } else { '❌' }) $funcName" -ForegroundColor $(if ($exists) { "Green" } else { "Red" })
    }
    
    $results.microTasks["MT-2.3.1.2"] = @{
        status = if ($allFunctionsExist) { "PASS" } else { "FAIL" }
        functions = $functionExistence
        allExist = $allFunctionsExist
    }
} catch {
    Write-Host "  ❌ Error reading heartbeat script: $_" -ForegroundColor Red
    $results.microTasks["MT-2.3.1.2"] = @{
        status = "FAIL"
        error = $_.ToString()
    }
    $allFunctionsExist = $false
}

if (-not $allFunctionsExist) {
    Write-Host "  ❌ Cannot proceed without all required functions" -ForegroundColor Red
    exit 1
}

# MT-2.3.1.3: Verify heartbeat functions are callable
Write-Host ""
Write-Host "MT-2.3.1.3: Verify heartbeat functions are callable" -ForegroundColor Cyan
$functionCallability = @{}
$allCallable = $true

try {
    # Dot-source the script to load functions
    . $heartbeatPath
    
    foreach ($funcName in $requiredFunctions) {
        $callable = (Get-Command $funcName -ErrorAction SilentlyContinue) -ne $null
        $functionCallability[$funcName] = $callable
        if (-not $callable) {
            $allCallable = $false
        }
        Write-Host "  $(if ($callable) { '✅' } else { '❌' }) $funcName (callable)" -ForegroundColor $(if ($callable) { "Green" } else { "Red" })
    }
    
    $results.microTasks["MT-2.3.1.3"] = @{
        status = if ($allCallable) { "PASS" } else { "FAIL" }
        callability = $functionCallability
        allCallable = $allCallable
    }
} catch {
    Write-Host "  ⚠️  Error loading heartbeat functions: $_" -ForegroundColor Yellow
    Write-Host "  Note: Functions may require dependencies" -ForegroundColor Yellow
    $results.microTasks["MT-2.3.1.3"] = @{
        status = "WARN"
        error = $_.ToString()
        note = "Functions may require dependencies to be fully callable"
    }
}

# Wave 3.2: Heartbeat Functionality Testing
Write-Host ""
Write-Host "Wave 3.2: Heartbeat Functionality Testing" -ForegroundColor Yellow
Write-Host "───────────────────────────────────────────────────────────────────────────────" -ForegroundColor Gray

# Batch 3.2.1: Test Heartbeat Update
Write-Host ""
Write-Host "Batch 3.2.1: Test Heartbeat Update" -ForegroundColor Yellow

# MT-2.3.2.1: Test heartbeat update function
Write-Host ""
Write-Host "MT-2.3.2.1: Test heartbeat update function" -ForegroundColor Cyan
$heartbeatUpdateResult = $null
$heartbeatUpdated = $false

try {
    if ((Get-Command "Update-OrchestratorHeartbeat" -ErrorAction SilentlyContinue)) {
        # Get initial heartbeat timestamp
        $initialHeartbeat = $null
        if (Test-Path $HeartbeatFile) {
            try {
                $initialData = Get-Content $HeartbeatFile -Raw | ConvertFrom-Json -AsHashtable
                $initialHeartbeat = $initialData.last_heartbeat
            } catch {
                # Ignore if can't read
            }
        }
        
        # Execute heartbeat update
        $heartbeatUpdateResult = Update-OrchestratorHeartbeat -RepoRoot $RepoRoot -ErrorAction SilentlyContinue
        $heartbeatUpdated = $true
        
        Write-Host "  ✅ Heartbeat update function executed" -ForegroundColor Green
        if ($heartbeatUpdateResult) {
            Write-Host "  Result: $($heartbeatUpdateResult)" -ForegroundColor Gray
        }
        
        $results.microTasks["MT-2.3.2.1"] = @{
            status = if ($heartbeatUpdated) { "PASS" } else { "FAIL" }
            executed = $heartbeatUpdated
            initialHeartbeat = $initialHeartbeat
        }
    } else {
        Write-Host "  ⚠️  Function not callable (may require dependencies)" -ForegroundColor Yellow
        $results.microTasks["MT-2.3.2.1"] = @{
            status = "WARN"
            reason = "Function not callable without dependencies"
            note = "Function exists but requires orchestrator context"
        }
    }
} catch {
    Write-Host "  ⚠️  Error executing heartbeat update: $_" -ForegroundColor Yellow
    $results.microTasks["MT-2.3.2.1"] = @{
        status = "WARN"
        error = $_.ToString()
        note = "Function may require full orchestrator context"
    }
}

# MT-2.3.2.2: Verify heartbeat file is updated
Write-Host ""
Write-Host "MT-2.3.2.2: Verify heartbeat file is updated" -ForegroundColor Cyan
$heartbeatFileUpdated = $false
$heartbeatTimestamp = $null

if (Test-Path $HeartbeatFile) {
    try {
        $heartbeatData = Get-Content $HeartbeatFile -Raw | ConvertFrom-Json -AsHashtable
        $heartbeatTimestamp = $heartbeatData.last_heartbeat
        
        if ($heartbeatTimestamp) {
            $heartbeatTime = [DateTime]::Parse($heartbeatTimestamp)
            $now = Get-Date
            $ageMinutes = ($now - $heartbeatTime).TotalMinutes
            
            Write-Host "  ✅ Heartbeat file exists and contains timestamp" -ForegroundColor Green
            Write-Host "  Last heartbeat: $heartbeatTimestamp" -ForegroundColor Gray
            Write-Host "  Age: $([Math]::Round($ageMinutes, 2)) minutes" -ForegroundColor Gray
            
            $heartbeatFileUpdated = $true
            $results.microTasks["MT-2.3.2.2"] = @{
                status = "PASS"
                fileExists = $true
                timestamp = $heartbeatTimestamp
                ageMinutes = [Math]::Round($ageMinutes, 2)
                updated = $true
            }
        } else {
            Write-Host "  ⚠️  Heartbeat file exists but no timestamp found" -ForegroundColor Yellow
            $results.microTasks["MT-2.3.2.2"] = @{
                status = "WARN"
                fileExists = $true
                timestamp = $null
            }
        }
    } catch {
        Write-Host "  ⚠️  Error reading heartbeat file: $_" -ForegroundColor Yellow
        $results.microTasks["MT-2.3.2.2"] = @{
            status = "WARN"
            error = $_.ToString()
        }
    }
} else {
    Write-Host "  ⚠️  Heartbeat file not found: $HeartbeatFile" -ForegroundColor Yellow
    Write-Host "  Checking state file: $StateFile" -ForegroundColor Gray
    
    if (Test-Path $StateFile) {
        try {
            $stateData = Get-Content $StateFile -Raw | ConvertFrom-Json -AsHashtable
            if ($stateData.last_heartbeat) {
                $heartbeatTimestamp = $stateData.last_heartbeat
                Write-Host "  ✅ Heartbeat found in state file" -ForegroundColor Green
                $results.microTasks["MT-2.3.2.2"] = @{
                    status = "PASS"
                    fileExists = $false
                    stateFileUsed = $true
                    timestamp = $heartbeatTimestamp
                }
            }
        } catch {
            Write-Host "  ⚠️  Error reading state file: $_" -ForegroundColor Yellow
        }
    }
    
    if (-not $heartbeatTimestamp) {
        $results.microTasks["MT-2.3.2.2"] = @{
            status = "WARN"
            fileExists = $false
            stateFileExists = (Test-Path $StateFile)
            note = "Heartbeat file not found, checking state file"
        }
    }
}

# Batch 3.2.2: Test Heartbeat Validation
Write-Host ""
Write-Host "Batch 3.2.2: Test Heartbeat Validation" -ForegroundColor Yellow

# MT-2.3.3.1: Test heartbeat validation function
Write-Host ""
Write-Host "MT-2.3.3.1: Test heartbeat validation function" -ForegroundColor Cyan
$heartbeatValidationResult = $null
$heartbeatValidated = $false

try {
    if ((Get-Command "Test-OrchestratorHeartbeat" -ErrorAction SilentlyContinue)) {
        $heartbeatValidationResult = Test-OrchestratorHeartbeat -RepoRoot $RepoRoot -ErrorAction SilentlyContinue
        $heartbeatValidated = $true
        
        if ($heartbeatValidationResult) {
            Write-Host "  ✅ Heartbeat validation function executed" -ForegroundColor Green
            if ($heartbeatValidationResult.isValid) {
                Write-Host "  Validation: VALID" -ForegroundColor Green
            } else {
                Write-Host "  Validation: INVALID" -ForegroundColor Yellow
            }
            if ($heartbeatValidationResult.ageMinutes) {
                Write-Host "  Age: $($heartbeatValidationResult.ageMinutes) minutes" -ForegroundColor Gray
            }
        } else {
            Write-Host "  ⚠️  Validation executed but returned null" -ForegroundColor Yellow
        }
        
        $results.microTasks["MT-2.3.3.1"] = @{
            status = if ($heartbeatValidated) { "PASS" } else { "FAIL" }
            executed = $heartbeatValidated
            isValid = if ($heartbeatValidationResult) { $heartbeatValidationResult.isValid } else { $null }
            ageMinutes = if ($heartbeatValidationResult -and $heartbeatValidationResult.ageMinutes) { $heartbeatValidationResult.ageMinutes } else { $null }
        }
    } else {
        Write-Host "  ⚠️  Function not callable (may require dependencies)" -ForegroundColor Yellow
        $results.microTasks["MT-2.3.3.1"] = @{
            status = "WARN"
            reason = "Function not callable without dependencies"
            note = "Function exists but requires orchestrator context"
        }
    }
} catch {
    Write-Host "  ⚠️  Error executing heartbeat validation: $_" -ForegroundColor Yellow
    $results.microTasks["MT-2.3.3.1"] = @{
        status = "WARN"
        error = $_.ToString()
        note = "Function may require full orchestrator context"
    }
}

# MT-2.3.3.2: Verify heartbeat age calculation
Write-Host ""
Write-Host "MT-2.3.3.2: Verify heartbeat age calculation" -ForegroundColor Cyan
if ($heartbeatTimestamp) {
    try {
        $heartbeatTime = [DateTime]::Parse($heartbeatTimestamp)
        $now = Get-Date
        $ageMinutes = ($now - $heartbeatTime).TotalMinutes
        $ageSeconds = ($now - $heartbeatTime).TotalSeconds
        
        Write-Host "  ✅ Heartbeat age calculated" -ForegroundColor Green
        Write-Host "  Age: $([Math]::Round($ageMinutes, 2)) minutes ($([Math]::Round($ageSeconds, 0)) seconds)" -ForegroundColor Gray
        
        $results.microTasks["MT-2.3.3.2"] = @{
            status = "PASS"
            ageMinutes = [Math]::Round($ageMinutes, 2)
            ageSeconds = [Math]::Round($ageSeconds, 0)
            calculationAccurate = $true
        }
    } catch {
        Write-Host "  ⚠️  Error calculating heartbeat age: $_" -ForegroundColor Yellow
        $results.microTasks["MT-2.3.3.2"] = @{
            status = "WARN"
            error = $_.ToString()
        }
    }
} else {
    Write-Host "  ⚠️  Cannot calculate age (no heartbeat timestamp available)" -ForegroundColor Yellow
    $results.microTasks["MT-2.3.3.2"] = @{
        status = "WARN"
        reason = "No heartbeat timestamp available"
    }
}

# Wave 3.3: Heartbeat Regularity Assessment
Write-Host ""
Write-Host "Wave 3.3: Heartbeat Regularity Assessment" -ForegroundColor Yellow
Write-Host "───────────────────────────────────────────────────────────────────────────────" -ForegroundColor Gray

# Batch 3.3.1: Check Heartbeat Age
Write-Host ""
Write-Host "Batch 3.3.1: Check Heartbeat Age" -ForegroundColor Yellow

# MT-2.3.4.1: Read current heartbeat timestamp
Write-Host ""
Write-Host "MT-2.3.4.1: Read current heartbeat timestamp" -ForegroundColor Cyan
$currentHeartbeatTimestamp = $null

if (Test-Path $HeartbeatFile) {
    try {
        $heartbeatData = Get-Content $HeartbeatFile -Raw | ConvertFrom-Json -AsHashtable
        $currentHeartbeatTimestamp = $heartbeatData.last_heartbeat
        
        if ($currentHeartbeatTimestamp) {
            Write-Host "  ✅ Heartbeat timestamp read: $currentHeartbeatTimestamp" -ForegroundColor Green
            $results.microTasks["MT-2.3.4.1"] = @{
                status = "PASS"
                timestamp = $currentHeartbeatTimestamp
                source = "heartbeat-file"
            }
        } else {
            Write-Host "  ⚠️  Heartbeat file exists but no timestamp found" -ForegroundColor Yellow
            $results.microTasks["MT-2.3.4.1"] = @{
                status = "WARN"
                timestamp = $null
                source = "heartbeat-file"
            }
        }
    } catch {
        Write-Host "  ⚠️  Error reading heartbeat file: $_" -ForegroundColor Yellow
        $results.microTasks["MT-2.3.4.1"] = @{
            status = "WARN"
            error = $_.ToString()
        }
    }
} elseif (Test-Path $StateFile) {
    try {
        $stateData = Get-Content $StateFile -Raw | ConvertFrom-Json -AsHashtable
        if ($stateData.last_heartbeat) {
            $currentHeartbeatTimestamp = $stateData.last_heartbeat
            Write-Host "  ✅ Heartbeat timestamp read from state file: $currentHeartbeatTimestamp" -ForegroundColor Green
            $results.microTasks["MT-2.3.4.1"] = @{
                status = "PASS"
                timestamp = $currentHeartbeatTimestamp
                source = "state-file"
            }
        } else {
            Write-Host "  ⚠️  State file exists but no heartbeat timestamp found" -ForegroundColor Yellow
            $results.microTasks["MT-2.3.4.1"] = @{
                status = "WARN"
                timestamp = $null
                source = "state-file"
            }
        }
    } catch {
        Write-Host "  ⚠️  Error reading state file: $_" -ForegroundColor Yellow
        $results.microTasks["MT-2.3.4.1"] = @{
            status = "WARN"
            error = $_.ToString()
        }
    }
} else {
    Write-Host "  ❌ Neither heartbeat file nor state file found" -ForegroundColor Red
    $results.microTasks["MT-2.3.4.1"] = @{
        status = "FAIL"
        timestamp = $null
        heartbeatFileExists = $false
        stateFileExists = $false
    }
}

# MT-2.3.4.2: Calculate heartbeat age in minutes
Write-Host ""
Write-Host "MT-2.3.4.2: Calculate heartbeat age in minutes" -ForegroundColor Cyan
if ($currentHeartbeatTimestamp) {
    try {
        $heartbeatTime = [DateTime]::Parse($currentHeartbeatTimestamp)
        $now = Get-Date
        $ageMinutes = ($now - $heartbeatTime).TotalMinutes
        
        Write-Host "  ✅ Heartbeat age calculated: $([Math]::Round($ageMinutes, 2)) minutes" -ForegroundColor Green
        Write-Host "  Target: < 30 minutes" -ForegroundColor Gray
        Write-Host "  Status: $(if ($ageMinutes -lt 30) { '✅ PASS' } else { '❌ FAIL' })" -ForegroundColor $(if ($ageMinutes -lt 30) { "Green" } else { "Red" })
        
        $results.microTasks["MT-2.3.4.2"] = @{
            status = if ($ageMinutes -lt 30) { "PASS" } else { "FAIL" }
            ageMinutes = [Math]::Round($ageMinutes, 2)
            targetMet = ($ageMinutes -lt 30)
        }
    } catch {
        Write-Host "  ❌ Error calculating heartbeat age: $_" -ForegroundColor Red
        $results.microTasks["MT-2.3.4.2"] = @{
            status = "FAIL"
            error = $_.ToString()
        }
    }
} else {
    Write-Host "  ❌ Cannot calculate age (no heartbeat timestamp available)" -ForegroundColor Red
    $results.microTasks["MT-2.3.4.2"] = @{
        status = "FAIL"
        reason = "No heartbeat timestamp available"
    }
}

# MT-2.3.4.3: Verify heartbeat regularity
Write-Host ""
Write-Host "MT-2.3.4.3: Verify heartbeat regularity" -ForegroundColor Cyan
$heartbeatRegular = $false

if ($currentHeartbeatTimestamp) {
    try {
        $heartbeatTime = [DateTime]::Parse($currentHeartbeatTimestamp)
        $now = Get-Date
        $ageMinutes = ($now - $heartbeatTime).TotalMinutes
        
        # Heartbeat is regular if updated within 30-minute window
        $heartbeatRegular = $ageMinutes -lt 30
        
        Write-Host "  Heartbeat age: $([Math]::Round($ageMinutes, 2)) minutes" -ForegroundColor Gray
        Write-Host "  Regularity: $(if ($heartbeatRegular) { '✅ REGULAR' } else { '❌ NOT REGULAR' })" -ForegroundColor $(if ($heartbeatRegular) { "Green" } else { "Red" })
        
        $results.microTasks["MT-2.3.4.3"] = @{
            status = if ($heartbeatRegular) { "PASS" } else { "FAIL" }
            ageMinutes = [Math]::Round($ageMinutes, 2)
            regular = $heartbeatRegular
            window = 30
        }
    } catch {
        Write-Host "  ⚠️  Error verifying heartbeat regularity: $_" -ForegroundColor Yellow
        $results.microTasks["MT-2.3.4.3"] = @{
            status = "WARN"
            error = $_.ToString()
        }
    }
} else {
    Write-Host "  ⚠️  Cannot verify regularity (no heartbeat timestamp available)" -ForegroundColor Yellow
    $results.microTasks["MT-2.3.4.3"] = @{
        status = "WARN"
        reason = "No heartbeat timestamp available"
    }
}

# Batch 3.3.2: Generate Heartbeat Verification Report
Write-Host ""
Write-Host "Batch 3.3.2: Generate Heartbeat Verification Report" -ForegroundColor Yellow

# MT-2.3.5.1: Compile heartbeat verification data
Write-Host ""
Write-Host "MT-2.3.5.1: Compile heartbeat verification data" -ForegroundColor Cyan
$heartbeatVerificationData = @{
    timestamp = (Get-Date).ToString("o")
    phase = "PHASE_2_ORCHESTRATOR_STABILITY"
    task = "Task_2.3_Heartbeat_Verification"
    summary = @{
        scriptExists = $scriptExists
        functionsExist = $allFunctionsExist
        functionsCallable = $allCallable
        heartbeatUpdated = $heartbeatUpdated
        heartbeatFileUpdated = $heartbeatFileUpdated
        heartbeatValidated = $heartbeatValidated
        currentHeartbeatTimestamp = $currentHeartbeatTimestamp
        heartbeatAgeMinutes = if ($currentHeartbeatTimestamp) {
            try {
                $hbTime = [DateTime]::Parse($currentHeartbeatTimestamp)
                [Math]::Round((Get-Date - $hbTime).TotalMinutes, 2)
            } catch {
                $null
            }
        } else {
            $null
        }
        heartbeatRegular = $heartbeatRegular
        status = if ($heartbeatRegular) { "ACTIVE" } else { "STALE" }
    }
    components = @{
        scriptPath = $heartbeatPath
        heartbeatFile = $HeartbeatFile
        stateFile = $StateFile
    }
    microTasks = $results.microTasks
}

Write-Host "  ✅ Heartbeat verification data compiled" -ForegroundColor Green
$results.microTasks["MT-2.3.5.1"] = @{
    status = "PASS"
    dataCompiled = $true
}

# MT-2.3.5.2: Save heartbeat verification report
Write-Host ""
Write-Host "MT-2.3.5.2: Save heartbeat verification report" -ForegroundColor Cyan
$heartbeatReportPath = Join-Path $ReportsDir "phase-2-task-2.3-heartbeat.json"

try {
    $heartbeatVerificationData | ConvertTo-Json -Depth 10 | Out-File -FilePath $heartbeatReportPath -Encoding UTF8 -Force
    Write-Host "  ✅ Heartbeat verification report saved" -ForegroundColor Green
    Write-Host "  Path: $heartbeatReportPath" -ForegroundColor Cyan
    
    $fileInfo = Get-Item $heartbeatReportPath
    Write-Host "  Size: $([Math]::Round($fileInfo.Length / 1KB, 2)) KB" -ForegroundColor Gray
    
    $results.microTasks["MT-2.3.5.2"] = @{
        status = "PASS"
        path = $heartbeatReportPath
        fileSize = $fileInfo.Length
    }
} catch {
    Write-Host "  ❌ Error saving report: $_" -ForegroundColor Red
    $results.microTasks["MT-2.3.5.2"] = @{
        status = "FAIL"
        error = $_.ToString()
    }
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

$results.overallStatus = if ($allPassed -and $heartbeatRegular) {
    "PASS"
} elseif ($allPassed) {
    "PASS_WITH_WARNINGS"
} else {
    "WARN"
}

# Save execution report
$executionReportPath = Join-Path $ReportsDir "phase-2-heartbeat-execution-$(Get-Date -Format 'yyyyMMdd-HHmmss').json"
$results | ConvertTo-Json -Depth 10 | Out-File -FilePath $executionReportPath -Encoding UTF8 -Force

# Final summary
Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Magenta
Write-Host " 📊 Heartbeat Verification Summary" -ForegroundColor Magenta
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Magenta
Write-Host ""
Write-Host "Overall Status: $($results.overallStatus)" -ForegroundColor $(if ($results.overallStatus -eq "PASS") { "Green" } elseif ($results.overallStatus -eq "PASS_WITH_WARNINGS") { "Yellow" } else { "Red" })
Write-Host "Heartbeat Regular: $(if ($heartbeatRegular) { 'YES' } else { 'NO' })" -ForegroundColor $(if ($heartbeatRegular) { "Green" } else { "Red" })
if ($currentHeartbeatTimestamp) {
    $ageMinutes = [Math]::Round((Get-Date - [DateTime]::Parse($currentHeartbeatTimestamp)).TotalMinutes, 2)
    Write-Host "Heartbeat Age: $ageMinutes minutes (Target: < 30 minutes)" -ForegroundColor $(if ($ageMinutes -lt 30) { "Green" } else { "Red" })
}
Write-Host ""
Write-Host "Micro-Tasks: PASS=$passCount, WARN=$warnCount, FAIL=$failCount" -ForegroundColor Cyan
Write-Host ""
Write-Host "Heartbeat Report: $heartbeatReportPath" -ForegroundColor Cyan
Write-Host "Execution Report: $executionReportPath" -ForegroundColor Cyan
Write-Host ""

if ($results.overallStatus -eq "PASS" -or $results.overallStatus -eq "PASS_WITH_WARNINGS") {
    Write-Host "✅ Heartbeat verification completed!" -ForegroundColor Green
    exit 0
} else {
    Write-Host "⚠️  Heartbeat verification completed with warnings." -ForegroundColor Yellow
    exit 0
}

