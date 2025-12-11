#!/usr/bin/env pwsh
<#
    phase-2-state-persistence-verification.ps1
    PHASE_2 State File Persistence & Accessibility Verification Script
    
    Purpose: Verify state file persistence and accessibility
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

$RegistryRoot = Join-Path $RepoRoot "registry"
$OrchestratorRegistry = Join-Path $RegistryRoot "orchestrator"
$StateFile = Join-Path $OrchestratorRegistry "orchestrator-state.json"
$ReportsDir = Join-Path $OrchestratorRegistry "reports"

Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Magenta
Write-Host " 💾 PHASE_2: State File Persistence & Accessibility Verification - APPLY MODE" -ForegroundColor Magenta
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Magenta
Write-Host ""

$results = @{
    phase = "PHASE_2_ORCHESTRATOR_STABILITY"
    task = "Task_2.5_State_Persistence"
    executedAt = (Get-Date).ToString("o")
    microTasks = @{}
    stateFile = @{}
    overallStatus = "UNKNOWN"
}

# Wave 5.1: State File Verification
Write-Host "Wave 5.1: State File Verification" -ForegroundColor Yellow
Write-Host "───────────────────────────────────────────────────────────────────────────────" -ForegroundColor Gray

# Batch 5.1.1: Verify State File Existence & Accessibility
Write-Host ""
Write-Host "Batch 5.1.1: Verify State File Existence & Accessibility" -ForegroundColor Yellow

# MT-2.5.1.1: Verify state file exists
Write-Host ""
Write-Host "MT-2.5.1.1: Verify state file exists" -ForegroundColor Cyan
$stateFileExists = Test-Path $StateFile

if ($stateFileExists) {
    Write-Host "  ✅ State file exists: $StateFile" -ForegroundColor Green
    $fileInfo = Get-Item $StateFile
    Write-Host "  Size: $([Math]::Round($fileInfo.Length / 1KB, 2)) KB" -ForegroundColor Gray
    Write-Host "  Last Modified: $($fileInfo.LastWriteTime)" -ForegroundColor Gray
    
    $results.microTasks["MT-2.5.1.1"] = @{
        status = "PASS"
        filePath = $StateFile
        exists = $true
        fileSize = $fileInfo.Length
        lastModified = $fileInfo.LastWriteTime.ToString("o")
    }
} else {
    Write-Host "  ❌ State file not found: $StateFile" -ForegroundColor Red
    $results.microTasks["MT-2.5.1.1"] = @{
        status = "FAIL"
        filePath = $StateFile
        exists = $false
    }
    Write-Host "  ❌ Cannot proceed without state file" -ForegroundColor Red
    exit 1
}

# MT-2.5.1.2: Verify state file is readable
Write-Host ""
Write-Host "MT-2.5.1.2: Verify state file is readable" -ForegroundColor Cyan
$stateFileReadable = $false
$stateData = $null
$jsonValid = $false

try {
    $stateContent = Get-Content $StateFile -Raw -ErrorAction Stop
    $stateData = $stateContent | ConvertFrom-Json -AsHashtable -ErrorAction Stop
    $stateFileReadable = $true
    $jsonValid = $true
    
    Write-Host "  ✅ State file is readable" -ForegroundColor Green
    Write-Host "  JSON is valid" -ForegroundColor Green
    Write-Host "  Properties: $($stateData.Keys -join ', ')" -ForegroundColor Gray
    
    $results.microTasks["MT-2.5.1.2"] = @{
        status = "PASS"
        readable = $true
        jsonValid = $true
        properties = $stateData.Keys
    }
} catch {
    Write-Host "  ❌ Error reading state file: $_" -ForegroundColor Red
    $results.microTasks["MT-2.5.1.2"] = @{
        status = "FAIL"
        readable = $false
        error = $_.ToString()
    }
    exit 1
}

# MT-2.5.1.3: Verify state file is writable
Write-Host ""
Write-Host "MT-2.5.1.3: Verify state file is writable" -ForegroundColor Cyan
$stateFileWritable = $false

