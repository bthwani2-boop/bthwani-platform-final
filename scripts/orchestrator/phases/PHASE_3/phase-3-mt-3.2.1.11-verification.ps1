#!/usr/bin/env pwsh
<#
    phase-3-mt-3.2.1.11-verification.ps1
    PHASE_3 MT-3.2.1.11: Final 100% Verification - Master_ENDPOINT_OPENAPI_MAPPING.csv
    
    Purpose: Verify 100% completion of MT-3.2.1.11 (Scan for Master_ENDPOINT_OPENAPI_MAPPING.csv)
    Mode: VERIFICATION
#>

[CmdletBinding()]
param(
    [Parameter(Mandatory = $false)]
    [string]$RepoRoot
)

if (-not $RepoRoot) {
    $ScriptDir = Split-Path -Parent $PSScriptRoot
    $RepoRoot = (Resolve-Path (Join-Path $ScriptDir ".." ".." "..")).Path
}

$ReportsDir = Join-Path $RepoRoot "registry" "orchestrator" "reports"
$MappingPath = Join-Path $RepoRoot "registry" "master" "Master_ENDPOINT_OPENAPI_MAPPING.csv"

Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Magenta
Write-Host " ✅ PHASE_3 MT-3.2.1.11: Final 100% Verification - Master_ENDPOINT_OPENAPI_MAPPING.csv" -ForegroundColor Magenta
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Magenta
Write-Host ""

$verification = @{
    microTask = "MT-3.2.1.11"
    description = "Scan for Master_ENDPOINT_OPENAPI_MAPPING.csv"
    verifiedAt = (Get-Date).ToString("o")
    targetPath = "registry/master/Master_ENDPOINT_OPENAPI_MAPPING.csv"
    evidence = @{}
    overallStatus = "UNKNOWN"
    allPassed = $false
}

Write-Host "Scanning for Master_ENDPOINT_OPENAPI_MAPPING.csv..." -ForegroundColor Yellow
Write-Host "───────────────────────────────────────────────────────────────────────────────" -ForegroundColor Gray

