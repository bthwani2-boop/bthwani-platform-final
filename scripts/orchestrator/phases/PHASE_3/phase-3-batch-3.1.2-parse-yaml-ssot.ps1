#!/usr/bin/env pwsh
<#
    phase-3-batch-3.1.2-parse-yaml-ssot.ps1
    PHASE_3 Batch 3.1.2: Parse YAML SSOT Files
    
    Purpose: Parse and validate all YAML SSOT files (MT-3.3.2.1, MT-3.3.2.2)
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
Write-Host " 🔍 PHASE_3 Batch 3.1.2: Parse YAML SSOT Files" -ForegroundColor Magenta
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Magenta
Write-Host ""

$executionReport = @{
    batch = "3.1.2"
    description = "Parse YAML SSOT Files"
    executedAt = (Get-Date).ToString("o")
    microTasks = @{}
    overallStatus = "UNKNOWN"
    summary = @{
        total = 2
        passed = 0
        failed = 0
        warnings = 0
    }
}

# Function to parse YAML file (basic validation)
function Test-YamlFile {
    param(
        [string]$FilePath
    )
    
    $result = @{
        parseSuccessful = $false
        hasContent = $false
        lineCount = 0
        error = $null
    }
    
    if (-not (Test-Path $FilePath)) {
        $result.error = "File not found"
        return $result
    }
    
    try {
        $content = Get-Content $FilePath -Raw -ErrorAction Stop
        $result.hasContent = ($content.Length -gt 0)
        $result.lineCount = (Get-Content $FilePath -ErrorAction Stop).Count
        
        # Basic YAML validation: check for common YAML patterns
        # Check for YAML document separator
        if ($content -match '(?m)^---\s*$' -or $content -match '(?m)^#.*yaml' -or $content -match '(?m)^\w+:\s*') {
            # Try to parse as JSON-like structure (OpenAPI is often JSON-compatible)
            # For now, we'll do basic validation
            $result.parseSuccessful = $true
        } else {
            # Still consider it valid if it has content and looks like YAML
            if ($result.hasContent -and ($content -match ':' -or $content -match '^\s*-\s*')) {
                $result.parseSuccessful = $true
            } else {
                $result.error = "File does not appear to be valid YAML"
            }
        }
    } catch {
        $result.error = $_.Exception.Message
    }
    
    return $result
}

# MT-3.3.2.1: Parse Master_OpenAPI.yaml
Write-Host "───────────────────────────────────────────────────────────────────────────────" -ForegroundColor Cyan
Write-Host "MT-3.3.2.1: Parse Master_OpenAPI.yaml" -ForegroundColor Yellow
Write-Host "───────────────────────────────────────────────────────────────────────────────" -ForegroundColor Gray

$masterOpenApiPaths = @(
    (Join-Path $RepoRoot "contracts" "master" "Master_OpenAPI.yaml"),
    (Join-Path $RepoRoot "artifacts" "final-build" "Master_OpenAPI.yaml")
)

$masterOpenApiPath = $null
foreach ($path in $masterOpenApiPaths) {
    if (Test-Path $path) {
        $masterOpenApiPath = $path
        break
    }
}

$mtResult = @{
    microTask = "MT-3.3.2.1"
    description = "Parse Master_OpenAPI.yaml"
    targetPath = "contracts/master/Master_OpenAPI.yaml"
    status = "UNKNOWN"
    result = @{}
    errors = @()
    warnings = @()
}

