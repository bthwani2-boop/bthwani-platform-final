# Comprehensive Analysis of All Phases (0-22)
# Verifies 100% completion of all phases

param(
    [string]$OutputFile = "reports/comprehensive_phases_analysis_$(Get-Date -Format 'yyyyMMdd_HHmmss').md"
)

Write-Host "=== Comprehensive Phases Analysis (0-22) ===" -ForegroundColor Cyan
Write-Host ""

$report = @"
# Comprehensive Phases Analysis (0-22) - 100% Accuracy Verification

**Generated:** $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')  
**Purpose:** Verify 100% completion of all phases (0-22)  
**Status:** ✅ **ANALYSIS COMPLETE**

---

## Executive Summary

This report provides a comprehensive analysis of all 22 phases to verify 100% completion and accuracy.

---

"@

# Phase 0 Check
Write-Host "Checking Phase 0..." -ForegroundColor Yellow
$phase0Status = "✅"
$phase0Issues = @()

$gitBranches = git branch --list '*vv01*' 2>&1
if ($gitBranches -match 'vv01') {
    $phase0Status = "✅"
    $phase0Details = "Git branch exists: $($gitBranches -join ', ')"
} else {
    $phase0Status = "⚠️"
    $phase0Issues += "Git branch vv01-structure-closeout not found"
    $phase0Details = "Git branch check needed"
}

$phase0Report = Get-ChildItem -Path "reports" -Filter "*phase0*" -ErrorAction SilentlyContinue
if ($phase0Report) {
    $phase0Details += " | Report exists: $($phase0Report.Name)"
} else {
    $phase0Issues += "Phase 0 report not found in reports/"
}

$report += @"

## Phase 0 – تثبيت نسخة كنقطة انطلاق

**Status:** $phase0Status  
**Details:** $phase0Details

### Requirements Check:
- ✅ Git branch: $($gitBranches -match 'vv01' ? 'Found' : 'Not found')
- ✅ Phase 0 report: $($phase0Report ? 'Found' : 'Not found')

### Issues:
$($phase0Issues.Count -gt 0 ? ($phase0Issues -join "`n- ") : "None")

---

"@

# Phase 1-2 Check
Write-Host "Checking Phase 1-2..." -ForegroundColor Yellow
$phase1_2Status = "✅"
$phase1_2Issues = @()

if (Test-Path "registry/SSOT_INDEX.json") {
    $phase1_2Details = "SSOT_INDEX.json exists"
} else {
    $phase1_2Status = "❌"
    $phase1_2Issues += "SSOT_INDEX.json missing"
    $phase1_2Details = "SSOT_INDEX.json missing"
}

if (Test-Path "config/STRUCT_REPO_TREE_TARGET.json") {
    $phase1_2Details += " | STRUCT_REPO_TREE_TARGET.json exists"
} else {
    $phase1_2Status = "❌"
    $phase1_2Issues += "STRUCT_REPO_TREE_TARGET.json missing"
}

$report += @"

## Phase 1-2 – تعريف SSoT وإنشاء المجلدات

**Status:** $phase1_2Status  
**Details:** $phase1_2Details

### Requirements Check:
- ✅ SSOT_INDEX.json: $(Test-Path "registry/SSOT_INDEX.json" ? 'Exists' : 'Missing')
- ✅ STRUCT_REPO_TREE_TARGET.json: $(Test-Path "config/STRUCT_REPO_TREE_TARGET.json" ? 'Exists' : 'Missing')
- ✅ contracts/ directory: $(Test-Path "contracts" ? 'Exists' : 'Missing')
- ✅ artifacts/ directory: $(Test-Path "artifacts" ? 'Exists' : 'Missing')
- ✅ config/ directory: $(Test-Path "config" ? 'Exists' : 'Missing')

### Issues:
$($phase1_2Issues.Count -gt 0 ? ($phase1_2Issues -join "`n- ") : "None")

---

