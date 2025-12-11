#!/usr/bin/env pwsh
<#
    phase-3-batch-3.1.4-compile-loadability-report.ps1
    PHASE_3 Batch 3.1.4: Compile SSOT Loadability Report
    
    Purpose: Compile SSOT loadability data from all previous batches and generate final report
    Mode: EXECUTION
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

Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Magenta
Write-Host " 🔍 PHASE_3 Batch 3.1.4: Compile SSOT Loadability Report" -ForegroundColor Magenta
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Magenta
Write-Host ""

$executionReport = @{
    batch = "3.1.4"
    description = "Compile SSOT Loadability Report"
    executedAt = (Get-Date).ToString("o")
    microTasks = @{}
    overallStatus = "UNKNOWN"
    summary = @{
        total = 3
        passed = 0
        failed = 0
        warnings = 0
    }
}

# MT-3.3.4.1: Compile SSOT loadability data
Write-Host "───────────────────────────────────────────────────────────────────────────────" -ForegroundColor Cyan
Write-Host "MT-3.3.4.1: Compile SSOT loadability data" -ForegroundColor Yellow
Write-Host "───────────────────────────────────────────────────────────────────────────────" -ForegroundColor Gray

$loadabilityData = @{
    jsonFiles = @()
    yamlFiles = @()
    csvFiles = @()
    totalFiles = 0
    loadableFiles = 0
    failedFiles = 0
}

# Load Batch 3.1.1 results (JSON files)
$batch311Reports = Get-ChildItem -Path $ReportsDir -Filter "phase-3-batch-3.1.1-execution-*.json" -ErrorAction SilentlyContinue | Sort-Object LastWriteTime -Descending
if ($batch311Reports) {
    try {
        $batch311Data = Get-Content $batch311Reports[0].FullName -Raw | ConvertFrom-Json -AsHashtable
        foreach ($mtId in @("MT-3.3.1.1", "MT-3.3.1.2", "MT-3.3.1.3")) {
            if ($batch311Data.microTasks.ContainsKey($mtId)) {
                $mtData = $batch311Data.microTasks[$mtId]
                $loadabilityData.jsonFiles += @{
                    microTask = $mtId
                    filePath = $mtData.result.filePath
                    parseSuccessful = $mtData.result.parseSuccessful
                    status = $mtData.status
                }
                $loadabilityData.totalFiles++
                if ($mtData.result.parseSuccessful) {
                    $loadabilityData.loadableFiles++
                } else {
                    $loadabilityData.failedFiles++
                }
            }
        }
    } catch {
        Write-Host "  ⚠️  Error loading Batch 3.1.1 results: $($_.Exception.Message)" -ForegroundColor Yellow
    }
}

# Load Batch 3.1.2 results (YAML files)
$batch312Reports = Get-ChildItem -Path $ReportsDir -Filter "phase-3-batch-3.1.2-execution-*.json" -ErrorAction SilentlyContinue | Sort-Object LastWriteTime -Descending
if ($batch312Reports) {
    try {
        $batch312Data = Get-Content $batch312Reports[0].FullName -Raw | ConvertFrom-Json -AsHashtable
        foreach ($mtId in @("MT-3.3.2.1", "MT-3.3.2.2")) {
            if ($batch312Data.microTasks.ContainsKey($mtId)) {
                $mtData = $batch312Data.microTasks[$mtId]
                if ($mtId -eq "MT-3.3.2.2") {
                    # For service files, count each file
                    foreach ($file in $mtData.result.files) {
                        $loadabilityData.yamlFiles += @{
                            microTask = $mtId
                            fileName = $file.fileName
                            filePath = $file.filePath
                            parseSuccessful = $file.parseSuccessful
                            status = if ($file.parseSuccessful) { "PASS" } else { "FAIL" }
                        }
                        $loadabilityData.totalFiles++
                        if ($file.parseSuccessful) {
                            $loadabilityData.loadableFiles++
                        } else {
                            $loadabilityData.failedFiles++
                        }
                    }
                } else {
                    $loadabilityData.yamlFiles += @{
                        microTask = $mtId
                        filePath = $mtData.result.foundPath
                        parseSuccessful = $mtData.result.parseSuccessful
                        status = $mtData.status
                    }
                    $loadabilityData.totalFiles++
                    if ($mtData.result.parseSuccessful) {
                        $loadabilityData.loadableFiles++
                    } else {
                        $loadabilityData.failedFiles++
                    }
                }
            }
        }
    } catch {
        Write-Host "  ⚠️  Error loading Batch 3.1.2 results: $($_.Exception.Message)" -ForegroundColor Yellow
    }
}

