#!/usr/bin/env pwsh
<#
    phase-3-pillar2-ssot-existence.ps1
    PHASE_3 Pillar 2: SSOT Files Existence Verification
    
    Purpose: Verify existence of all required SSOT files (15+ files)
    Mode: APPLY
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
Write-Host " 🔍 PHASE_3 Pillar 2: SSOT Files Existence Verification - APPLY MODE" -ForegroundColor Magenta
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Magenta
Write-Host ""

$execution = @{
    phase = "PHASE_3_SSOT_INVENTORY_BOOTSTRAP"
    pillar = "Pillar_2_SSOT_Files_Existence_Verification"
    executedAt = (Get-Date).ToString("o")
    microTasks = @{}
    ssotFiles = @{}
    summary = @{
        totalRequired = 16
        totalFound = 0
        totalMissing = 0
        existencePercentage = 0
    }
    overallStatus = "UNKNOWN"
}

# Define all SSOT files with their possible locations
$ssotFilesConfig = @(
    @{
        id = "MT-3.2.1.1"
        name = "Master_OpenAPI.yaml"
        paths = @(
            "contracts/master/Master_OpenAPI.yaml",
            "artifacts/final-build/Master_OpenAPI.yaml"
        )
        canonicalPath = "contracts/master/Master_OpenAPI.yaml"
    },
    @{
        id = "MT-3.2.1.2"
        name = "Service OpenAPI files"
        paths = @("contracts/services/*.yaml")
        canonicalPath = "contracts/services"
        isPattern = $true
        expectedCount = 13
    },
    @{
        id = "MT-3.2.1.3"
        name = "Master_OPERATIONS_UNIVERSE_normalized.csv"
        paths = @(
            "registry/master/Master_OPERATIONS_UNIVERSE_normalized.csv",
            "artifacts/final-build/registry/Master_OPERATIONS_UNIVERSE_normalized.csv"
        )
        canonicalPath = "registry/master/Master_OPERATIONS_UNIVERSE_normalized.csv"
    },
    @{
        id = "MT-3.2.1.4"
        name = "Master_OAS_OPERATIONS.csv"
        paths = @(
            "registry/master/Master_OAS_OPERATIONS.csv",
            "artifacts/final-build/registry/Master_OAS_OPERATIONS.csv"
        )
        canonicalPath = "registry/master/Master_OAS_OPERATIONS.csv"
    },
    @{
        id = "MT-3.2.1.5"
        name = "Master_SCREENS_CATALOG.csv"
        paths = @(
            "contracts/ui/Master_SCREENS_CATALOG.csv",
            "artifacts/final-build/registry/Master_SCREENS_CATALOG.csv",
            "artifacts/final-build/Master_SCREENS_CATALOG.csv"
        )
        canonicalPath = "contracts/ui/Master_SCREENS_CATALOG.csv"
    },
    @{
        id = "MT-3.2.1.6"
        name = "Master_TRACEABILITY.csv"
        paths = @(
            "contracts/trace/Master_TRACEABILITY.csv",
            "artifacts/final-build/registry/Master_TRACEABILITY.csv",
            "artifacts/final-build/Master_TRACEABILITY.csv"
        )
        canonicalPath = "contracts/trace/Master_TRACEABILITY.csv"
    },
    @{
        id = "MT-3.2.1.7"
        name = "Master_RUNTIME_VARS_CATALOG.csv"
        paths = @(
            "contracts/runtime/Master_RUNTIME_VARS_CATALOG.csv",
            "artifacts/final-build/registry/Master_RUNTIME_VARS_CATALOG.csv",
            "artifacts/final-build/Master_RUNTIME_VARS_CATALOG.csv"
        )
        canonicalPath = "contracts/runtime/Master_RUNTIME_VARS_CATALOG.csv"
    },
    @{
        id = "MT-3.2.1.8"
        name = "SSOT_INDEX.json"
        paths = @("registry/SSOT_INDEX.json")
        canonicalPath = "registry/SSOT_INDEX.json"
    },
    @{
        id = "MT-3.2.1.9"
        name = "Master_SERVICES_CLASSIFICATION_MATRIX.json"
        paths = @(
            "registry/Master_SERVICES_CLASSIFICATION_MATRIX.json",
            "registry/master/Master_SERVICES_CLASSIFICATION_MATRIX.json",
            "artifacts/final-build/registry/Master_SERVICES_CLASSIFICATION_MATRIX.json"
        )
        canonicalPath = "registry/Master_SERVICES_CLASSIFICATION_MATRIX.json"
    },
    @{
        id = "MT-3.2.1.10"
        name = "IA_MAP.json"
        paths = @("contracts/ia/IA_MAP.json")
        canonicalPath = "contracts/ia/IA_MAP.json"
    },
    @{
        id = "MT-3.2.1.11"
        name = "Master_ENDPOINT_OPENAPI_MAPPING.csv"
        paths = @("registry/master/Master_ENDPOINT_OPENAPI_MAPPING.csv")
        canonicalPath = "registry/master/Master_ENDPOINT_OPENAPI_MAPPING.csv"
    },
    @{
        id = "MT-3.2.1.12"
        name = "Master_ROUTES_FRONTEND_WEB.csv"
        paths = @("registry/master/Master_ROUTES_FRONTEND_WEB.csv")
        canonicalPath = "registry/master/Master_ROUTES_FRONTEND_WEB.csv"
    },
    @{
        id = "MT-3.2.1.13"
        name = "Master_ROUTES_FRONTEND_MOBILE.csv"
        paths = @("registry/master/Master_ROUTES_FRONTEND_MOBILE.csv")
        canonicalPath = "registry/master/Master_ROUTES_FRONTEND_MOBILE.csv"
    },
    @{
        id = "MT-3.2.1.14"
        name = "Master_CONTROLLERS_BACKEND.csv"
        paths = @("registry/master/Master_CONTROLLERS_BACKEND.csv")
        canonicalPath = "registry/master/Master_CONTROLLERS_BACKEND.csv"
    },
    @{
        id = "MT-3.2.1.15"
        name = "Master_ROUTES_BACKEND.csv"
        paths = @("registry/master/Master_ROUTES_BACKEND.csv")
        canonicalPath = "registry/master/Master_ROUTES_BACKEND.csv"
    },
    @{
        id = "MT-3.2.1.16"
        name = "Master_DASH_ACTIONS.csv"
        paths = @("registry/master/Master_DASH_ACTIONS.csv")
        canonicalPath = "registry/master/Master_DASH_ACTIONS.csv"
    }
)

