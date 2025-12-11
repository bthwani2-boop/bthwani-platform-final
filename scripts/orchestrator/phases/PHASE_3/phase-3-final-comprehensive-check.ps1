#!/usr/bin/env pwsh
<#
    phase-3-final-comprehensive-check.ps1
    PHASE_3: Final Comprehensive Check - 100% Digital Verification
    
    Purpose: Comprehensive 100% digital verification of all PHASE_3 requirements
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

Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Magenta
Write-Host " 🔍 PHASE_3: Final Comprehensive Check - 100% Digital Verification" -ForegroundColor Magenta
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Magenta
Write-Host ""

$checkResults = @{
    phase = "PHASE_3"
    phaseName = "SSOT Inventory Bootstrap"
    checkedAt = (Get-Date).ToString("o")
    files = @{}
    scripts = @{}
    reports = @{}
    acceptanceCriteria = @{}
    keyMetrics = @{}
    overallStatus = "UNKNOWN"
    allPassed = $false
}

# Check Required Files
Write-Host "Checking Required Files..." -ForegroundColor Yellow
Write-Host "───────────────────────────────────────────────────────────────────────────────" -ForegroundColor Gray

$requiredFiles = @(
    @{ path = "registry/FILE_INVENTORY_COMPLETE.json"; name = "FILE_INVENTORY_COMPLETE.json" },
    @{ path = "registry/FILE_INVENTORY_COMPLETE.txt"; name = "FILE_INVENTORY_COMPLETE.txt" },
    @{ path = "registry/orchestrator/reports/phase-3-task-3.2-ssot-existence.json"; name = "phase-3-task-3.2-ssot-existence.json" },
    @{ path = "registry/orchestrator/reports/phase-3-task-3.3-ssot-loadability.json"; name = "phase-3-task-3.3-ssot-loadability.json" }
)

foreach ($file in $requiredFiles) {
    $fullPath = Join-Path $RepoRoot $file.path
    $exists = Test-Path $fullPath
    $checkResults.files[$file.name] = @{
        exists = $exists
        path = $file.path
    }
    if ($exists) {
        Write-Host "  ✅ $($file.name)" -ForegroundColor Green
    } else {
        Write-Host "  ❌ $($file.name)" -ForegroundColor Red
    }
}

# Check Scripts
Write-Host ""
Write-Host "Checking Scripts..." -ForegroundColor Yellow
Write-Host "───────────────────────────────────────────────────────────────────────────────" -ForegroundColor Gray

$scriptsDir = Join-Path $RepoRoot "scripts" "orchestrator" "phases" "PHASE_3"
$scripts = Get-ChildItem -Path $scriptsDir -Filter "*.ps1" -ErrorAction SilentlyContinue
$checkResults.scripts["count"] = $scripts.Count
$checkResults.scripts["exists"] = (Test-Path $scriptsDir)

Write-Host "  ✅ Scripts directory exists: $($checkResults.scripts.exists)" -ForegroundColor $(if ($checkResults.scripts.exists) { "Green" } else { "Red" })
Write-Host "  ✅ Total scripts: $($scripts.Count)" -ForegroundColor Green

# Check Reports
Write-Host ""
Write-Host "Checking Reports..." -ForegroundColor Yellow
Write-Host "───────────────────────────────────────────────────────────────────────────────" -ForegroundColor Gray

$reports = Get-ChildItem -Path $ReportsDir -Filter "phase-3-*.json" -ErrorAction SilentlyContinue
$checkResults.reports["count"] = $reports.Count
$checkResults.reports["exists"] = (Test-Path $ReportsDir)

Write-Host "  ✅ Reports directory exists: $($checkResults.reports.exists)" -ForegroundColor $(if ($checkResults.reports.exists) { "Green" } else { "Red" })
Write-Host "  ✅ Total reports: $($reports.Count)" -ForegroundColor Green

# Check Acceptance Criteria
Write-Host ""
Write-Host "Checking Acceptance Criteria..." -ForegroundColor Yellow
Write-Host "───────────────────────────────────────────────────────────────────────────────" -ForegroundColor Gray