# Load Batch 3.1.3 results (CSV files)
$batch313Reports = Get-ChildItem -Path $ReportsDir -Filter "phase-3-batch-3.1.3-execution-*.json" -ErrorAction SilentlyContinue | Sort-Object LastWriteTime -Descending
if ($batch313Reports) {
    try {
        $batch313Data = Get-Content $batch313Reports[0].FullName -Raw | ConvertFrom-Json -AsHashtable
        $csvMtIds = @("MT-3.3.3.1", "MT-3.3.3.2", "MT-3.3.3.3", "MT-3.3.3.4", "MT-3.3.3.5", "MT-3.3.3.6", "MT-3.3.3.7", "MT-3.3.3.8", "MT-3.3.3.9", "MT-3.3.3.10", "MT-3.3.3.11")
        foreach ($mtId in $csvMtIds) {
            if ($batch313Data.microTasks.ContainsKey($mtId)) {
                $mtData = $batch313Data.microTasks[$mtId]
                $loadabilityData.csvFiles += @{
                    microTask = $mtId
                    filePath = $mtData.result.foundPath
                    parseSuccessful = $mtData.result.parseSuccessful
                    rowCount = $mtData.result.rowCount
                    columnCount = $mtData.result.columnCount
                    status = $mtData.status
                }
                $loadabilityData.totalFiles++
                if ($mtData.result.parseSuccessful) {
                    $loadabilityData.loadableFiles++
                } else {
                    $loadabilityData.failedFiles++
                }
            }
        }
    } catch {
        Write-Host "  ⚠️  Error loading Batch 3.1.3 results: $($_.Exception.Message)" -ForegroundColor Yellow
    }
}

$mtResult = @{
    microTask = "MT-3.3.4.1"
    description = "Compile SSOT loadability data"
    status = "UNKNOWN"
    result = $loadabilityData
    errors = @()
    warnings = @()
}

# Verify requirement: All required SSOT files tested
$requiredCount = 3 + 1 + 13 + 11  # JSON: 3, YAML: 1 master + 13 services, CSV: 11
$actualCount = $loadabilityData.totalFiles

if ($actualCount -ge $requiredCount) {
    $mtResult.status = "PASS"
    $executionReport.summary.passed++
    Write-Host "  ✅ SSOT loadability data compiled successfully" -ForegroundColor Green
    Write-Host "    - Total files tested: $($loadabilityData.totalFiles)" -ForegroundColor Gray
    Write-Host "    - Loadable files: $($loadabilityData.loadableFiles)" -ForegroundColor Green
    Write-Host "    - Failed files: $($loadabilityData.failedFiles)" -ForegroundColor $(if ($loadabilityData.failedFiles -eq 0) { "Gray" } else { "Red" })
    Write-Host "    - JSON files: $($loadabilityData.jsonFiles.Count)" -ForegroundColor Gray
    Write-Host "    - YAML files: $($loadabilityData.yamlFiles.Count)" -ForegroundColor Gray
    Write-Host "    - CSV files: $($loadabilityData.csvFiles.Count)" -ForegroundColor Gray
} else {
    $mtResult.status = "FAIL"
    $mtResult.errors += "Not all required SSOT files tested. Expected: $requiredCount, Actual: $actualCount"
    $executionReport.summary.failed++
    Write-Host "  ❌ Not all required SSOT files tested" -ForegroundColor Red
    Write-Host "    - Expected: $requiredCount" -ForegroundColor Gray
    Write-Host "    - Actual: $actualCount" -ForegroundColor Gray
}

$executionReport.microTasks["MT-3.3.4.1"] = $mtResult

# MT-3.3.4.2: Calculate SSOT loadability metrics
Write-Host ""
Write-Host "───────────────────────────────────────────────────────────────────────────────" -ForegroundColor Cyan
Write-Host "MT-3.3.4.2: Calculate SSOT loadability metrics" -ForegroundColor Yellow
Write-Host "───────────────────────────────────────────────────────────────────────────────" -ForegroundColor Gray

