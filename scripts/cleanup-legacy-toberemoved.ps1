# ======================================================
# Safe Legacy and ToBeRemoved Cleanup Script
# ======================================================
# حذف آمن لمجلدات legacy و ToBeRemoved
# Safe deletion of legacy and ToBeRemoved directories
# ======================================================

param(
    [switch]$DryRun,
    [switch]$SkipVerification,
    [switch]$SkipBackup,
    [string]$LogFile = "traces/cleanup-legacy-$(Get-Date -Format 'yyyyMMdd_HHmmss').log"
)

$ErrorActionPreference = "Stop"
$RepoRoot = $PSScriptRoot | Split-Path -Parent

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Legacy & ToBeRemoved Cleanup Script" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

if ($DryRun) {
    Write-Host "🔍 DRY RUN MODE - No directories will be deleted" -ForegroundColor Yellow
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

# ======================================================
# Step 1: Final Verification (Optional)
# ======================================================
if (-not $SkipVerification) {
    Write-Log "=== Step 1: Final Verification ===" "INFO"
    Write-Log "Checking for any hidden references to legacy/ or ToBeRemoved/..." "INFO"
    
    $searchPaths = @("apps", "services", "web", "libs")
    $foundReferences = $false
    
    foreach ($path in $searchPaths) {
        $fullPath = Join-Path $RepoRoot $path
        if (Test-Path $fullPath) {
            Write-Log "  Checking $path/..." "INFO"
            
            # Search for imports/requires
            $imports = Get-ChildItem -Path $fullPath -Recurse -File -Include "*.ts", "*.tsx", "*.js", "*.jsx" -ErrorAction SilentlyContinue |
                Select-String -Pattern "(legacy/|ToBeRemoved/)" -ErrorAction SilentlyContinue
            
            if ($imports) {
                Write-Log "  ⚠️  WARNING: Found references in $path/" "WARN"
                foreach ($match in $imports) {
                    Write-Log "    - $($match.Filename):$($match.LineNumber) - $($match.Line.Trim())" "WARN"
                }
                $foundReferences = $true
            } else {
                Write-Log "  ✅ No references found in $path/" "INFO"
            }
        }
    }
    
    if ($foundReferences) {
        Write-Log "⚠️  WARNING: References found! Review before deletion." "WARN"
        if (-not $DryRun) {
            $continue = Read-Host "Continue anyway? (yes/no)"
            if ($continue -notin @("y", "Y", "yes", "YES")) {
                Write-Log "Aborted by user." "INFO"
                exit 0
            }
        }
    } else {
        Write-Log "✅ No references found. Safe to proceed." "INFO"
    }
    Write-Host ""
}

# ======================================================
# Step 2: Calculate Sizes
# ======================================================
Write-Log "=== Step 2: Calculating Sizes ===" "INFO"

$legacyPath = Join-Path $RepoRoot "legacy"
$toBeRemovedPath = Join-Path $RepoRoot "ToBeRemoved"

$legacySize = 0
$toBeRemovedSize = 0
$legacyCount = 0
$toBeRemovedCount = 0

if (Test-Path $legacyPath) {
    $legacyFiles = Get-ChildItem -Path $legacyPath -Recurse -File -ErrorAction SilentlyContinue
    $legacyCount = $legacyFiles.Count
    $legacySize = ($legacyFiles | Measure-Object -Property Length -Sum).Sum
    Write-Log "  legacy/: $legacyCount files, $([math]::Round($legacySize/1MB,2)) MB" "INFO"
} else {
    Write-Log "  legacy/: Not found" "WARN"
}

if (Test-Path $toBeRemovedPath) {
    $toBeRemovedFiles = Get-ChildItem -Path $toBeRemovedPath -Recurse -File -ErrorAction SilentlyContinue
    $toBeRemovedCount = $toBeRemovedFiles.Count
    $toBeRemovedSize = ($toBeRemovedFiles | Measure-Object -Property Length -Sum).Sum
    Write-Log "  ToBeRemoved/: $toBeRemovedCount files, $([math]::Round($toBeRemovedSize/1MB,2)) MB" "INFO"
} else {
    Write-Log "  ToBeRemoved/: Not found" "WARN"
}

$totalSize = $legacySize + $toBeRemovedSize
Write-Log "  Total: $($legacyCount + $toBeRemovedCount) files, $([math]::Round($totalSize/1MB,2)) MB" "INFO"
Write-Host ""

# ======================================================
# Step 3: Git Backup (Optional)
# ======================================================
if (-not $SkipBackup -and -not $DryRun) {
    Write-Log "=== Step 3: Git Backup ===" "INFO"
    
    # Check if in git repository
    $gitRoot = $null
    try {
        $gitRoot = git rev-parse --show-toplevel 2>$null
    } catch {
        $gitRoot = $null
    }
    
    if ($gitRoot -and (Test-Path (Join-Path $gitRoot ".git"))) {
        Write-Log "  Creating Git backup..." "INFO"
        
        # Check if directories are already tracked
        $legacyTracked = git ls-files "legacy/" 2>$null
        $toBeRemovedTracked = git ls-files "ToBeRemoved/" 2>$null
        
        if ($legacyTracked -or $toBeRemovedTracked) {
            Write-Log "  ⚠️  Directories are tracked in Git. Consider committing before deletion." "WARN"
            Write-Log "  Run: git add legacy/ ToBeRemoved/ && git commit -m 'Backup: legacy and ToBeRemoved before deletion'" "INFO"
        } else {
            Write-Log "  ✅ Directories are not tracked in Git (already ignored)" "INFO"
        }
    } else {
        Write-Log "  ⚠️  Not a Git repository or Git not available" "WARN"
    }
    Write-Host ""
}

# ======================================================
# Step 4: Deletion
# ======================================================
Write-Log "=== Step 4: Deletion ===" "INFO"

if ($DryRun) {
    Write-Log "  [DRY RUN] Would delete:" "INFO"
    if (Test-Path $legacyPath) {
        Write-Log "    - legacy/ ($legacyCount files, $([math]::Round($legacySize/1MB,2)) MB)" "INFO"
    }
    if (Test-Path $toBeRemovedPath) {
        Write-Log "    - ToBeRemoved/ ($toBeRemovedCount files, $([math]::Round($toBeRemovedSize/1MB,2)) MB)" "INFO"
    }
} else {
    # Confirm deletion
    Write-Host "⚠️  WARNING: This will permanently delete:" -ForegroundColor Yellow
    if (Test-Path $legacyPath) {
        Write-Host "  - legacy/ ($legacyCount files, $([math]::Round($legacySize/1MB,2)) MB)" -ForegroundColor Yellow
    }
    if (Test-Path $toBeRemovedPath) {
        Write-Host "  - ToBeRemoved/ ($toBeRemovedCount files, $([math]::Round($toBeRemovedSize/1MB,2)) MB)" -ForegroundColor Yellow
    }
    Write-Host ""
    $confirm = Read-Host "Type 'DELETE' to confirm deletion"
    
    if ($confirm -ne "DELETE") {
        Write-Log "Deletion cancelled by user." "INFO"
        exit 0
    }
    
    # Delete legacy/
    if (Test-Path $legacyPath) {
        try {
            Write-Log "  Deleting legacy/..." "INFO"
            Remove-Item -Path $legacyPath -Recurse -Force
            Write-Log "  ✅ Deleted legacy/" "INFO"
        } catch {
            Write-Log "  ❌ Failed to delete legacy/: $($_.Exception.Message)" "ERROR"
        }
    }
    
    # Delete ToBeRemoved/
    if (Test-Path $toBeRemovedPath) {
        try {
            Write-Log "  Deleting ToBeRemoved/..." "INFO"
            Remove-Item -Path $toBeRemovedPath -Recurse -Force
            Write-Log "  ✅ Deleted ToBeRemoved/" "INFO"
        } catch {
            Write-Log "  ❌ Failed to delete ToBeRemoved/: $($_.Exception.Message)" "ERROR"
        }
    }
}

# ======================================================
# Step 5: Verification (Post-deletion)
# ======================================================
if (-not $DryRun) {
    Write-Host ""
    Write-Log "=== Step 5: Post-deletion Verification ===" "INFO"
    
    $allDeleted = $true
    
    if (Test-Path $legacyPath) {
        Write-Log "  ⚠️  WARNING: legacy/ still exists!" "WARN"
        $allDeleted = $false
    } else {
        Write-Log "  ✅ legacy/ successfully deleted" "INFO"
    }
    
    if (Test-Path $toBeRemovedPath) {
        Write-Log "  ⚠️  WARNING: ToBeRemoved/ still exists!" "WARN"
        $allDeleted = $false
    } else {
        Write-Log "  ✅ ToBeRemoved/ successfully deleted" "INFO"
    }
    
    if ($allDeleted) {
        Write-Host ""
        Write-Host "✅ Cleanup completed successfully!" -ForegroundColor Green
        Write-Host "💾 Total space freed: $([math]::Round($totalSize/1MB,2)) MB" -ForegroundColor Green
        Write-Host ""
        Write-Host "💡 Next steps:" -ForegroundColor Yellow
        Write-Host "   1. Run: nx build (verify build still works)" -ForegroundColor Yellow
        Write-Host "   2. Run: nx test (verify tests still pass)" -ForegroundColor Yellow
        Write-Host "   3. Run: nx lint (verify linting still works)" -ForegroundColor Yellow
    }
}

# ======================================================
# Summary
# ======================================================
Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Summary" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan

Write-Log "=== Cleanup Summary ===" "INFO"
Write-Log "Legacy files: $legacyCount" "INFO"
Write-Log "ToBeRemoved files: $toBeRemovedCount" "INFO"
Write-Log "Total size: $([math]::Round($totalSize/1MB,2)) MB" "INFO"

Write-Host ""
Write-Host "📝 Log saved to: $LogFile" -ForegroundColor Cyan
Write-Host ""
