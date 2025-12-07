# ======================================================
# Safe Repository Cleanup Script - Phase 1
# ======================================================
# حذف آمن للملفات القابلة لإعادة التوليد
# Safe deletion of regeneratable files
# ======================================================

param(
    [switch]$DryRun,
    [string]$LogFile = "traces/cleanup-safe-$(Get-Date -Format 'yyyyMMdd_HHmmss').log"
)

$ErrorActionPreference = "Stop"
$RepoRoot = $PSScriptRoot | Split-Path -Parent

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Safe Repository Cleanup - Phase 1" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

if ($DryRun) {
    Write-Host "🔍 DRY RUN MODE - No files will be deleted" -ForegroundColor Yellow
    Write-Host ""
}

function Write-Log {
    param([string]$Message, [string]$Level = "INFO")
    $timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
    $logMessage = "[$timestamp] [$Level] $Message"
    Write-Host $logMessage
    if ($LogFile) {
        $logDir = Split-Path -Parent $LogFile
        if (-not (Test-Path $logDir)) {
            New-Item -ItemType Directory -Path $logDir -Force | Out-Null
        }
        $logMessage | Out-File -FilePath $LogFile -Append -Encoding UTF8
    }
}

$totalDeleted = 0
$totalSizeDeleted = 0

# ======================================================
# 1. Delete old log files
# ======================================================
Write-Log "=== Step 1: Cleaning log files ===" "INFO"

$logDirs = @(
    "registry\orchestrator\logs"
)

foreach ($logDir in $logDirs) {
    $fullPath = Join-Path $RepoRoot $logDir
    if (-not (Test-Path $fullPath)) {
        Write-Log "Directory not found: $logDir" "WARN"
        continue
    }

    $logFiles = Get-ChildItem -Path $fullPath -File -Filter "*.log" -ErrorAction SilentlyContinue
    $logCount = $logFiles.Count
    $logSize = ($logFiles | Measure-Object -Property Length -Sum).Sum

    if ($logCount -gt 0) {
        Write-Log "Found $logCount log files ($([math]::Round($logSize/1MB,2)) MB) in $logDir" "INFO"
        
        foreach ($file in $logFiles) {
            if ($DryRun) {
                Write-Log "  [DRY RUN] Would delete: $($file.Name) ($([math]::Round($file.Length/1MB,2)) MB)" "INFO"
            } else {
                try {
                    $fileSize = $file.Length
                    Remove-Item -Path $file.FullName -Force
                    $totalDeleted++
                    $totalSizeDeleted += $fileSize
                    Write-Log "  Deleted: $($file.Name) ($([math]::Round($fileSize/1MB,2)) MB)" "INFO"
                } catch {
                    Write-Log "  Failed to delete: $($file.Name) - $($_.Exception.Message)" "ERROR"
                }
            }
        }
    } else {
        Write-Log "No log files found in $logDir" "INFO"
    }
}

# ======================================================
# 2. Delete backup files (.backup, .backup2)
# ======================================================
Write-Log "=== Step 2: Cleaning backup files ===" "INFO"

$backupPatterns = @("*.backup", "*.backup2")
$backupDirs = @(
    "TRACEABILITY",
    "legacy\backups"
)

foreach ($backupDir in $backupDirs) {
    $fullPath = Join-Path $RepoRoot $backupDir
    if (-not (Test-Path $fullPath)) {
        Write-Log "Directory not found: $backupDir" "WARN"
        continue
    }

    foreach ($pattern in $backupPatterns) {
        $backupFiles = Get-ChildItem -Path $fullPath -File -Filter $pattern -Recurse -ErrorAction SilentlyContinue
        $backupCount = $backupFiles.Count
        $backupSize = ($backupFiles | Measure-Object -Property Length -Sum).Sum

        if ($backupCount -gt 0) {
            Write-Log "Found $backupCount $pattern files ($([math]::Round($backupSize/1MB,2)) MB) in $backupDir" "INFO"
            
            foreach ($file in $backupFiles) {
                if ($DryRun) {
                    Write-Log "  [DRY RUN] Would delete: $($file.FullName.Replace($RepoRoot, '')) ($([math]::Round($file.Length/1MB,2)) MB)" "INFO"
                } else {
                    try {
                        $fileSize = $file.Length
                        Remove-Item -Path $file.FullName -Force
                        $totalDeleted++
                        $totalSizeDeleted += $fileSize
                        Write-Log "  Deleted: $($file.FullName.Replace($RepoRoot, '')) ($([math]::Round($fileSize/1MB,2)) MB)" "INFO"
                    } catch {
                        Write-Log "  Failed to delete: $($file.FullName) - $($_.Exception.Message)" "ERROR"
                    }
                }
            }
        }
    }
}

