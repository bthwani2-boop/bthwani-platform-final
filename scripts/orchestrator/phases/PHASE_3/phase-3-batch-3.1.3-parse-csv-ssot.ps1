#!/usr/bin/env pwsh
<#
    phase-3-batch-3.1.3-parse-csv-ssot.ps1
    PHASE_3 Batch 3.1.3: Parse CSV SSOT Files
    
    Purpose: Parse and validate all CSV SSOT files (MT-3.3.3.1 through MT-3.3.3.11)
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
Write-Host " 🔍 PHASE_3 Batch 3.1.3: Parse CSV SSOT Files" -ForegroundColor Magenta
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Magenta
Write-Host ""

$executionReport = @{
    batch = "3.1.3"
    description = "Parse CSV SSOT Files"
    executedAt = (Get-Date).ToString("o")
    microTasks = @{}
    overallStatus = "UNKNOWN"
    summary = @{
        total = 11
        passed = 0
        failed = 0
        warnings = 0
    }
}

# Function to parse CSV file
function Test-CsvFile {
    param(
        [string]$FilePath
    )
    
    $result = @{
        parseSuccessful = $false
        rowCount = 0
        columnCount = 0
        columns = @()
        error = $null
    }
    
    if (-not (Test-Path $FilePath)) {
        $result.error = "File not found"
        return $result
    }
    
    try {
        # First, read the header line to detect duplicate columns
        $headerLine = (Get-Content $FilePath -First 1 -ErrorAction Stop)
        $headers = $headerLine -split ','
        
        # Handle duplicate columns by renaming them
        $headerMap = @{}
        $headerCounts = @{}
        $uniqueHeaders = @()
        
        foreach ($header in $headers) {
            $cleanHeader = $header.Trim('"').Trim()
            if ($headerCounts.ContainsKey($cleanHeader)) {
                $headerCounts[$cleanHeader]++
                $uniqueHeaders += "${cleanHeader}_$($headerCounts[$cleanHeader])"
            } else {
                $headerCounts[$cleanHeader] = 1
                $uniqueHeaders += $cleanHeader
            }
        }
        
        # Import CSV with explicit headers to handle duplicates
        try {
            $csvData = Import-Csv $FilePath -Header $uniqueHeaders -ErrorAction Stop
            # Skip the first row if it was the header
            if ($csvData.Count -gt 0) {
                $csvData = $csvData | Select-Object -Skip 1
            }
        } catch {
            # Fallback: try without header handling
            $csvData = Import-Csv $FilePath -ErrorAction Stop
        }
        
        $result.parseSuccessful = $true
        $result.rowCount = ($csvData | Measure-Object).Count
        
        if ($csvData.Count -gt 0) {
            $result.columnCount = ($csvData[0].PSObject.Properties | Measure-Object).Count
            $result.columns = $csvData[0].PSObject.Properties.Name
        }
    } catch {
        $result.error = $_.Exception.Message
    }
    
    return $result
}

# Define all CSV files to parse
$csvFiles = @(
    @{ id = "MT-3.3.3.1"; name = "Master_OPERATIONS_UNIVERSE_normalized.csv"; paths = @("registry/master/Master_OPERATIONS_UNIVERSE_normalized.csv") },
    @{ id = "MT-3.3.3.2"; name = "Master_OAS_OPERATIONS.csv"; paths = @("registry/master/Master_OAS_OPERATIONS.csv") },
    @{ id = "MT-3.3.3.3"; name = "Master_SCREENS_CATALOG.csv"; paths = @("contracts/ui/Master_SCREENS_CATALOG.csv", "artifacts/final-build/Master_SCREENS_CATALOG.csv") },
    @{ id = "MT-3.3.3.4"; name = "Master_TRACEABILITY.csv"; paths = @("contracts/trace/Master_TRACEABILITY.csv", "artifacts/final-build/Master_TRACEABILITY.csv") },
    @{ id = "MT-3.3.3.5"; name = "Master_RUNTIME_VARS_CATALOG.csv"; paths = @("contracts/runtime/Master_RUNTIME_VARS_CATALOG.csv", "artifacts/final-build/Master_RUNTIME_VARS_CATALOG.csv") },
    @{ id = "MT-3.3.3.6"; name = "Master_ENDPOINT_OPENAPI_MAPPING.csv"; paths = @("registry/master/Master_ENDPOINT_OPENAPI_MAPPING.csv") },
    @{ id = "MT-3.3.3.7"; name = "Master_ROUTES_FRONTEND_WEB.csv"; paths = @("registry/master/Master_ROUTES_FRONTEND_WEB.csv") },
    @{ id = "MT-3.3.3.8"; name = "Master_ROUTES_FRONTEND_MOBILE.csv"; paths = @("registry/master/Master_ROUTES_FRONTEND_MOBILE.csv") },
    @{ id = "MT-3.3.3.9"; name = "Master_CONTROLLERS_BACKEND.csv"; paths = @("registry/master/Master_CONTROLLERS_BACKEND.csv") },
    @{ id = "MT-3.3.3.10"; name = "Master_ROUTES_BACKEND.csv"; paths = @("registry/master/Master_ROUTES_BACKEND.csv") },
    @{ id = "MT-3.3.3.11"; name = "Master_DASH_ACTIONS.csv"; paths = @("registry/master/Master_DASH_ACTIONS.csv") }
)

