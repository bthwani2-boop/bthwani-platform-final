# Registry Duplicates Cleanup Script
# Removes duplicate files from registry/ that exist in contracts/

param(
    [switch]$DryRun,
    [switch]$CreateBackup,
    [string]$LogFile = "traces/registry_cleanup_$(Get-Date -Format 'yyyyMMdd_HHmmss').log"
)

Write-Host "=== Registry Duplicates Cleanup ===" -ForegroundColor Cyan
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

# Define duplicates to remove (files in registry/ that exist in contracts/)
$DuplicatesToRemove = @(
    @{
        RegistryPath = "registry/ia/IA_MAP.json"
        ContractsPath = "contracts/ia/IA_MAP.json"
        Reason = "Duplicate of contracts/ia/IA_MAP.json"
    },
    @{
        RegistryPath = "registry/master/Master_OpenAPI.yaml"
        ContractsPath = "contracts/master/Master_OpenAPI.yaml"
        Reason = "Duplicate of contracts/master/Master_OpenAPI.yaml"
    }
)

$movedCount = 0
$failedCount = 0

# Create log directory
$logDir = Split-Path $LogFile -Parent
if ($logDir -and -not (Test-Path $logDir)) {
    New-Item -ItemType Directory -Path $logDir -Force | Out-Null
}

Write-Log "Starting registry/ duplicates cleanup"

foreach ($duplicate in $DuplicatesToRemove) {
    $registryPath = $duplicate.RegistryPath
    $contractsPath = $duplicate.ContractsPath
    $reason = $duplicate.Reason
    
    if (Test-Path $registryPath) {
        # Verify contracts version exists
        if (Test-Path $contractsPath) {
            Write-Log "Found duplicate: $registryPath"
            Write-Log "  Reason: $reason"
            Write-Log "  Contracts version exists: $contractsPath"
            
            $fileName = Split-Path $registryPath -Leaf
            $legacyPath = Join-Path "legacy" "registry"
            $legacyPath = Join-Path $legacyPath "duplicates"
            $legacyFullPath = Join-Path $legacyPath $fileName
            
            # Create backup if requested
            if ($CreateBackup -and -not $DryRun) {
                $backupDir = Join-Path "backups" "registry_cleanup_$(Get-Date -Format 'yyyyMMdd_HHmmss')"
                if (-not (Test-Path $backupDir)) {
                    New-Item -ItemType Directory -Path $backupDir -Force | Out-Null
                }
                $backupPath = Join-Path $backupDir $fileName
                Copy-Item -Path $registryPath -Destination $backupPath -Force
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
                Write-Log "DRY RUN: Would move '$registryPath' to '$legacyFullPath'"
                $movedCount++
            } else {
                try {
                    Move-Item -Path $registryPath -Destination $legacyFullPath -Force
                    Write-Log "Moved: '$registryPath' -> '$legacyFullPath'"
                    $movedCount++
                } catch {
                    Write-Log "ERROR: Failed to move '$registryPath': $($_.Exception.Message)" "ERROR"
                    $failedCount++
                }
            }
        } else {
            Write-Log "WARNING: Contracts version not found: $contractsPath - Skipping removal" "WARN"
        }
    } else {
        Write-Log "File not found (already moved?): $registryPath" "WARN"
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
        Write-Log "✅ Registry cleanup completed successfully!" -ForegroundColor Green
    } else {
        Write-Log "⚠️ Registry cleanup completed with $failedCount errors." -ForegroundColor Yellow
    }
}
