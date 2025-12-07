# Root Files Cleanup Script
# Moves invalid root-level files to legacy/ based on classification

param(
    [switch]$DryRun,
    [switch]$CreateBackup,
    [string]$LogFile = "traces/root_cleanup_$(Get-Date -Format 'yyyyMMdd_HHmmss').log"
)

Write-Host "=== Root Files Cleanup Script ===" -ForegroundColor Cyan
Write-Host ""

# Patterns for files that should be moved to legacy
$LegacyPatterns = @(
    '\.py$',           # Python scripts (unless in scripts/)
    '\.csv$',          # CSV files (unless in reports/ or contracts/)
    '^FINAL_.*\.md$',  # Final reports
    '^.*_REPORT\.md$', # Report files
    '^.*_STATUS\.md$', # Status files
    '^.*_COMPLETE\.md$', # Completion reports
    '^test_.*\.txt$',  # Test files
    '^.*_operations\.csv$',
    '^.*_routes\.csv$',
    '^.*_endpoints\.json$',
    '^.*_apis\.txt$',
    '^.*_traceability\.csv$',
    '^.*_screens\.csv$',
    '^.*_vars\.csv$'
)

# Files that should stay in root (allowed)
$AllowedRootFiles = @(
    'package.json',
    'pnpm-lock.yaml',
    'pnpm-workspace.yaml',
    'tsconfig.json',
    'tsconfig.base.json',
    'tsconfig.build.json',
    'tsconfig.eslint.json',
    'nx.json',
    'nest-cli.json',
    'jest.config.js',
    'vitest.workspace.ts',
    'playwright.config.ts',
    'mikro-orm.config.ts',
    'ecosystem.config.js',
    'docker-compose.yml',
    'docker-compose.production.yml',
    'eas.json',
    'app.json',
    'README.md',
    'CLAUDE.md',
    'AGENTS.md'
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

function Test-ShouldMove {
    param([string]$FileName)

    # Check if file is in allowed list
    if ($AllowedRootFiles -contains $FileName) {
        return $false
    }

    # Check if file matches legacy patterns
    foreach ($pattern in $LegacyPatterns) {
        if ($FileName -match $pattern) {
            return $true
        }
    }

    return $false
}

function Move-ToLegacy {
    param(
        [string]$SourceFile,
        [string]$Category = "misc"
    )

    $fileName = Split-Path $SourceFile -Leaf
    $legacyPath = Join-Path "legacy" "root_cleanup"
    $legacyPath = Join-Path $legacyPath $Category
    $legacyFullPath = Join-Path $legacyPath $fileName

    # Create backup if requested
    if ($CreateBackup -and -not $DryRun) {
        $backupDir = Join-Path "backups" "root_cleanup_$(Get-Date -Format 'yyyyMMdd_HHmmss')"
        if (-not (Test-Path $backupDir)) {
            New-Item -ItemType Directory -Path $backupDir -Force | Out-Null
        }
        $backupPath = Join-Path $backupDir $fileName
        Copy-Item -Path $SourceFile -Destination $backupPath -Force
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

    # Move file
    if ($DryRun) {
        Write-Log "DRY RUN: Would move '$SourceFile' to '$legacyFullPath'"
    } else {
        try {
            Move-Item -Path $SourceFile -Destination $legacyFullPath -Force
            Write-Log "Moved: '$SourceFile' -> '$legacyFullPath'"
            return $true
        } catch {
            Write-Log "ERROR: Failed to move '$SourceFile': $($_.Exception.Message)" "ERROR"
            return $false
        }
    }
    return $true
}

# Main execution
Write-Log "=== Root Files Cleanup ==="
Write-Log "Dry Run: $DryRun"
Write-Log "Create Backup: $CreateBackup"
Write-Log ""

# Create log directory
$logDir = Split-Path $LogFile -Parent
if ($logDir -and -not (Test-Path $logDir)) {
    New-Item -ItemType Directory -Path $logDir -Force | Out-Null
}

# Scan root files
$rootFiles = Get-ChildItem -Path "." -File | Where-Object { $_.Name -notmatch '^\.' }

$filesToMove = @()
$filesToKeep = @()

foreach ($file in $rootFiles) {
    if (Test-ShouldMove -FileName $file.Name) {
        $filesToMove += $file
    } else {
        $filesToKeep += $file
    }
}

Write-Log "Found $($rootFiles.Count) root files"
Write-Log "  Files to keep: $($filesToKeep.Count)"
Write-Log "  Files to move: $($filesToMove.Count)"
Write-Log ""

# Categorize files to move
$categories = @{
    'python_scripts' = @()
    'csv_reports' = @()
    'markdown_reports' = @()
    'json_data' = @()
    'test_files' = @()
    'misc' = @()
}

foreach ($file in $filesToMove) {
    if ($file.Name -match '\.py$') {
        $categories.python_scripts += $file
    } elseif ($file.Name -match '\.csv$') {
        $categories.csv_reports += $file
    } elseif ($file.Name -match '\.md$') {
        $categories.markdown_reports += $file
    } elseif ($file.Name -match '\.json$') {
        $categories.json_data += $file
    } elseif ($file.Name -match '^test_') {
        $categories.test_files += $file
    } else {
        $categories.misc += $file
    }
}

# Move files by category
$movedCount = 0
$failedCount = 0

foreach ($category in $categories.Keys) {
    $files = $categories[$category]
    if ($files.Count -gt 0) {
        Write-Log "Processing category '$category': $($files.Count) files"
        foreach ($file in $files) {
            $result = Move-ToLegacy -SourceFile $file.FullName -Category $category
            if ($result) {
                $movedCount++
            } else {
                $failedCount++
            }
        }
    }
}

Write-Log ""
Write-Log "=== Summary ==="
Write-Log "Total files scanned: $($rootFiles.Count)"
Write-Log "Files to keep: $($filesToKeep.Count)"
Write-Log "Files to move: $($filesToMove.Count)"
Write-Log "Successfully moved: $movedCount"
Write-Log "Failed moves: $failedCount"
Write-Log "Log saved to: $LogFile"

if ($DryRun) {
    Write-Log ""
    Write-Log "This was a dry run. Remove -DryRun to execute actual moves."
} else {
    Write-Log ""
    if ($failedCount -eq 0) {
        Write-Log "✅ Root cleanup completed successfully!" -ForegroundColor Green
    } else {
        Write-Log "⚠️ Root cleanup completed with $failedCount errors." -ForegroundColor Yellow
    }
}
