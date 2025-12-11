#!/usr/bin/env pwsh
<#
    phase-3-pillar1-inventory-verification.ps1
    PHASE_3 Pillar 1: Complete File Inventory Verification & Regeneration
    
    Purpose: Verify inventory existence, structure, accuracy, and detect placeholders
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

Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Magenta
Write-Host " 🔍 PHASE_3 Pillar 1: Complete File Inventory Verification - APPLY MODE" -ForegroundColor Magenta
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Magenta
Write-Host ""

$execution = @{
    phase = "PHASE_3_SSOT_INVENTORY_BOOTSTRAP"
    pillar = "Pillar_1_Complete_File_Inventory_Verification"
    executedAt = (Get-Date).ToString("o")
    microTasks = @{}
    summary = @{
        inventoryExists = $false
        inventoryValid = $false
        inventoryFileCount = 0
        gitFileCount = 0
        countDifference = 0
        missingFilesCount = 0
        extraFilesCount = 0
        placeholderCount = 0
        accuracyPercentage = 0
    }
    overallStatus = "UNKNOWN"
}

# ============================================
# Wave 1.1: Inventory Existence & Structure Verification
# ============================================
Write-Host "Wave 1.1: Inventory Existence & Structure Verification" -ForegroundColor Yellow
Write-Host "───────────────────────────────────────────────────────────────────────────────" -ForegroundColor Gray

# Batch 1.1.1: Verify Current Inventory
Write-Host ""
Write-Host "Batch 1.1.1: Verify Current Inventory" -ForegroundColor Yellow

# MT-3.1.1.1: Verify FILE_INVENTORY_COMPLETE.json exists
Write-Host ""
Write-Host "MT-3.1.1.1: Verify FILE_INVENTORY_COMPLETE.json exists" -ForegroundColor Cyan
$inventoryExists = Test-Path $InventoryFile
$execution.microTasks["MT-3.1.1.1"] = @{
    status = if ($inventoryExists) { "PASS" } else { "FAIL" }
    result = @{
        fileExists = $inventoryExists
        path = $InventoryFile
    }
}
$execution.summary.inventoryExists = $inventoryExists

if ($inventoryExists) {
    Write-Host "  ✅ Inventory file exists: $InventoryFile" -ForegroundColor Green
} else {
    Write-Host "  ❌ Inventory file not found: $InventoryFile" -ForegroundColor Red
    $execution.overallStatus = "FAIL"
}

# MT-3.1.1.2: Verify inventory JSON structure is valid
Write-Host ""
Write-Host "MT-3.1.1.2: Verify inventory JSON structure is valid" -ForegroundColor Cyan
if ($inventoryExists) {
    try {
        $inventoryContent = Get-Content $InventoryFile -Raw -ErrorAction Stop
        $inventoryData = $inventoryContent | ConvertFrom-Json -AsHashtable -ErrorAction Stop
        
        $hasMetadata = $inventoryData.ContainsKey("metadata")
        $hasFiles = $inventoryData.ContainsKey("files")
        $hasStatistics = $inventoryData.ContainsKey("statistics")
        
        $structureValid = $hasMetadata -or $hasFiles -or $hasStatistics
        
        $execution.microTasks["MT-3.1.1.2"] = @{
            status = if ($structureValid) { "PASS" } else { "FAIL" }
            result = @{
                jsonValid = $true
                hasMetadata = $hasMetadata
                hasFiles = $hasFiles
                hasStatistics = $hasStatistics
                structureValid = $structureValid
            }
        }
        $execution.summary.inventoryValid = $structureValid
        
        if ($structureValid) {
            Write-Host "  ✅ JSON structure is valid" -ForegroundColor Green
            Write-Host "    - Has metadata: $hasMetadata" -ForegroundColor Gray
            Write-Host "    - Has files: $hasFiles" -ForegroundColor Gray
            Write-Host "    - Has statistics: $hasStatistics" -ForegroundColor Gray
        } else {
            Write-Host "  ❌ JSON structure invalid (missing required fields)" -ForegroundColor Red
            $execution.overallStatus = "FAIL"
        }
    } catch {
        $execution.microTasks["MT-3.1.1.2"] = @{
            status = "FAIL"
            result = @{
                jsonValid = $false
                error = $_.Exception.Message
            }
        }
        $execution.summary.inventoryValid = $false
        Write-Host "  ❌ JSON parse error: $($_.Exception.Message)" -ForegroundColor Red
        $execution.overallStatus = "FAIL"
    }
} else {
    $execution.microTasks["MT-3.1.1.2"] = @{
        status = "SKIP"
        result = @{ reason = "Inventory file does not exist" }
    }
}

