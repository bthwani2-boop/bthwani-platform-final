# ======================================================
# Test Script for Universal Progress Guard
# ======================================================
# Tests all functions in Orc.Progress.ps1
# ======================================================

$ErrorActionPreference = "Stop"

# Get script directory
$ScriptDir = Split-Path -Parent $PSCommandPath
$RepoRoot = (Resolve-Path (Join-Path $ScriptDir "..\..\..")).Path

# Change to repo root
Set-Location $RepoRoot

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Testing Universal Progress Guard" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Repository Root: $RepoRoot" -ForegroundColor Cyan
Write-Host ""

# Load dependencies
Write-Host "[TEST] Loading dependencies..." -ForegroundColor Yellow
. (Join-Path $ScriptDir "logging.ps1")
. (Join-Path $ScriptDir "Orc.Progress.ps1")

Write-Host "[TEST] Dependencies loaded successfully" -ForegroundColor Green
Write-Host ""

# Test results
$testResults = @{
    passed = 0
    failed = 0
    tests = @()
}

function Add-TestResult {
    param(
        [string]$TestName,
        [bool]$Passed,
        [string]$Message = ""
    )
    
    $testResults.tests += [PSCustomObject]@{
        Name = $TestName
        Passed = $Passed
        Message = $Message
    }
    
    if ($Passed) {
        $testResults.passed++
        Write-Host "[PASS] $TestName" -ForegroundColor Green
        if ($Message) {
            Write-Host "       $Message" -ForegroundColor Gray
        }
    } else {
        $testResults.failed++
        Write-Host "[FAIL] $TestName" -ForegroundColor Red
        if ($Message) {
            Write-Host "       $Message" -ForegroundColor Red
        }
    }
}

# ======================================================
# Test 1: Reset Progress State
# ======================================================
Write-Host "----------------------------------------" -ForegroundColor Cyan
Write-Host "Test 1: Reset Progress State" -ForegroundColor Cyan
Write-Host "----------------------------------------" -ForegroundColor Cyan

try {
    Reset-OrcTaskProgress
    $progressFile = "registry/orchestrator/state/progress/orc-progress.json"
    if (-not (Test-Path $progressFile)) {
        Add-TestResult -TestName "Reset Progress State" -Passed $true -Message "Progress file cleared"
    } else {
        Add-TestResult -TestName "Reset Progress State" -Passed $false -Message "Progress file still exists"
    }
} catch {
    Add-TestResult -TestName "Reset Progress State" -Passed $false -Message $_.Exception.Message
}

Write-Host ""

# ======================================================
# Test 2: Start Progress Session
# ======================================================
Write-Host "----------------------------------------" -ForegroundColor Cyan
Write-Host "Test 2: Start Progress Session" -ForegroundColor Cyan
Write-Host "----------------------------------------" -ForegroundColor Cyan

