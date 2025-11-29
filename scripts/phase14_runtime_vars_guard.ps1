param(
    [Parameter(Mandatory=$false)]
    [switch]$FixIssues,
    [Parameter(Mandatory=$false)]
    [string]$ReportFile = "reports/parity/runtime_vars_guard_report_$((Get-Date).ToString('yyyyMMdd_HHmmss')).txt"
)

# Phase 14: Runtime Variables Guard Script
# Ensures no deprecated variables are present and validates catalog integrity

Write-Host "Phase 14: Runtime Variables Guard" -ForegroundColor Cyan
Write-Host "==================================" -ForegroundColor Cyan

$catalogPath = "contracts/runtime/Master_RUNTIME_VARS_CATALOG.csv"
$issuesFound = 0
$warnings = 0
$errors = @()
$warnings_list = @()

# Check if catalog exists
if (-not (Test-Path $catalogPath)) {
    Write-Error "Runtime variables catalog not found at: $catalogPath"
    exit 1
}

Write-Host "Loading runtime variables catalog..." -ForegroundColor Yellow
$catalogLines = Get-Content $catalogPath
# Find the CSV header line
$headerIndex = -1
for ($i = 0; $i -lt $catalogLines.Count; $i++) {
    if ($catalogLines[$i] -match '^"key"') {
        $headerIndex = $i
        break
    }
}
if ($headerIndex -eq -1) {
    Write-Error "Could not find CSV header in catalog file"
    exit 1
}
$variables = $catalogLines | Select-Object -Skip ($headerIndex + 1) | Where-Object { $_.Trim() -ne "" -and -not $_.StartsWith("#") }

Write-Host "Found $($variables.Count) runtime variables to validate" -ForegroundColor Green

# Parse CSV data (skip header row)
$csvData = $variables | ConvertFrom-Csv

# Validation checks
Write-Host "Running validation checks..." -ForegroundColor Yellow

foreach ($row in $csvData) {
    $varName = $row.key
    $status = $row.status
    $usageContext = $row.usage_context

    # Check 1: No empty status
    if (-not $status -or $status.Trim() -eq "") {
        $errors += "Variable '$varName' has empty status"
        $issuesFound++
    }

    # Check 2: Valid status values
    $validStatuses = @("used_in_code", "planned", "deprecated")
    if ($status -and $validStatuses -notcontains $status) {
        $errors += "Variable '$varName' has invalid status '$status'. Valid values: $($validStatuses -join ', ')"
        $issuesFound++
    }

    # Check 3: Deprecated variables should have explanation
    if ($status -eq "deprecated") {
        if (-not $usageContext -or $usageContext.Trim() -eq "" -or $usageContext -eq "Active runtime configuration variable") {
            $warnings_list += "Deprecated variable '$varName' should have detailed deprecation reason in usage_context"
            $warnings++
        }
    }

    # Check 4: Planned variables should have context
    if ($status -eq "planned") {
        if (-not $usageContext -or $usageContext.Trim() -eq "" -or $usageContext -eq "Active runtime configuration variable") {
            $warnings_list += "Planned variable '$varName' should have implementation context in usage_context"
            $warnings++
        }
    }

    # Check 5: No duplicate variable names
    $duplicateCount = ($csvData | Where-Object { $_.key -eq $varName }).Count
    if ($duplicateCount -gt 1) {
        $errors += "Variable '$varName' appears $duplicateCount times (duplicates not allowed)"
        $issuesFound++
    }
}

# Generate report
$report = @"
PHASE 14: Runtime Variables Guard Report
========================================

Execution Time: $((Get-Date).ToString('yyyy-MM-dd HH:mm:ss'))
Catalog File: $catalogPath
Total Variables: $($variables.Count)

VALIDATION RESULTS:
==================

Errors Found: $issuesFound
Warnings Found: $warnings
Overall Status: $(if ($issuesFound -eq 0) { "PASS" } else { "FAIL" })

DETAILED ERRORS:
"@
if ($errors.Count -eq 0) {
    $report += "`nNo errors found.`n"
} else {
    foreach ($error in $errors) {
        $report += "`n- $error"
    }
    $report += "`n"
}

$report += @"


DETAILED WARNINGS:
"@
if ($warnings_list.Count -eq 0) {
    $report += "`nNo warnings found.`n"
} else {
    foreach ($warning in $warnings_list) {
        $report += "`n- $warning"
    }
    $report += "`n"
}

$report += @"


VARIABLE STATUS SUMMARY:
"@
$statusSummary = $csvData | Group-Object -Property status | Select-Object Name, Count
foreach ($group in $statusSummary) {
    $report += "`n- $($group.Name): $($group.Count) variables"
}

$report += @"


RECOMMENDATIONS:
"@
if ($issuesFound -gt 0) {
    $report += @"
- Fix all errors before proceeding
- Review warnings and address as appropriate
- Run guard again after fixes

"@
} else {
    $report += @"
- All validations passed
- Catalog is in good standing
- Continue with normal operations

"@
}

# Output results
Write-Host "`nValidation Complete!" -ForegroundColor $(if ($issuesFound -eq 0) { "Green" } else { "Red" })
Write-Host "Errors: $issuesFound" -ForegroundColor $(if ($issuesFound -eq 0) { "Green" } else { "Red" })
Write-Host "Warnings: $warnings" -ForegroundColor Yellow

# Save report
$report | Out-File -FilePath $ReportFile -Encoding UTF8
Write-Host "Report saved to: $ReportFile" -ForegroundColor Green

# Exit with appropriate code
if ($issuesFound -gt 0) {
    Write-Host "`nGUARD FAILED: $issuesFound issues found" -ForegroundColor Red
    exit 1
} else {
    Write-Host "`nGUARD PASSED: No issues found" -ForegroundColor Green
    exit 0
}