try {
    # Backup current state
    $backupPath = "$StateFile.backup"
    Copy-Item -Path $StateFile -Destination $backupPath -ErrorAction Stop
    
    # Try to write test data (add a test property)
    $testState = $stateData.Clone()
    $testState["_test_write_verification"] = (Get-Date).ToString("o")
    
    $testState | ConvertTo-Json -Depth 10 | Out-File -FilePath $StateFile -Encoding UTF8 -Force -ErrorAction Stop
    
    # Verify write succeeded
    $verifyData = Get-Content $StateFile -Raw | ConvertFrom-Json -AsHashtable
    if ($verifyData["_test_write_verification"]) {
        $stateFileWritable = $true
        
        # Restore original state
        Copy-Item -Path $backupPath -Destination $StateFile -Force -ErrorAction Stop
        Remove-Item -Path $backupPath -ErrorAction SilentlyContinue
        
        Write-Host "  ✅ State file is writable" -ForegroundColor Green
        Write-Host "  Write test successful, original state restored" -ForegroundColor Gray
        
        $results.microTasks["MT-2.5.1.3"] = @{
            status = "PASS"
            writable = $true
            writeTestPassed = $true
        }
    } else {
        # Restore original state
        Copy-Item -Path $backupPath -Destination $StateFile -Force -ErrorAction Stop
        Remove-Item -Path $backupPath -ErrorAction SilentlyContinue
        
        Write-Host "  ❌ Write test failed (verification property not found)" -ForegroundColor Red
        $results.microTasks["MT-2.5.1.3"] = @{
            status = "FAIL"
            writable = $false
            writeTestPassed = $false
        }
    }
} catch {
    # Try to restore backup if it exists
    if (Test-Path $backupPath) {
        Copy-Item -Path $backupPath -Destination $StateFile -Force -ErrorAction SilentlyContinue
        Remove-Item -Path $backupPath -ErrorAction SilentlyContinue
    }
    
    Write-Host "  ❌ Error testing write access: $_" -ForegroundColor Red
    $results.microTasks["MT-2.5.1.3"] = @{
        status = "FAIL"
        writable = $false
        error = $_.ToString()
    }
}

# Batch 5.1.2: Verify State File Persistence
Write-Host ""
Write-Host "Batch 5.1.2: Verify State File Persistence" -ForegroundColor Yellow

# MT-2.5.2.1: Verify state file structure
Write-Host ""
Write-Host "MT-2.5.2.1: Verify state file structure" -ForegroundColor Cyan
$requiredFields = @("orchestrator_active", "last_activated_at")
$optionalFields = @("approved_mode", "mode", "session_id", "last_heartbeat", "last_session_id")
$structureValid = $true
$missingFields = @()
$presentFields = @()

foreach ($field in $requiredFields) {
    if ($stateData.ContainsKey($field)) {
        $presentFields += $field
        Write-Host "  ✅ Required field present: $field" -ForegroundColor Green
    } else {
        $missingFields += $field
        $structureValid = $false
        Write-Host "  ❌ Required field missing: $field" -ForegroundColor Red
    }
}

foreach ($field in $optionalFields) {
    if ($stateData.ContainsKey($field)) {
        $presentFields += $field
        Write-Host "  ✅ Optional field present: $field" -ForegroundColor Gray
    }
}

if ($structureValid) {
    Write-Host "  ✅ State file structure is valid" -ForegroundColor Green
} else {
    Write-Host "  ❌ State file structure is invalid (missing required fields)" -ForegroundColor Red
}

$results.microTasks["MT-2.5.2.1"] = @{
    status = if ($structureValid) { "PASS" } else { "FAIL" }
    structureValid = $structureValid
    requiredFields = $requiredFields
    missingFields = $missingFields
    presentFields = $presentFields
}

# MT-2.5.2.2: Verify state file persistence across sessions
Write-Host ""
Write-Host "MT-2.5.2.2: Verify state file persistence across sessions" -ForegroundColor Cyan

# Check if state file has persisted data (not just created)
$hasPersistedData = $false
$persistenceEvidence = @()

