# Task 1.4.2: Update SSOT Index
# APPLY MODE - Update SSOT_INDEX.json with duplications report

param(
    [string]$RepoRoot = (Get-Location).Path
)

$ErrorActionPreference = "Stop"

# Paths
$SSOTIndexPath = Join-Path $RepoRoot "registry\SSOT_INDEX.json"
$ReportsDir = Join-Path $RepoRoot "registry\orchestrator\reports"

# Load duplications report
$duplicationsReport = Get-Content (Join-Path $ReportsDir "duplications-report.json") -Raw | ConvertFrom-Json

# Load SSOT Index
$ssotIndex = Get-Content $SSOTIndexPath -Raw | ConvertFrom-Json

# Find or create DUPLICATIONS entry
$duplicationsEntry = $ssotIndex.services | Where-Object { $_.code -eq "DUPLICATIONS" }

if (-not $duplicationsEntry) {
    # Create new entry
    $duplicationsEntry = [PSCustomObject]@{
        code = "DUPLICATIONS"
        name = "API Duplications Analysis"
        status = "ACTIVE"
        owner = "Platform Governance"
        notes = @(
            "Detected duplications across OpenAPI, Backend, and Frontend layers"
        )
        artifacts = @{}
        statistics = @{}
    }
    $ssotIndex.services += $duplicationsEntry
}

# Update artifacts
$duplicationsEntry.artifacts.report = "registry/orchestrator/reports/duplications-report.json"

# Update statistics
$duplicationsEntry.statistics = @{
    totalDuplicates = $duplicationsReport.statistics.totalDuplicates
    byType = $duplicationsReport.statistics.byType
    bySeverity = $duplicationsReport.statistics.bySeverity
    byService = $duplicationsReport.statistics.byService
    bySurface = $duplicationsReport.statistics.bySurface
}

# Update timestamp
$ssotIndex.updated_at = (Get-Date).ToUniversalTime().ToString("o")

# Save updated SSOT Index
$ssotIndex | ConvertTo-Json -Depth 10 | Out-File -FilePath $SSOTIndexPath -Encoding UTF8

Write-Host "✅ SSOT_INDEX.json updated with duplications report" -ForegroundColor Green