$loadabilityPercentage = if ($loadabilityData.totalFiles -gt 0) {
    [math]::Round(($loadabilityData.loadableFiles / $loadabilityData.totalFiles) * 100, 2)
} else {
    0
}

$mtResult = @{
    microTask = "MT-3.3.4.2"
    description = "Calculate SSOT loadability metrics"
    status = "UNKNOWN"
    result = @{
        loadabilityPercentage = $loadabilityPercentage
        totalFiles = $loadabilityData.totalFiles
        loadableFiles = $loadabilityData.loadableFiles
        failedFiles = $loadabilityData.failedFiles
    }
    errors = @()
    warnings = @()
}

# Verify requirement: Loadability = 100%
if ($loadabilityPercentage -eq 100) {
    $mtResult.status = "PASS"
    $executionReport.summary.passed++
    Write-Host "  ✅ SSOT loadability metrics calculated" -ForegroundColor Green
    Write-Host "    - Loadability: $loadabilityPercentage%" -ForegroundColor Green
    Write-Host "    - Total files: $($loadabilityData.totalFiles)" -ForegroundColor Gray
    Write-Host "    - Loadable files: $($loadabilityData.loadableFiles)" -ForegroundColor Green
} else {
    $mtResult.status = "FAIL"
    $mtResult.errors += "Loadability is $loadabilityPercentage%, expected 100%"
    $executionReport.summary.failed++
    Write-Host "  ❌ Loadability is not 100%" -ForegroundColor Red
    Write-Host "    - Loadability: $loadabilityPercentage%" -ForegroundColor Red
    Write-Host "    - Failed files: $($loadabilityData.failedFiles)" -ForegroundColor Red
}

$executionReport.microTasks["MT-3.3.4.2"] = $mtResult

# MT-3.3.4.3: Save SSOT loadability report
Write-Host ""
Write-Host "───────────────────────────────────────────────────────────────────────────────" -ForegroundColor Cyan
Write-Host "MT-3.3.4.3: Save SSOT loadability report" -ForegroundColor Yellow
Write-Host "───────────────────────────────────────────────────────────────────────────────" -ForegroundColor Gray

$reportPath = Join-Path $ReportsDir "phase-3-task-3.3-ssot-loadability.json"
$reportData = @{
    generatedAt = (Get-Date).ToString("o")
    loadabilityPercentage = $loadabilityPercentage
    totalFiles = $loadabilityData.totalFiles
    loadableFiles = $loadabilityData.loadableFiles
    failedFiles = $loadabilityData.failedFiles
    jsonFiles = $loadabilityData.jsonFiles
    yamlFiles = $loadabilityData.yamlFiles
    csvFiles = $loadabilityData.csvFiles
    summary = @{
        jsonCount = $loadabilityData.jsonFiles.Count
        yamlCount = $loadabilityData.yamlFiles.Count
        csvCount = $loadabilityData.csvFiles.Count
    }
}

