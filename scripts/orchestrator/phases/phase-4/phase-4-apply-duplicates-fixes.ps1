# ======================================================
# PHASE_4: Apply Duplicates Fixes (APPLY MODE)
# Purpose: Apply duplicate fixes from duplicates-fix-plan.csv
# ======================================================
# WARNING: This script MODIFIES SSOT files!
# Ensure backups are created before running.
# ======================================================

param(
    [Parameter(Mandatory = $false)]
    [string]$RepoRoot = "",
    
    [Parameter(Mandatory = $false)]
    [string]$FixPlanPath = "registry\ssot\remediation\duplicates-fix-plan.csv",
    
    [Parameter(Mandatory = $false)]
    [switch]$DryRun = $false,
    
    [Parameter(Mandatory = $false)]
    [string]$BatchId = ""
)

# Navigate to repo root
if ([string]::IsNullOrEmpty($RepoRoot)) {
    $currentPath = $PSScriptRoot
    while ($currentPath -and -not (Test-Path (Join-Path $currentPath ".git"))) {
        $parent = Split-Path $currentPath -Parent
        if ($parent -eq $currentPath) { break }
        $currentPath = $parent
    }
    if ($currentPath -and (Test-Path (Join-Path $currentPath ".git"))) {
        $RepoRoot = $currentPath
    } else {
        $RepoRoot = Split-Path (Split-Path (Split-Path $PSScriptRoot -Parent) -Parent) -Parent
    }
}

$RepoRoot = Resolve-Path $RepoRoot

if ([string]::IsNullOrEmpty($BatchId)) {
    $BatchId = "BATCH-$(Get-Date -Format 'yyyyMMdd-HHmmss')"
}

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "PHASE_4: Apply Duplicates Fixes" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
if ($DryRun) {
    Write-Host "MODE: DRY RUN (No changes will be made)" -ForegroundColor Yellow
} else {
    Write-Host "MODE: APPLY (Files will be modified!)" -ForegroundColor Red
}
Write-Host "Repository Root: $RepoRoot" -ForegroundColor Cyan
Write-Host "Batch ID: $BatchId" -ForegroundColor Cyan
Write-Host ""

# Load fix plan
$fixPlanFile = Join-Path $RepoRoot $FixPlanPath
if (-not (Test-Path $fixPlanFile)) {
    Write-Error "Fix plan not found: $fixPlanFile"
    exit 1
}

Write-Host "Loading fix plan..." -ForegroundColor Cyan
try {
    $fixPlanContent = Get-Content $fixPlanFile -Encoding UTF8
    $fixPlanRows = @()
    
    # Skip header
    for ($i = 1; $i -lt $fixPlanContent.Count; $i++) {
        $line = $fixPlanContent[$i]
        if ([string]::IsNullOrWhiteSpace($line)) { continue }
        
        # Parse CSV line
        $fields = @()
        $currentField = ""
        $inQuotes = $false
        
        for ($j = 0; $j -lt $line.Length; $j++) {
            $char = $line[$j]
            if ($char -eq '"') {
                $inQuotes = -not $inQuotes
            } elseif ($char -eq ',' -and -not $inQuotes) {
                $fields += $currentField
                $currentField = ""
            } else {
                $currentField += $char
            }
        }
        $fields += $currentField
        
        if ($fields.Count -ge 11) {
            $fixPlanRows += [PSCustomObject]@{
                duplicate_group_id = $fields[0]
                file = $fields[1]
                row_key = $fields[2]
                row_number = [int]$fields[3]
                key_type = $fields[4]
                key_value = $fields[5]
                severity = $fields[6]
                is_critical = $fields[7] -eq "True"
                action_type = $fields[8]
                canonical_row_key = $fields[9]
                record_status_after = $fields[10]
                reason = if ($fields.Count -gt 11) { $fields[11].Trim('"') } else { "" }
            }
        }
    }
} catch {
    Write-Error "Failed to parse fix plan: $_"
    exit 1
}

Write-Host "Found $($fixPlanRows.Count) fix actions" -ForegroundColor Gray
Write-Host ""

# Load remediation rules
$remediationRulesFile = Join-Path $RepoRoot "registry\ssot\remediation\ssot-remediation-rules.csv"
$remediationRules = @{}
if (Test-Path $remediationRulesFile) {
    $rulesContent = Get-Content $remediationRulesFile -Encoding UTF8
    for ($i = 1; $i -lt $rulesContent.Count; $i++) {
        $line = $rulesContent[$i]
        if ([string]::IsNullOrWhiteSpace($line)) { continue }
        $fields = $line -split ','
        if ($fields.Count -ge 2) {
            $remediationRules[$fields[0]] = [PSCustomObject]@{
                archive_path_pattern = $fields[1]
                legacy_path = $fields[2]
                to_be_removed_path = $fields[3]
            }
        }
    }
}

# Remediation log
$remediationLogFile = Join-Path $RepoRoot "registry\ssot\remediation\ssot-remediation-log.csv"
$remediationLog = @()

