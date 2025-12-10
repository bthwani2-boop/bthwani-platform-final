# Task 1.4.3: Update SSOT Index
# APPLY MODE - Update SSOT_INDEX.json with unified index

param(
    [string]$RepoRoot = (Get-Location).Path
)

$ErrorActionPreference = "Stop"

# Paths
$SSOTIndexPath = Join-Path $RepoRoot "registry\SSOT_INDEX.json"
$ReportsDir = Join-Path $RepoRoot "registry\orchestrator\reports"

# Load unified index
$unifiedIndex = Get-Content (Join-Path $ReportsDir "phase1-unified-index.json") -Raw | ConvertFrom-Json

# Load SSOT Index
$ssotIndex = Get-Content $SSOTIndexPath -Raw | ConvertFrom-Json

# Find or create UNIFIED-INDEX entry
$unifiedEntry = $ssotIndex.services | Where-Object { $_.code -eq "UNIFIED-INDEX" }

if (-not $unifiedEntry) {
    # Create new entry
    $unifiedEntry = [PSCustomObject]@{
        code = "UNIFIED-INDEX"
        name = "Phase 1 Unified API Index"
        status = "ACTIVE"
        owner = "Platform Governance"
        notes = @(
            "Comprehensive unified index of all API operations across OpenAPI, Backend, and Frontend layers"
        )
        artifacts = @{}
        statistics = @{}
    }
    $ssotIndex.services += $unifiedEntry
}

# Update artifacts
$unifiedEntry.artifacts.index = "registry/orchestrator/reports/phase1-unified-index.json"

# Update statistics
$unifiedEntry.statistics = @{
    totalUniqueOperations = $unifiedIndex.index.universe.totalUniqueOperations
    servicesIndexed = ($unifiedIndex.index.byService.PSObject.Properties | Measure-Object).Count
    surfacesIndexed = ($unifiedIndex.index.bySurface.PSObject.Properties | Measure-Object).Count
    hubsIndexed = ($unifiedIndex.index.byHub.PSObject.Properties | Measure-Object).Count
    backendCoverage = $unifiedIndex.statistics.coverage.backendCoverage
    frontendCoverage = $unifiedIndex.statistics.coverage.frontendCoverage
    overallCoverage = $unifiedIndex.statistics.coverage.overallCoverage
    gaps = $unifiedIndex.statistics.gaps
    duplications = $unifiedIndex.statistics.duplications
}

# Update timestamp
$ssotIndex.updated_at = (Get-Date).ToUniversalTime().ToString("o")

# Save updated SSOT Index
$ssotIndex | ConvertTo-Json -Depth 10 | Out-File -FilePath $SSOTIndexPath -Encoding UTF8

Write-Host "✅ SSOT_INDEX.json updated with unified index" -ForegroundColor Green