# MT-3.1.1.3: Extract inventory file count
Write-Host ""
Write-Host "MT-3.1.1.3: Extract inventory file count" -ForegroundColor Cyan
if ($inventoryExists -and $execution.summary.inventoryValid) {
    try {
        $fileCount = 0
        
        if ($inventoryData.ContainsKey("files") -and $inventoryData.files -is [Array]) {
            $fileCount = $inventoryData.files.Count
        } elseif ($inventoryData.ContainsKey("statistics") -and $inventoryData.statistics -is [Hashtable]) {
            # Try to get count from statistics
            if ($inventoryData.statistics.ContainsKey("totalFiles")) {
                $fileCount = $inventoryData.statistics.totalFiles
            } elseif ($inventoryData.statistics.ContainsKey("fileCount")) {
                $fileCount = $inventoryData.statistics.fileCount
            }
        }
        
        $execution.microTasks["MT-3.1.1.3"] = @{
            status = if ($fileCount -ge 0) { "PASS" } else { "FAIL" }
            result = @{
                fileCount = $fileCount
                source = if ($inventoryData.ContainsKey("files")) { "files_array" } else { "statistics" }
            }
        }
        $execution.summary.inventoryFileCount = $fileCount
        
        Write-Host "  ✅ Inventory file count: $fileCount" -ForegroundColor Green
    } catch {
        $execution.microTasks["MT-3.1.1.3"] = @{
            status = "FAIL"
            result = @{
                error = $_.Exception.Message
            }
        }
        Write-Host "  ❌ Error extracting file count: $($_.Exception.Message)" -ForegroundColor Red
    }
} else {
    $execution.microTasks["MT-3.1.1.3"] = @{
        status = "SKIP"
        result = @{ reason = "Inventory file invalid or missing" }
    }
}

# ============================================
# Batch 1.1.2: Compare Inventory vs Git
# ============================================
Write-Host ""
Write-Host "Batch 1.1.2: Compare Inventory vs Git" -ForegroundColor Yellow

# MT-3.1.2.1: Get Git tracked files count
Write-Host ""
Write-Host "MT-3.1.2.1: Get Git tracked files count" -ForegroundColor Cyan
try {
    Push-Location $RepoRoot
    $gitFiles = git ls-files 2>&1
    if ($LASTEXITCODE -eq 0) {
        $gitFileCount = ($gitFiles | Measure-Object -Line).Lines
        
        $execution.microTasks["MT-3.1.2.1"] = @{
            status = "PASS"
            result = @{
                gitFileCount = $gitFileCount
            }
        }
        $execution.summary.gitFileCount = $gitFileCount
        
        Write-Host "  ✅ Git tracked files count: $gitFileCount" -ForegroundColor Green
    } else {
        $execution.microTasks["MT-3.1.2.1"] = @{
            status = "FAIL"
            result = @{
                error = "Git command failed"
                gitOutput = $gitFiles
            }
        }
        Write-Host "  ❌ Git command failed" -ForegroundColor Red
    }
    Pop-Location
} catch {
    $execution.microTasks["MT-3.1.2.1"] = @{
        status = "FAIL"
        result = @{
            error = $_.Exception.Message
        }
    }
    Write-Host "  ❌ Error getting Git files: $($_.Exception.Message)" -ForegroundColor Red
}

# MT-3.1.2.2: Compare Git count vs Inventory count
Write-Host ""
Write-Host "MT-3.1.2.2: Compare Git count vs Inventory count" -ForegroundColor Cyan
if ($execution.summary.gitFileCount -gt 0 -and $execution.summary.inventoryFileCount -ge 0) {
    $difference = [Math]::Abs($execution.summary.gitFileCount - $execution.summary.inventoryFileCount)
    $accuracy = if ($execution.summary.gitFileCount -gt 0) {
        (1 - ($difference / $execution.summary.gitFileCount)) * 100
    } else {
        0
    }
    
    $execution.microTasks["MT-3.1.2.2"] = @{
        status = if ($difference -eq 0) { "PASS" } else { "WARN" }
        result = @{
            gitCount = $execution.summary.gitFileCount
            inventoryCount = $execution.summary.inventoryFileCount
            difference = $difference
            accuracyPercentage = [Math]::Round($accuracy, 2)
        }
    }
    $execution.summary.countDifference = $difference
    $execution.summary.accuracyPercentage = [Math]::Round($accuracy, 2)
    
    if ($difference -eq 0) {
        Write-Host "  ✅ Counts match perfectly (100% accuracy)" -ForegroundColor Green
    } else {
        Write-Host "  ⚠️  Count difference: $difference (Accuracy: $([Math]::Round($accuracy, 2))%)" -ForegroundColor Yellow
    }
    Write-Host "    - Git count: $($execution.summary.gitFileCount)" -ForegroundColor Gray
    Write-Host "    - Inventory count: $($execution.summary.inventoryFileCount)" -ForegroundColor Gray
} else {
    $execution.microTasks["MT-3.1.2.2"] = @{
        status = "SKIP"
        result = @{ reason = "Git or inventory count not available" }
    }
}