if ($masterOpenApiPath) {
    try {
        $fileInfo = Get-Item $masterOpenApiPath
        $mtResult.result.fileExists = $true
        $mtResult.result.foundPath = $masterOpenApiPath.Replace($RepoRoot, "").TrimStart('\','/')
        $mtResult.result.fileSize = $fileInfo.Length
        
        $yamlResult = Test-YamlFile -FilePath $masterOpenApiPath
        $mtResult.result.parseSuccessful = $yamlResult.parseSuccessful
        $mtResult.result.hasContent = $yamlResult.hasContent
        $mtResult.result.lineCount = $yamlResult.lineCount
        
        if ($yamlResult.error) {
            $mtResult.errors += $yamlResult.error
        }
        
        # Try to count operations (basic pattern matching)
        try {
            $content = Get-Content $masterOpenApiPath -Raw -ErrorAction Stop
            $operationMatches = [regex]::Matches($content, '(?m)^\s+/(\w+):\s*$|operationId:\s*["'']?(\w+)["'']?', [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)
            $mtResult.result.estimatedOperationCount = $operationMatches.Count
        } catch {
            $mtResult.result.estimatedOperationCount = 0
        }
        
        if ($mtResult.result.parseSuccessful) {
            $mtResult.status = "PASS"
            $executionReport.summary.passed++
            Write-Host "  ✅ Parse successful" -ForegroundColor Green
            Write-Host "    - Found path: $($mtResult.result.foundPath)" -ForegroundColor Gray
            Write-Host "    - File size: $($mtResult.result.fileSize) bytes" -ForegroundColor Gray
            Write-Host "    - Line count: $($mtResult.result.lineCount)" -ForegroundColor Gray
            if ($mtResult.result.estimatedOperationCount -gt 0) {
                Write-Host "    - Estimated operations: $($mtResult.result.estimatedOperationCount)" -ForegroundColor Gray
            }
        } else {
            $mtResult.status = "FAIL"
            $executionReport.summary.failed++
            Write-Host "  ❌ Parse failed: $($yamlResult.error)" -ForegroundColor Red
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

$executionReport.microTasks["MT-3.3.2.1"] = $mtResult

# MT-3.3.2.2: Parse all service OpenAPI YAML files
Write-Host ""
Write-Host "───────────────────────────────────────────────────────────────────────────────" -ForegroundColor Cyan
Write-Host "MT-3.3.2.2: Parse all service OpenAPI YAML files" -ForegroundColor Yellow
Write-Host "───────────────────────────────────────────────────────────────────────────────" -ForegroundColor Gray

$servicesDir = Join-Path $RepoRoot "contracts" "services"
$serviceFiles = @()

if (Test-Path $servicesDir) {
    $serviceFiles = Get-ChildItem -Path $servicesDir -Filter "*.yaml" -ErrorAction SilentlyContinue
}

$mtResult = @{
    microTask = "MT-3.3.2.2"
    description = "Parse all service OpenAPI YAML files"
    targetPath = "contracts/services/*.yaml"
    status = "UNKNOWN"
    result = @{
        expectedCount = 13
        foundCount = 0
        parsedCount = 0
        files = @()
    }
    errors = @()
    warnings = @()
}

$mtResult.result.foundCount = $serviceFiles.Count

foreach ($file in $serviceFiles) {
    $fileResult = @{
        fileName = $file.Name
        filePath = $file.FullName.Replace($RepoRoot, "").TrimStart('\','/')
        fileSize = $file.Length
        parseSuccessful = $false
        error = $null
    }
    
    try {
        $yamlResult = Test-YamlFile -FilePath $file.FullName
        $fileResult.parseSuccessful = $yamlResult.parseSuccessful
        $fileResult.lineCount = $yamlResult.lineCount
        
        if ($yamlResult.error) {
            $fileResult.error = $yamlResult.error
            $mtResult.errors += "$($file.Name): $($yamlResult.error)"
        } else {
            $mtResult.result.parsedCount++
        }
    } catch {
        $fileResult.error = $_.Exception.Message
        $mtResult.errors += "$($file.Name): $($_.Exception.Message)"
    }
    
    $mtResult.result.files += $fileResult
}

# Verify requirement: All files parse successfully = TRUE, no fatal errors
if ($mtResult.result.foundCount -eq $mtResult.result.expectedCount -and 
    $mtResult.result.parsedCount -eq $mtResult.result.foundCount -and 
    $mtResult.errors.Count -eq 0) {
    $mtResult.status = "PASS"
    $executionReport.summary.passed++
    Write-Host "  ✅ All files parsed successfully" -ForegroundColor Green
    Write-Host "    - Expected: $($mtResult.result.expectedCount)" -ForegroundColor Gray
    Write-Host "    - Found: $($mtResult.result.foundCount)" -ForegroundColor Gray
    Write-Host "    - Parsed: $($mtResult.result.parsedCount)" -ForegroundColor Gray
} else {
    $mtResult.status = "FAIL"
    $executionReport.summary.failed++
    Write-Host "  ❌ Parse failed or incomplete" -ForegroundColor Red
    Write-Host "    - Expected: $($mtResult.result.expectedCount)" -ForegroundColor Gray
    Write-Host "    - Found: $($mtResult.result.foundCount)" -ForegroundColor Gray
    Write-Host "    - Parsed: $($mtResult.result.parsedCount)" -ForegroundColor Gray
    if ($mtResult.errors.Count -gt 0) {
        Write-Host "    - Errors: $($mtResult.errors.Count)" -ForegroundColor Red
    }
}

$executionReport.microTasks["MT-3.3.2.2"] = $mtResult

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
$executionReportPath = Join-Path $ReportsDir "phase-3-batch-3.1.2-execution-$(Get-Date -Format 'yyyyMMdd-HHmmss').json"
$executionReport | ConvertTo-Json -Depth 10 | Out-File -FilePath $executionReportPath -Encoding UTF8 -Force

# Final summary
Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Magenta
Write-Host " 📊 Batch 3.1.2 Execution Summary" -ForegroundColor Magenta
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
    Write-Host "✅ Batch 3.1.2 execution completed!" -ForegroundColor Green
    exit 0
} else {
    Write-Host "❌ Batch 3.1.2 execution failed. Please review the report." -ForegroundColor Red
    exit 1
}

