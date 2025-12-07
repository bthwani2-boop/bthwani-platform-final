# SSoT Automated Maintenance System
# Comprehensive automation for SSoT quality assurance and maintenance

param(
    [switch]$FullMaintenance,
    [switch]$QuickCheck,
    [switch]$GenerateReports,
    [switch]$BackupData,
    [switch]$ValidateConsistency,
    [string]$LogLevel = "Info"
)

# Configuration
$config = @{
    "LogPath" = Join-Path $PSScriptRoot "..\traces\ssot_maintenance_$(Get-Date -Format 'yyyy-MM-dd').log"
    "BackupPath" = Join-Path $PSScriptRoot "..\backups\ssot_$(Get-Date -Format 'yyyy-MM-dd_HH-mm-ss')"
    "ReportsPath" = Join-Path $PSScriptRoot "..\reports\maintenance"
    "MasterPath" = Join-Path $PSScriptRoot "..\registry\master"
}

# Ensure directories exist
@($config.LogPath, $config.BackupPath, $config.ReportsPath) | ForEach-Object {
    $dir = Split-Path $_ -Parent
    if (!(Test-Path $dir)) { New-Item -ItemType Directory -Path $dir -Force | Out-Null }
}

# Logging function
function Write-Log {
    param([string]$Message, [string]$Level = "Info")
    $timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
    $logMessage = "[$timestamp] [$Level] $Message"

    # Console output with color
    switch ($Level) {
        "Error" { Write-Host $logMessage -ForegroundColor Red }
        "Warning" { Write-Host $logMessage -ForegroundColor Yellow }
        "Success" { Write-Host $logMessage -ForegroundColor Green }
        "Info" { Write-Host $logMessage -ForegroundColor Cyan }
        default { Write-Host $logMessage }
    }

    # File output
    Add-Content -Path $config.LogPath -Value $logMessage
}

# File integrity check
function Test-FileIntegrity {
    Write-Log "Checking file integrity..." "Info"

    $masterFiles = @(
        "Master_OAS_OPERATIONS.csv",
        "Master_TRACEABILITY.csv",
        "Master_OpenAPI.yaml",
        "Master_OPERATIONS_UNIVERSE_normalized.csv"
    )

    $integrityIssues = 0

    foreach ($file in $masterFiles) {
        $filePath = Join-Path $config.MasterPath $file
        if (!(Test-Path $filePath)) {
            Write-Log "MISSING: $file" "Error"
            $integrityIssues++
        } else {
            # Check file size (basic integrity check)
            $fileSize = (Get-Item $filePath).Length
            if ($fileSize -eq 0) {
                Write-Log "EMPTY: $file" "Error"
                $integrityIssues++
            } else {
                Write-Log "OK: $file ($fileSize bytes)" "Success"
            }
        }
    }

    return $integrityIssues
}

# Data consistency validation
function Test-DataConsistency {
    Write-Log "Validating data consistency..." "Info"

    $consistencyIssues = 0

    try {
        # Load OAS operations
        $oasPath = Join-Path $config.MasterPath "Master_OAS_OPERATIONS.csv"
        if (Test-Path $oasPath) {
            $oasData = Import-Csv $oasPath

            # Check for duplicates
            $duplicates = $oasData | Group-Object operationId | Where-Object { $_.Count -gt 1 }
            if ($duplicates.Count -gt 0) {
                Write-Log "Found $($duplicates.Count) duplicate operationIds" "Warning"
                $consistencyIssues += $duplicates.Count
            }

            # Check for missing service codes
            $missingCodes = $oasData | Where-Object { !$_.service_code -or $_.service_code -eq "" -or $_.service_code -eq "UNKNOWN" }
            if ($missingCodes.Count -gt 0) {
                Write-Log "Found $($missingCodes.Count) operations with missing service_code" "Warning"
                $consistencyIssues += $missingCodes.Count
            }

            Write-Log "OAS validation: $($oasData.Count) operations, $consistencyIssues issues" "Info"
        } else {
            Write-Log "OAS file not found for consistency check" "Error"
            $consistencyIssues++
        }
    } catch {
        Write-Log "Error during data consistency check: $($_.Exception.Message)" "Error"
        $consistencyIssues++
    }

    return $consistencyIssues
}

# Coverage analysis
function Test-CoverageAnalysis {
    Write-Log "Analyzing coverage metrics..." "Info"

    try {
        $oasPath = Join-Path $config.MasterPath "Master_OAS_OPERATIONS.csv"
        $tracePath = Join-Path $config.MasterPath "Master_TRACEABILITY.csv"

        if ((Test-Path $oasPath) -and (Test-Path $tracePath)) {
            $oasCount = (Import-Csv $oasPath).Count
            $traceCount = (Import-Csv $tracePath).Count

            $coverage = [math]::Round(($oasCount / $traceCount) * 100, 2)
            Write-Log "Coverage OAS↔TRACE: $coverage%" "Info"

            if ($coverage -lt 65) {
                Write-Log "Coverage below recommended threshold (65%)" "Warning"
                return 1
            } else {
                Write-Log "Coverage within acceptable range" "Success"
                return 0
            }
        } else {
            Write-Log "Required files not found for coverage analysis" "Error"
            return 1
        }
    } catch {
        Write-Log "Error during coverage analysis: $($_.Exception.Message)" "Error"
        return 1
    }
}

