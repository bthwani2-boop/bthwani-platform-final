# ======================================================
# PHASE_4: Apply Schema Fixes (APPLY MODE)
# Purpose: Apply schema fixes from schema-fix-plan.csv
# ======================================================
# WARNING: This script MODIFIES SSOT files!
# Ensure backups are created before running.
# ======================================================

param(
    [Parameter(Mandatory = $false)]
    [string]$RepoRoot = "",
    
    [Parameter(Mandatory = $false)]
    [string]$FixPlanPath = "registry\ssot\remediation\schema-fix-plan.csv",
    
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
Write-Host "PHASE_4: Apply Schema Fixes" -ForegroundColor Cyan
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
    # Use Import-Csv for proper CSV parsing (handles quoted fields with commas)
    $fixPlanRows = Import-Csv $fixPlanFile -Encoding UTF8 | ForEach-Object {
        $rowNum = 0
        if ([int]::TryParse($_.row_number, [ref]$rowNum)) {
            [PSCustomObject]@{
                file = $_.file
                row_key = $_.row_key
                row_number = $rowNum
                column = $_.column
                action_type = $_.action_type
                new_value = $_.new_value
                reason = $_.reason
            }
        } else {
            Write-Warning "Invalid row_number in fix plan: $($_.row_number) for file $($_.file)"
            $null
        }
    } | Where-Object { $null -ne $_ }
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
    
    foreach ($fix in $fileFixes) {
        if ($fix.action_type -eq "SET_VALUE" -or $fix.action_type -eq "NORMALIZE") {
            # row_number in fix-plan is 1-based (includes header), convert to 0-based index
            # row_number 1 = header (index 0), row_number 2 = first data row (index 1)
            $rowIndex = $fix.row_number - 1
            if ($rowIndex -ge 0 -and $rowIndex -lt $fileContent.Count) {
                $row = $fileContent[$rowIndex]
                $rowFields = ($row -split ',').ForEach({ $_.Trim() })
                
                # Find column index (handle quoted headers)
                $colIndex = -1
                for ($i = 0; $i -lt $headers.Count; $i++) {
                    $header = $headers[$i].Trim('"')
                    if ($header -eq $fix.column) {
                        $colIndex = $i
                        break
                    }
                }
                
                if ($colIndex -ge 0 -and $colIndex -lt $rowFields.Count) {
                    $oldValue = $rowFields[$colIndex].Trim('"')
                    
                    # Count change (even in DryRun)
                    if ($oldValue -ne $fix.new_value) {
                        $changesInFile++
                    }
                    
                    if (-not $DryRun) {
                        # Update value
                        $rowFields[$colIndex] = $fix.new_value
                        $fileContent[$rowIndex] = $rowFields -join ','
                        
                        # Log change
                        $oldHash = $oldValue.GetHashCode()
                        $newHash = $fix.new_value.GetHashCode()
                        $remediationLog += [PSCustomObject]@{
                            timestamp = (Get-Date).ToString("o")
                            file = $file
                            row_key = $fix.row_key
                            action = "FIXED_SCHEMA"
                            old_values_hash = $oldHash
                            new_values_hash = $newHash
                            reason = $fix.reason
                            operator = "phase-4-apply-schema-fixes"
                            batch_id = $BatchId
                        }
                    } else {
                        Write-Host "    [DRY RUN] Would change row $($fix.row_number), column '$($fix.column)': '$oldValue' -> '$($fix.new_value)'" -ForegroundColor Yellow
                    }
                }
            }
        } elseif ($fix.action_type -eq "MOVE_TO_TOBEREMOVED") {
            # Move row to to_be_removed file
            $rowIndex = $fix.row_number - 1
            if ($rowIndex -ge 0 -and $rowIndex -lt $fileContent.Count) {
                $row = $fileContent[$rowIndex]
                
                if (-not $DryRun) {
                    # Create to_be_removed file path
                    $fileName = Split-Path $file -Leaf
                    $baseName = $fileName -replace '\.csv$', ''
                    $toBeRemovedFile = Join-Path $RepoRoot "registry\ssot\to_be_removed\$($baseName)_toberemoved.csv"
                    
                    # Ensure directory exists
                    $toBeRemovedDir = Split-Path $toBeRemovedFile
                    if (-not (Test-Path $toBeRemovedDir)) {
                        New-Item -ItemType Directory -Force -Path $toBeRemovedDir | Out-Null
                    }
                    
                    # Append row to to_be_removed file
                    if (-not (Test-Path $toBeRemovedFile)) {
                        ($headers -join ',') | Out-File -FilePath $toBeRemovedFile -Encoding UTF8
                    }
                    $row | Add-Content $toBeRemovedFile -Encoding UTF8
                    
                    # Remove row from original file (will be done after loop)
                    if (-not $rowsToRemove) { $rowsToRemove = @() }
                    $rowsToRemove += $rowIndex
                    
                    # Log
                    $remediationLog += [PSCustomObject]@{
                        timestamp = (Get-Date).ToString("o")
                        file = $file
                        row_key = $fix.row_key
                        action = "MOVED_TO_TOBEREMOVED"
                        old_values_hash = $rowIndex
                        new_values_hash = $toBeRemovedFile
                        reason = $fix.reason
                        operator = "phase-4-apply-schema-fixes"
                        batch_id = $BatchId
                    }
                    
                    $changesInFile++
                } else {
                    Write-Host "    [DRY RUN] Would move row $($fix.row_number) to to_be_removed" -ForegroundColor Yellow
                    $changesInFile++
                }
            }
        } elseif ($fix.action_type -eq "NORMALIZE") {
            # Normalize value (e.g., remove "ACTIVE" from httpCode, set to empty or default)
            $rowIndex = $fix.row_number - 1
            if ($rowIndex -ge 0 -and $rowIndex -lt $fileContent.Count) {
                $row = $fileContent[$rowIndex]
                $rowFields = ($row -split ',').ForEach({ $_.Trim() })
                
                # Find column index
                $colIndex = -1
                for ($i = 0; $i -lt $headers.Count; $i++) {
                    $header = $headers[$i].Trim('"')
                    if ($header -eq $fix.column) {
                        $colIndex = $i
                        break
                    }
                }
                
                if ($colIndex -ge 0 -and $colIndex -lt $rowFields.Count) {
                    $oldValue = $rowFields[$colIndex].Trim('"')
                    
                    # For httpCode with "ACTIVE", set to empty (will be validated later or filled manually)
                    if ($fix.column -eq "httpCode" -and $oldValue -eq "ACTIVE") {
                        $newValue = ""
                    } else {
                        $newValue = $fix.new_value
                    }
                    
                    if ($oldValue -ne $newValue) {
                        $changesInFile++
                        
                        if (-not $DryRun) {
                            $rowFields[$colIndex] = $newValue
                            $fileContent[$rowIndex] = $rowFields -join ','
                            
                            # Log
                            $remediationLog += [PSCustomObject]@{
                                timestamp = (Get-Date).ToString("o")
                                file = $file
                                row_key = $fix.row_key
                                action = "NORMALIZED_SCHEMA"
                                old_values_hash = $oldValue.GetHashCode()
                                new_values_hash = $newValue.GetHashCode()
                                reason = $fix.reason
                                operator = "phase-4-apply-schema-fixes"
                                batch_id = $BatchId
                            }
                        } else {
                            Write-Host "    [DRY RUN] Would normalize row $($fix.row_number), column '$($fix.column)': '$oldValue' -> '$newValue'" -ForegroundColor Yellow
                        }
                    }
                }
            }
        }
    }
    
    # Remove rows that were moved to to_be_removed (from bottom to top to avoid index shifting)
    if ($rowsToRemove.Count -gt 0 -and -not $DryRun) {
        $rowsToRemoveSorted = $rowsToRemove | Sort-Object -Descending
        foreach ($rowIdx in $rowsToRemoveSorted) {
            $fileContent = $fileContent[0..($rowIdx - 1)] + $fileContent[($rowIdx + 1)..($fileContent.Count - 1)]
        }
    }
    
    # Write file if not dry run
    if (-not $DryRun -and ($changesInFile -gt 0 -or $rowsToRemove.Count -gt 0)) {
        $fileContent | Out-File -FilePath $filePath -Encoding UTF8
        Write-Host "  ✓ Applied $changesInFile changes" -ForegroundColor Green
        if ($rowsToRemove.Count -gt 0) {
            Write-Host "  ✓ Moved $($rowsToRemove.Count) rows to to_be_removed" -ForegroundColor Green
        }
    } elseif ($DryRun -and $changesInFile -gt 0) {
        Write-Host "  [DRY RUN] Would apply $changesInFile changes" -ForegroundColor Yellow
    }
    
    # Always update total changes count
    $totalChanges += $changesInFile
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
    Write-Host "✅ Schema fixes applied!" -ForegroundColor Green
}