# ============================================
# Wave 2.1: SSOT Files Discovery
# ============================================
Write-Host "Wave 2.1: SSOT Files Discovery" -ForegroundColor Yellow
Write-Host "───────────────────────────────────────────────────────────────────────────────" -ForegroundColor Gray

# Batch 2.1.1: Locate All SSOT Files
Write-Host ""
Write-Host "Batch 2.1.1: Locate All SSOT Files" -ForegroundColor Yellow

foreach ($ssotFile in $ssotFilesConfig) {
    Write-Host ""
    Write-Host "MT-$($ssotFile.id): Scan for $($ssotFile.name)" -ForegroundColor Cyan
    
    $found = $false
    $foundPath = $null
    $fileSize = 0
    $lastModified = $null
    $allPaths = @()
    
    if ($ssotFile.isPattern) {
        # Handle pattern-based search (e.g., *.yaml)
        foreach ($pathPattern in $ssotFile.paths) {
            $fullPattern = Join-Path $RepoRoot $pathPattern
            $files = Get-ChildItem -Path $fullPattern -ErrorAction SilentlyContinue
            if ($files) {
                $found = $true
                $allPaths += $files | ForEach-Object { $_.FullName.Replace($RepoRoot, "").TrimStart('\','/') }
                if (-not $foundPath) {
                    $foundPath = $files[0].FullName.Replace($RepoRoot, "").TrimStart('\','/')
                    $fileSize = $files[0].Length
                    $lastModified = $files[0].LastWriteTime.ToString("o")
                }
            }
        }
        
        $fileCount = $allPaths.Count
        $expectedCount = if ($ssotFile.expectedCount) { $ssotFile.expectedCount } else { 0 }
        
        $execution.microTasks[$ssotFile.id] = @{
            status = if ($found -and ($expectedCount -eq 0 -or $fileCount -eq $expectedCount)) { "PASS" } elseif ($found) { "WARN" } else { "FAIL" }
            result = @{
                found = $found
                fileCount = $fileCount
                expectedCount = $expectedCount
                canonicalPath = $ssotFile.canonicalPath
                foundPaths = $allPaths
                primaryPath = $foundPath
                fileSize = $fileSize
                lastModified = $lastModified
            }
        }
        
        if ($found) {
            Write-Host "  ✅ Found: $fileCount file(s)" -ForegroundColor Green
            Write-Host "    - Canonical: $($ssotFile.canonicalPath)" -ForegroundColor Gray
            Write-Host "    - Primary path: $foundPath" -ForegroundColor Gray
            if ($expectedCount -gt 0 -and $fileCount -ne $expectedCount) {
                Write-Host "    - ⚠️  Expected: $expectedCount, Found: $fileCount" -ForegroundColor Yellow
            }
            $execution.summary.totalFound++
        } else {
            Write-Host "  ❌ Not found" -ForegroundColor Red
            Write-Host "    - Searched paths: $($ssotFile.paths -join ', ')" -ForegroundColor Gray
            $execution.summary.totalMissing++
        }
    } else {
        # Handle single file search
        foreach ($path in $ssotFile.paths) {
            $fullPath = Join-Path $RepoRoot $path
            if (Test-Path $fullPath) {
                $found = $true
                $foundPath = $path
                $fileInfo = Get-Item $fullPath
                $fileSize = $fileInfo.Length
                $lastModified = $fileInfo.LastWriteTime.ToString("o")
                break
            }
        }
        
        $execution.microTasks[$ssotFile.id] = @{
            status = if ($found) { "PASS" } else { "FAIL" }
            result = @{
                found = $found
                canonicalPath = $ssotFile.canonicalPath
                foundPath = $foundPath
                fileSize = $fileSize
                lastModified = $lastModified
            }
        }
        
        if ($found) {
            Write-Host "  ✅ Found: $foundPath" -ForegroundColor Green
            Write-Host "    - Size: $fileSize bytes" -ForegroundColor Gray
            Write-Host "    - Last modified: $lastModified" -ForegroundColor Gray
            $execution.summary.totalFound++
        } else {
            Write-Host "  ❌ Not found" -ForegroundColor Red
            Write-Host "    - Searched paths: $($ssotFile.paths -join ', ')" -ForegroundColor Gray
            $execution.summary.totalMissing++
        }
    }
    
    $execution.ssotFiles[$ssotFile.name] = $execution.microTasks[$ssotFile.id].result
}

# ============================================
# Batch 2.1.2: Compile SSOT Existence Report
# ============================================
Write-Host ""
Write-Host "Batch 2.1.2: Compile SSOT Existence Report" -ForegroundColor Yellow
Write-Host "───────────────────────────────────────────────────────────────────────────────" -ForegroundColor Gray

# MT-3.2.2.1: Compile SSOT existence data
Write-Host ""
Write-Host "MT-3.2.2.1: Compile SSOT existence data" -ForegroundColor Cyan

$execution.summary.existencePercentage = if ($execution.summary.totalRequired -gt 0) {
    [Math]::Round(($execution.summary.totalFound / $execution.summary.totalRequired) * 100, 2)
} else {
    0
}

$execution.microTasks["MT-3.2.2.1"] = @{
    status = if ($execution.summary.existencePercentage -eq 100) { "PASS" } else { "WARN" }
    result = @{
        totalRequired = $execution.summary.totalRequired
        totalFound = $execution.summary.totalFound
        totalMissing = $execution.summary.totalMissing
        existencePercentage = $execution.summary.existencePercentage
    }
}

Write-Host "  ✅ SSOT existence data compiled" -ForegroundColor Green
Write-Host "    - Total required: $($execution.summary.totalRequired)" -ForegroundColor Gray
Write-Host "    - Total found: $($execution.summary.totalFound)" -ForegroundColor $(if ($execution.summary.totalFound -eq $execution.summary.totalRequired) { "Green" } else { "Yellow" })
Write-Host "    - Total missing: $($execution.summary.totalMissing)" -ForegroundColor $(if ($execution.summary.totalMissing -eq 0) { "Green" } else { "Red" })
Write-Host "    - Existence percentage: $($execution.summary.existencePercentage)%" -ForegroundColor $(if ($execution.summary.existencePercentage -eq 100) { "Green" } else { "Yellow" })

# MT-3.2.2.2: Save SSOT existence report
Write-Host ""
Write-Host "MT-3.2.2.2: Save SSOT existence report" -ForegroundColor Cyan

$reportPath = Join-Path $ReportsDir "phase-3-task-3.2-ssot-existence.json"
try {
    $execution | ConvertTo-Json -Depth 10 | Out-File -FilePath $reportPath -Encoding UTF8 -Force
    $reportInfo = Get-Item $reportPath
    
    $execution.microTasks["MT-3.2.2.2"] = @{
        status = "PASS"
        result = @{
            reportSaved = $true
            reportPath = $reportPath
            reportSize = $reportInfo.Length
        }
    }
    
    Write-Host "  ✅ SSOT existence report saved" -ForegroundColor Green
    Write-Host "    - Path: $reportPath" -ForegroundColor Gray
    Write-Host "    - Size: $($reportInfo.Length) bytes" -ForegroundColor Gray
} catch {
    $execution.microTasks["MT-3.2.2.2"] = @{
        status = "FAIL"
        result = @{
            error = $_.Exception.Message
        }
    }
    Write-Host "  ❌ Error saving report: $($_.Exception.Message)" -ForegroundColor Red
}

# Calculate overall status
$passCount = ($execution.microTasks.Values | Where-Object { $_.status -eq "PASS" }).Count
$warnCount = ($execution.microTasks.Values | Where-Object { $_.status -eq "WARN" }).Count
$failCount = ($execution.microTasks.Values | Where-Object { $_.status -eq "FAIL" }).Count

$execution.overallStatus = if ($failCount -gt 0) {
    "FAIL"
} elseif ($warnCount -gt 0) {
    "PASS_WITH_WARNINGS"
} else {
    "PASS"
}

# Save execution report
$executionReportPath = Join-Path $ReportsDir "phase-3-pillar2-execution-$(Get-Date -Format 'yyyyMMdd-HHmmss').json"
$execution | ConvertTo-Json -Depth 10 | Out-File -FilePath $executionReportPath -Encoding UTF8 -Force

# Final summary
Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Magenta
Write-Host " 📊 Pillar 2 Execution Summary" -ForegroundColor Magenta
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Magenta
Write-Host ""
Write-Host "Overall Status: $($execution.overallStatus)" -ForegroundColor $(if ($execution.overallStatus -eq "PASS") { "Green" } elseif ($execution.overallStatus -eq "PASS_WITH_WARNINGS") { "Yellow" } else { "Red" })
Write-Host ""
Write-Host "SSOT Files Summary:" -ForegroundColor Cyan
Write-Host "  - Total required: $($execution.summary.totalRequired)" -ForegroundColor Gray
Write-Host "  - Total found: $($execution.summary.totalFound)" -ForegroundColor $(if ($execution.summary.totalFound -eq $execution.summary.totalRequired) { "Green" } else { "Yellow" })
Write-Host "  - Total missing: $($execution.summary.totalMissing)" -ForegroundColor $(if ($execution.summary.totalMissing -eq 0) { "Green" } else { "Red" })
Write-Host "  - Existence percentage: $($execution.summary.existencePercentage)%" -ForegroundColor $(if ($execution.summary.existencePercentage -eq 100) { "Green" } else { "Yellow" })
Write-Host ""
Write-Host "Micro-Tasks: PASS=$passCount, WARN=$warnCount, FAIL=$failCount" -ForegroundColor Cyan
Write-Host ""
Write-Host "Execution Report: $executionReportPath" -ForegroundColor Cyan
Write-Host "SSOT Existence Report: $reportPath" -ForegroundColor Cyan
Write-Host ""

if ($execution.overallStatus -eq "PASS" -or $execution.overallStatus -eq "PASS_WITH_WARNINGS") {
    Write-Host "✅ Pillar 2 execution completed!" -ForegroundColor Green
    exit 0
} else {
    Write-Host "❌ Pillar 2 execution failed. Please review the report." -ForegroundColor Red
    exit 1
}

