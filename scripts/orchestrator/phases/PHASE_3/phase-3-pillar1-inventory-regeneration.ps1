#!/usr/bin/env pwsh
<#
    phase-3-pillar1-inventory-regeneration.ps1
    PHASE_3 Pillar 1: Inventory Regeneration (if needed)
    
    Purpose: Regenerate inventory if accuracy < 100% and generate TXT inventory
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

$ReportsDir = Join-Path $RepoRoot "registry" "orchestrator" "reports"
$InventoryFile = Join-Path $RepoRoot "registry" "FILE_INVENTORY_COMPLETE.json"
$InventoryTxtFile = Join-Path $RepoRoot "registry" "FILE_INVENTORY_COMPLETE.txt"
$InventoryScript = Join-Path $RepoRoot "scripts" "generate-complete-file-inventory.ps1"

Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Magenta
Write-Host " 🔄 PHASE_3 Pillar 1: Inventory Regeneration - APPLY MODE" -ForegroundColor Magenta
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Magenta
Write-Host ""

$execution = @{
    phase = "PHASE_3_SSOT_INVENTORY_BOOTSTRAP"
    pillar = "Pillar_1_Inventory_Regeneration"
    executedAt = (Get-Date).ToString("o")
    microTasks = @{}
    summary = @{
        regenerationNeeded = $false
        regenerationExecuted = $false
        txtInventoryGenerated = $false
        threeWayComparison = @{
            gitCount = 0
            jsonCount = 0
            txtCount = 0
            match = $false
        }
    }
    overallStatus = "UNKNOWN"
}

# Check if regeneration is needed
Write-Host "Checking if inventory regeneration is needed..." -ForegroundColor Yellow
Write-Host "───────────────────────────────────────────────────────────────────────────────" -ForegroundColor Gray

# Get latest accuracy report
$accuracyReports = Get-ChildItem -Path $ReportsDir -Filter "phase-3-pillar1-execution-*.json" -ErrorAction SilentlyContinue | Sort-Object LastWriteTime -Descending
if ($accuracyReports) {
    try {
        $accuracyData = Get-Content $accuracyReports[0].FullName -Raw | ConvertFrom-Json -AsHashtable
        $currentAccuracy = if ($accuracyData.summary.accuracyPercentage) { $accuracyData.summary.accuracyPercentage } else { 0 }
        
        if ($currentAccuracy -lt 100) {
            $execution.summary.regenerationNeeded = $true
            Write-Host "  ⚠️  Current accuracy: $currentAccuracy% (Target: 100%)" -ForegroundColor Yellow
            Write-Host "  ✅ Regeneration needed" -ForegroundColor Green
        } else {
            Write-Host "  ✅ Current accuracy: 100% - No regeneration needed" -ForegroundColor Green
        }
    } catch {
        Write-Host "  ⚠️  Could not read accuracy report, assuming regeneration needed" -ForegroundColor Yellow
        $execution.summary.regenerationNeeded = $true
    }
} else {
    Write-Host "  ⚠️  No accuracy report found, assuming regeneration needed" -ForegroundColor Yellow
    $execution.summary.regenerationNeeded = $true
}

