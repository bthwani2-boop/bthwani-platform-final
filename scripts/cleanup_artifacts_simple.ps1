# Simple cleanup for artifacts/final-build/

$legacyPath = "legacy/artifacts/old_final_build"
if (-not (Test-Path $legacyPath)) {
    New-Item -ItemType Directory -Path $legacyPath -Force | Out-Null
}

# Files to move (old reports, duplicates, etc.)
$filesToMove = @(
    "BUILD_REPORT.txt",
    "COMPLETE_REVIEW_SUMMARY.md",
    "COMPLETE_VERIFICATION_REPORT.md",
    "FINAL_100_PERCENT_VERIFICATION.md",
    "FINAL_COMPLETE_VERIFICATION_100_PERCENT.md",
    "FINAL_COVERAGE_REPORT.md",
    "FINAL_FIXES_SUMMARY.md",
    "FINAL_PARITY_REPORT.md",
    "FINAL_TYPESCRIPT_FIXES_REPORT.md",
    "FIXES_PROGRESS_REPORT.md",
    "GUARDS_REPORT.json",
    "PARITY.csv",
    "PARITY_DSH.csv",
    "RUNTIME_VARS_CATALOG.csv",
    "SCREENS_CATALOG.csv",
    "SSoT_GLOBAL_PATCH.json",
    "TRACEABILITY.csv",
    "TYPESCRIPT_FIXES_SUMMARY.md",
    "YES_100_PERCENT_ACCURATE.md"
)

foreach ($file in $filesToMove) {
    $src = "artifacts/final-build/$file"
    if (Test-Path $src) {
        Move-Item -Path $src -Destination "$legacyPath/$file" -Force
        Write-Host "Moved: $file"
    }
}

# Move old verification reports
Get-ChildItem -Path "artifacts/final-build" -Filter "VERIFICATION_REPORT_*.md" | ForEach-Object {
    Move-Item -Path $_.FullName -Destination "$legacyPath/$($_.Name)" -Force
    Write-Host "Moved: $($_.Name)"
}

# Move old snapshot (keep only latest)
$oldSnapshot = "artifacts/final-build/BThwani_Platform_SSOT_Baseline_20251130_005737.zip"
if (Test-Path $oldSnapshot) {
    Move-Item -Path $oldSnapshot -Destination "$legacyPath/BThwani_Platform_SSOT_Baseline_20251130_005737.zip" -Force
    Write-Host "Moved old snapshot"
}

Write-Host "Cleanup complete!"
