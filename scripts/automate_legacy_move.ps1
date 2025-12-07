# Legacy Files Automation Script
# Automatically moves legacy files to legacy/ directory

param(
    [string]$TargetPath = ".",
    [switch]$DryRun,
    [switch]$Force,
    [switch]$CreateBackup,
    [switch]$UseGit,
    [int]$BatchSize = 100,
    [string]$BackupDir = "backups/legacy_move_$(Get-Date -Format 'yyyyMMdd_HHmmss')",
    [string]$LogFile = "traces/legacy_move_$(Get-Date -Format 'yyyyMMdd_HHmmss').log"
)

# Legacy file patterns
$LegacyPatterns = @(
    'backup',
    'old',
    'temp',
    'copy',
    'bak',
    'archive',
    'deprecated',
    '_v\d+',
    '_version',
    '_backup',
    '_old',
    '_temp',
    '_copy',
    '_bak'
)

$ExcludedPaths = @(
    'node_modules',
    '.git',
    '.next',
    '.expo',
    'dist',
    'build',
    '.cursor',
    'legacy',
    '.pnpm',
    'coverage'
)

function Write-Log {
    param([string]$Message, [string]$Level = "INFO")
    $timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
    $logMessage = "[$timestamp] [$Level] $Message"
    Write-Host $logMessage
    if ($LogFile) {
        $logMessage | Out-File -FilePath $LogFile -Append -Encoding UTF8
    }
}

function Test-LegacyPattern {
    param([string]$FileName)
    $fileNameLower = $FileName.ToLower()
    foreach ($pattern in $LegacyPatterns) {
        # Convert pattern to regex if needed
        $regexPattern = if ($pattern -match '^[a-zA-Z_]+$') {
            $pattern
        } else {
            $pattern
        }
        if ($fileNameLower -match $regexPattern) {
            return $true
        }
    }
    return $false
}

function Test-ExcludedPath {
    param([string]$Path)
    foreach ($exclude in $ExcludedPaths) {
        if ($Path -match $exclude) {
            return $true
        }
    }
    return $false
}

# Global tracking for error recovery
$script:MovedFiles = @()
$script:FailedMoves = @()
$script:BackupFiles = @()

function Validate-Move {
    param(
        [string]$SourcePath,
        [string]$DestinationPath
    )

    $validation = @{
        Valid = $true
        Errors = @()
    }

    # Check source exists
    if (-not (Test-Path $SourcePath)) {
        $validation.Valid = $false
        $validation.Errors += "Source file does not exist: $SourcePath"
        return $validation
    }

    # Check destination directory can be created
    $destDir = Split-Path $DestinationPath -Parent
    try {
        if (-not (Test-Path $destDir)) {
            New-Item -ItemType Directory -Path $destDir -Force -ErrorAction Stop | Out-Null
            Remove-Item -Path $destDir -Force -ErrorAction SilentlyContinue
        }
    } catch {
        $validation.Valid = $false
        $validation.Errors += "Cannot create destination directory: $destDir - $($_.Exception.Message)"
        return $validation
    }

    # Check if destination already exists
    if (Test-Path $DestinationPath) {
        if (-not $Force) {
            $validation.Valid = $false
            $validation.Errors += "Destination already exists: $DestinationPath (use -Force to overwrite)"
            return $validation
        }
    }

    return $validation
}

function Create-Backup {
    param(
        [string]$SourcePath,
        [string]$BackupDirectory
    )

    if (-not $CreateBackup) {
        return $null
    }

    try {
        if (-not (Test-Path $BackupDirectory)) {
            New-Item -ItemType Directory -Path $BackupDirectory -Force | Out-Null
        }

        $fileName = Split-Path $SourcePath -Leaf
        $backupPath = Join-Path $BackupDirectory $fileName

        Copy-Item -Path $SourcePath -Destination $backupPath -Force
        Write-Log "Backup created: $backupPath"
        return $backupPath
    } catch {
        Write-Log "WARNING: Failed to create backup for $SourcePath : $($_.Exception.Message)" "WARN"
        return $null
    }
}