# MT-3.1.4.1: Execute inventory generation script
Write-Host ""
Write-Host "MT-3.1.4.1: Execute inventory generation script" -ForegroundColor Cyan
if ($execution.summary.regenerationNeeded) {
    if (Test-Path $InventoryScript) {
        try {
            Write-Host "  Executing: $InventoryScript" -ForegroundColor Gray
            Push-Location $RepoRoot
            $scriptOutput = & pwsh -NoProfile -ExecutionPolicy Bypass -File $InventoryScript 2>&1
            $scriptSuccess = $LASTEXITCODE -eq 0
            
            $execution.microTasks["MT-3.1.4.1"] = @{
                status = if ($scriptSuccess) { "PASS" } else { "FAIL" }
                result = @{
                    scriptExecuted = $true
                    scriptPath = $InventoryScript
                    exitCode = $LASTEXITCODE
                    output = $scriptOutput | Select-Object -First 20
                }
            }
            $execution.summary.regenerationExecuted = $scriptSuccess
            
            if ($scriptSuccess) {
                Write-Host "  ✅ Inventory regeneration completed successfully" -ForegroundColor Green
            } else {
                Write-Host "  ❌ Inventory regeneration failed (Exit code: $LASTEXITCODE)" -ForegroundColor Red
            }
            Pop-Location
        } catch {
            $execution.microTasks["MT-3.1.4.1"] = @{
                status = "FAIL"
                result = @{
                    error = $_.Exception.Message
                }
            }
            Write-Host "  ❌ Error executing inventory script: $($_.Exception.Message)" -ForegroundColor Red
            Pop-Location
        }
    } else {
        Write-Host "  ⚠️  Inventory generation script not found: $InventoryScript" -ForegroundColor Yellow
        Write-Host "  ℹ️  Skipping regeneration (script missing)" -ForegroundColor Gray
        $execution.microTasks["MT-3.1.4.1"] = @{
            status = "SKIP"
            result = @{ reason = "Script not found" }
        }
    }
} else {
    Write-Host "  ℹ️  Regeneration not needed (accuracy = 100%)" -ForegroundColor Gray
    $execution.microTasks["MT-3.1.4.1"] = @{
        status = "SKIP"
        result = @{ reason = "Regeneration not needed" }
    }
}

# MT-3.1.4.2: Verify regenerated inventory accuracy
Write-Host ""
Write-Host "MT-3.1.4.2: Verify regenerated inventory accuracy" -ForegroundColor Cyan
if ($execution.summary.regenerationExecuted -or -not $execution.summary.regenerationNeeded) {
    try {
        Push-Location $RepoRoot
        $gitFileCount = (git ls-files 2>&1 | Measure-Object -Line).Lines
        
        if (Test-Path $InventoryFile) {
            $inventoryContent = Get-Content $InventoryFile -Raw
            $inventoryData = $inventoryContent | ConvertFrom-Json -AsHashtable
            
            $inventoryFileCount = 0
            if ($inventoryData.ContainsKey("files") -and $inventoryData.files -is [Array]) {
                $inventoryFileCount = $inventoryData.files.Count
            } elseif ($inventoryData.ContainsKey("statistics") -and $inventoryData.statistics -is [Hashtable]) {
                if ($inventoryData.statistics.ContainsKey("totalFiles")) {
                    $inventoryFileCount = $inventoryData.statistics.totalFiles
                }
            }
            
            $difference = [Math]::Abs($gitFileCount - $inventoryFileCount)
            $accuracy = if ($gitFileCount -gt 0) {
                (1 - ($difference / $gitFileCount)) * 100
            } else {
                0
            }
            
            $execution.microTasks["MT-3.1.4.2"] = @{
                status = if ($difference -eq 0) { "PASS" } else { "WARN" }
                result = @{
                    gitCount = $gitFileCount
                    inventoryCount = $inventoryFileCount
                    difference = $difference
                    accuracyPercentage = [Math]::Round($accuracy, 2)
                }
            }
            
            if ($difference -eq 0) {
                Write-Host "  ✅ Inventory accuracy: 100% (Perfect match)" -ForegroundColor Green
            } else {
                Write-Host "  ⚠️  Inventory accuracy: $([Math]::Round($accuracy, 2))% (Difference: $difference)" -ForegroundColor Yellow
            }
            Write-Host "    - Git count: $gitFileCount" -ForegroundColor Gray
            Write-Host "    - Inventory count: $inventoryFileCount" -ForegroundColor Gray
        } else {
            $execution.microTasks["MT-3.1.4.2"] = @{
                status = "FAIL"
                result = @{ error = "Inventory file not found after regeneration" }
            }
            Write-Host "  ❌ Inventory file not found" -ForegroundColor Red
        }
        Pop-Location
    } catch {
        $execution.microTasks["MT-3.1.4.2"] = @{
            status = "FAIL"
            result = @{ error = $_.Exception.Message }
        }
        Write-Host "  ❌ Error verifying accuracy: $($_.Exception.Message)" -ForegroundColor Red
    }
} else {
    $execution.microTasks["MT-3.1.4.2"] = @{
        status = "SKIP"
        result = @{ reason = "Regeneration not executed" }
    }
}

