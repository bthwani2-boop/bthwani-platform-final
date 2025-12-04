# Generate Monthly SSoT Audit Report
# Comprehensive monthly status report for BThwani Platform SSoT

Write-Host "=========================================" -ForegroundColor Yellow
Write-Host "📊 SSoT Monthly Audit Report Generator" -ForegroundColor Green
Write-Host "📅 $(Get-Date -Format 'MMMM yyyy')" -ForegroundColor Cyan
Write-Host "=========================================" -ForegroundColor Yellow

$reportDate = Get-Date -Format "yyyy-MM"
$reportPath = "reports/monthly_audit_${reportDate}.md"

# Initialize metrics
$metrics = @{
    "OASOperations" = 0
    "TRACEOperations" = 0
    "CoveragePercent" = 0
    "ServiceCount" = 0
    "IssuesFound" = 0
    "HealthScore" = 100
}

Write-Host "`n📋 Collecting metrics..." -ForegroundColor Blue

# 1. Load core data
try {
    $oasData = Import-Csv "contracts/master/Master_OAS_OPERATIONS.csv"
    $traceData = Import-Csv "contracts/trace/Master_TRACEABILITY.csv"
    $metrics.OASOperations = $oasData.Count
    $metrics.TRACEOperations = $traceData.Count

    Write-Host "✅ Data loaded: $($metrics.OASOperations) OAS ops, $($metrics.TRACEOperations) TRACE records" -ForegroundColor Green
} catch {
    Write-Host "❌ Error loading data: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

# 2. Calculate coverage
$traceWithBoth = $traceData | Where-Object { $_.Method -and $_.Path -and $_.Method -ne "" -and $_.Path -ne "" }
$oasEndpoints = $oasData | ForEach-Object { "$($_.method) $($_.path)" } | Sort-Object | Get-Unique
$traceEndpoints = $traceWithBoth | ForEach-Object { "$($_.Method) $($_.Path)" } | Sort-Object | Get-Unique

$matches = Compare-Object -ReferenceObject $oasEndpoints -DifferenceObject $traceEndpoints -IncludeEqual |
    Where-Object { $_.SideIndicator -eq "==" }

$metrics.CoveragePercent = [math]::Round(($matches.Count / $oasEndpoints.Count) * 100, 2)

# 3. Analyze services
$serviceStats = $oasData | Group-Object service_code | Sort-Object Count -Descending
$metrics.ServiceCount = $serviceStats.Count

# 4. Check for issues
$issues = @()

# Check for duplicates
$duplicates = $oasData | Group-Object operationId | Where-Object { $_.Count -gt 1 }
if ($duplicates.Count -gt 0) {
    $issues += "Found $($duplicates.Count) duplicate operationIds"
    $metrics.IssuesFound += $duplicates.Count
}

# Check for missing service codes
$missingCodes = $oasData | Where-Object { !$_.service_code -or $_.service_code -eq "" -or $_.service_code -eq "UNKNOWN" }
if ($missingCodes.Count -gt 0) {
    $issues += "Found $($missingCodes.Count) operations with missing service_code"
    $metrics.IssuesFound += $missingCodes.Count
}

# Calculate health score
$metrics.HealthScore = 100
$metrics.HealthScore -= ($metrics.IssuesFound * 5)  # -5 points per issue
if ($metrics.CoveragePercent -lt 65) { $metrics.HealthScore -= 10 }
$metrics.HealthScore = [math]::Max(0, $metrics.HealthScore)

Write-Host "📊 Metrics calculated - Health Score: $($metrics.HealthScore)/100" -ForegroundColor Cyan

# Generate report
Write-Host "`n📄 Generating report..." -ForegroundColor Blue

# Create simple report
$healthStatus = if ($metrics.HealthScore -ge 90) { "EXCELLENT" }
elseif ($metrics.HealthScore -ge 75) { "GOOD" }
elseif ($metrics.HealthScore -ge 60) { "FAIR" }
else { "POOR" }

$reportLines = @(
    "# SSoT Monthly Audit Report",
    "**Report Period:** $(Get-Date -Format 'MMMM yyyy')",
    "**Generated:** $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')",
    "",
    "## Executive Summary",
    "",
    "Overall Health Score: $($metrics.HealthScore)/100",
    "Status: $healthStatus",
    "",
    "## Key Metrics",
    "",
    "| Metric | Value | Status |",
    "|--------|-------|--------|",
    "| OAS Operations | $($metrics.OASOperations) | Active |",
    "| TRACE Records | $($metrics.TRACEOperations) | Active |"
)

# Add coverage line with proper formatting
$coverageStatus = if ($metrics.CoveragePercent -ge 65) { "Good" } else { "Needs Attention" }
$reportLines += "| Coverage (OAS ↔ TRACE) | $($metrics.CoveragePercent)% | $coverageStatus |"

# Add services line
$reportLines += "| Services | $($metrics.ServiceCount) | Classified |"

# Add issues line with proper formatting
$issuesStatus = if ($metrics.IssuesFound -eq 0) { "None" } else { "Found" }
$reportLines += "| Data Quality Issues | $($metrics.IssuesFound) | $issuesStatus |"

$reportLines += @(
    "",
    "",
    "## Coverage Analysis",
    "",
    "- Unique OAS Endpoints: $($oasEndpoints.Count)",
    "- TRACE Endpoints with Method+Path: $($traceEndpoints.Count)",
    "- Matching Endpoints: $($matches.Count)",
    "- Coverage Percentage: $($metrics.CoveragePercent)%",
    "",
    "## Issues Found",
    ""
)

# Add issues
if ($issues.Count -gt 0) {
    foreach ($issue in $issues) {
        $reportLines += "- $issue"
    }
} else {
    $reportLines += "- No issues found - system is healthy"
}

$reportLines += @(
    "",
    "## Service Distribution (Top 5)",
    "",
    "| Service | Operations | Percentage |",
    "|---------|------------|------------|"
)

# Add top 5 services
$serviceStats | Select-Object -First 5 | ForEach-Object {
    $percentage = [math]::Round(($_.Count / $metrics.OASOperations) * 100, 1)
    $reportLines += "| $($_.Name) | $($_.Count) | ${percentage}% |"
}

$reportLines += @(
    "",
    "---",
    "*Report generated automatically by generate_monthly_audit.ps1*"
)

# Save report
$reportContent | Out-File -FilePath $reportPath -Encoding UTF8

Write-Host "✅ Report generated: $reportPath" -ForegroundColor Green
Write-Host "📊 Health Score: $($metrics.HealthScore)/100" -ForegroundColor $(if ($metrics.HealthScore -ge 80) { "Green" } else { "Yellow" })

# Summary
Write-Host "`n📋 Monthly Audit Complete" -ForegroundColor Green
Write-Host "Key Findings:" -ForegroundColor Cyan
Write-Host "  - Coverage: $($metrics.CoveragePercent)%" -ForegroundColor White
Write-Host "  - Services: $($metrics.ServiceCount)" -ForegroundColor White
Write-Host "  - Issues: $($metrics.IssuesFound)" -ForegroundColor White
Write-Host "  - Health: $($metrics.HealthScore)/100" -ForegroundColor White