# Group fixes by file
$fixesByFile = @{}
foreach ($fix in $fixPlanRows) {
    if (-not $fixesByFile.ContainsKey($fix.file)) {
        $fixesByFile[$fix.file] = @()
    }
    $fixesByFile[$fix.file] += $fix
}

# Process each file
$processedFiles = 0
$totalFiles = $fixesByFile.Keys.Count
$totalChanges = 0
$rowsToMove = @{}

foreach ($file in $fixesByFile.Keys) {
    $processedFiles++
    $filePath = Join-Path $RepoRoot $file
    
    if (-not (Test-Path $filePath)) {
        Write-Warning "File not found: $file"
        continue
    }
    
    Write-Host "[$processedFiles/$totalFiles] Processing: $file" -ForegroundColor Cyan
    
    # Create backup (ARCHIVE)
    if (-not $DryRun) {
        $timestamp = Get-Date -Format "yyyyMMdd-HHmmss"
        $archiveDir = Join-Path $RepoRoot "registry\ssot\archive\$timestamp"
        if (-not (Test-Path $archiveDir)) {
            New-Item -ItemType Directory -Force -Path $archiveDir | Out-Null
        }
        
        $fileName = Split-Path $file -Leaf
        $archivePath = Join-Path $archiveDir $fileName
        Copy-Item $filePath $archivePath -Force
        Write-Host "  ✓ Backup created: $archivePath" -ForegroundColor Gray
    }
    
    # Read file
    $fileContent = Get-Content $filePath -Encoding UTF8
    $headers = ($fileContent[0] -split ',').ForEach({ $_.Trim() })
    
    # Apply fixes
    $fileFixes = $fixesByFile[$file]
    $changesInFile = 0
    $rowsToRemove = @()
    
    foreach ($fix in $fileFixes) {
        if ($fix.action_type -eq "KEEP_ACTIVE") {
            # Update record_status if column exists
            # row_number in fix-plan is 1-based (includes header), convert to 0-based index
            $rowIndex = $fix.row_number - 1
            if ($rowIndex -ge 0 -and $rowIndex -lt $fileContent.Count) {
                $row = $fileContent[$rowIndex]
                $rowFields = ($row -split ',').ForEach({ $_.Trim() })
                
                $statusIndex = [array]::IndexOf($headers, "record_status")
                if ($statusIndex -ge 0) {
                    if ($statusIndex -lt $rowFields.Count) {
                        $oldValue = $rowFields[$statusIndex]
                        if (-not $DryRun) {
                            $rowFields[$statusIndex] = "ACTIVE"
                            $fileContent[$rowIndex] = $rowFields -join ','
                            $changesInFile++
                        }
                    } else {
                        # Add column
                        $rowFields += "ACTIVE"
                        $fileContent[$rowIndex] = $rowFields -join ','
                        if (-not $DryRun) {
                            $changesInFile++
                        }
                    }
                } else {
                    # Add record_status column
                    if (-not $DryRun) {
                        $headers += "record_status"
                        $fileContent[0] = $headers -join ','
                        $rowFields += "ACTIVE"
                        $fileContent[$rowIndex] = $rowFields -join ','
                        $changesInFile++
                    }
                }
            }
        } elseif ($fix.action_type -eq "DUPLICATE_NORMALIZED") {
            # Mark as normalized
            # row_number in fix-plan is 1-based (includes header), convert to 0-based index
            $rowIndex = $fix.row_number - 1
            if ($rowIndex -ge 0 -and $rowIndex -lt $fileContent.Count) {
                $row = $fileContent[$rowIndex]
                $rowFields = ($row -split ',').ForEach({ $_.Trim() })
                
                $statusIndex = [array]::IndexOf($headers, "record_status")
                if ($statusIndex -ge 0) {
                    if ($statusIndex -lt $rowFields.Count) {
                        if (-not $DryRun) {
                            $rowFields[$statusIndex] = "DUPLICATE_NORMALIZED"
                            $fileContent[$rowIndex] = $rowFields -join ','
                            $changesInFile++
                        }
                    }
                }
            }
        } elseif ($fix.action_type -in @("MOVE_TO_LEGACY", "MOVE_TO_TOBEREMOVED")) {
            # Mark for move
            $rowsToRemove += $fix
        }
    }
    
    # Write file if not dry run (before removing rows)
    if (-not $DryRun -and $changesInFile -gt 0) {
        $fileContent | Out-File -FilePath $filePath -Encoding UTF8
        Write-Host "  ✓ Applied $changesInFile changes" -ForegroundColor Green
        $totalChanges += $changesInFile
    } elseif ($DryRun) {
        Write-Host "  [DRY RUN] Would apply $changesInFile changes" -ForegroundColor Yellow
    }
    
    # Handle moves to legacy/to_be_removed
    if ($rowsToRemove.Count -gt 0) {
        $fileName = Split-Path $file -Leaf
        $baseName = $fileName -replace '\.csv$', ''
        
        # Sort rows to remove by row_number descending (to avoid index shifting issues)
        $rowsToRemoveSorted = $rowsToRemove | Sort-Object -Property row_number -Descending
        
        foreach ($fix in $rowsToRemoveSorted) {
            # row_number in fix-plan is 1-based (includes header), convert to 0-based index
            $rowIndex = $fix.row_number - 1
            
            if ($fix.action_type -eq "MOVE_TO_LEGACY") {
                $legacyFile = Join-Path $RepoRoot "registry\ssot\legacy\$($baseName)_legacy.csv"
                if (-not $DryRun) {
                    # Read row and append to legacy file
                    if ($rowIndex -ge 0 -and $rowIndex -lt $fileContent.Count) {
                        $row = $fileContent[$rowIndex]
                        if (-not (Test-Path $legacyFile)) {
                            # Create legacy file with headers
                            $fileContent[0] | Out-File -FilePath $legacyFile -Encoding UTF8
                        }
                        $row | Add-Content $legacyFile -Encoding UTF8
                        
                        # Remove row from original file (from bottom to top to avoid index shifting)
                        $fileContent = $fileContent[0..($rowIndex - 1)] + $fileContent[($rowIndex + 1)..($fileContent.Count - 1)]
                        $changesInFile++
                        
                        # Log
                        $remediationLog += [PSCustomObject]@{
                            timestamp = (Get-Date).ToString("o")
                            file = $file
                            row_key = $fix.row_key
                            action = "MOVED_TO_LEGACY"
                            old_values_hash = $fix.row_number
                            new_values_hash = $legacyFile
                            reason = $fix.reason
                            operator = "phase-4-apply-duplicates-fixes"
                            batch_id = $BatchId
                        }
                    }
                } else {
                    Write-Host "    [DRY RUN] Would move row $($fix.row_number) to legacy" -ForegroundColor Yellow
                }
            } elseif ($fix.action_type -eq "MOVE_TO_TOBEREMOVED") {
                $toBeRemovedFile = Join-Path $RepoRoot "registry\ssot\to_be_removed\$($baseName)_toberemoved.csv"
                if (-not $DryRun) {
                    # Read row and append to to_be_removed file
                    if ($rowIndex -ge 0 -and $rowIndex -lt $fileContent.Count) {
                        $row = $fileContent[$rowIndex]
                        if (-not (Test-Path $toBeRemovedFile)) {
                            # Create to_be_removed file with headers
                            $fileContent[0] | Out-File -FilePath $toBeRemovedFile -Encoding UTF8
                        }
                        $row | Add-Content $toBeRemovedFile -Encoding UTF8
                        
                        # Remove row from original file (from bottom to top to avoid index shifting)
                        $fileContent = $fileContent[0..($rowIndex - 1)] + $fileContent[($rowIndex + 1)..($fileContent.Count - 1)]
                        $changesInFile++
                        
                        # Log
                        $remediationLog += [PSCustomObject]@{
                            timestamp = (Get-Date).ToString("o")
                            file = $file
                            row_key = $fix.row_key
                            action = "MOVED_TO_TOBEREMOVED"
                            old_values_hash = $fix.row_number
                            new_values_hash = $toBeRemovedFile
                            reason = $fix.reason
                            operator = "phase-4-apply-duplicates-fixes"
                            batch_id = $BatchId
                        }
                    }
                } else {
                    Write-Host "    [DRY RUN] Would move row $($fix.row_number) to to_be_removed" -ForegroundColor Yellow
                }
            }
        }
        
        # Write updated file (with rows removed) if not dry run
        if (-not $DryRun -and $rowsToRemove.Count -gt 0) {
            $fileContent | Out-File -FilePath $filePath -Encoding UTF8
            Write-Host "  ✓ Moved $($rowsToRemove.Count) rows to legacy/to_be_removed" -ForegroundColor Green
        }
    }
}

