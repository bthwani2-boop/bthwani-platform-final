# ======================================================
# PHASE_4: Column Coverage Validation
# Batch 1.2.2: Generate Column Coverage Report
# ======================================================
# Purpose: Validate column coverage for all SSOT CSV files
# Output: JSON report with coverage percentages
# ======================================================

param(
    [Parameter(Mandatory = $false)]
    [string]$RepoRoot = "",
    
    [Parameter(Mandatory = $false)]
    [string]$OutputPath = "registry\orchestrator\reports\phase-4-task-4.1-column-coverage.json"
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

# Ensure output directory exists
$OutputDir = Split-Path (Join-Path $RepoRoot $OutputPath) -Parent
if (-not (Test-Path $OutputDir)) {
    New-Item -ItemType Directory -Force -Path $OutputDir | Out-Null
}

$OutputFile = Join-Path $RepoRoot $OutputPath

# Define all SSOT CSV files to validate
$ssotFiles = @(
    "contracts\ui\Master_SCREENS_CATALOG.csv",
    "contracts\trace\Master_TRACEABILITY.csv",
    "contracts\runtime\Master_RUNTIME_VARS_CATALOG.csv",
    "registry\master\Master_OPERATIONS_UNIVERSE_normalized.csv",
    "registry\master\Master_OAS_OPERATIONS.csv",
    "registry\master\Master_ENDPOINT_OPENAPI_MAPPING.csv",
    "registry\master\Master_ROUTES_FRONTEND_WEB.csv",
    "registry\master\Master_ROUTES_FRONTEND_MOBILE.csv",
    "registry\master\Master_CONTROLLERS_BACKEND.csv",
    "registry\master\Master_ROUTES_BACKEND.csv",
    "registry\master\Master_DASH_ACTIONS.csv"
)

Write-Host "`n=== Column Coverage Validation ===" -ForegroundColor Green

$results = @{
    timestamp = (Get-Date).ToString("o")
    repoRoot = $RepoRoot
    files = @()
    summary = @{
        totalFiles = 0
        filesProcessed = 0
        filesCompliant = 0
        filesNonCompliant = 0
        totalRequiredColumns = 0
        totalPresentRequired = 0
        overallCoveragePercentage = 0
    }
}

foreach ($csvFile in $ssotFiles) {
    $results.summary.totalFiles++
    Write-Host "`nProcessing: $csvFile" -ForegroundColor Yellow
    
    $coverageResult = Test-SSoTColumnCoverage -CsvFilePath $csvFile -RepoRoot $RepoRoot
    
    if ($coverageResult) {
        $results.summary.filesProcessed++
        $results.summary.totalRequiredColumns += $coverageResult.requiredColumnsCount
        $results.summary.totalPresentRequired += $coverageResult.presentRequiredCount
        
        if ($coverageResult.isCompliant) {
            $results.summary.filesCompliant++
            Write-Host "  ✓ Coverage: $($coverageResult.coveragePercentage)% - COMPLIANT" -ForegroundColor Green
        } else {
            $results.summary.filesNonCompliant++
            Write-Host "  ✗ Coverage: $($coverageResult.coveragePercentage)% - NON-COMPLIANT" -ForegroundColor Red
            Write-Host "  Missing columns: $($coverageResult.missingColumns -join ', ')" -ForegroundColor Red
        }
        
        $results.files += $coverageResult
    } else {
        Write-Host "  ✗ Failed to process file" -ForegroundColor Red
        $results.files += [PSCustomObject]@{
            file = $csvFile
            error = "Failed to process"
            timestamp = (Get-Date).ToString("o")
        }
    }
}

# Calculate overall coverage percentage
if ($results.summary.totalRequiredColumns -gt 0) {
    $results.summary.overallCoveragePercentage = [Math]::Round(
        ($results.summary.totalPresentRequired / $results.summary.totalRequiredColumns) * 100, 
        2
    )
} else {
    $results.summary.overallCoveragePercentage = 100
}

# Write results to JSON
Write-Host "`n=== Writing Results ===" -ForegroundColor Green
Write-Host "Output: $OutputFile" -ForegroundColor Cyan

$results | ConvertTo-Json -Depth 10 | Out-File -FilePath $OutputFile -Encoding UTF8

Write-Host "`n=== Summary ===" -ForegroundColor Green
Write-Host "Total Files: $($results.summary.totalFiles)" -ForegroundColor Cyan
Write-Host "Files Processed: $($results.summary.filesProcessed)" -ForegroundColor Cyan
Write-Host "Files Compliant: $($results.summary.filesCompliant)" -ForegroundColor Green
Write-Host "Files Non-Compliant: $($results.summary.filesNonCompliant)" -ForegroundColor $(if ($results.summary.filesNonCompliant -eq 0) { "Green" } else { "Red" })
Write-Host "Overall Coverage: $($results.summary.overallCoveragePercentage)%" -ForegroundColor Cyan

if ($results.summary.filesCompliant -eq $results.summary.totalFiles -and $results.summary.overallCoveragePercentage -eq 100) {
    Write-Host "`n✅ ALL FILES HAVE 100% COLUMN COVERAGE" -ForegroundColor Green
    exit 0
} else {
    Write-Host "`n⚠️  Some files have incomplete column coverage" -ForegroundColor Yellow
    exit 1
}