foreach ($fileDef in $csvFiles) {
    Write-Host ""
    Write-Host "───────────────────────────────────────────────────────────────────────────────" -ForegroundColor Cyan
    Write-Host "$($fileDef.id): Parse $($fileDef.name)" -ForegroundColor Yellow
    Write-Host "───────────────────────────────────────────────────────────────────────────────" -ForegroundColor Gray
    
    $foundPath = $null
    foreach ($relPath in $fileDef.paths) {
        $fullPath = Join-Path $RepoRoot $relPath
        if (Test-Path $fullPath) {
            $foundPath = $fullPath
            break
        }
    }
    
    $mtResult = @{
        microTask = $fileDef.id
        description = "Parse $($fileDef.name)"
        targetPath = $fileDef.paths[0]
        status = "UNKNOWN"
        result = @{}
        errors = @()
        warnings = @()
    }
    
    if ($foundPath) {
        try {
            $fileInfo = Get-Item $foundPath
            $mtResult.result.fileExists = $true
            $mtResult.result.foundPath = $foundPath.Replace($RepoRoot, "").TrimStart('\','/')
            $mtResult.result.fileSize = $fileInfo.Length
            
            $csvResult = Test-CsvFile -FilePath $foundPath
            $mtResult.result.parseSuccessful = $csvResult.parseSuccessful
            $mtResult.result.rowCount = $csvResult.rowCount
            $mtResult.result.columnCount = $csvResult.columnCount
            $mtResult.result.columns = $csvResult.columns
            
            if ($csvResult.error) {
                $mtResult.errors += $csvResult.error
            }
            
            if ($mtResult.result.parseSuccessful) {
                $mtResult.status = "PASS"
                $executionReport.summary.passed++
                Write-Host "  ✅ Parse successful" -ForegroundColor Green
                Write-Host "    - Found path: $($mtResult.result.foundPath)" -ForegroundColor Gray
                Write-Host "    - File size: $($mtResult.result.fileSize) bytes" -ForegroundColor Gray
                Write-Host "    - Rows: $($mtResult.result.rowCount)" -ForegroundColor Gray
                Write-Host "    - Columns: $($mtResult.result.columnCount)" -ForegroundColor Gray
            } else {
                $mtResult.status = "FAIL"
                $executionReport.summary.failed++
                Write-Host "  ❌ Parse failed: $($csvResult.error)" -ForegroundColor Red
            }
        } catch {
            $mtResult.result.fileExists = $false
            $mtResult.result.readError = $_.Exception.Message
            $mtResult.errors += $_.Exception.Message
            $mtResult.status = "FAIL"
            $executionReport.summary.failed++
            Write-Host "  ❌ File read error: $($_.Exception.Message)" -ForegroundColor Red
        }
    } else {
        $mtResult.result.fileExists = $false
        $mtResult.errors += "File not found in any expected location"
        $mtResult.status = "FAIL"
        $executionReport.summary.failed++
        Write-Host "  ❌ File not found in any expected location" -ForegroundColor Red
    }
    
    $executionReport.microTasks[$fileDef.id] = $mtResult
}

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
$executionReportPath = Join-Path $ReportsDir "phase-3-batch-3.1.3-execution-$(Get-Date -Format 'yyyyMMdd-HHmmss').json"
$executionReport | ConvertTo-Json -Depth 10 | Out-File -FilePath $executionReportPath -Encoding UTF8 -Force

# Final summary
Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Magenta
Write-Host " 📊 Batch 3.1.3 Execution Summary" -ForegroundColor Magenta
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Magenta
Write-Host ""
Write-Host "Overall Status: $($executionReport.overallStatus)" -ForegroundColor $(if ($executionReport.overallStatus -eq "PASS") { "Green" } elseif ($executionReport.overallStatus -eq "PASS_WITH_WARNINGS") { "Yellow" } else { "Red" })
Write-Host ""
Write-Host "Micro-Tasks Summary:" -ForegroundColor Cyan
Write-Host "  - Total: $($executionReport.summary.total)" -ForegroundColor Gray
Write-Host "  - Passed: $($executionReport.summary.passed)" -ForegroundColor Green
Write-Host "  - Failed: $($executionReport.summary.failed)" -ForegroundColor $(if ($executionReport.summary.failed -eq 0) { "Gray" } else { "Red" })
Write-Host "  - Warnings: $($executionReport.summary.warnings)" -ForegroundColor $(if ($executionReport.summary.warnings -eq 0) { "Gray" } else { "Yellow" })
Write-Host ""
Write-Host "Execution Report: $executionReportPath" -ForegroundColor Cyan
Write-Host ""

if ($executionReport.overallStatus -eq "PASS" -or $executionReport.overallStatus -eq "PASS_WITH_WARNINGS") {
    Write-Host "✅ Batch 3.1.3 execution completed!" -ForegroundColor Green
    exit 0
} else {
    Write-Host "❌ Batch 3.1.3 execution failed. Please review the report." -ForegroundColor Red
    exit 1
}