# Write remediation log
if (-not $DryRun -and $remediationLog.Count -gt 0) {
    $logHeader = "timestamp,file,row_key,action,old_values_hash,new_values_hash,reason,operator,batch_id"
    $logLines = @($logHeader)
    foreach ($entry in $remediationLog) {
        $line = "$($entry.timestamp),$($entry.file),$($entry.row_key),$($entry.action),$($entry.old_values_hash),$($entry.new_values_hash),`"$($entry.reason)`",$($entry.operator),$($entry.batch_id)"
        $logLines += $line
    }
    
    # Append to log file
    if (Test-Path $remediationLogFile) {
        $logLines | Select-Object -Skip 1 | Add-Content $remediationLogFile -Encoding UTF8
    } else {
        $logLines | Out-File -FilePath $remediationLogFile -Encoding UTF8
    }
    
    Write-Host ""
    Write-Host "✓ Remediation log updated: $remediationLogFile" -ForegroundColor Green
}

# Summary
Write-Host ""
Write-Host "=== SUMMARY ===" -ForegroundColor Cyan
Write-Host "Files Processed: $processedFiles" -ForegroundColor Gray
Write-Host "Total Changes: $totalChanges" -ForegroundColor Gray
if ($DryRun) {
    Write-Host ""
    Write-Host "⚠ DRY RUN MODE - No changes were made" -ForegroundColor Yellow
    Write-Host "Run without -DryRun to apply changes" -ForegroundColor Yellow
} else {
    Write-Host ""
    Write-Host "✅ Duplicate fixes applied!" -ForegroundColor Green
}

