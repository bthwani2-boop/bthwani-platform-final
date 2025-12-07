# Cleanup artifacts/final-build/ - Remove old/unnecessary files
# Keep only Phase 20 generated files

param(
    [switch]$DryRun,
    [string]$LogFile = "traces/artifacts_cleanup_$(Get-Date -Format 'yyyyMMdd_HHmmss').log"
)

Write-Host "=== Cleanup artifacts/final-build/ ===" -ForegroundColor Cyan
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

$artifactsDir = "artifacts/final-build"
if (-not (Test-Path $artifactsDir)) {
    Write-Log "ERROR: artifacts/final-build/ directory not found" "ERROR"
    exit 1
}

# Files to KEEP (Phase 20 generated)
$keepFiles = @(
    "Master_OpenAPI.yaml",
    "Master_SCREENS_CATALOG.csv",
    "Master_TRACEABILITY.csv",
    "Master_RUNTIME_VARS_CATALOG.csv",
    "PARITY_REPORT.md",
    "COVERAGE_REPORT.md",
    "FINAL_SUMMARY.md",
    "BThwani_Platform_SSOT_Baseline_*.zip"
)

# Directories to KEEP
$keepDirs = @(
    "traces"
)

$movedCount = 0
$deletedCount = 0

Write-Log "Scanning artifacts/final-build/ for cleanup..."

# Get all files
$allFiles = Get-ChildItem -Path $artifactsDir -File

foreach ($file in $allFiles) {
    $shouldKeep = $false
    
    # Check if file should be kept
    foreach ($pattern in $keepFiles) {
        if ($file.Name -like $pattern) {
            $shouldKeep = $true
            break
        }
    }
    
    if (-not $shouldKeep) {
        $legacyPath = Join-Path "legacy" "artifacts"
        $legacyPath = Join-Path $legacyPath "old_final_build"
        $legacyFullPath = Join-Path $legacyPath $file.Name
        
        if ($DryRun) {
            Write-Log "DRY RUN: Would move '$($file.FullName)' to '$legacyFullPath'"
            $movedCount++
        } else {
            # Create legacy directory
            if (-not (Test-Path $legacyPath)) {
                New-Item -ItemType Directory -Path $legacyPath -Force | Out-Null
            }
            
            try {
                Move-Item -Path $file.FullName -Destination $legacyFullPath -Force
                Write-Log "Moved: '$($file.Name)' -> legacy/artifacts/old_final_build/"
                $movedCount++
            } catch {
                Write-Log "ERROR: Failed to move '$($file.Name)': $($_.Exception.Message)" "ERROR"
            }
        }
    }
}

# Clean up old zip files (keep only the latest)
$zipFiles = Get-ChildItem -Path $artifactsDir -Filter "BThwani_Platform_SSOT_Baseline_*.zip" | Sort-Object LastWriteTime -Descending
if ($zipFiles.Count -gt 1) {
    $latestZip = $zipFiles[0]
    foreach ($zip in $zipFiles[1..($zipFiles.Count-1)]) {
        $legacyPath = Join-Path "legacy" "artifacts"
        $legacyPath = Join-Path $legacyPath "old_final_build"
        $legacyFullPath = Join-Path $legacyPath $zip.Name
        
        if ($DryRun) {
            Write-Log "DRY RUN: Would move old snapshot '$($zip.Name)' to '$legacyFullPath'"
        } else {
            if (-not (Test-Path $legacyPath)) {
                New-Item -ItemType Directory -Path $legacyPath -Force | Out-Null
            }
            Move-Item -Path $zip.FullName -Destination $legacyFullPath -Force
            Write-Log "Moved old snapshot: '$($zip.Name)' -> legacy/artifacts/old_final_build/"
            $movedCount++
        }
    }
    Write-Log "Kept latest snapshot: $($latestZip.Name)"
}

Write-Log ""
Write-Log "=== Summary ==="
Write-Log "Files moved to legacy: $movedCount"
Write-Log "Log saved to: $LogFile"

if ($DryRun) {
    Write-Log ""
    Write-Log "This was a dry run. Remove -DryRun to execute actual moves."
} else {
    Write-Log ""
    Write-Log "✅ Artifacts cleanup completed!" -ForegroundColor Green
}