# MT-3.1.5.1: Generate TXT inventory file
Write-Host ""
Write-Host "MT-3.1.5.1: Generate TXT inventory file" -ForegroundColor Cyan
if (Test-Path $InventoryFile) {
    try {
        $inventoryContent = Get-Content $InventoryFile -Raw
        $inventoryData = $inventoryContent | ConvertFrom-Json -AsHashtable
        
        $txtLines = @()
        if ($inventoryData.ContainsKey("files") -and $inventoryData.files -is [Array]) {
            foreach ($file in $inventoryData.files) {
                $filePath = if ($file -is [Hashtable] -and $file.ContainsKey("path")) {
                    $file.path
                } elseif ($file -is [String]) {
                    $file
                } else {
                    $null
                }
                
                if ($filePath) {
                    $txtLines += $filePath
                }
            }
        }
        
        $txtLines | Out-File -FilePath $InventoryTxtFile -Encoding UTF8 -Force
        
        $execution.microTasks["MT-3.1.5.1"] = @{
            status = "PASS"
            result = @{
                txtFileGenerated = $true
                txtFilePath = $InventoryTxtFile
                lineCount = $txtLines.Count
            }
        }
        $execution.summary.txtInventoryGenerated = $true
        
        Write-Host "  ✅ TXT inventory generated: $InventoryTxtFile" -ForegroundColor Green
        Write-Host "    - Line count: $($txtLines.Count)" -ForegroundColor Gray
    } catch {
        $execution.microTasks["MT-3.1.5.1"] = @{
            status = "FAIL"
            result = @{ error = $_.Exception.Message }
        }
        Write-Host "  ❌ Error generating TXT inventory: $($_.Exception.Message)" -ForegroundColor Red
    }
} else {
    $execution.microTasks["MT-3.1.5.1"] = @{
        status = "FAIL"
        result = @{ error = "Inventory JSON file not found" }
    }
    Write-Host "  ❌ Inventory JSON file not found" -ForegroundColor Red
}

# MT-3.1.5.2: Compare TXT inventory vs JSON inventory vs Git
Write-Host ""
Write-Host "MT-3.1.5.2: Compare TXT inventory vs JSON inventory vs Git" -ForegroundColor Cyan
if ($execution.summary.txtInventoryGenerated) {
    try {
        Push-Location $RepoRoot
        $gitFileCount = (git ls-files 2>&1 | Measure-Object -Line).Lines
        
        $jsonFileCount = 0
        if (Test-Path $InventoryFile) {
            $inventoryContent = Get-Content $InventoryFile -Raw
            $inventoryData = $inventoryContent | ConvertFrom-Json -AsHashtable
            if ($inventoryData.ContainsKey("files") -and $inventoryData.files -is [Array]) {
                $jsonFileCount = $inventoryData.files.Count
            }
        }
        
        $txtFileCount = 0
        if (Test-Path $InventoryTxtFile) {
            $txtFileCount = (Get-Content $InventoryTxtFile | Measure-Object -Line).Lines
        }
        
        $allMatch = ($gitFileCount -eq $jsonFileCount) -and ($jsonFileCount -eq $txtFileCount)
        
        $execution.microTasks["MT-3.1.5.2"] = @{
            status = if ($allMatch) { "PASS" } else { "WARN" }
            result = @{
                gitCount = $gitFileCount
                jsonCount = $jsonFileCount
                txtCount = $txtFileCount
                allMatch = $allMatch
            }
        }
        $execution.summary.threeWayComparison.gitCount = $gitFileCount
        $execution.summary.threeWayComparison.jsonCount = $jsonFileCount
        $execution.summary.threeWayComparison.txtCount = $txtFileCount
        $execution.summary.threeWayComparison.match = $allMatch
        
        if ($allMatch) {
            Write-Host "  ✅ Three-way comparison: 100% match" -ForegroundColor Green
        } else {
            Write-Host "  ⚠️  Three-way comparison: Mismatch detected" -ForegroundColor Yellow
        }
        Write-Host "    - Git count: $gitFileCount" -ForegroundColor Gray
        Write-Host "    - JSON count: $jsonFileCount" -ForegroundColor Gray
        Write-Host "    - TXT count: $txtFileCount" -ForegroundColor Gray
        Pop-Location
    } catch {
        $execution.microTasks["MT-3.1.5.2"] = @{
            status = "FAIL"
            result = @{ error = $_.Exception.Message }
        }
        Write-Host "  ❌ Error comparing inventories: $($_.Exception.Message)" -ForegroundColor Red
    }
} else {
    $execution.microTasks["MT-3.1.5.2"] = @{
        status = "SKIP"
        result = @{ reason = "TXT inventory not generated" }
    }
}

