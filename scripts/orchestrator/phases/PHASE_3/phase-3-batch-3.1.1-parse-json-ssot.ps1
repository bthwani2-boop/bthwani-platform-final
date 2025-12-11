#!/usr/bin/env pwsh
<#
    phase-3-batch-3.1.1-parse-json-ssot.ps1
    PHASE_3 Batch 3.1.1: Parse JSON SSOT Files
    
    Purpose: Parse and validate all JSON SSOT files (MT-3.3.1.1, MT-3.3.1.2, MT-3.3.1.3)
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
Write-Host " 🔍 PHASE_3 Batch 3.1.1: Parse JSON SSOT Files" -ForegroundColor Magenta
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Magenta
Write-Host ""

$executionReport = @{
    batch = "3.1.1"
    description = "Parse JSON SSOT Files"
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

# MT-3.3.1.1: Parse SSOT_INDEX.json
Write-Host "───────────────────────────────────────────────────────────────────────────────" -ForegroundColor Cyan
Write-Host "MT-3.3.1.1: Parse SSOT_INDEX.json" -ForegroundColor Yellow
Write-Host "───────────────────────────────────────────────────────────────────────────────" -ForegroundColor Gray

$ssotIndexPath = Join-Path $RepoRoot "registry" "SSOT_INDEX.json"
$mtResult = @{
    microTask = "MT-3.3.1.1"
    description = "Parse SSOT_INDEX.json"
    targetPath = "registry/SSOT_INDEX.json"
    status = "UNKNOWN"
    result = @{}
    errors = @()
    warnings = @()
}

if (Test-Path $ssotIndexPath) {
    try {
        $fileContent = Get-Content $ssotIndexPath -Raw -ErrorAction Stop
        $mtResult.result.fileExists = $true
        $mtResult.result.fileSize = (Get-Item $ssotIndexPath).Length
        
        try {
            $jsonData = $fileContent | ConvertFrom-Json -AsHashtable -ErrorAction Stop
            $mtResult.result.parseSuccessful = $true
            $mtResult.result.hasData = ($jsonData.Count -gt 0)
            
            # Validate structure
            $mtResult.result.structure = @{
                hasServices = $jsonData.ContainsKey("services")
                hasMetadata = $jsonData.ContainsKey("metadata")
                hasVersion = $jsonData.ContainsKey("version")
            }
            
            if ($mtResult.result.structure.hasServices) {
                $services = $jsonData["services"]
                if ($services -is [System.Collections.Hashtable]) {
                    $mtResult.result.structure.serviceCount = $services.Count
                } elseif ($services -is [System.Array]) {
                    $mtResult.result.structure.serviceCount = $services.Length
                } else {
                    $mtResult.result.structure.serviceCount = 0
                }
            }
            
            $mtResult.status = "PASS"
            $executionReport.summary.passed++
            Write-Host "  ✅ Parse successful" -ForegroundColor Green
            Write-Host "    - File size: $($mtResult.result.fileSize) bytes" -ForegroundColor Gray
            Write-Host "    - Has data: $($mtResult.result.hasData)" -ForegroundColor Gray
            if ($mtResult.result.structure.serviceCount) {
                Write-Host "    - Service count: $($mtResult.result.structure.serviceCount)" -ForegroundColor Gray
            }
        } catch {
            $mtResult.result.parseSuccessful = $false
            $mtResult.result.parseError = $_.Exception.Message
            $mtResult.errors += $_.Exception.Message
            $mtResult.status = "FAIL"
            $executionReport.summary.failed++
            Write-Host "  ❌ Parse failed: $($_.Exception.Message)" -ForegroundColor Red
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
    $mtResult.errors += "File not found: $ssotIndexPath"
    $mtResult.status = "FAIL"
    $executionReport.summary.failed++
    Write-Host "  ❌ File not found" -ForegroundColor Red
}

$executionReport.microTasks["MT-3.3.1.1"] = $mtResult

# MT-3.3.1.2: Parse Master_SERVICES_CLASSIFICATION_MATRIX.json
Write-Host ""
Write-Host "───────────────────────────────────────────────────────────────────────────────" -ForegroundColor Cyan
Write-Host "MT-3.3.1.2: Parse Master_SERVICES_CLASSIFICATION_MATRIX.json" -ForegroundColor Yellow
Write-Host "───────────────────────────────────────────────────────────────────────────────" -ForegroundColor Gray

$matrixPaths = @(
    (Join-Path $RepoRoot "registry" "Master_SERVICES_CLASSIFICATION_MATRIX.json"),
    (Join-Path $RepoRoot "registry" "master" "Master_SERVICES_CLASSIFICATION_MATRIX.json")
)

$matrixPath = $null
foreach ($path in $matrixPaths) {
    if (Test-Path $path) {
        $matrixPath = $path
        break
    }
}

$mtResult = @{
    microTask = "MT-3.3.1.2"
    description = "Parse Master_SERVICES_CLASSIFICATION_MATRIX.json"
    targetPath = "registry/Master_SERVICES_CLASSIFICATION_MATRIX.json"
    status = "UNKNOWN"
    result = @{}
    errors = @()
    warnings = @()
}

if ($matrixPath) {
    try {
        $fileContent = Get-Content $matrixPath -Raw -ErrorAction Stop
        $mtResult.result.fileExists = $true
        $mtResult.result.foundPath = $matrixPath.Replace($RepoRoot, "").TrimStart('\','/')
        $mtResult.result.fileSize = (Get-Item $matrixPath).Length
        
        try {
            $jsonData = $fileContent | ConvertFrom-Json -AsHashtable -ErrorAction Stop
            $mtResult.result.parseSuccessful = $true
            $mtResult.result.hasData = ($jsonData.Count -gt 0)
            
            # Validate structure
            $mtResult.result.structure = @{
                keyCount = $jsonData.Keys.Count
                keys = $jsonData.Keys
            }
            
            $mtResult.status = "PASS"
            $executionReport.summary.passed++
            Write-Host "  ✅ Parse successful" -ForegroundColor Green
            Write-Host "    - Found path: $($mtResult.result.foundPath)" -ForegroundColor Gray
            Write-Host "    - File size: $($mtResult.result.fileSize) bytes" -ForegroundColor Gray
            Write-Host "    - JSON keys count: $($mtResult.result.structure.keyCount)" -ForegroundColor Gray
        } catch {
            $mtResult.result.parseSuccessful = $false
            $mtResult.result.parseError = $_.Exception.Message
            $mtResult.errors += $_.Exception.Message
            $mtResult.status = "FAIL"
            $executionReport.summary.failed++
            Write-Host "  ❌ Parse failed: $($_.Exception.Message)" -ForegroundColor Red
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

$executionReport.microTasks["MT-3.3.1.2"] = $mtResult

# MT-3.3.1.3: Parse IA_MAP.json
Write-Host ""
Write-Host "───────────────────────────────────────────────────────────────────────────────" -ForegroundColor Cyan
Write-Host "MT-3.3.1.3: Parse IA_MAP.json" -ForegroundColor Yellow
Write-Host "───────────────────────────────────────────────────────────────────────────────" -ForegroundColor Gray

$iaMapPath = Join-Path $RepoRoot "contracts" "ia" "IA_MAP.json"
$mtResult = @{
    microTask = "MT-3.3.1.3"
    description = "Parse IA_MAP.json"
    targetPath = "contracts/ia/IA_MAP.json"
    status = "UNKNOWN"
    result = @{}
    errors = @()
    warnings = @()
}

if (Test-Path $iaMapPath) {
    try {
        $fileContent = Get-Content $iaMapPath -Raw -ErrorAction Stop
        $mtResult.result.fileExists = $true
        $mtResult.result.fileSize = (Get-Item $iaMapPath).Length
        
        try {
            $jsonData = $fileContent | ConvertFrom-Json -AsHashtable -ErrorAction Stop
            $mtResult.result.parseSuccessful = $true
            $mtResult.result.hasData = ($jsonData.Count -gt 0)
            
            # Validate structure
            $mtResult.result.structure = @{
                keyCount = $jsonData.Keys.Count
                keys = $jsonData.Keys
            }
            
            $mtResult.status = "PASS"
            $executionReport.summary.passed++
            Write-Host "  ✅ Parse successful" -ForegroundColor Green
            Write-Host "    - File size: $($mtResult.result.fileSize) bytes" -ForegroundColor Gray
            Write-Host "    - Has data: $($mtResult.result.hasData)" -ForegroundColor Gray
            Write-Host "    - JSON keys count: $($mtResult.result.structure.keyCount)" -ForegroundColor Gray
        } catch {
            $mtResult.result.parseSuccessful = $false
            $mtResult.result.parseError = $_.Exception.Message
            $mtResult.errors += $_.Exception.Message
            $mtResult.status = "FAIL"
            $executionReport.summary.failed++
            Write-Host "  ❌ Parse failed: $($_.Exception.Message)" -ForegroundColor Red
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
    $mtResult.errors += "File not found: $iaMapPath"
    $mtResult.status = "FAIL"
    $executionReport.summary.failed++
    Write-Host "  ❌ File not found" -ForegroundColor Red
}

$executionReport.microTasks["MT-3.3.1.3"] = $mtResult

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
$executionReportPath = Join-Path $ReportsDir "phase-3-batch-3.1.1-execution-$(Get-Date -Format 'yyyyMMdd-HHmmss').json"
$executionReport | ConvertTo-Json -Depth 10 | Out-File -FilePath $executionReportPath -Encoding UTF8 -Force

# Final summary
Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Magenta
Write-Host " 📊 Batch 3.1.1 Execution Summary" -ForegroundColor Magenta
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
    Write-Host "✅ Batch 3.1.1 execution completed!" -ForegroundColor Green
    exit 0
} else {
    Write-Host "❌ Batch 3.1.1 execution failed. Please review the report." -ForegroundColor Red
    exit 1
}