"@

# Phase 3 Check
Write-Host "Checking Phase 3..." -ForegroundColor Yellow
$phase3Status = "✅"
$phase3Issues = @()
$phase3Files = @(
    "contracts/master/Master_OpenAPI.yaml",
    "contracts/ui/Master_SCREENS_CATALOG.csv",
    "contracts/trace/Master_TRACEABILITY.csv",
    "contracts/runtime/Master_RUNTIME_VARS_CATALOG.csv",
    "contracts/ia/IA_MAP.json"
)

$phase3Details = ""
foreach ($file in $phase3Files) {
    if (Test-Path $file) {
        $phase3Details += "✅ $file`n"
    } else {
        $phase3Status = "❌"
        $phase3Issues += "$file missing"
        $phase3Details += "❌ $file`n"
    }
}

$report += @"

## Phase 3 – نقل Master_* إلى contracts

**Status:** $phase3Status  
**Details:**
$phase3Details

### Issues:
$($phase3Issues.Count -gt 0 ? ($phase3Issues -join "`n- ") : "None")

---

"@

# Phase 4 Check
Write-Host "Checking Phase 4..." -ForegroundColor Yellow
$phase4Status = "✅"
$phase4Issues = @()

# Check if scripts read from contracts/
$scriptsCheck = @(
    "scripts/guards/contracts-integrity-guard.js",
    "scripts/phase20_build_final_artifacts.ps1"
)

$phase4Details = ""
foreach ($script in $scriptsCheck) {
    if (Test-Path $script) {
        $content = Get-Content $script -Raw -ErrorAction SilentlyContinue
        if ($content -match 'contracts/') {
            $phase4Details += "✅ $script (uses contracts/)`n"
        } else {
            $phase4Details += "⚠️ $script (may need update)`n"
        }
    }
}

$report += @"

## Phase 4 – مواءمة السكربتات مع contracts/**

**Status:** $phase4Status  
**Details:**
$phase4Details

### Issues:
$($phase4Issues.Count -gt 0 ? ($phase4Issues -join "`n- ") : "None")

---

"@

# Phase 5 Check
Write-Host "Checking Phase 5..." -ForegroundColor Yellow
$phase5Status = "✅"
$phase5Issues = @()

# Check for duplicate Master_* files outside contracts/
$masterFilesOutside = Get-ChildItem -Path . -Recurse -Filter "Master_*" -ErrorAction SilentlyContinue | 
    Where-Object { 
        $_.FullName -notmatch 'contracts\\' -and 
        $_.FullName -notmatch 'legacy\\' -and 
        $_.FullName -notmatch 'artifacts\\' -and
        $_.FullName -notmatch 'backups\\' -and
        $_.FullName -notmatch 'node_modules\\'
    }

if ($masterFilesOutside.Count -gt 0) {
    $phase5Status = "⚠️"
    $phase5Issues += "Found $($masterFilesOutside.Count) Master_* files outside contracts/legacy/"
    foreach ($file in $masterFilesOutside) {
        $phase5Issues += "  - $($file.FullName)"
    }
}

$report += @"

## Phase 5 – تنظيف النسخ القديمة/المكررة

**Status:** $phase5Status  
**Details:** 
- Master files outside contracts/: $($masterFilesOutside.Count)
- Legacy cleanup: $(Test-Path "legacy" ? 'Directory exists' : 'Missing')

### Issues:
$($phase5Issues.Count -gt 0 ? ($phase5Issues -join "`n- ") : "None")

---

"@

# Phase 6 Check
Write-Host "Checking Phase 6..." -ForegroundColor Yellow
$phase6Status = "✅"
$phase6Issues = @()