function Move-ToLegacy {
    param(
        [string]$SourcePath,
        [string]$FileName,
        [hashtable]$FileInfo
    )

    $sourceFullPath = Join-Path $SourcePath $FileName
    $relativePath = $SourcePath.Replace((Get-Location).Path, "").TrimStart("\")
    $legacyPath = Join-Path "legacy" $relativePath
    $legacyFullPath = Join-Path $legacyPath $FileName

    # Validate move
    $validation = Validate-Move -SourcePath $sourceFullPath -DestinationPath $legacyFullPath
    if (-not $validation.Valid) {
        foreach ($error in $validation.Errors) {
            Write-Log "VALIDATION ERROR: $error" "ERROR"
        }
        $script:FailedMoves += @{
            Source = $sourceFullPath
            Destination = $legacyFullPath
            Errors = $validation.Errors
        }
        return $false
    }

    # Create backup if requested
    $backupPath = $null
    if ($CreateBackup -and -not $DryRun) {
        $backupPath = Create-Backup -SourcePath $sourceFullPath -BackupDirectory $BackupDir
        if ($backupPath) {
            $script:BackupFiles += $backupPath
        }
    }

    # Create legacy directory if it doesn't exist
    if (-not (Test-Path $legacyPath)) {
        if ($DryRun) {
            Write-Log "DRY RUN: Would create directory: $legacyPath"
        } else {
            New-Item -ItemType Directory -Path $legacyPath -Force | Out-Null
            Write-Log "Created directory: $legacyPath"
        }
    }

    # Move the file
    if ($DryRun) {
        Write-Log "DRY RUN: Would move '$sourceFullPath' to '$legacyFullPath'"
        if ($UseGit) {
            Write-Log "DRY RUN: Would use 'git mv' for tracked files"
        }
        return $true
    } else {
        try {
            $moved = $false

            # Use git mv if file is tracked and UseGit is enabled
            if ($UseGit) {
                $gitStatus = git ls-files --error-unmatch $sourceFullPath 2>&1
                if ($LASTEXITCODE -eq 0) {
                    # File is tracked by git
                    git mv $sourceFullPath $legacyFullPath 2>&1 | Out-Null
                    if ($LASTEXITCODE -eq 0) {
                        Write-Log "Moved (git): '$sourceFullPath' -> '$legacyFullPath'"
                        $moved = $true
                    } else {
                        Write-Log "WARNING: git mv failed, falling back to regular move" "WARN"
                    }
                }
            }

            # Fallback to regular move if git mv didn't work
            if (-not $moved) {
                Move-Item -Path $sourceFullPath -Destination $legacyFullPath -Force
                Write-Log "Moved: '$sourceFullPath' -> '$legacyFullPath'"
            }

            # Verify move succeeded
            if (Test-Path $legacyFullPath) {
                $script:MovedFiles += @{
                    Source = $sourceFullPath
                    Destination = $legacyFullPath
                    Backup = $backupPath
                    Timestamp = Get-Date
                }
                return $true
            } else {
                throw "File not found at destination after move"
            }
        } catch {
            Write-Log "ERROR: Failed to move '$sourceFullPath': $($_.Exception.Message)" "ERROR"
            $script:FailedMoves += @{
                Source = $sourceFullPath
                Destination = $legacyFullPath
                Errors = @($_.Exception.Message)
            }

            # Attempt recovery if backup exists
            if ($backupPath -and (Test-Path $backupPath)) {
                Write-Log "Recovery: Backup available at $backupPath" "INFO"
            }

            return $false
        }
    }
}

function Process-Batch {
    param(
        [array]$Files,
        [int]$BatchNumber,
        [int]$TotalBatches
    )

    Write-Log "Processing batch $BatchNumber of $TotalBatches ($($Files.Count) files)"
    $batchSuccess = 0
    $batchFailed = 0

    foreach ($file in $Files) {
        $relativePath = Split-Path $file.FullName -Parent
        $result = Move-ToLegacy -SourcePath $relativePath -FileName $file.Name -FileInfo @{
            Size = $file.Length
            Modified = $file.LastWriteTime
        }

        if ($result) {
            $batchSuccess++
        } else {
            $batchFailed++
        }
    }

    Write-Log "Batch $BatchNumber complete: $batchSuccess succeeded, $batchFailed failed"
    return @{
        Success = $batchSuccess
        Failed = $batchFailed
    }
}

function Recover-FailedMoves {
    Write-Log "=== Error Recovery ===" "INFO"
    Write-Log "Attempting to recover from failed moves..."

    $recovered = 0
    foreach ($failed in $script:FailedMoves) {
        # Check if backup exists
        $backupFile = $script:BackupFiles | Where-Object { $_ -like "*$(Split-Path $failed.Source -Leaf)" }
        if ($backupFile -and (Test-Path $backupFile)) {
            try {
                Copy-Item -Path $backupFile -Destination $failed.Source -Force
                Write-Log "Recovered: Restored $($failed.Source) from backup" "INFO"
                $recovered++
            } catch {
                Write-Log "Recovery failed for $($failed.Source): $($_.Exception.Message)" "ERROR"
            }
        }
    }

    Write-Log "Recovery complete: $recovered files restored from backup"
    return $recovered
}

function Scan-And-MoveLegacy {
    param([string]$Path = ".")

    Write-Log "Starting legacy file scan in: $Path"

    $legacyFiles = @()

    # Scan for legacy files
    Get-ChildItem -Path $Path -Recurse -File -ErrorAction SilentlyContinue | ForEach-Object {
        $filePath = $_.FullName
        if (-not (Test-ExcludedPath $filePath)) {
            if (Test-LegacyPattern $_.Name) {
                Write-Log "Found legacy file: $filePath"
                $legacyFiles += $_
            }
        }
    }

    Write-Log "Found $($legacyFiles.Count) legacy files"

    if ($legacyFiles.Count -eq 0) {
        return 0
    }

    # Process in batches if batch size is specified
    if ($BatchSize -gt 0 -and $legacyFiles.Count -gt $BatchSize) {
        $totalBatches = [Math]::Ceiling($legacyFiles.Count / $BatchSize)
        Write-Log "Processing $($legacyFiles.Count) files in $totalBatches batches of $BatchSize"

        for ($i = 0; $i -lt $legacyFiles.Count; $i += $BatchSize) {
            $batch = $legacyFiles[$i..([Math]::Min($i + $BatchSize - 1, $legacyFiles.Count - 1))]
            $batchNumber = [Math]::Floor($i / $BatchSize) + 1
            $result = Process-Batch -Files $batch -BatchNumber $batchNumber -TotalBatches $totalBatches

            # Small delay between batches to avoid overwhelming the system
            if (-not $DryRun -and $i + $BatchSize -lt $legacyFiles.Count) {
                Start-Sleep -Milliseconds 100
            }
        }
    } else {
        # Process all files at once
        foreach ($file in $legacyFiles) {
            $relativePath = Split-Path $file.FullName -Parent
            Move-ToLegacy -SourcePath $relativePath -FileName $file.Name -FileInfo @{
                Size = $file.Length
                Modified = $file.LastWriteTime
            }
        }
    }

    return $legacyFiles.Count
}

# Main execution
Write-Log "=== Legacy Files Automation Script ==="
Write-Log "Target Path: $TargetPath"
Write-Log "Dry Run: $DryRun"
Write-Log "Force: $Force"
Write-Log "Create Backup: $CreateBackup"
Write-Log "Use Git: $UseGit"
Write-Log "Batch Size: $BatchSize"
Write-Log "Backup Directory: $BackupDir"
Write-Log "Log File: $LogFile"
Write-Log ""

if ($DryRun) {
    Write-Log "DRY RUN MODE - No actual changes will be made"
    Write-Log ""
}

# Create log directory if needed
$logDir = Split-Path $LogFile -Parent
if ($logDir -and -not (Test-Path $logDir)) {
    New-Item -ItemType Directory -Path $logDir -Force | Out-Null
}

# Create backup directory if needed
if ($CreateBackup -and -not $DryRun) {
    if (-not (Test-Path $BackupDir)) {
        New-Item -ItemType Directory -Path $BackupDir -Force | Out-Null
        Write-Log "Created backup directory: $BackupDir"
    }
}

# Check git availability if UseGit is enabled
if ($UseGit -and -not $DryRun) {
    $gitAvailable = Get-Command git -ErrorAction SilentlyContinue
    if (-not $gitAvailable) {
        Write-Log "WARNING: Git not found. Falling back to regular file moves." "WARN"
        $UseGit = $false
    } else {
        Write-Log "Git integration enabled"
    }
}

try {
    $startTime = Get-Date
    $movedCount = Scan-And-MoveLegacy -Path $TargetPath
    $endTime = Get-Date
    $duration = $endTime - $startTime

    Write-Log ""
    Write-Log "=== Execution Summary ==="
    Write-Log "- Total files processed: $movedCount"
    Write-Log "- Successfully moved: $($script:MovedFiles.Count)"
    Write-Log "- Failed moves: $($script:FailedMoves.Count)"
    Write-Log "- Backups created: $($script:BackupFiles.Count)"
    Write-Log "- Execution time: $($duration.TotalSeconds) seconds"
    Write-Log "- Log saved to: $LogFile"

    if ($CreateBackup -and $script:BackupFiles.Count -gt 0) {
        Write-Log "- Backup directory: $BackupDir"
    }

    Write-Log ""

    # Attempt recovery if there were failures
    if ($script:FailedMoves.Count -gt 0 -and -not $DryRun) {
        Write-Log ""
        $recovered = Recover-FailedMoves
        if ($recovered -gt 0) {
            Write-Log "Recovery: $recovered files restored from backup" "INFO"
        }
    }

    # Generate detailed report
    $reportFile = $LogFile -replace '\.log$', '_report.txt'
    $report = @"
LEGACY FILES MOVE REPORT
========================
Generated: $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')
Target Path: $TargetPath
Dry Run: $DryRun

STATISTICS:
-----------
Total Files Processed: $movedCount
Successfully Moved: $($script:MovedFiles.Count)
Failed Moves: $($script:FailedMoves.Count)
Backups Created: $($script:BackupFiles.Count)
Execution Time: $($duration.TotalSeconds) seconds

"@

    if ($script:MovedFiles.Count -gt 0) {
        $report += "`nSUCCESSFULLY MOVED FILES:`n"
        $report += "------------------------`n"
        foreach ($moved in $script:MovedFiles) {
            $report += "$($moved.Source) -> $($moved.Destination)`n"
        }
    }

    if ($script:FailedMoves.Count -gt 0) {
        $report += "`nFAILED MOVES:`n"
        $report += "------------`n"
        foreach ($failed in $script:FailedMoves) {
            $report += "$($failed.Source) -> $($failed.Destination)`n"
            foreach ($error in $failed.Errors) {
                $report += "  Error: $error`n"
            }
        }
    }

    if ($script:BackupFiles.Count -gt 0) {
        $report += "`nBACKUP FILES:`n"
        $report += "------------`n"
        foreach ($backup in $script:BackupFiles) {
            $report += "$backup`n"
        }
    }

    $report | Out-File -FilePath $reportFile -Encoding UTF8
    Write-Log "Detailed report saved to: $reportFile"

    Write-Log ""

    if ($DryRun) {
        Write-Log "This was a dry run. Remove -DryRun parameter to execute actual moves."
    } else {
        if ($script:FailedMoves.Count -eq 0) {
            Write-Log "✅ Legacy file cleanup completed successfully." "INFO"
        } else {
            Write-Log "⚠️ Legacy file cleanup completed with $($script:FailedMoves.Count) errors. Check report for details." "WARN"
            exit 1
        }
    }

} catch {
    Write-Log "FATAL ERROR: $($_.Exception.Message)" "ERROR"
    Write-Log "Stack Trace: $($_.ScriptStackTrace)" "ERROR"
    
    # Attempt recovery on fatal error
    if (-not $DryRun -and $script:BackupFiles.Count -gt 0) {
        Write-Log "Attempting emergency recovery..." "WARN"
        Recover-FailedMoves
    }
    
    exit 1
}