# Calculate overall status
$passCount = ($execution.microTasks.Values | Where-Object { $_.status -eq "PASS" }).Count
$warnCount = ($execution.microTasks.Values | Where-Object { $_.status -eq "WARN" }).Count
$failCount = ($execution.microTasks.Values | Where-Object { $_.status -eq "FAIL" }).Count
$skipCount = ($execution.microTasks.Values | Where-Object { $_.status -eq "SKIP" }).Count

$execution.overallStatus = if ($failCount -gt 0) {
    "FAIL"
} elseif ($warnCount -gt 0) {
    "PASS_WITH_WARNINGS"
} elseif ($passCount -gt 0) {
    "PASS"
} else {
    "UNKNOWN"
}

# Save execution report
$executionReportPath = Join-Path $ReportsDir "phase-3-pillar1-regeneration-$(Get-Date -Format 'yyyyMMdd-HHmmss').json"
$execution | ConvertTo-Json -Depth 10 | Out-File -FilePath $executionReportPath -Encoding UTF8 -Force

# Final summary
Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Magenta
Write-Host " 📊 Inventory Regeneration Summary" -ForegroundColor Magenta
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Magenta
Write-Host ""
Write-Host "Overall Status: $($execution.overallStatus)" -ForegroundColor $(if ($execution.overallStatus -eq "PASS") { "Green" } elseif ($execution.overallStatus -eq "PASS_WITH_WARNINGS") { "Yellow" } else { "Red" })
Write-Host ""
Write-Host "Summary:" -ForegroundColor Cyan
Write-Host "  - Regeneration needed: $($execution.summary.regenerationNeeded)" -ForegroundColor Gray
Write-Host "  - Regeneration executed: $($execution.summary.regenerationExecuted)" -ForegroundColor Gray
Write-Host "  - TXT inventory generated: $($execution.summary.txtInventoryGenerated)" -ForegroundColor Gray
Write-Host "  - Three-way match: $($execution.summary.threeWayComparison.match)" -ForegroundColor Gray
Write-Host "    - Git: $($execution.summary.threeWayComparison.gitCount)" -ForegroundColor Gray
Write-Host "    - JSON: $($execution.summary.threeWayComparison.jsonCount)" -ForegroundColor Gray
Write-Host "    - TXT: $($execution.summary.threeWayComparison.txtCount)" -ForegroundColor Gray
Write-Host ""
Write-Host "Micro-Tasks: PASS=$passCount, WARN=$warnCount, FAIL=$failCount, SKIP=$skipCount" -ForegroundColor Cyan
Write-Host ""
Write-Host "Execution Report: $executionReportPath" -ForegroundColor Cyan
Write-Host ""

if ($execution.overallStatus -eq "PASS" -or $execution.overallStatus -eq "PASS_WITH_WARNINGS") {
    Write-Host "✅ Inventory regeneration completed!" -ForegroundColor Green
    exit 0
} else {
    Write-Host "❌ Inventory regeneration failed. Please review the report." -ForegroundColor Red
    exit 1
}