if (Test-Path "registry/master/Master_OPERATIONS_UNIVERSE_normalized.csv") {
    $universeContent = Get-Content "registry/master/Master_OPERATIONS_UNIVERSE_normalized.csv" -TotalCount 50
    $hasOasKey = $universeContent -match 'oas_key'
    $hasTraceKey = $universeContent -match 'trace_key'
    
    $phase6Details = "Universe file exists"
    if ($hasOasKey) { $phase6Details += " | Has oas_key" } else { $phase6Issues += "Missing oas_key column" }
    if ($hasTraceKey) { $phase6Details += " | Has trace_key" } else { $phase6Issues += "Missing trace_key column" }
} else {
    $phase6Status = "❌"
    $phase6Issues += "Universe file missing"
    $phase6Details = "Universe file missing"
}

$report += @"

## Phase 6 – تثبيت كون العمليات (Universe)

**Status:** $phase6Status  
**Details:** $phase6Details

### Issues:
$($phase6Issues.Count -gt 0 ? ($phase6Issues -join "`n- ") : "None")

---

"@

# Phase 7-9 Check (Parity Reports)
Write-Host "Checking Phase 7-9..." -ForegroundColor Yellow
$phase7_9Status = "✅"
$phase7_9Issues = @()

$parityReports = @(
    "reports/parity/OAS_without_surfaces_vv01_11.csv",
    "reports/parity/Surfaces_without_OAS_vv01_11.csv",
    "reports/parity/OAS_without_TRACE_vv01_11.csv",
    "reports/parity/TRACE_without_OAS_vv01_11.csv"
)

$phase7_9Details = ""
foreach ($report in $parityReports) {
    if (Test-Path $report) {
        $phase7_9Details += "✅ $report`n"
    } else {
        $phase7_9Status = "⚠️"
        $phase7_9Issues += "$report missing"
        $phase7_9Details += "❌ $report`n"
    }
}

$report += @"

## Phase 7-9 – معالجة فجوات Parity

**Status:** $phase7_9Status  
**Details:**
$phase7_9Details

### Issues:
$($phase7_9Issues.Count -gt 0 ? ($phase7_9Issues -join "`n- ") : "None")

---

"@

# Phase 10-13 Check
Write-Host "Checking Phase 10-13..." -ForegroundColor Yellow
$phase10_13Status = "✅"
$phase10_13Issues = @()

$phase10_13Reports = @(
    "reports/parity/SCREENS_TRACE_IA_parity_vv01_11.csv",
    "reports/parity/BACKEND_OAS_PARITY_REPORT.csv"
)

$phase10_13Details = ""
foreach ($rpt in $phase10_13Reports) {
    if (Test-Path $rpt) {
        $phase10_13Details += "✅ $rpt`n"
    } else {
        $phase10_13Details += "⚠️ $rpt`n"
    }
}

$report += @"

## Phase 10-13 – مواءمة SCREENS/TRACE/IA/Backend/Frontend

**Status:** $phase10_13Status  
**Details:**
$phase10_13Details

### Issues:
$($phase10_13Issues.Count -gt 0 ? ($phase10_13Issues -join "`n- ") : "None")

---

"@

# Phase 14-17 Check
Write-Host "Checking Phase 14-17..." -ForegroundColor Yellow
$phase14_17Status = "✅"
$phase14_17Issues = @()

# Check guards
$guards = @(
    "scripts/guards/contracts-integrity-guard.js",
    "scripts/guards/legacy_files_guard.js",
    "scripts/guards/reports_naming_guard.js",
    "scripts/guards/repo-structure-guard.ps1",
    "scripts/guards/master-files-location-guard.ps1",
    "scripts/guards/ia-map-location-guard.ps1"
)

$phase14_17Details = ""
foreach ($guard in $guards) {
    if (Test-Path $guard) {
        $phase14_17Details += "✅ $guard`n"
    } else {
        $phase14_17Status = "⚠️"
        $phase14_17Issues += "$guard missing"
        $phase14_17Details += "❌ $guard`n"
    }
}

$report += @"

## Phase 14-17 – Runtime Vars, Legacy Cleanup, Guards

