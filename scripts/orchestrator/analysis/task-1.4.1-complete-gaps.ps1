# Task 1.4.1: Complete Gaps Analysis
# APPLY MODE - Complete Step 1.4.1.8

param(
    [string]$RepoRoot = (Get-Location).Path
)

$ErrorActionPreference = "Stop"

# Paths
$ReportsDir = Join-Path $RepoRoot "registry\orchestrator\reports"
$SSOTDir = Join-Path $RepoRoot "registry\master"

# Load existing mapping report
$mappingReport = Get-Content (Join-Path $ReportsDir "endpoint-openapi-mapping.json") -Raw | ConvertFrom-Json

# Load source data
$openApiOps = Import-Csv (Join-Path $SSOTDir "Master_OPERATIONS_UNIVERSE_normalized.csv")
$backendReport = Get-Content (Join-Path $ReportsDir "backend-endpoints-discovery.json") -Raw | ConvertFrom-Json
$backendEndpoints = $backendReport.endpoints

# ============================================================================
# Step 1.4.1.8: Identify Gaps - Missing in Backend
# ============================================================================

Write-Host "=== Step 1.4.1.8: Identify Gaps - Missing in Backend ===" -ForegroundColor Cyan
Write-Host ""

# Build backend index for matching
$backendIndex = @{}
foreach ($ep in $backendEndpoints) {
    $pathLower = $ep.pathLower
    $method = $ep.method
    $key = "$pathLower|$method"
    if (-not $backendIndex.ContainsKey($key)) {
        $backendIndex[$key] = @()
    }
    $backendIndex[$key] += $ep
}

# Find OpenAPI operations without backend match
$openApiGaps = @()
foreach ($op in $openApiOps) {
    $pathLower = $op.path.ToLowerInvariant()
    $method = $op.method
    $key = "$pathLower|$method"
    
    if (-not $backendIndex.ContainsKey($key)) {
        $openApiGaps += $op
    }
}

# Find frontend calls without backend match
$frontendGaps = @()
foreach ($mapping in $mappingReport.frontendMappings) {
    if (-not $mapping.backendMatched) {
        $frontendGaps += $mapping
    }
}

# Group gaps by service/surface
$openApiGapsByService = @{}
foreach ($gap in $openApiGaps) {
    $service = $gap.service
    if (-not $service) { $service = "UNKNOWN" }
    if (-not $openApiGapsByService.ContainsKey($service)) {
        $openApiGapsByService[$service] = @()
    }
    $openApiGapsByService[$service] += $gap
}

$frontendGapsBySurface = @{}
foreach ($gap in $frontendGaps) {
    $surface = $gap.surface
    if (-not $frontendGapsBySurface.ContainsKey($surface)) {
        $frontendGapsBySurface[$surface] = @()
    }
    $frontendGapsBySurface[$surface] += $gap
}

# Update mapping report with gaps
$gapsObject = @{
    missingInOpenApi = $mappingReport.gaps.missingInOpenApi
    missingInBackend = @{
        openApi = @{
            total = $openApiGaps.Count
            byService = $openApiGapsByService
        }
        frontend = @{
            total = $frontendGaps.Count
            bySurface = $frontendGapsBySurface
        }
    }
}
$mappingReport.gaps = $gapsObject

# Update statistics (create new object to avoid property errors)
$statsObject = @{
    openApiOperations = $mappingReport.statistics.openApiOperations
    backendEndpoints = $mappingReport.statistics.backendEndpoints
    backendMatched = $mappingReport.statistics.backendMatched
    backendUnmatched = $mappingReport.statistics.backendUnmatched
    frontendCalls = $mappingReport.statistics.frontendCalls
    frontendMatched = $mappingReport.statistics.frontendMatched
    frontendUnmatched = $mappingReport.statistics.frontendUnmatched
    matchRate = $mappingReport.statistics.matchRate
    gaps = @{
        missingInOpenApi = @{
            backend = $mappingReport.statistics.backendUnmatched
            frontend = $mappingReport.statistics.frontendUnmatched
        }
        missingInBackend = @{
            openApi = $openApiGaps.Count
            frontend = $frontendGaps.Count
        }
    }
}
$mappingReport.statistics = $statsObject

# Save updated report
$reportPath = Join-Path $ReportsDir "endpoint-openapi-mapping.json"
$mappingReport | ConvertTo-Json -Depth 10 | Out-File -FilePath $reportPath -Encoding UTF8

Write-Host "  ✅ OpenAPI operations without backend: $($openApiGaps.Count)" -ForegroundColor Green
Write-Host "  ✅ Frontend calls without backend: $($frontendGaps.Count)" -ForegroundColor Green
Write-Host "  ✅ Report updated with gaps analysis" -ForegroundColor Green