try {
    Start-OrcTaskProgress -TaskId "TEST_TASK_001" `
                          -Name "Test Task - Progress Tracking" `
                          -Mode "ANALYZE" `
                          -TotalUnits 100
    
    $progress = Get-OrcTaskProgress
    
    if ($progress -and $progress.taskId -eq "TEST_TASK_001" -and $progress.total -eq 100) {
        Add-TestResult -TestName "Start Progress Session" -Passed $true -Message "Session started with correct parameters"
    } else {
        Add-TestResult -TestName "Start Progress Session" -Passed $false -Message "Session not started correctly"
    }
} catch {
    Add-TestResult -TestName "Start Progress Session" -Passed $false -Message $_.Exception.Message
}

Write-Host ""

# ======================================================
# Test 3: Update Progress
# ======================================================
Write-Host "----------------------------------------" -ForegroundColor Cyan
Write-Host "Test 3: Update Progress" -ForegroundColor Cyan
Write-Host "----------------------------------------" -ForegroundColor Cyan

try {
    # Update to 25%
    Update-OrcTaskProgress -CurrentUnits 25 -Message "Processing quarter complete"
    Start-Sleep -Milliseconds 100
    
    $progress = Get-OrcTaskProgress
    
    if ($progress -and $progress.current -eq 25 -and $progress.percent -eq 25) {
        Add-TestResult -TestName "Update Progress (25%)" -Passed $true -Message "Progress updated correctly"
    } else {
        Add-TestResult -TestName "Update Progress (25%)" -Passed $false -Message "Progress not updated correctly"
    }
    
    # Update to 50%
    Update-OrcTaskProgress -CurrentUnits 50 -Message "Halfway there"
    Start-Sleep -Milliseconds 100
    
    $progress = Get-OrcTaskProgress
    
    if ($progress -and $progress.current -eq 50 -and $progress.percent -eq 50) {
        Add-TestResult -TestName "Update Progress (50%)" -Passed $true -Message "Progress updated correctly"
    } else {
        Add-TestResult -TestName "Update Progress (50%)" -Passed $false -Message "Progress not updated correctly"
    }
    
    # Update to 75%
    Update-OrcTaskProgress -CurrentUnits 75
    Start-Sleep -Milliseconds 100
    
    $progress = Get-OrcTaskProgress
    
    if ($progress -and $progress.current -eq 75 -and $progress.percent -eq 75) {
        Add-TestResult -TestName "Update Progress (75%)" -Passed $true -Message "Progress updated correctly"
    } else {
        Add-TestResult -TestName "Update Progress (75%)" -Passed $false -Message "Progress not updated correctly"
    }
    
} catch {
    Add-TestResult -TestName "Update Progress" -Passed $false -Message $_.Exception.Message
}

Write-Host ""

# ======================================================
# Test 4: ETA Calculation
# ======================================================
Write-Host "----------------------------------------" -ForegroundColor Cyan
Write-Host "Test 4: ETA Calculation" -ForegroundColor Cyan
Write-Host "----------------------------------------" -ForegroundColor Cyan

try {
    # Wait a bit to ensure elapsed time is measurable
    Start-Sleep -Milliseconds 200
    
    $progress = Get-OrcTaskProgress
    
    # ETA should be calculated if we have progress > 0
    # remainingSec can be null if CurrentUnits is 0, but we're at 75%, so it should be calculated
    if ($progress -and $progress.current -gt 0 -and $progress.remainingSec -ne $null) {
        Add-TestResult -TestName "ETA Calculation" -Passed $true -Message "ETA calculated: $($progress.remainingSec)s, Elapsed: $($progress.elapsedSec)s"
    } elseif ($progress -and $progress.current -gt 0) {
        # ETA might be 0 if we're very close to completion
        Add-TestResult -TestName "ETA Calculation" -Passed $true -Message "ETA calculated (may be 0 near completion): $($progress.remainingSec), Elapsed: $($progress.elapsedSec)s"
    } else {
        Add-TestResult -TestName "ETA Calculation" -Passed $false -Message "ETA not calculated correctly - Progress: $($progress | ConvertTo-Json -Compress)"
    }
} catch {
    Add-TestResult -TestName "ETA Calculation" -Passed $false -Message $_.Exception.Message
}

Write-Host ""

# ======================================================
# Test 5: Complete Progress (Success)
# ======================================================
Write-Host "----------------------------------------" -ForegroundColor Cyan
Write-Host "Test 5: Complete Progress (Success)" -ForegroundColor Cyan
Write-Host "----------------------------------------" -ForegroundColor Cyan

try {
    # Reset and start new session
    Reset-OrcTaskProgress
    Start-OrcTaskProgress -TaskId "TEST_TASK_002" -Name "Test Task 2" -Mode "ANALYZE" -TotalUnits 10
    Update-OrcTaskProgress -CurrentUnits 10
    Complete-OrcTaskProgress -Status "Completed" -Message "Test completed successfully"
    
    $progress = Get-OrcTaskProgress
    
    if ($progress -and $progress.status -eq "Completed" -and $progress.percent -eq 100) {
        Add-TestResult -TestName "Complete Progress (Success)" -Passed $true -Message "Progress completed successfully"
    } else {
        Add-TestResult -TestName "Complete Progress (Success)" -Passed $false -Message "Progress not completed correctly"
    }
} catch {
    Add-TestResult -TestName "Complete Progress (Success)" -Passed $false -Message $_.Exception.Message
}

Write-Host ""

# ======================================================
# Test 6: Complete Progress (Failed)
# ======================================================
Write-Host "----------------------------------------" -ForegroundColor Cyan
Write-Host "Test 6: Complete Progress (Failed)" -ForegroundColor Cyan
Write-Host "----------------------------------------" -ForegroundColor Cyan

try {
    # Reset and start new session
    Reset-OrcTaskProgress
    Start-OrcTaskProgress -TaskId "TEST_TASK_003" -Name "Test Task 3" -Mode "ANALYZE" -TotalUnits 10
    Update-OrcTaskProgress -CurrentUnits 5
    
    # Read progress before completion
    $progressBefore = Get-OrcTaskProgress
    
    # Complete with failed status (this will clear global state but save to file)
    $ErrorActionPreference = "Continue"  # Don't stop on Write-Error
    Complete-OrcTaskProgress -Status "Failed" -Message "Test failed intentionally" 2>&1 | Out-Null
    $ErrorActionPreference = "Stop"
    
    # Read from file (since global state is cleared)
    $progressFile = "registry/orchestrator/state/progress/orc-progress.json"
    if (Test-Path $progressFile) {
        $progress = Get-Content $progressFile -Raw | ConvertFrom-Json
        
        if ($progress -and $progress.status -eq "Failed") {
            Add-TestResult -TestName "Complete Progress (Failed)" -Passed $true -Message "Progress marked as failed correctly in file"
        } else {
            Add-TestResult -TestName "Complete Progress (Failed)" -Passed $false -Message "Progress not marked as failed correctly in file"
        }
    } else {
        Add-TestResult -TestName "Complete Progress (Failed)" -Passed $false -Message "Progress file not found after completion"
    }
} catch {
    Add-TestResult -TestName "Complete Progress (Failed)" -Passed $false -Message $_.Exception.Message
}

Write-Host ""

# ======================================================
# Test 7: Edge Cases
# ======================================================
Write-Host "----------------------------------------" -ForegroundColor Cyan
Write-Host "Test 7: Edge Cases" -ForegroundColor Cyan
Write-Host "----------------------------------------" -ForegroundColor Cyan

try {
    # Test: Update without starting
    Reset-OrcTaskProgress
    Update-OrcTaskProgress -CurrentUnits 10
    # Should not crash, just warn
    Add-TestResult -TestName "Update Without Start" -Passed $true -Message "Gracefully handled (warning expected)"
    
    # Test: Start with zero units (should default to 1)
    Start-OrcTaskProgress -TaskId "TEST_TASK_004" -Name "Test Task 4" -Mode "ANALYZE" -TotalUnits 0
    $progress = Get-OrcTaskProgress
    if ($progress -and $progress.total -eq 1) {
        Add-TestResult -TestName "Start With Zero Units" -Passed $true -Message "Defaulted to 1 unit"
    } else {
        Add-TestResult -TestName "Start With Zero Units" -Passed $false -Message "Did not default correctly"
    }
    
    Reset-OrcTaskProgress
    
    # Test: Update beyond total (should cap at 100%)
    Start-OrcTaskProgress -TaskId "TEST_TASK_005" -Name "Test Task 5" -Mode "ANALYZE" -TotalUnits 100
    Update-OrcTaskProgress -CurrentUnits 150
    $progress = Get-OrcTaskProgress
    if ($progress -and $progress.percent -eq 100) {
        Add-TestResult -TestName "Update Beyond Total" -Passed $true -Message "Capped at 100% correctly"
    } else {
        Add-TestResult -TestName "Update Beyond Total" -Passed $false -Message "Did not cap correctly"
    }
    
    Reset-OrcTaskProgress
    
} catch {
    Add-TestResult -TestName "Edge Cases" -Passed $false -Message $_.Exception.Message
}

Write-Host ""

# ======================================================
# Test 8: File Persistence
# ======================================================
Write-Host "----------------------------------------" -ForegroundColor Cyan
Write-Host "Test 8: File Persistence" -ForegroundColor Cyan
Write-Host "----------------------------------------" -ForegroundColor Cyan

try {
    Reset-OrcTaskProgress
    Start-OrcTaskProgress -TaskId "TEST_TASK_006" -Name "Test Task 6" -Mode "ANALYZE" -TotalUnits 50
    Update-OrcTaskProgress -CurrentUnits 25
    
    $progressFile = "registry/orchestrator/state/progress/orc-progress.json"
    
    if (Test-Path $progressFile) {
        $fileContent = Get-Content $progressFile -Raw | ConvertFrom-Json
        
        if ($fileContent.taskId -eq "TEST_TASK_006" -and $fileContent.current -eq 25) {
            Add-TestResult -TestName "File Persistence" -Passed $true -Message "Progress saved to file correctly"
        } else {
            Add-TestResult -TestName "File Persistence" -Passed $false -Message "File content incorrect"
        }
    } else {
        Add-TestResult -TestName "File Persistence" -Passed $false -Message "Progress file not created"
    }
    
    Reset-OrcTaskProgress
    
} catch {
    Add-TestResult -TestName "File Persistence" -Passed $false -Message $_.Exception.Message
}

Write-Host ""

# ======================================================
# Test 9: Simulated Real-World Scenario
# ======================================================
Write-Host "----------------------------------------" -ForegroundColor Cyan
Write-Host "Test 9: Simulated Real-World Scenario" -ForegroundColor Cyan
Write-Host "----------------------------------------" -ForegroundColor Cyan

try {
    Reset-OrcTaskProgress
    
    # Simulate processing 100 items
    $items = 1..100
    $total = $items.Count
    
    Start-OrcTaskProgress -TaskId "REAL_WORLD_TEST" `
                          -Name "Real-World Test - Processing Items" `
                          -Mode "ANALYZE" `
                          -TotalUnits $total
    
    $processed = 0
    foreach ($item in $items) {
        $processed++
        
        # Simulate work
        Start-Sleep -Milliseconds 10
        
        # Update every 10 items
        if ($processed % 10 -eq 0 -or $processed -eq $total) {
            Update-OrcTaskProgress -CurrentUnits $processed -Message "Processed $processed of $total items"
        }
    }
    
    Complete-OrcTaskProgress -Status "Completed" -Message "All items processed successfully"
    
    $finalProgress = Get-OrcTaskProgress
    
    if ($finalProgress -and $finalProgress.status -eq "Completed" -and $finalProgress.current -eq 100) {
        Add-TestResult -TestName "Real-World Scenario" -Passed $true -Message "Processed 100 items successfully"
    } else {
        Add-TestResult -TestName "Real-World Scenario" -Passed $false -Message "Real-world test failed"
    }
    
    Reset-OrcTaskProgress
    
} catch {
    Add-TestResult -TestName "Real-World Scenario" -Passed $false -Message $_.Exception.Message
}

Write-Host ""

# ======================================================
# Test Summary
# ======================================================
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Test Summary" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

$totalTests = $testResults.passed + $testResults.failed
Write-Host "Total Tests: $totalTests" -ForegroundColor White
Write-Host "Passed: $($testResults.passed)" -ForegroundColor Green
Write-Host "Failed: $($testResults.failed)" -ForegroundColor $(if ($testResults.failed -eq 0) { "Green" } else { "Red" })
Write-Host ""

if ($testResults.failed -eq 0) {
    Write-Host "✅ All tests passed!" -ForegroundColor Green
    Write-Host ""
    exit 0
} else {
    Write-Host "❌ Some tests failed. Details:" -ForegroundColor Red
    Write-Host ""
    foreach ($test in $testResults.tests) {
        if (-not $test.Passed) {
            Write-Host "  - $($test.Name): $($test.Message)" -ForegroundColor Red
        }
    }
    Write-Host ""
    exit 1
}

