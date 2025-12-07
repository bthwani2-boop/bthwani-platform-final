# Contracts Duplicates Cleanup Script
# Removes duplicate files from contracts/ directory

param(
    [switch]$DryRun,
    [switch]$CreateBackup,
    [string]$LogFile = "traces/contracts_cleanup_$(Get-Date -Format 'yyyyMMdd_HHmmss').log"
)

Write-Host "=== Contracts Duplicates Cleanup ===" -ForegroundColor Cyan
Write-Host ""

function Write-Log {
    param([string]$Message, [string]$Level = "INFO")
    $timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
    $logMessage = "[$timestamp] [$Level] $Message"
    Write-Host $logMessage
    if ($LogFile) {
        $logMessage | Out-File -FilePath $LogFile -Append -Encoding UTF8
    }
}

# Define canonical files (the ones to keep)
$CanonicalFiles = @{
    "contracts/runtime/Master_RUNTIME_VARS_CATALOG.csv" = @(
        "contracts/runtime/Master_RUNTIME_VARS_CATALOG_v2.csv",
        "contracts/runtime/Master_RUNTIME_VARS_CATALOG_v3.csv",
        "contracts/runtime/Master_RUNTIME_VARS_CATALOG_final.csv",
        "contracts/runtime/Master_RUNTIME_VARS_CATALOG_final2.csv",
        "contracts/runtime/Master_RUNTIME_VARS_CATALOG_fixed_v2.csv",
        "contracts/runtime/Master_RUNTIME_VARS_CATALOG_temp.csv",
        "contracts/runtime/Master_RUNTIME_VARS_CATALOG_temp2.csv"
    )
    "contracts/ui/Master_SCREENS_CATALOG.csv" = @(
        "contracts/ui/Master_SCREENS_CATALOG_updated.csv"
    )
    "contracts/master/Master_OAS_OPERATIONS.csv" = @(
        "contracts/master/Master_OAS_OPERATIONS_with_missing_apis.csv",
        "contracts/master/Master_OAS_OPERATIONS_with_top50.csv"
    )
}

$movedCount = 0
$failedCount = 0

# Create log directory
$logDir = Split-Path $LogFile -Parent
if ($logDir -and -not (Test-Path $logDir)) {
    New-Item -ItemType Directory -Path $logDir -Force | Out-Null
}

Write-Log "Starting contracts/ duplicates cleanup"

foreach ($canonical in $CanonicalFiles.Keys) {
    $duplicates = $CanonicalFiles[$canonical]
    
    Write-Log "Processing canonical: $canonical"
    Write-Log "  Duplicates to remove: $($duplicates.Count)"
    
    foreach ($duplicate in $duplicates) {
        if (Test-Path $duplicate) {
            $fileName = Split-Path $duplicate -Leaf
            $subDir = Split-Path (Split-Path $duplicate -Parent) -Leaf
            $legacyPath = Join-Path "legacy" "contracts"
            $legacyPath = Join-Path $legacyPath "old_reports"
            $legacyPath = Join-Path $legacyPath $subDir
            $legacyFullPath = Join-Path $legacyPath $fileName
            
            # Create backup if requested
            if ($CreateBackup -and -not $DryRun) {
                $backupDir = Join-Path "backups" "contracts_cleanup_$(Get-Date -Format 'yyyyMMdd_HHmmss')"
                if (-not (Test-Path $backupDir)) {
                    New-Item -ItemType Directory -Path $backupDir -Force | Out-Null
                }
                $backupPath = Join-Path $backupDir $fileName
                Copy-Item -Path $duplicate -Destination $backupPath -Force
                Write-Log "Backup created: $backupPath"
            }
            
            # Create legacy directory
            if (-not (Test-Path $legacyPath)) {
                if ($DryRun) {
                    Write-Log "DRY RUN: Would create directory: $legacyPath"
                } else {
                    New-Item -ItemType Directory -Path $legacyPath -Force | Out-Null
                    Write-Log "Created directory: $legacyPath"
                }
            }
            
            # Move duplicate
            if ($DryRun) {
                Write-Log "DRY RUN: Would move '$duplicate' to '$legacyFullPath'"
                $movedCount++
            } else {
                try {
                    Move-Item -Path $duplicate -Destination $legacyFullPath -Force
                    Write-Log "Moved: '$duplicate' -> '$legacyFullPath'"
                    $movedCount++
                } catch {
                    Write-Log "ERROR: Failed to move '$duplicate': $($_.Exception.Message)" "ERROR"
                    $failedCount++
                }
            }
        } else {
            Write-Log "File not found (already moved?): $duplicate" "WARN"
        }
    }
}

Write-Log ""
Write-Log "=== Summary ==="
Write-Log "Files moved: $movedCount"
Write-Log "Failed moves: $failedCount"
Write-Log "Log saved to: $LogFile"

if ($DryRun) {
    Write-Log ""
    Write-Log "This was a dry run. Remove -DryRun to execute actual moves."
} else {
    Write-Log ""
    if ($failedCount -eq 0) {
        Write-Log "✅ Contracts cleanup completed successfully!" -ForegroundColor Green
    } else {
        Write-Log "⚠️ Contracts cleanup completed with $failedCount errors." -ForegroundColor Yellow
    }
}