# Backup critical files
function Backup-CriticalFiles {
    Write-Log "Creating backup of critical files..." "Info"

    try {
        $backupCount = 0
        $masterFiles = Get-ChildItem -Path $config.MasterPath -Filter "Master_*.csv" -File

        foreach ($file in $masterFiles) {
            $backupFile = Join-Path $config.BackupPath $file.Name
            Copy-Item -Path $file.FullName -Destination $backupFile -Force
            $backupCount++
        }

        Write-Log "Backup completed: $backupCount files backed up to $($config.BackupPath)" "Success"
        return 0
    } catch {
        Write-Log "Error during backup: $($_.Exception.Message)" "Error"
        return 1
    }
}

# Generate maintenance report
function Generate-MaintenanceReport {
    param([hashtable]$Results)

    Write-Log "Generating maintenance report..." "Info"

    $reportPath = Join-Path $config.ReportsPath "maintenance_report_$(Get-Date -Format 'yyyy-MM-dd_HH-mm-ss').md"

    $reportContent = @"
# SSoT Maintenance Report
**Generated:** $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')
**System:** BThwani Platform SSoT

## Executive Summary

Automated maintenance check completed with the following results:

## Results Summary

| Check Type | Status | Issues Found |
|------------|--------|--------------|
| File Integrity | $(if ($Results.FileIntegrity -eq 0) { "✅ PASS" } else { "❌ FAIL" }) | $($Results.FileIntegrity) |
| Data Consistency | $(if ($Results.DataConsistency -eq 0) { "✅ PASS" } else { "⚠️  ISSUES" }) | $($Results.DataConsistency) |
| Coverage Analysis | $(if ($Results.CoverageAnalysis -eq 0) { "✅ PASS" } else { "⚠️  ISSUES" }) | $($Results.CoverageAnalysis) |
| Backup Status | $(if ($Results.BackupStatus -eq 0) { "✅ PASS" } else { "❌ FAIL" }) | $($Results.BackupStatus) |

## Overall Health Score

**$($Results.OverallHealth)/100**

$(switch {
    ($Results.OverallHealth -ge 90) { "🎉 EXCELLENT: System is in perfect health" }
    ($Results.OverallHealth -ge 75) { "✅ GOOD: System is healthy with minor issues" }
    ($Results.OverallHealth -ge 60) { "⚠️  FAIR: System needs attention" }
    default { "❌ POOR: System requires immediate attention" }
})

## Recommendations

$(if ($Results.FileIntegrity -gt 0) { "- Address file integrity issues immediately`n" } else { "" })$(if ($Results.DataConsistency -gt 0) { "- Review and fix data consistency issues`n" } else { "" })$(if ($Results.CoverageAnalysis -gt 0) { "- Investigate coverage gaps`n" } else { "" })$(if ($Results.BackupStatus -gt 0) { "- Verify backup system functionality`n" } else { "" })- Schedule next maintenance check in 30 days

---
*This report was generated automatically by ssot_automated_maintenance.ps1*
"@

    $reportContent | Out-File -FilePath $reportPath -Encoding UTF8
    Write-Log "Report generated: $reportPath" "Success"

    return $reportPath
}

# Main execution
Write-Log "=== SSoT Automated Maintenance Started ===" "Info"

$results = @{
    "FileIntegrity" = 0
    "DataConsistency" = 0
    "CoverageAnalysis" = 0
    "BackupStatus" = 0
    "OverallHealth" = 100
}

# Execute checks based on parameters
if ($FullMaintenance -or $QuickCheck) {
    $results.FileIntegrity = Test-FileIntegrity
}

if ($FullMaintenance -or $ValidateConsistency) {
    $results.DataConsistency = Test-DataConsistency
}

if ($FullMaintenance -or $QuickCheck) {
    $results.CoverageAnalysis = Test-CoverageAnalysis
}

if ($FullMaintenance -or $BackupData) {
    $results.BackupStatus = Backup-CriticalFiles
}

# Calculate overall health
$results.OverallHealth = 100 - ($results.FileIntegrity * 25) - ($results.DataConsistency * 10) - ($results.CoverageAnalysis * 15) - ($results.BackupStatus * 20)
$results.OverallHealth = [math]::Max(0, $results.OverallHealth)

# Generate reports if requested
if ($FullMaintenance -or $GenerateReports) {
    $reportPath = Generate-MaintenanceReport -Results $results
    Write-Log "Maintenance report available at: $reportPath" "Info"
}

# Summary
Write-Log "=== Maintenance Summary ===" "Info"
Write-Log "Overall Health Score: $($results.OverallHealth)/100" $(if ($results.OverallHealth -ge 80) { "Success" } else { "Warning" })
Write-Log "Total Issues Found: $($results.FileIntegrity + $results.DataConsistency + $results.CoverageAnalysis + $results.BackupStatus)" "Info"

Write-Log "=== SSoT Automated Maintenance Completed ===" "Info"

# Return results for potential use by other scripts
return $results