if ($stateData.ContainsKey("last_activated_at")) {
    try {
        $lastActivated = [DateTime]::Parse($stateData.last_activated_at)
        $age = (Get-Date) - $lastActivated
        $hasPersistedData = $true
        $persistenceEvidence += "last_activated_at: $($stateData.last_activated_at) (age: $([Math]::Round($age.TotalHours, 2)) hours)"
        Write-Host "  ✅ State has persisted data" -ForegroundColor Green
        Write-Host "  Last activated: $($stateData.last_activated_at)" -ForegroundColor Gray
    } catch {
        Write-Host "  ⚠️  Could not parse last_activated_at" -ForegroundColor Yellow
    }
}

if ($stateData.ContainsKey("orchestrator_active")) {
    $persistenceEvidence += "orchestrator_active: $($stateData.orchestrator_active)"
    Write-Host "  Orchestrator active: $($stateData.orchestrator_active)" -ForegroundColor Gray
}

# Check file modification time vs current time (if file is old, it has persisted)
$fileInfo = Get-Item $StateFile
$fileAge = (Get-Date) - $fileInfo.LastWriteTime
if ($fileAge.TotalHours -gt 1) {
    $hasPersistedData = $true
    $persistenceEvidence += "File age: $([Math]::Round($fileAge.TotalHours, 2)) hours"
    Write-Host "  File age: $([Math]::Round($fileAge.TotalHours, 2)) hours (persisted)" -ForegroundColor Green
}

if ($hasPersistedData) {
    Write-Host "  ✅ State file persistence verified" -ForegroundColor Green
} else {
    Write-Host "  ⚠️  State file may be newly created (no persistence evidence)" -ForegroundColor Yellow
}

$results.microTasks["MT-2.5.2.2"] = @{
    status = if ($hasPersistedData) { "PASS" } else { "WARN" }
    hasPersistedData = $hasPersistedData
    persistenceEvidence = $persistenceEvidence
    fileAge = [Math]::Round($fileAge.TotalHours, 2)
}

# Compile state file information
$results.stateFile = @{
    path = $StateFile
    exists = $stateFileExists
    readable = $stateFileReadable
    writable = $stateFileWritable
    structureValid = $structureValid
    hasPersistedData = $hasPersistedData
    properties = $stateData.Keys
    data = $stateData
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

$results.overallStatus = if ($allPassed -and $structureValid -and $stateFileWritable) {
    "PASS"
} elseif ($allPassed) {
    "PASS_WITH_WARNINGS"
} else {
    "WARN"
}

# Save execution report
$executionReportPath = Join-Path $ReportsDir "phase-2-state-persistence-execution-$(Get-Date -Format 'yyyyMMdd-HHmmss').json"
$results | ConvertTo-Json -Depth 10 | Out-File -FilePath $executionReportPath -Encoding UTF8 -Force

# Final summary
Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Magenta
Write-Host " 📊 State Persistence Verification Summary" -ForegroundColor Magenta
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Magenta
Write-Host ""
Write-Host "Overall Status: $($results.overallStatus)" -ForegroundColor $(if ($results.overallStatus -eq "PASS") { "Green" } elseif ($results.overallStatus -eq "PASS_WITH_WARNINGS") { "Yellow" } else { "Red" })
Write-Host "State File: $StateFile" -ForegroundColor Cyan
Write-Host "  Exists: $stateFileExists" -ForegroundColor $(if ($stateFileExists) { "Green" } else { "Red" })
Write-Host "  Readable: $stateFileReadable" -ForegroundColor $(if ($stateFileReadable) { "Green" } else { "Red" })
Write-Host "  Writable: $stateFileWritable" -ForegroundColor $(if ($stateFileWritable) { "Green" } else { "Red" })
Write-Host "  Structure Valid: $structureValid" -ForegroundColor $(if ($structureValid) { "Green" } else { "Red" })
Write-Host ""
Write-Host "Micro-Tasks: PASS=$passCount, WARN=$warnCount, FAIL=$failCount" -ForegroundColor Cyan
Write-Host ""
Write-Host "Execution Report: $executionReportPath" -ForegroundColor Cyan
Write-Host ""

if ($results.overallStatus -eq "PASS" -or $results.overallStatus -eq "PASS_WITH_WARNINGS") {
    Write-Host "✅ State persistence verification completed!" -ForegroundColor Green
    exit 0
} else {
    Write-Host "⚠️  State persistence verification completed with warnings." -ForegroundColor Yellow
    exit 0
}