# ======================================================
# 3. Delete old large inventory files
# ======================================================
Write-Log "=== Step 3: Cleaning old inventory files ===" "INFO"

$inventoryDirs = @(
    "registry\orchestrator\inventory"
)

foreach ($invDir in $inventoryDirs) {
    $fullPath = Join-Path $RepoRoot $invDir
    if (-not (Test-Path $fullPath)) {
        Write-Log "Directory not found: $invDir" "WARN"
        continue
    }

    # Keep only inventory-state.json, delete all inventory-*.json files
    $inventoryFiles = Get-ChildItem -Path $fullPath -File -Filter "inventory-*.json" -ErrorAction SilentlyContinue
    $invCount = $inventoryFiles.Count
    $invSize = ($inventoryFiles | Measure-Object -Property Length -Sum).Sum

    if ($invCount -gt 0) {
        Write-Log "Found $invCount inventory files ($([math]::Round($invSize/1MB,2)) MB) in $invDir" "INFO"
        
        foreach ($file in $inventoryFiles) {
            if ($DryRun) {
                Write-Log "  [DRY RUN] Would delete: $($file.Name) ($([math]::Round($file.Length/1MB,2)) MB)" "INFO"
            } else {
                try {
                    $fileSize = $file.Length
                    Remove-Item -Path $file.FullName -Force
                    $totalDeleted++
                    $totalSizeDeleted += $fileSize
                    Write-Log "  Deleted: $($file.Name) ($([math]::Round($fileSize/1MB,2)) MB)" "INFO"
                } catch {
                    Write-Log "  Failed to delete: $($file.Name) - $($_.Exception.Message)" "ERROR"
                }
            }
        }
    } else {
        Write-Log "No inventory files found in $invDir" "INFO"
    }
}

# ======================================================
# 4. Delete REPO_FILE_INVENTORY.json if it exists and is large
# ======================================================
Write-Log "=== Step 4: Checking REPO_FILE_INVENTORY.json ===" "INFO"

$repoInventoryFile = Join-Path $RepoRoot "registry\REPO_FILE_INVENTORY.json"
if (Test-Path $repoInventoryFile) {
    $fileInfo = Get-Item $repoInventoryFile
    $fileSizeMB = [math]::Round($fileInfo.Length/1MB,2)
    
    Write-Log "Found REPO_FILE_INVENTORY.json ($fileSizeMB MB)" "INFO"
    
    if ($DryRun) {
        Write-Log "  [DRY RUN] Would delete: REPO_FILE_INVENTORY.json ($fileSizeMB MB)" "INFO"
    } else {
        try {
            Remove-Item -Path $repoInventoryFile -Force
            $totalDeleted++
            $totalSizeDeleted += $fileInfo.Length
            Write-Log "  Deleted: REPO_FILE_INVENTORY.json ($fileSizeMB MB)" "INFO"
        } catch {
            Write-Log "  Failed to delete: REPO_FILE_INVENTORY.json - $($_.Exception.Message)" "ERROR"
        }
    }
} else {
    Write-Log "REPO_FILE_INVENTORY.json not found" "INFO"
}

# ======================================================
# Summary
# ======================================================
Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Cleanup Summary" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan

if ($DryRun) {
    Write-Host "🔍 DRY RUN - No files were actually deleted" -ForegroundColor Yellow
} else {
    Write-Host "✅ Deleted $totalDeleted files" -ForegroundColor Green
    Write-Host "💾 Total size freed: $([math]::Round($totalSizeDeleted/1MB,2)) MB" -ForegroundColor Green
}

Write-Log "=== Cleanup completed ===" "INFO"
Write-Log "Files deleted: $totalDeleted" "INFO"
Write-Log "Size freed: $([math]::Round($totalSizeDeleted/1MB,2)) MB" "INFO"

Write-Host ""
Write-Host "📝 Log saved to: $LogFile" -ForegroundColor Cyan
Write-Host ""

if (-not $DryRun) {
    Write-Host "💡 To regenerate deleted files:" -ForegroundColor Yellow
    Write-Host "   - Inventory: node scripts/generate-repo-inventory-full.js" -ForegroundColor Yellow
    Write-Host ""
}
