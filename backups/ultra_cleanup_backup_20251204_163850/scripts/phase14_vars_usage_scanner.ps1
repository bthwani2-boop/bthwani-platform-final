param(
    [Parameter(Mandatory=$false)]
    [string]$TargetService = "ALL",
    [Parameter(Mandatory=$false)]
    [string]$VarPattern = "*",
    [Parameter(Mandatory=$false)]
    [string]$OutputFile = "reports/parity/runtime_vars_usage_scan_$((Get-Date).ToString('yyyyMMdd_HHmmss')).csv"
)

# Phase 14: Runtime Variables Usage Scanner
# Scans codebase for usage of runtime variables from Master_RUNTIME_VARS_CATALOG.csv

Write-Host "Phase 14: Runtime Variables Usage Scanner" -ForegroundColor Cyan
Write-Host "===========================================" -ForegroundColor Cyan

# Load runtime variables catalog
$catalogPath = "contracts/runtime/Master_RUNTIME_VARS_CATALOG.csv"
$catalogLines = Get-Content $catalogPath
$headerLines = $catalogLines | Where-Object { $_ -match "^#" } | Measure-Object | Select-Object -ExpandProperty Count
$variables = $catalogLines | Select-Object -Skip $headerLines | Where-Object { $_.Trim() -ne "" }

Write-Host "Found $($variables.Count) runtime variables to scan" -ForegroundColor Green

# Define search directories
$searchDirs = @("services", "apps", "web")

# Prepare results array
$results = @()

# Filter variables by pattern
$filteredVars = $variables | Where-Object { $_ -like $VarPattern }

Write-Host "Scanning for $($filteredVars.Count) variables matching pattern: $VarPattern" -ForegroundColor Yellow

$scanCount = 0
$totalFiles = 0

foreach ($dir in $searchDirs) {
    if (-not (Test-Path $dir)) { continue }

    Write-Host "Scanning directory: $dir" -ForegroundColor Gray

    # Get all relevant files
    $files = Get-ChildItem -Path $dir -Recurse -Include "*.ts","*.js","*.tsx","*.jsx","*.py" -ErrorAction SilentlyContinue
    $totalFiles += $files.Count

    foreach ($file in $files) {
        try {
            $fileContent = Get-Content $file.FullName -Raw
            if (-not $fileContent) { continue }

            foreach ($var in $filteredVars) {
                $scanCount++

                # Search for the variable name
                $matches = [regex]::Matches($fileContent, [regex]::Escape($var))

                if ($matches.Count -gt 0) {
                    $result = [PSCustomObject]@{
                        variable_name = $var
                        found_in_file = $file.FullName
                        relative_path = $file.FullName.Replace((Get-Location).Path + "\", "")
                        match_count = $matches.Count
                        scan_timestamp = (Get-Date).ToString("yyyy-MM-dd HH:mm:ss")
                        target_service = $TargetService
                        var_prefix = ($var -split "_")[1]
                    }
                    $results += $result

                    Write-Host "  Found '$var' in $($file.Name) ($($matches.Count) matches)" -ForegroundColor Green
                }

                # Progress indicator
                if ($scanCount % 1000 -eq 0) {
                    Write-Host "  Processed $scanCount variable-file combinations..." -ForegroundColor Gray
                }
            }
        } catch {
            # Skip files that can't be read
            continue
        }
    }
}

Write-Host "`nScan completed!" -ForegroundColor Cyan
Write-Host "Total files scanned: $totalFiles" -ForegroundColor Cyan
Write-Host "Total variable-file combinations checked: $scanCount" -ForegroundColor Cyan
Write-Host "Variables found in code: $($results.Count)" -ForegroundColor Cyan

# Group results by variable for summary
$varUsage = $results | Group-Object -Property variable_name | Select-Object Name, Count

# Export detailed results
if ($results.Count -gt 0) {
    $results | Export-Csv -Path $OutputFile -NoTypeInformation -Encoding UTF8
    Write-Host "Detailed results exported to: $OutputFile" -ForegroundColor Green
}

# Create summary report
$summaryFile = $OutputFile.Replace(".csv", "_summary.txt")
$summary = "PHASE 14: Runtime Variables Usage Scan Summary`n=============================================`n`nScan Parameters:`n- Target Service: $TargetService`n- Variable Pattern: $VarPattern`n- Search Directories: $($searchDirs -join ', ')`n- Scan Timestamp: $((Get-Date).ToString('yyyy-MM-dd HH:mm:ss'))`n`nResults:`n- Total Variables Scanned: $($filteredVars.Count)`n- Total Files Scanned: $totalFiles`n- Variables Found in Code: $($varUsage.Count)`n- Total Usage Instances: $($results.Count)`n`nTop 10 Most Used Variables:`n"

$topVars = $varUsage | Sort-Object Count -Descending | Select-Object -First 10
foreach ($var in $topVars) {
    $summary += "`n- $($var.Name): $($var.Count) files"
}

$summary += "`n`nVariables Not Found Anywhere:`n"

$foundVars = $results | Select-Object -ExpandProperty variable_name -Unique
$notFoundVars = $filteredVars | Where-Object { $_ -notin $foundVars }

foreach ($var in $notFoundVars) {
    $summary += "`n- $var"
}

$summary | Out-File -FilePath $summaryFile -Encoding UTF8
Write-Host "Summary report saved to: $summaryFile" -ForegroundColor Green

Write-Host "`nPhase 14 scan completed successfully!" -ForegroundColor Cyan