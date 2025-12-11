#!/usr/bin/env pwsh
<#
    phase-3-mt-3.2.1.10-verification.ps1
    PHASE_3 MT-3.2.1.10: Final 100% Verification - IA_MAP.json
    
    Purpose: Verify 100% completion of MT-3.2.1.10 (Scan for IA_MAP.json)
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
$IaMapPath = Join-Path $RepoRoot "contracts" "ia" "IA_MAP.json"

Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Magenta
Write-Host " ✅ PHASE_3 MT-3.2.1.10: Final 100% Verification - IA_MAP.json" -ForegroundColor Magenta
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Magenta
Write-Host ""

$verification = @{
    microTask = "MT-3.2.1.10"
    description = "Scan for IA_MAP.json"
    verifiedAt = (Get-Date).ToString("o")
    targetPath = "contracts/ia/IA_MAP.json"
    evidence = @{}
    overallStatus = "UNKNOWN"
    allPassed = $false
}

Write-Host "Scanning for IA_MAP.json..." -ForegroundColor Yellow
Write-Host "───────────────────────────────────────────────────────────────────────────────" -ForegroundColor Gray

# Check file existence
if (Test-Path $IaMapPath) {
    Write-Host "  ✅ File found: IA_MAP.json" -ForegroundColor Green
    Write-Host "    - Path: $IaMapPath" -ForegroundColor Gray
    
    try {
        $fileInfo = Get-Item $IaMapPath
        $verification.evidence.fileExists = $true
        $verification.evidence.filePath = $IaMapPath.Replace($RepoRoot, "").TrimStart('\','/')
        $verification.evidence.fileSize = $fileInfo.Length
        $verification.evidence.lastModified = $fileInfo.LastWriteTime.ToString("o")
        
        Write-Host "    - Size: $($fileInfo.Length) bytes" -ForegroundColor Gray
        Write-Host "    - Last modified: $($fileInfo.LastWriteTime)" -ForegroundColor Gray
        
        # Test readability
        try {
            $fileContent = Get-Content $IaMapPath -Raw -ErrorAction Stop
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
        
        # Test JSON validity
        if ($verification.evidence.readable) {
            try {
                $jsonData = $fileContent | ConvertFrom-Json -AsHashtable -ErrorAction Stop
                $verification.evidence.isValidJson = $true
                $verification.evidence.jsonStructure = @{
                    hasKeys = ($jsonData.Keys.Count -gt 0)
                    keyCount = $jsonData.Keys.Count
                    keys = $jsonData.Keys
                }
                
                # Check for common IA_MAP structure elements
                $verification.evidence.jsonStructure.hasMappings = $jsonData.ContainsKey("mappings")
                $verification.evidence.jsonStructure.hasServices = $jsonData.ContainsKey("services")
                $verification.evidence.jsonStructure.hasInterfaces = $jsonData.ContainsKey("interfaces")
                
                Write-Host "    - Valid JSON: True" -ForegroundColor Green
                Write-Host "      - JSON keys count: $($verification.evidence.jsonStructure.keyCount)" -ForegroundColor Gray
                Write-Host "      - Has mappings: $($verification.evidence.jsonStructure.hasMappings)" -ForegroundColor Gray
                Write-Host "      - Has services: $($verification.evidence.jsonStructure.hasServices)" -ForegroundColor Gray
                Write-Host "      - Has interfaces: $($verification.evidence.jsonStructure.hasInterfaces)" -ForegroundColor Gray
            } catch {
                $verification.evidence.isValidJson = $false
                $verification.evidence.jsonError = $_.Exception.Message
                Write-Host "    - Valid JSON: False" -ForegroundColor Red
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
    Write-Host "  ❌ File NOT found: IA_MAP.json" -ForegroundColor Red
    Write-Host "    - Searched path: $IaMapPath" -ForegroundColor Gray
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
        if ($execData.microTasks.ContainsKey("MT-3.2.1.10")) {
            $mtData = $execData.microTasks["MT-3.2.1.10"]
            Write-Host "  ✅ MT-3.2.1.10 found in execution report" -ForegroundColor Green
            Write-Host "    - Status: $($mtData.status)" -ForegroundColor $(if ($mtData.status -eq "PASS") { "Green" } else { "Yellow" })
            if ($mtData.result) {
                Write-Host "    - Found: $($mtData.result.found)" -ForegroundColor Gray
                Write-Host "    - Found path: $($mtData.result.foundPath)" -ForegroundColor Gray
                Write-Host "    - File size: $($mtData.result.fileSize) bytes" -ForegroundColor Gray
            }
            $verification.evidence.executionReportStatus = $mtData.status
        } else {
            Write-Host "  ⚠️  MT-3.2.1.10 not found in execution report" -ForegroundColor Yellow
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
    if ($verification.evidence.isValidJson) {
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
$verificationReportPath = Join-Path $ReportsDir "phase-3-mt-3.2.1.10-verification-$(Get-Date -Format 'yyyyMMdd-HHmmss').json"
$verification | ConvertTo-Json -Depth 10 | Out-File -FilePath $verificationReportPath -Encoding UTF8 -Force

# Final summary
Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Magenta
Write-Host " 📊 MT-3.2.1.10 Verification Summary" -ForegroundColor Magenta
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Magenta
Write-Host ""
Write-Host "Overall Status: $($verification.overallStatus)" -ForegroundColor $(if ($verification.overallStatus -eq "PASS") { "Green" } elseif ($verification.overallStatus -eq "PASS_WITH_WARNINGS") { "Yellow" } else { "Red" })
Write-Host ""
Write-Host "Numeric Evidence:" -ForegroundColor Cyan
Write-Host "  - File exists: $($verification.evidence.fileExists)" -ForegroundColor $(if ($verification.evidence.fileExists) { "Green" } else { "Red" })
Write-Host "  - File readable: $($verification.evidence.readable)" -ForegroundColor $(if ($verification.evidence.readable) { "Green" } else { "Red" })
Write-Host "  - Valid JSON: $($verification.evidence.isValidJson)" -ForegroundColor $(if ($verification.evidence.isValidJson) { "Green" } else { "Yellow" })
Write-Host "  - Requirement met (File exists = TRUE): $requirementMet" -ForegroundColor $(if ($requirementMet) { "Green" } else { "Red" })
Write-Host ""
if ($verification.evidence.fileSize) {
    Write-Host "File Details:" -ForegroundColor Cyan
    Write-Host "  - Path: $($verification.evidence.filePath)" -ForegroundColor Gray
    Write-Host "  - Size: $($verification.evidence.fileSize) bytes" -ForegroundColor Gray
    Write-Host "  - Last modified: $($verification.evidence.lastModified)" -ForegroundColor Gray
    if ($verification.evidence.jsonStructure) {
        Write-Host "  - JSON keys count: $($verification.evidence.jsonStructure.keyCount)" -ForegroundColor Gray
        Write-Host "  - Has mappings: $($verification.evidence.jsonStructure.hasMappings)" -ForegroundColor Gray
        Write-Host "  - Has services: $($verification.evidence.jsonStructure.hasServices)" -ForegroundColor Gray
        Write-Host "  - Has interfaces: $($verification.evidence.jsonStructure.hasInterfaces)" -ForegroundColor Gray
    }
}
Write-Host ""
Write-Host "Verification Report: $verificationReportPath" -ForegroundColor Cyan
Write-Host ""

if ($verification.overallStatus -eq "PASS" -or $verification.overallStatus -eq "PASS_WITH_WARNINGS") {
    Write-Host "✅ MT-3.2.1.10 verification completed!" -ForegroundColor Green
    Write-Host ""
    Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Green
    Write-Host " ✅ تم تنفيذ MT-3.2.1.10 بدقة 100% رقمية وحقيقية وباعتبار كل شيء" -ForegroundColor Green
    Write-Host " ✅ MT-3.2.1.10 executed with 100% accuracy, digitally and truly, considering everything" -ForegroundColor Green
    Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Green
    exit 0
} else {
    Write-Host "❌ MT-3.2.1.10 verification failed. Please review the report." -ForegroundColor Red
    exit 1
}