$mtResult = @{
    microTask = "MT-3.3.4.3"
    description = "Save SSOT loadability report"
    status = "UNKNOWN"
    result = @{
        reportPath = $reportPath.Replace($RepoRoot, "").TrimStart('\','/')
        fileExists = $false
        jsonValid = $false
        containsAllData = $false
    }
    errors = @()
    warnings = @()
}

try {
    $reportData | ConvertTo-Json -Depth 10 | Out-File -FilePath $reportPath -Encoding UTF8 -Force
    $mtResult.result.fileExists = $true
    
    # Verify JSON is valid
    try {
        $testJson = Get-Content $reportPath -Raw | ConvertFrom-Json -ErrorAction Stop
        $mtResult.result.jsonValid = $true
        $mtResult.result.containsAllData = ($testJson.jsonFiles.Count -gt 0 -and $testJson.yamlFiles.Count -gt 0 -and $testJson.csvFiles.Count -gt 0)
    } catch {
        $mtResult.result.jsonValid = $false
        $mtResult.errors += "JSON validation failed: $($_.Exception.Message)"
    }
    
    # Verify requirement: File exists, JSON is valid, contains all SSOT files loadability status
    if ($mtResult.result.fileExists -and $mtResult.result.jsonValid -and $mtResult.result.containsAllData) {
        $mtResult.status = "PASS"
        $executionReport.summary.passed++
        Write-Host "  ✅ SSOT loadability report saved successfully" -ForegroundColor Green
        Write-Host "    - Report path: $($mtResult.result.reportPath)" -ForegroundColor Gray
        Write-Host "    - JSON valid: $($mtResult.result.jsonValid)" -ForegroundColor Green
        Write-Host "    - Contains all data: $($mtResult.result.containsAllData)" -ForegroundColor Green
    } else {
        $mtResult.status = "FAIL"
        $executionReport.summary.failed++
        Write-Host "  ❌ Report validation failed" -ForegroundColor Red
        if (-not $mtResult.result.fileExists) {
            Write-Host "    - File exists: False" -ForegroundColor Red
        }
        if (-not $mtResult.result.jsonValid) {
            Write-Host "    - JSON valid: False" -ForegroundColor Red
        }
        if (-not $mtResult.result.containsAllData) {
            Write-Host "    - Contains all data: False" -ForegroundColor Red
        }
    }
} catch {
    $mtResult.result.fileExists = $false
    $mtResult.errors += $_.Exception.Message
    $mtResult.status = "FAIL"
    $executionReport.summary.failed++
    Write-Host "  ❌ Error saving report: $($_.Exception.Message)" -ForegroundColor Red
}

$executionReport.microTasks["MT-3.3.4.3"] = $mtResult

# Calculate overall status
$executionReport.overallStatus = if ($executionReport.summary.failed -eq 0) {
    if ($executionReport.summary.warnings -eq 0) {
        "PASS"
    } else {
        "PASS_WITH_WARNINGS"
    }
} else {
    "FAIL"
}

# Save execution report
$executionReportPath = Join-Path $ReportsDir "phase-3-batch-3.1.4-execution-$(Get-Date -Format 'yyyyMMdd-HHmmss').json"
$executionReport | ConvertTo-Json -Depth 10 | Out-File -FilePath $executionReportPath -Encoding UTF8 -Force

# Final summary
Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Magenta
Write-Host " 📊 Batch 3.1.4 Execution Summary" -ForegroundColor Magenta
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Magenta
Write-Host ""
Write-Host "Overall Status: $($executionReport.overallStatus)" -ForegroundColor $(if ($executionReport.overallStatus -eq "PASS") { "Green" } elseif ($executionReport.overallStatus -eq "PASS_WITH_WARNINGS") { "Yellow" } else { "Red" })
Write-Host ""
Write-Host "SSOT Loadability Metrics:" -ForegroundColor Cyan
Write-Host "  - Loadability: $loadabilityPercentage%" -ForegroundColor $(if ($loadabilityPercentage -eq 100) { "Green" } else { "Red" })
Write-Host "  - Total files: $($loadabilityData.totalFiles)" -ForegroundColor Gray
Write-Host "  - Loadable files: $($loadabilityData.loadableFiles)" -ForegroundColor Green
Write-Host "  - Failed files: $($loadabilityData.failedFiles)" -ForegroundColor $(if ($loadabilityData.failedFiles -eq 0) { "Gray" } else { "Red" })
Write-Host ""
Write-Host "Micro-Tasks Summary:" -ForegroundColor Cyan
Write-Host "  - Total: $($executionReport.summary.total)" -ForegroundColor Gray
Write-Host "  - Passed: $($executionReport.summary.passed)" -ForegroundColor Green
Write-Host "  - Failed: $($executionReport.summary.failed)" -ForegroundColor $(if ($executionReport.summary.failed -eq 0) { "Gray" } else { "Red" })
Write-Host "  - Warnings: $($executionReport.summary.warnings)" -ForegroundColor $(if ($executionReport.summary.warnings -eq 0) { "Gray" } else { "Yellow" })
Write-Host ""
Write-Host "Execution Report: $executionReportPath" -ForegroundColor Cyan
Write-Host "SSOT Loadability Report: $reportPath" -ForegroundColor Cyan
Write-Host ""

if ($executionReport.overallStatus -eq "PASS" -or $executionReport.overallStatus -eq "PASS_WITH_WARNINGS") {
    Write-Host "✅ Batch 3.1.4 execution completed!" -ForegroundColor Green
    exit 0
} else {
    Write-Host "❌ Batch 3.1.4 execution failed. Please review the report." -ForegroundColor Red
    exit 1
}