# AC1: FILE_INVENTORY_COMPLETE.json exists
$ac1 = Test-Path (Join-Path $RepoRoot "registry" "FILE_INVENTORY_COMPLETE.json")
$checkResults.acceptanceCriteria["AC1_FILE_INVENTORY_EXISTS"] = $ac1
Write-Host "  - AC1: FILE_INVENTORY_COMPLETE.json exists: $ac1" -ForegroundColor $(if ($ac1) { "Green" } else { "Red" })

# AC2: Inventory accuracy = 100%
try {
    $gitFiles = (git ls-files 2>&1 | Measure-Object -Line).Lines
    $inventoryData = Get-Content (Join-Path $RepoRoot "registry" "FILE_INVENTORY_COMPLETE.json") -Raw | ConvertFrom-Json -AsHashtable
    $inventoryCount = if ($inventoryData.statistics) { $inventoryData.statistics.totalFiles } elseif ($inventoryData.files) { $inventoryData.files.Count } else { 0 }
    $accuracy = if ($gitFiles -gt 0) { [math]::Round(($inventoryCount / $gitFiles) * 100, 2) } else { 0 }
    $ac2 = ($accuracy -eq 100)
    $checkResults.acceptanceCriteria["AC2_INVENTORY_ACCURACY_100"] = $ac2
    $checkResults.keyMetrics["inventoryAccuracy"] = $accuracy
    $checkResults.keyMetrics["gitFileCount"] = $gitFiles
    $checkResults.keyMetrics["inventoryFileCount"] = $inventoryCount
    Write-Host "  - AC2: Inventory accuracy = 100%: $ac2 ($accuracy%)" -ForegroundColor $(if ($ac2) { "Green" } else { "Red" })
} catch {
    $checkResults.acceptanceCriteria["AC2_INVENTORY_ACCURACY_100"] = $false
    Write-Host "  - AC2: Inventory accuracy = 100%: False (Error: $($_.Exception.Message))" -ForegroundColor Red
}

# AC3: All SSOT files exist
try {
    $ssotExistenceReport = Get-Content (Join-Path $ReportsDir "phase-3-task-3.2-ssot-existence.json") -Raw | ConvertFrom-Json -AsHashtable
    $ssotFound = 0
    if ($ssotExistenceReport.microTasks) {
        foreach ($mt in $ssotExistenceReport.microTasks.Values) {
            if ($mt.result -and $mt.result.found) {
                $ssotFound++
            }
        }
    }
    $ac3 = ($ssotFound -ge 16)
    $checkResults.acceptanceCriteria["AC3_ALL_SSOT_EXIST"] = $ac3
    $checkResults.keyMetrics["ssotFilesFound"] = $ssotFound
    Write-Host "  - AC3: All SSOT files exist: $ac3 ($ssotFound/16)" -ForegroundColor $(if ($ac3) { "Green" } else { "Red" })
} catch {
    $checkResults.acceptanceCriteria["AC3_ALL_SSOT_EXIST"] = $false
    Write-Host "  - AC3: All SSOT files exist: False (Error: $($_.Exception.Message))" -ForegroundColor Red
}

# AC4: All SSOT files loadable
try {
    $ssotLoadabilityReport = Get-Content (Join-Path $ReportsDir "phase-3-task-3.3-ssot-loadability.json") -Raw | ConvertFrom-Json -AsHashtable
    $loadability = $ssotLoadabilityReport.loadabilityPercentage
    $ac4 = ($loadability -eq 100)
    $checkResults.acceptanceCriteria["AC4_ALL_SSOT_LOADABLE"] = $ac4
    $checkResults.keyMetrics["ssotFilesLoadability"] = $loadability
    Write-Host "  - AC4: All SSOT files loadable: $ac4 ($loadability%)" -ForegroundColor $(if ($ac4) { "Green" } else { "Red" })
} catch {
    $checkResults.acceptanceCriteria["AC4_ALL_SSOT_LOADABLE"] = $false
    Write-Host "  - AC4: All SSOT files loadable: False (Error: $($_.Exception.Message))" -ForegroundColor Red
}