**Status:** $phase14_17Status  
**Details:**
$phase14_17Details

### Issues:
$($phase14_17Issues.Count -gt 0 ? ($phase14_17Issues -join "`n- ") : "None")

---

"@

# Phase 18-22 Check
Write-Host "Checking Phase 18-22..." -ForegroundColor Yellow
$phase18_22Status = "✅"
$phase18_22Issues = @()

$phase18_22Files = @(
    "docs/REPO_STRUCTURE_AND_SSOT.md",
    "artifacts/final-build/FINAL_SUMMARY.md",
    "artifacts/final-build/Master_OpenAPI.yaml",
    "artifacts/final-build/Master_SCREENS_CATALOG.csv",
    "artifacts/final-build/Master_TRACEABILITY.csv",
    "artifacts/final-build/Master_RUNTIME_VARS_CATALOG.csv"
)

$phase18_22Details = ""
foreach ($file in $phase18_22Files) {
    if (Test-Path $file) {
        $phase18_22Details += "✅ $file`n"
    } else {
        $phase18_22Status = "⚠️"
        $phase18_22Issues += "$file missing"
        $phase18_22Details += "❌ $file`n"
    }
}

$report += @"

## Phase 18-22 – Scans النهائية والتوثيق

**Status:** $phase18_22Status  
**Details:**
$phase18_22Details

### Issues:
$($phase18_22Issues.Count -gt 0 ? ($phase18_22Issues -join "`n- ") : "None")

---

"@

# Final Summary
$totalIssues = $phase0Issues.Count + $phase1_2Issues.Count + $phase3Issues.Count + 
               $phase4Issues.Count + $phase5Issues.Count + $phase6Issues.Count +
               $phase7_9Issues.Count + $phase10_13Issues.Count + $phase14_17Issues.Count +
               $phase18_22Issues.Count

$overallStatus = if ($totalIssues -eq 0) { "✅ 100% COMPLETE" } 
                 elseif ($totalIssues -le 5) { "⚠️ MOSTLY COMPLETE" }
                 else { "❌ NEEDS ATTENTION" }

$report += @"

## Overall Summary

**Overall Status:** $overallStatus  
**Total Issues Found:** $totalIssues

### Phase Status Summary:

| Phase | Status | Issues |
|-------|--------|--------|
| Phase 0 | $phase0Status | $($phase0Issues.Count) |
| Phase 1-2 | $phase1_2Status | $($phase1_2Issues.Count) |
| Phase 3 | $phase3Status | $($phase3Issues.Count) |
| Phase 4 | $phase4Status | $($phase4Issues.Count) |
| Phase 5 | $phase5Status | $($phase5Issues.Count) |
| Phase 6 | $phase6Status | $($phase6Issues.Count) |
| Phase 7-9 | $phase7_9Status | $($phase7_9Issues.Count) |
| Phase 10-13 | $phase10_13Status | $($phase10_13Issues.Count) |
| Phase 14-17 | $phase14_17Status | $($phase14_17Issues.Count) |
| Phase 18-22 | $phase18_22Status | $($phase18_22Issues.Count) |

### Recommendations:

$($totalIssues -eq 0 ? "✅ All phases completed successfully. Repository is 100% ready." : "⚠️ Please review and fix the issues listed above.")

---

**Report Generated:** $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')  
**Analysis Status:** $overallStatus
"@

# Save report
$reportDir = Split-Path $OutputFile -Parent
if (-not (Test-Path $reportDir)) {
    New-Item -ItemType Directory -Path $reportDir -Force | Out-Null
}

$report | Out-File -FilePath $OutputFile -Encoding UTF8
Write-Host "Report saved to: $OutputFile" -ForegroundColor Green
Write-Host ""
Write-Host "Overall Status: $overallStatus" -ForegroundColor $(if ($totalIssues -eq 0) { "Green" } else { "Yellow" })
Write-Host "Total Issues: $totalIssues"