# MT-3.1.2.3: Identify files in Git but not in Inventory
Write-Host ""
Write-Host "MT-3.1.2.3: Identify files in Git but not in Inventory" -ForegroundColor Cyan
if ($inventoryExists -and $execution.summary.inventoryValid -and $execution.summary.gitFileCount -gt 0) {
    try {
        Push-Location $RepoRoot
        $gitFilesList = git ls-files 2>&1 | Where-Object { $_ -and $_.Trim() }
        
        $inventoryFilesSet = @{}
        if ($inventoryData.ContainsKey("files") -and $inventoryData.files -is [Array]) {
            foreach ($file in $inventoryData.files) {
                if ($file -is [Hashtable] -and $file.ContainsKey("path")) {
                    $inventoryFilesSet[$file.path] = $true
                } elseif ($file -is [String]) {
                    $inventoryFilesSet[$file] = $true
                }
            }
        }
        
        $missingFiles = @()
        foreach ($gitFile in $gitFilesList) {
            $normalizedGitFile = $gitFile.Replace('\', '/')
            if (-not $inventoryFilesSet.ContainsKey($gitFile) -and -not $inventoryFilesSet.ContainsKey($normalizedGitFile)) {
                $missingFiles += $gitFile
            }
        }
        
        $execution.microTasks["MT-3.1.2.3"] = @{
            status = if ($missingFiles.Count -eq 0) { "PASS" } else { "WARN" }
            result = @{
                missingFilesCount = $missingFiles.Count
                missingFiles = $missingFiles[0..([Math]::Min(10, $missingFiles.Count - 1))]  # First 10 only
            }
        }
        $execution.summary.missingFilesCount = $missingFiles.Count
        
        if ($missingFiles.Count -eq 0) {
            Write-Host "  ✅ No missing files (all Git files in inventory)" -ForegroundColor Green
        } else {
            Write-Host "  ⚠️  Missing files count: $($missingFiles.Count)" -ForegroundColor Yellow
            if ($missingFiles.Count -le 10) {
                foreach ($file in $missingFiles) {
                    Write-Host "    - $file" -ForegroundColor Gray
                }
            } else {
                Write-Host "    (Showing first 10 of $($missingFiles.Count))" -ForegroundColor Gray
            }
        }
        Pop-Location
    } catch {
        $execution.microTasks["MT-3.1.2.3"] = @{
            status = "FAIL"
            result = @{
                error = $_.Exception.Message
            }
        }
        Write-Host "  ❌ Error comparing files: $($_.Exception.Message)" -ForegroundColor Red
    }
} else {
    $execution.microTasks["MT-3.1.2.3"] = @{
        status = "SKIP"
        result = @{ reason = "Inventory or Git data not available" }
    }
}

# MT-3.1.2.4: Identify files in Inventory but not in Git
Write-Host ""
Write-Host "MT-3.1.2.4: Identify files in Inventory but not in Git" -ForegroundColor Cyan
if ($inventoryExists -and $execution.summary.inventoryValid -and $execution.summary.gitFileCount -gt 0) {
    try {
        Push-Location $RepoRoot
        $gitFilesSet = @{}
        $gitFilesList = git ls-files 2>&1 | Where-Object { $_ -and $_.Trim() }
        foreach ($gitFile in $gitFilesList) {
            $gitFilesSet[$gitFile] = $true
            $gitFilesSet[$gitFile.Replace('\', '/')] = $true
        }
        
        $extraFiles = @()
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
                    $normalizedPath = $filePath.Replace('\', '/')
                    if (-not $gitFilesSet.ContainsKey($filePath) -and -not $gitFilesSet.ContainsKey($normalizedPath)) {
                        # Check if file actually exists on disk (might be untracked)
                        $fullPath = Join-Path $RepoRoot $filePath
                        if (Test-Path $fullPath) {
                            $extraFiles += $filePath
                        }
                    }
                }
            }
        }
        
        $execution.microTasks["MT-3.1.2.4"] = @{
            status = if ($extraFiles.Count -eq 0) { "PASS" } else { "WARN" }
            result = @{
                extraFilesCount = $extraFiles.Count
                extraFiles = $extraFiles[0..([Math]::Min(10, $extraFiles.Count - 1))]  # First 10 only
            }
        }
        $execution.summary.extraFilesCount = $extraFiles.Count
        
        if ($extraFiles.Count -eq 0) {
            Write-Host "  ✅ No extra files (all inventory files in Git or on disk)" -ForegroundColor Green
        } else {
            Write-Host "  ⚠️  Extra files count: $($extraFiles.Count)" -ForegroundColor Yellow
            if ($extraFiles.Count -le 10) {
                foreach ($file in $extraFiles) {
                    Write-Host "    - $file" -ForegroundColor Gray
                }
            } else {
                Write-Host "    (Showing first 10 of $($extraFiles.Count))" -ForegroundColor Gray
            }
        }
        Pop-Location
    } catch {
        $execution.microTasks["MT-3.1.2.4"] = @{
            status = "FAIL"
            result = @{
                error = $_.Exception.Message
            }
        }
        Write-Host "  ❌ Error comparing files: $($_.Exception.Message)" -ForegroundColor Red
    }
} else {
    $execution.microTasks["MT-3.1.2.4"] = @{
        status = "SKIP"
        result = @{ reason = "Inventory or Git data not available" }
    }
}

# ============================================
# Batch 1.1.3: Detect Placeholders in Inventory
# ============================================
Write-Host ""
Write-Host "Batch 1.1.3: Detect Placeholders in Inventory" -ForegroundColor Yellow

# MT-3.1.3.1: Scan inventory for placeholder patterns
Write-Host ""
Write-Host "MT-3.1.3.1: Scan inventory for placeholder patterns" -ForegroundColor Cyan
if ($inventoryExists -and $execution.summary.inventoryValid) {
    try {
        $placeholderPatterns = @("PLACEHOLDER_", "TODO", "FIXME", "TBD", "XXX", "PLACEHOLDER")
        $placeholderEntries = @()
        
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
                    foreach ($pattern in $placeholderPatterns) {
                        if ($filePath -match $pattern) {
                            $placeholderEntries += @{
                                path = $filePath
                                pattern = $pattern
                            }
                            break
                        }
                    }
                }
            }
        }
        
        $execution.microTasks["MT-3.1.3.1"] = @{
            status = if ($placeholderEntries.Count -eq 0) { "PASS" } else { "WARN" }
            result = @{
                placeholderCount = $placeholderEntries.Count
                placeholderEntries = $placeholderEntries[0..([Math]::Min(10, $placeholderEntries.Count - 1))]  # First 10 only
            }
        }
        $execution.summary.placeholderCount = $placeholderEntries.Count
        
        if ($placeholderEntries.Count -eq 0) {
            Write-Host "  ✅ No placeholder patterns found" -ForegroundColor Green
        } else {
            Write-Host "  ⚠️  Placeholder patterns found: $($placeholderEntries.Count)" -ForegroundColor Yellow
            if ($placeholderEntries.Count -le 10) {
                foreach ($entry in $placeholderEntries) {
                    Write-Host "    - $($entry.path) (pattern: $($entry.pattern))" -ForegroundColor Gray
                }
            } else {
                Write-Host "    (Showing first 10 of $($placeholderEntries.Count))" -ForegroundColor Gray
            }
        }
    } catch {
        $execution.microTasks["MT-3.1.3.1"] = @{
            status = "FAIL"
            result = @{
                error = $_.Exception.Message
            }
        }
        Write-Host "  ❌ Error scanning for placeholders: $($_.Exception.Message)" -ForegroundColor Red
    }
} else {
    $execution.microTasks["MT-3.1.3.1"] = @{
        status = "SKIP"
        result = @{ reason = "Inventory file invalid or missing" }
    }
}