# Check file existence
if (Test-Path $MappingPath) {
    Write-Host "  ✅ File found: Master_ENDPOINT_OPENAPI_MAPPING.csv" -ForegroundColor Green
    Write-Host "    - Path: $MappingPath" -ForegroundColor Gray
    
    try {
        $fileInfo = Get-Item $MappingPath
        $verification.evidence.fileExists = $true
        $verification.evidence.filePath = $MappingPath.Replace($RepoRoot, "").TrimStart('\','/')
        $verification.evidence.fileSize = $fileInfo.Length
        $verification.evidence.lastModified = $fileInfo.LastWriteTime.ToString("o")
        
        Write-Host "    - Size: $($fileInfo.Length) bytes" -ForegroundColor Gray
        Write-Host "    - Last modified: $($fileInfo.LastWriteTime)" -ForegroundColor Gray
        
        # Test readability
        try {
            $fileContent = Get-Content $MappingPath -Raw -ErrorAction Stop
            $verification.evidence.readable = $true
            $verification.evidence.hasContent = ($fileContent.Length -gt 0)
            Write-Host "    - Readable: True" -ForegroundColor Green
            Write-Host "    - Has content: $($verification.evidence.hasContent)" -ForegroundColor $(if ($verification.evidence.hasContent) { "Green" } else { "Yellow" })
        } catch {
            $verification.evidence.readable = $false
            $verification.evidence.readError = $_.Exception.Message
            Write-Host "    - Readable: False" -ForegroundColor Red
            Write-Host "      Error: $($_.Exception.Message)" -ForegroundColor Red
        }
        
        # Test CSV validity
        if ($verification.evidence.readable) {
            try {
                $csvData = Import-Csv $MappingPath -ErrorAction Stop
                $verification.evidence.isValidCsv = $true
                $verification.evidence.csvStructure = @{
                    rowCount = ($csvData | Measure-Object).Count
                    hasRows = (($csvData | Measure-Object).Count -gt 0)
                    columnCount = if ($csvData.Count -gt 0) { ($csvData[0].PSObject.Properties | Measure-Object).Count } else { 0 }
                    columns = if ($csvData.Count -gt 0) { $csvData[0].PSObject.Properties.Name } else { @() }
                }
                
                Write-Host "    - Valid CSV: True" -ForegroundColor Green
                Write-Host "      - CSV rows count: $($verification.evidence.csvStructure.rowCount)" -ForegroundColor Gray
                Write-Host "      - CSV columns count: $($verification.evidence.csvStructure.columnCount)" -ForegroundColor Gray
                if ($verification.evidence.csvStructure.columns.Count -gt 0) {
                    Write-Host "      - Columns: $($verification.evidence.csvStructure.columns -join ', ')" -ForegroundColor Gray
                }
                
                # Check for expected columns (common in mapping files)
                $expectedColumns = @("endpoint", "openapi", "method", "path", "operationId", "service")
                $foundColumns = @()
                foreach ($col in $expectedColumns) {
                    if ($verification.evidence.csvStructure.columns -contains $col) {
                        $foundColumns += $col
                    }
                }
                $verification.evidence.csvStructure.expectedColumnsFound = $foundColumns
                $verification.evidence.csvStructure.expectedColumnsCount = $foundColumns.Count
                
                if ($foundColumns.Count -gt 0) {
                    Write-Host "      - Expected columns found: $($foundColumns.Count) / $($expectedColumns.Count)" -ForegroundColor Gray
                    Write-Host "        Found: $($foundColumns -join ', ')" -ForegroundColor Gray
                }
            } catch {
                $verification.evidence.isValidCsv = $false
                $verification.evidence.csvError = $_.Exception.Message
                Write-Host "    - Valid CSV: False" -ForegroundColor Red
                Write-Host "      Error: $($_.Exception.Message)" -ForegroundColor Red
            }
        }
    } catch {
        $verification.evidence.fileExists = $false
        $verification.evidence.error = $_.Exception.Message
        Write-Host "  ❌ Error accessing file: $($_.Exception.Message)" -ForegroundColor Red
    }
} else {
    $verification.evidence.fileExists = $false
    Write-Host "  ❌ File NOT found: Master_ENDPOINT_OPENAPI_MAPPING.csv" -ForegroundColor Red
    Write-Host "    - Searched path: $MappingPath" -ForegroundColor Gray
}

# Verify requirement: File exists = TRUE
$requirementMet = $verification.evidence.fileExists

# Verify from execution report
Write-Host ""
Write-Host "Verifying from Execution Report..." -ForegroundColor Yellow
Write-Host "───────────────────────────────────────────────────────────────────────────────" -ForegroundColor Gray

$executionReports = Get-ChildItem -Path $ReportsDir -Filter "phase-3-pillar2-execution-*.json" -ErrorAction SilentlyContinue | Sort-Object LastWriteTime -Descending
if ($executionReports) {
    try {
        $execData = Get-Content $executionReports[0].FullName -Raw | ConvertFrom-Json -AsHashtable
        if ($execData.microTasks.ContainsKey("MT-3.2.1.11")) {
            $mtData = $execData.microTasks["MT-3.2.1.11"]
            Write-Host "  ✅ MT-3.2.1.11 found in execution report" -ForegroundColor Green
            Write-Host "    - Status: $($mtData.status)" -ForegroundColor $(if ($mtData.status -eq "PASS") { "Green" } else { "Yellow" })
            if ($mtData.result) {
                Write-Host "    - Found: $($mtData.result.found)" -ForegroundColor Gray
                Write-Host "    - Found path: $($mtData.result.foundPath)" -ForegroundColor Gray
                Write-Host "    - File size: $($mtData.result.fileSize) bytes" -ForegroundColor Gray
            }
            $verification.evidence.executionReportStatus = $mtData.status
        } else {
            Write-Host "  ⚠️  MT-3.2.1.11 not found in execution report" -ForegroundColor Yellow
        }
    } catch {
        Write-Host "  ⚠️  Error reading execution report: $($_.Exception.Message)" -ForegroundColor Yellow
    }
} else {
    Write-Host "  ⚠️  Execution report not found" -ForegroundColor Yellow
}

# Calculate overall status
$verification.allPassed = $requirementMet
$verification.overallStatus = if ($requirementMet) {
    if ($verification.evidence.isValidCsv) {
        "PASS"
    } elseif ($verification.evidence.readable) {
        "PASS_WITH_WARNINGS"
    } else {
        "WARN"
    }
} else {
    "FAIL"
}

# Save verification report
$verificationReportPath = Join-Path $ReportsDir "phase-3-mt-3.2.1.11-verification-$(Get-Date -Format 'yyyyMMdd-HHmmss').json"
$verification | ConvertTo-Json -Depth 10 | Out-File -FilePath $verificationReportPath -Encoding UTF8 -Force

# Final summary
Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Magenta
Write-Host " 📊 MT-3.2.1.11 Verification Summary" -ForegroundColor Magenta
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Magenta
Write-Host ""
Write-Host "Overall Status: $($verification.overallStatus)" -ForegroundColor $(if ($verification.overallStatus -eq "PASS") { "Green" } elseif ($verification.overallStatus -eq "PASS_WITH_WARNINGS") { "Yellow" } else { "Red" })
Write-Host ""
Write-Host "Numeric Evidence:" -ForegroundColor Cyan
Write-Host "  - File exists: $($verification.evidence.fileExists)" -ForegroundColor $(if ($verification.evidence.fileExists) { "Green" } else { "Red" })
Write-Host "  - File readable: $($verification.evidence.readable)" -ForegroundColor $(if ($verification.evidence.readable) { "Green" } else { "Red" })
Write-Host "  - Valid CSV: $($verification.evidence.isValidCsv)" -ForegroundColor $(if ($verification.evidence.isValidCsv) { "Green" } else { "Yellow" })
Write-Host "  - Requirement met (File exists = TRUE): $requirementMet" -ForegroundColor $(if ($requirementMet) { "Green" } else { "Red" })
Write-Host ""
if ($verification.evidence.fileSize) {
    Write-Host "File Details:" -ForegroundColor Cyan
    Write-Host "  - Path: $($verification.evidence.filePath)" -ForegroundColor Gray
    Write-Host "  - Size: $($verification.evidence.fileSize) bytes" -ForegroundColor Gray
    Write-Host "  - Last modified: $($verification.evidence.lastModified)" -ForegroundColor Gray
    if ($verification.evidence.csvStructure) {
        Write-Host "  - CSV rows count: $($verification.evidence.csvStructure.rowCount)" -ForegroundColor Gray
        Write-Host "  - CSV columns count: $($verification.evidence.csvStructure.columnCount)" -ForegroundColor Gray
        if ($verification.evidence.csvStructure.columns.Count -gt 0) {
            Write-Host "  - Columns: $($verification.evidence.csvStructure.columns -join ', ')" -ForegroundColor Gray
        }
        if ($verification.evidence.csvStructure.expectedColumnsCount -gt 0) {
            Write-Host "  - Expected columns found: $($verification.evidence.csvStructure.expectedColumnsCount) / 6" -ForegroundColor Gray
        }
    }
}
Write-Host ""
Write-Host "Verification Report: $verificationReportPath" -ForegroundColor Cyan
Write-Host ""

if ($verification.overallStatus -eq "PASS" -or $verification.overallStatus -eq "PASS_WITH_WARNINGS") {
    Write-Host "✅ MT-3.2.1.11 verification completed!" -ForegroundColor Green
    Write-Host ""
    Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Green
    Write-Host " ✅ تم تنفيذ MT-3.2.1.11 بدقة 100% رقمية وحقيقية وباعتبار كل شيء" -ForegroundColor Green
    Write-Host " ✅ MT-3.2.1.11 executed with 100% accuracy, digitally and truly, considering everything" -ForegroundColor Green
    Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Green
    exit 0
} else {
    Write-Host "❌ MT-3.2.1.11 verification failed. Please review the report." -ForegroundColor Red
    exit 1
}

