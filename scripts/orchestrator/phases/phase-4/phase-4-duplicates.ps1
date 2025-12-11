# ======================================================
# PHASE_4: Duplicate Detection Report
# Batch 2.2.1: Generate Duplicate Report
# ======================================================
# Purpose: Detect and classify duplicates in all SSOT CSV files
# Output: JSON report with all duplicates classified as critical or non-critical
# ======================================================

param(
    [Parameter(Mandatory = $false)]
    [string]$RepoRoot = "",
    
    [Parameter(Mandatory = $false)]
    [string]$OutputPath = "registry\orchestrator\reports\phase-4-task-4.2-duplicates.json",
    
    [Parameter(Mandatory = $false)]
    [string]$SpecPath = "registry\orchestrator\specs\duplicate-types-spec.json"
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
Write-Host "Repository Root: $RepoRoot" -ForegroundColor Cyan

# Load ssot-validator module
$validatorPath = Join-Path $RepoRoot "scripts\orchestrator\ssot\ssot-validator.ps1"
if (-not (Test-Path $validatorPath)) {
    Write-Error "ssot-validator.ps1 not found at: $validatorPath"
    exit 1
}

. $validatorPath

# Load duplicate types specification
$specFilePath = Join-Path $RepoRoot $SpecPath
if (-not (Test-Path $specFilePath)) {
    Write-Error "duplicate-types-spec.json not found at: $specFilePath"
    exit 1
}

try {
    $spec = Get-Content $specFilePath -Raw -Encoding UTF8 | ConvertFrom-Json
} catch {
    Write-Error "Failed to parse duplicate-types-spec.json: $_"
    exit 1
}

# Collect all unique affected files from specification
$allAffectedFiles = @()
foreach ($criticalType in $spec.criticalDuplicateTypes) {
    foreach ($file in $criticalType.affectedFiles) {
        if ($file -notin $allAffectedFiles) {
            $allAffectedFiles += $file
        }
    }
}
foreach ($nonCriticalType in $spec.nonCriticalDuplicateTypes) {
    foreach ($file in $nonCriticalType.affectedFiles) {
        if ($file -notin $allAffectedFiles) {
            $allAffectedFiles += $file
        }
    }
}

Write-Host "Found $($allAffectedFiles.Count) unique SSOT files to process" -ForegroundColor Cyan

# Run duplicate detection for all files
Write-Host "Running duplicate detection..." -ForegroundColor Cyan
$allResults = Find-SSoTDuplicates -RepoRoot $RepoRoot

if (-not $allResults) {
    Write-Error "Duplicate detection failed"
    exit 1
}

# Ensure output directory exists
$OutputDir = Split-Path (Join-Path $RepoRoot $OutputPath) -Parent
if (-not (Test-Path $OutputDir)) {
    New-Item -ItemType Directory -Force -Path $OutputDir | Out-Null
}

$OutputFile = Join-Path $RepoRoot $OutputPath

# Build comprehensive report
$report = [PSCustomObject]@{
    timestamp = (Get-Date).ToString("o")
    phase = "PHASE_4"
    task = "4.2"
    taskName = "Duplicate Detection Report"
    repoRoot = $RepoRoot
    specVersion = $spec.specVersion
    specPath = $SpecPath
    summary = [PSCustomObject]@{
        totalFilesProcessed = $allResults.summary.filesProcessed
        totalFilesSkipped = $allResults.summary.filesSkipped
        totalDuplicates = $allResults.summary.totalDuplicates
        criticalDuplicates = $allResults.summary.criticalDuplicates
        nonCriticalDuplicates = $allResults.summary.nonCriticalDuplicates
        zeroCriticalUnclassified = $allResults.summary.zeroCriticalUnclassified
        allDuplicatesClassified = $allResults.summary.allDuplicatesClassified
    }
    duplicatesByType = @{
        operationId = @($allResults.duplicates | Where-Object { $_.type -eq "operationId" })
        path = @($allResults.duplicates | Where-Object { $_.type -eq "path" })
        screen_id = @($allResults.duplicates | Where-Object { $_.type -eq "screen_id" })
        runtime_var_key = @($allResults.duplicates | Where-Object { $_.type -eq "runtime_var_key" })
        op_uid = @($allResults.duplicates | Where-Object { $_.type -eq "op_uid" })
        route_uid = @($allResults.duplicates | Where-Object { $_.type -eq "route_uid" })
        controller_uid = @($allResults.duplicates | Where-Object { $_.type -eq "controller_uid" })
        call_uid = @($allResults.duplicates | Where-Object { $_.type -eq "call_uid" })
        mapping_uid = @($allResults.duplicates | Where-Object { $_.type -eq "mapping_uid" })
    }
    duplicatesBySeverity = @{
        CRITICAL = @($allResults.criticalDuplicates)
        MEDIUM = @($allResults.nonCriticalDuplicates | Where-Object { $_.severity -eq "MEDIUM" })
        LOW = @($allResults.nonCriticalDuplicates | Where-Object { $_.severity -eq "LOW" })
        HARMLESS = @($allResults.nonCriticalDuplicates | Where-Object { $_.severity -eq "HARMLESS" })
    }
    duplicatesByFile = @{}
    filesProcessed = $allResults.filesProcessed
    filesSkipped = $allResults.filesSkipped
    allDuplicates = $allResults.duplicates
}

# Group duplicates by file
foreach ($duplicate in $allResults.duplicates) {
    $file = $duplicate.file
    if (-not $report.duplicatesByFile.ContainsKey($file)) {
        $report.duplicatesByFile[$file] = @()
    }
    $report.duplicatesByFile[$file] += $duplicate
}

# Convert hashtable to array of objects for JSON serialization
$duplicatesByFileArray = @()
foreach ($file in $report.duplicatesByFile.Keys) {
    $duplicatesByFileArray += [PSCustomObject]@{
        file = $file
        duplicates = $report.duplicatesByFile[$file]
        count = $report.duplicatesByFile[$file].Count
        criticalCount = ($report.duplicatesByFile[$file] | Where-Object { $_.severity -eq "CRITICAL" }).Count
        nonCriticalCount = ($report.duplicatesByFile[$file] | Where-Object { $_.severity -ne "CRITICAL" }).Count
    }
}
$report.duplicatesByFile = $duplicatesByFileArray

# Save report
try {
    $json = $report | ConvertTo-Json -Depth 20
    [System.IO.File]::WriteAllText($OutputFile, $json, [System.Text.Encoding]::UTF8)
    Write-Host "Report saved to: $OutputFile" -ForegroundColor Green
} catch {
    Write-Error "Failed to save report: $_"
    exit 1
}

# Display summary
Write-Host ""
Write-Host "=== DUPLICATE DETECTION SUMMARY ===" -ForegroundColor Cyan
Write-Host "Total Duplicates: $($report.summary.totalDuplicates)" -ForegroundColor $(if ($report.summary.totalDuplicates -eq 0) { "Green" } else { "Yellow" })
Write-Host "Critical Duplicates: $($report.summary.criticalDuplicates)" -ForegroundColor $(if ($report.summary.criticalDuplicates -eq 0) { "Green" } else { "Red" })
Write-Host "Non-Critical Duplicates: $($report.summary.nonCriticalDuplicates)" -ForegroundColor Yellow
Write-Host "Files Processed: $($report.summary.totalFilesProcessed)" -ForegroundColor Cyan
Write-Host "Files Skipped: $($report.summary.totalFilesSkipped)" -ForegroundColor $(if ($report.summary.totalFilesSkipped -eq 0) { "Green" } else { "Yellow" })
Write-Host ""
Write-Host "Zero Critical Unclassified: $($report.summary.zeroCriticalUnclassified)" -ForegroundColor $(if ($report.summary.zeroCriticalUnclassified) { "Green" } else { "Red" })
Write-Host "All Duplicates Classified: $($report.summary.allDuplicatesClassified)" -ForegroundColor $(if ($report.summary.allDuplicatesClassified) { "Green" } else { "Yellow" })

if ($report.summary.criticalDuplicates -gt 0) {
    Write-Host ""
    Write-Host "⚠️  WARNING: Critical duplicates found! These must be resolved before PHASE_4 completion." -ForegroundColor Red
    exit 1
} else {
    Write-Host ""
    Write-Host "✅ No critical duplicates found. PHASE_4 duplicate detection requirement met." -ForegroundColor Green
    exit 0
}