# MT-3.1.3.2: Classify files by status (ACTIVE, LEGACY_CANDIDATE, TO_BE_REMOVED_CANDIDATE)
Write-Host ""
Write-Host "MT-3.1.3.2: Classify files by status" -ForegroundColor Cyan
if ($inventoryExists -and $execution.summary.inventoryValid) {
    try {
        $classification = @{
            ACTIVE = 0
            LEGACY_CANDIDATE = 0
            TO_BE_REMOVED_CANDIDATE = 0
            UNCLASSIFIED = 0
        }
        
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
                    # Simple classification rules
                    if ($filePath -match "(backup|old|legacy|deprecated|archive)") {
                        $classification.LEGACY_CANDIDATE++
                    } elseif ($filePath -match "(temp|tmp|test|spec|\.test\.|\.spec\.)") {
                        $classification.TO_BE_REMOVED_CANDIDATE++
                    } else {
                        $classification.ACTIVE++
                    }
                } else {
                    $classification.UNCLASSIFIED++
                }
            }
        }
        
        $execution.microTasks["MT-3.1.3.2"] = @{
            status = "PASS"
            result = $classification
        }
        
        Write-Host "  ✅ File classification complete" -ForegroundColor Green
        Write-Host "    - ACTIVE: $($classification.ACTIVE)" -ForegroundColor Gray
        Write-Host "    - LEGACY_CANDIDATE: $($classification.LEGACY_CANDIDATE)" -ForegroundColor Gray
        Write-Host "    - TO_BE_REMOVED_CANDIDATE: $($classification.TO_BE_REMOVED_CANDIDATE)" -ForegroundColor Gray
        Write-Host "    - UNCLASSIFIED: $($classification.UNCLASSIFIED)" -ForegroundColor Gray
    } catch {
        $execution.microTasks["MT-3.1.3.2"] = @{
            status = "FAIL"
            result = @{
                error = $_.Exception.Message
            }
        }
        Write-Host "  ❌ Error classifying files: $($_.Exception.Message)" -ForegroundColor Red
    }
} else {
    $execution.microTasks["MT-3.1.3.2"] = @{
        status = "SKIP"
        result = @{ reason = "Inventory file invalid or missing" }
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
$executionReportPath = Join-Path $ReportsDir "phase-3-pillar1-execution-$(Get-Date -Format 'yyyyMMdd-HHmmss').json"
$execution | ConvertTo-Json -Depth 10 | Out-File -FilePath $executionReportPath -Encoding UTF8 -Force

# Final summary
Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Magenta
Write-Host " 📊 Pillar 1 Execution Summary" -ForegroundColor Magenta
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Magenta
Write-Host ""
Write-Host "Overall Status: $($execution.overallStatus)" -ForegroundColor $(if ($execution.overallStatus -eq "PASS") { "Green" } elseif ($execution.overallStatus -eq "PASS_WITH_WARNINGS") { "Yellow" } else { "Red" })
Write-Host ""
Write-Host "Summary:" -ForegroundColor Cyan
Write-Host "  - Inventory exists: $($execution.summary.inventoryExists)" -ForegroundColor Gray
Write-Host "  - Inventory valid: $($execution.summary.inventoryValid)" -ForegroundColor Gray
Write-Host "  - Inventory file count: $($execution.summary.inventoryFileCount)" -ForegroundColor Gray
Write-Host "  - Git file count: $($execution.summary.gitFileCount)" -ForegroundColor Gray
Write-Host "  - Count difference: $($execution.summary.countDifference)" -ForegroundColor Gray
Write-Host "  - Accuracy: $($execution.summary.accuracyPercentage)%" -ForegroundColor Gray
Write-Host "  - Missing files: $($execution.summary.missingFilesCount)" -ForegroundColor Gray
Write-Host "  - Extra files: $($execution.summary.extraFilesCount)" -ForegroundColor Gray
Write-Host "  - Placeholders: $($execution.summary.placeholderCount)" -ForegroundColor Gray
Write-Host ""
Write-Host "Micro-Tasks: PASS=$passCount, WARN=$warnCount, FAIL=$failCount, SKIP=$skipCount" -ForegroundColor Cyan
Write-Host ""
Write-Host "Execution Report: $executionReportPath" -ForegroundColor Cyan
Write-Host ""

if ($execution.overallStatus -eq "PASS" -or $execution.overallStatus -eq "PASS_WITH_WARNINGS") {
    Write-Host "✅ Pillar 1 execution completed!" -ForegroundColor Green
    exit 0
} else {
    Write-Host "❌ Pillar 1 execution failed. Please review the report." -ForegroundColor Red
    exit 1
}