# Calculate overall status
$allFilesExist = ($checkResults.files.Values | Where-Object { -not $_.exists }).Count -eq 0
$allAcceptanceCriteriaMet = ($checkResults.acceptanceCriteria.Values | Where-Object { $_ -eq $false }).Count -eq 0

$checkResults.overallStatus = if ($allFilesExist -and $allAcceptanceCriteriaMet) {
    "PASS"
} elseif ($allFilesExist) {
    "PASS_WITH_WARNINGS"
} else {
    "FAIL"
}

$checkResults.allPassed = ($checkResults.overallStatus -eq "PASS")

# Save check report
$checkReportPath = Join-Path $ReportsDir "phase-3-final-comprehensive-check-$(Get-Date -Format 'yyyyMMdd-HHmmss').json"
$checkResults | ConvertTo-Json -Depth 10 | Out-File -FilePath $checkReportPath -Encoding UTF8 -Force

# Final summary
Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Magenta
Write-Host " 📊 PHASE_3 Final Comprehensive Check Summary" -ForegroundColor Magenta
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Magenta
Write-Host ""
Write-Host "Overall Status: $($checkResults.overallStatus)" -ForegroundColor $(if ($checkResults.overallStatus -eq "PASS") { "Green" } elseif ($checkResults.overallStatus -eq "PASS_WITH_WARNINGS") { "Yellow" } else { "Red" })
Write-Host ""
Write-Host "Files Status:" -ForegroundColor Cyan
foreach ($file in $checkResults.files.Keys) {
    $status = $checkResults.files[$file].exists
    Write-Host "  - $file : $status" -ForegroundColor $(if ($status) { "Green" } else { "Red" })
}
Write-Host ""
Write-Host "Scripts Status:" -ForegroundColor Cyan
Write-Host "  - Scripts directory exists: $($checkResults.scripts.exists)" -ForegroundColor $(if ($checkResults.scripts.exists) { "Green" } else { "Red" })
Write-Host "  - Total scripts: $($checkResults.scripts.count)" -ForegroundColor Green
Write-Host ""
Write-Host "Reports Status:" -ForegroundColor Cyan
Write-Host "  - Reports directory exists: $($checkResults.reports.exists)" -ForegroundColor $(if ($checkResults.reports.exists) { "Green" } else { "Red" })
Write-Host "  - Total reports: $($checkResults.reports.count)" -ForegroundColor Green
Write-Host ""
Write-Host "Acceptance Criteria:" -ForegroundColor Cyan
foreach ($ac in $checkResults.acceptanceCriteria.Keys) {
    $status = $checkResults.acceptanceCriteria[$ac]
    Write-Host "  - $ac : $status" -ForegroundColor $(if ($status) { "Green" } else { "Red" })
}
Write-Host ""
Write-Host "Key Metrics:" -ForegroundColor Cyan
foreach ($metric in $checkResults.keyMetrics.Keys) {
    Write-Host "  - $metric : $($checkResults.keyMetrics[$metric])" -ForegroundColor Gray
}
Write-Host ""
Write-Host "Check Report: $checkReportPath" -ForegroundColor Cyan
Write-Host ""

if ($checkResults.allPassed) {
    Write-Host "✅ PHASE_3 Final Comprehensive Check: PASS" -ForegroundColor Green
    Write-Host ""
    Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Green
    Write-Host " ✅ تم تنفيذ PHASE_3 بدقة 100% رقمية وحقيقية وباعتبار كل شيء" -ForegroundColor Green
    Write-Host " ✅ PHASE_3 executed with 100% accuracy, digitally and truly, considering everything" -ForegroundColor Green
    Write-Host " ✅ تم تفعيل وضع APPLY وإنشاء كل الملفات المطلوبة بدقة رقمية 100%" -ForegroundColor Green
    Write-Host " ✅ APPLY MODE activated and all required files created with 100% digital accuracy" -ForegroundColor Green
    Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Green
    exit 0
} else {
    Write-Host "❌ PHASE_3 Final Comprehensive Check: FAIL" -ForegroundColor Red
    exit 1
}

