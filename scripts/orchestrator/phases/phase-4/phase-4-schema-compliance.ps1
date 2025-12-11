# ======================================================
# PHASE_4: Schema Compliance Report
# Batch 3.2.1: Generate Schema Compliance Report
# ======================================================
# Purpose: Validate all SSOT files against their schemas (CSV, YAML, JSON)
# Output: JSON report with compliance status and violations
# ======================================================

param(
    [Parameter(Mandatory = $false)]
    [string]$RepoRoot = "",
    
    [Parameter(Mandatory = $false)]
    [string]$OutputPath = "registry\orchestrator\reports\phase-4-task-4.3-schema-compliance.json"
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

# Get list of SSOT files to validate
$ssotFiles = @()

# CSV files (from column coverage report or known list)
$csvFiles = @(
    'contracts\ui\Master_SCREENS_CATALOG.csv',
    'contracts\trace\Master_TRACEABILITY.csv',
    'contracts\runtime\Master_RUNTIME_VARS_CATALOG.csv',
    'registry\master\Master_OPERATIONS_UNIVERSE_normalized.csv',
    'registry\master\Master_OAS_OPERATIONS.csv',
    'registry\master\Master_ROUTES_BACKEND.csv',
    'registry\master\Master_ROUTES_FRONTEND_WEB.csv',
    'registry\master\Master_ROUTES_FRONTEND_MOBILE.csv',
    'registry\master\Master_DASH_ACTIONS.csv',
    'registry\master\Master_CONTROLLERS_BACKEND.csv',
    'registry\master\Master_ENDPOINT_OPENAPI_MAPPING.csv'
)

# YAML files
$yamlFiles = @(
    'contracts\master\Master_OpenAPI.yaml'
)

# JSON files
$jsonFiles = @(
    'registry\SSOT_INDEX.json'
)

# Validate CSV files
Write-Host "Validating CSV files..." -ForegroundColor Cyan
$csvResults = @()
foreach ($csvFile in $csvFiles) {
    $fullPath = Join-Path $RepoRoot $csvFile
    if (Test-Path $fullPath) {
        try {
            $result = Test-SSoTCSVSchema -RepoRoot $RepoRoot -CsvFilePath $csvFile -ErrorAction Stop
            if ($result) {
                $csvResults += $result
                Write-Host "  $csvFile : $(if ($result.isValid) { 'VALID' } else { 'INVALID' })" -ForegroundColor $(if ($result.isValid) { 'Green' } else { 'Red' })
            }
        } catch {
            Write-Host "Failed to validate $csvFile : $_" -ForegroundColor Yellow
        }
    }
}

# Validate YAML files
Write-Host "Validating YAML files..." -ForegroundColor Cyan
$yamlResults = @()
foreach ($yamlFile in $yamlFiles) {
    $fullPath = Join-Path $RepoRoot $yamlFile
    if (Test-Path $fullPath) {
        try {
            $result = Test-SSoTOpenAPISchema -RepoRoot $RepoRoot -OpenAPIFilePath $yamlFile -ErrorAction Stop
            if ($result) {
                $yamlResults += $result
                Write-Host "  $yamlFile : $(if ($result.isValid) { 'VALID' } else { 'INVALID' })" -ForegroundColor $(if ($result.isValid) { 'Green' } else { 'Red' })
            }
        } catch {
            Write-Warn "Failed to validate $yamlFile : $_"
        }
    }
}

# Validate JSON files
Write-Host "Validating JSON files..." -ForegroundColor Cyan
$jsonResults = @()
foreach ($jsonFile in $jsonFiles) {
    $fullPath = Join-Path $RepoRoot $jsonFile
    if (Test-Path $fullPath) {
        try {
            $result = Test-SSoTJSONSchema -RepoRoot $RepoRoot -JsonFilePath $jsonFile -ErrorAction Stop
            if ($result) {
                $jsonResults += $result
                Write-Host "  $jsonFile : $(if ($result.isValid) { 'VALID' } else { 'INVALID' })" -ForegroundColor $(if ($result.isValid) { 'Green' } else { 'Red' })
            }
        } catch {
            Write-Warn "Failed to validate $jsonFile : $_"
        }
    }
}

# Build comprehensive report
$totalFiles = $csvResults.Count + $yamlResults.Count + $jsonResults.Count
$validFiles = ($csvResults | Where-Object { $_.isValid -eq $true }).Count + 
              ($yamlResults | Where-Object { $_.isValid -eq $true }).Count + 
              ($jsonResults | Where-Object { $_.isValid -eq $true }).Count
$invalidFiles = $totalFiles - $validFiles

$totalErrors = ($csvResults | Measure-Object -Property { $_.summary.totalErrors } -Sum).Sum + 
               ($yamlResults | Measure-Object -Property { $_.summary.totalErrors } -Sum).Sum + 
               ($jsonResults | Measure-Object -Property { $_.summary.totalErrors } -Sum).Sum

$totalWarnings = ($csvResults | Measure-Object -Property { $_.summary.totalWarnings } -Sum).Sum + 
                 ($yamlResults | Measure-Object -Property { $_.summary.totalWarnings } -Sum).Sum + 
                 ($jsonResults | Measure-Object -Property { $_.summary.totalWarnings } -Sum).Sum

$compliancePercentage = if ($totalFiles -gt 0) { ($validFiles / $totalFiles) * 100.0 } else { 0.0 }

$report = [PSCustomObject]@{
    timestamp = (Get-Date).ToString("o")
    phase = "PHASE_4"
    task = "4.3"
    taskName = "Schema Compliance Report"
    repoRoot = $RepoRoot
    summary = [PSCustomObject]@{
        totalFiles = $totalFiles
        validFiles = $validFiles
        invalidFiles = $invalidFiles
        compliancePercentage = [Math]::Round($compliancePercentage, 2)
        totalErrors = $totalErrors
        totalWarnings = $totalWarnings
    }
    csvFiles = $csvResults
    yamlFiles = $yamlResults
    jsonFiles = $jsonResults
}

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
Write-Host "=== SCHEMA COMPLIANCE SUMMARY ===" -ForegroundColor Cyan
Write-Host "Total Files: $totalFiles" -ForegroundColor Cyan
Write-Host "Valid Files: $validFiles" -ForegroundColor $(if ($validFiles -eq $totalFiles) { 'Green' } else { 'Yellow' })
Write-Host "Invalid Files: $invalidFiles" -ForegroundColor $(if ($invalidFiles -eq 0) { 'Green' } else { 'Red' })
Write-Host "Compliance: $([Math]::Round($compliancePercentage, 2))%" -ForegroundColor $(if ($compliancePercentage -eq 100) { 'Green' } else { 'Yellow' })
Write-Host "Total Errors: $totalErrors" -ForegroundColor $(if ($totalErrors -eq 0) { 'Green' } else { 'Red' })
Write-Host "Total Warnings: $totalWarnings" -ForegroundColor $(if ($totalWarnings -eq 0) { 'Green' } else { 'Yellow' })

if ($compliancePercentage -eq 100 -and $totalErrors -eq 0) {
    Write-Host ""
    Write-Host "✅ 100% Schema Compliance Achieved!" -ForegroundColor Green
    exit 0
} else {
    Write-Host ""
    Write-Host "⚠️  Schema compliance issues found. Review report for details." -ForegroundColor Yellow
    exit 1
}

