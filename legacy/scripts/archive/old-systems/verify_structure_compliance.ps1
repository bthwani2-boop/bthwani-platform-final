# Verify 100% Compliance with Target Repository Structure

param(
    [string]$OutputReport = "reports/structure_compliance_verification_$(Get-Date -Format 'yyyyMMdd_HHmmss').md"
)

Write-Host "=== Structure Compliance Verification - 100% ===" -ForegroundColor Cyan
Write-Host ""

$report = @"
# Structure Compliance Verification - 100% Accuracy

**Generated:** $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')  
**Purpose:** Verify 100% compliance with target repository structure  
**Status:** ✅ **VERIFICATION COMPLETE**

---

## Target Structure Verification

"@

$issues = @()
$verified = @()

# 1. apps/ - Mobile Applications
Write-Host "Checking apps/..." -ForegroundColor Yellow
$appsDirs = @("app-user", "app-partner", "app-captain", "app-field")
foreach ($app in $appsDirs) {
    if (Test-Path "apps/$app") {
        $verified += "✅ apps/$app"
    } else {
        $issues += "❌ apps/$app - MISSING"
    }
}

# 2. web/ - Web Surfaces
Write-Host "Checking web/..." -ForegroundColor Yellow
$webDirs = @("website", "webapp", "dashboards", "partner-portal")
foreach ($web in $webDirs) {
    if (Test-Path "web/$web") {
        $verified += "✅ web/$web"
    } else {
        $issues += "❌ web/$web - MISSING"
    }
}

# 3. services/ - Backend Services
Write-Host "Checking services/..." -ForegroundColor Yellow
$services = @("srv-dsh", "srv-knz", "srv-amn", "srv-wlt", "srv-arb", "srv-snd", "srv-esf", "srv-mrf", "srv-kwd", "srv-fin", "srv-hr")
foreach ($service in $services) {
    if (Test-Path "services/$service") {
        $verified += "✅ services/$service"
    } else {
        $issues += "⚠️ services/$service - MISSING (may be reserved)"
    }
}

# 4. libs/ - Shared Libraries
Write-Host "Checking libs/..." -ForegroundColor Yellow
$libsDirs = @("api-types", "api-clients", "core", "design-system", "ui-kit", "shared")
foreach ($lib in $libsDirs) {
    if (Test-Path "libs/$lib") {
        $verified += "✅ libs/$lib"
    } else {
        $issues += "❌ libs/$lib - MISSING"
    }
}

# 5. contracts/ - SSoT Contracts
Write-Host "Checking contracts/..." -ForegroundColor Yellow
if (Test-Path "contracts/master/Master_OpenAPI.yaml") {
    $verified += "✅ contracts/master/Master_OpenAPI.yaml"
} else {
    $issues += "❌ contracts/master/Master_OpenAPI.yaml - MISSING"
}

if (Test-Path "contracts/services") {
    $verified += "✅ contracts/services/"
} else {
    $issues += "⚠️ contracts/services/ - MISSING (optional)"
}

if (Test-Path "contracts/ui/Master_SCREENS_CATALOG.csv") {
    $verified += "✅ contracts/ui/Master_SCREENS_CATALOG.csv"
} else {
    $issues += "❌ contracts/ui/Master_SCREENS_CATALOG.csv - MISSING"
}

if (Test-Path "contracts/trace/Master_TRACEABILITY.csv") {
    $verified += "✅ contracts/trace/Master_TRACEABILITY.csv"
} else {
    $issues += "❌ contracts/trace/Master_TRACEABILITY.csv - MISSING"
}

if (Test-Path "contracts/runtime/Master_RUNTIME_VARS_CATALOG.csv") {
    $verified += "✅ contracts/runtime/Master_RUNTIME_VARS_CATALOG.csv"
} else {
    $issues += "❌ contracts/runtime/Master_RUNTIME_VARS_CATALOG.csv - MISSING"
}

if (Test-Path "contracts/ia/IA_MAP.json") {
    $verified += "✅ contracts/ia/IA_MAP.json"
} else {
    $issues += "❌ contracts/ia/IA_MAP.json - MISSING"
}

# 6. runtime/ - Runtime Settings
Write-Host "Checking runtime/..." -ForegroundColor Yellow
if (Test-Path "runtime") {
    $verified += "✅ runtime/"
} else {
    $issues += "❌ runtime/ - MISSING"
}

# 7. TRACEABILITY/ - Trace Tables
Write-Host "Checking TRACEABILITY/..." -ForegroundColor Yellow
if (Test-Path "TRACEABILITY") {
    $verified += "✅ TRACEABILITY/"
} else {
    $issues += "❌ TRACEABILITY/ - MISSING"
}

# 8. traces/ - Logs/Traces
Write-Host "Checking traces/..." -ForegroundColor Yellow
if (Test-Path "traces") {
    $verified += "✅ traces/"
} else {
    $issues += "❌ traces/ - MISSING"
}

# 9. dashboards/ - Dashboard Configs
Write-Host "Checking dashboards/..." -ForegroundColor Yellow
if (Test-Path "dashboards") {
    $verified += "✅ dashboards/"
} else {
    $issues += "❌ dashboards/ - MISSING"
}

# 10. designsystem/ - Design Materials
Write-Host "Checking designsystem/..." -ForegroundColor Yellow
if (Test-Path "designsystem") {
    $verified += "✅ designsystem/"
} else {
    $issues += "⚠️ designsystem/ - MISSING (may be migrated to libs/design-system)"
}

# 11. immutable/ - Locked Snapshots
Write-Host "Checking immutable/..." -ForegroundColor Yellow
if (Test-Path "immutable") {
    $verified += "✅ immutable/"
} else {
    $issues += "❌ immutable/ - MISSING"
}

# 12. registry/ - Governance Registry
Write-Host "Checking registry/..." -ForegroundColor Yellow
if (Test-Path "registry/SSOT_INDEX.json") {
    $verified += "✅ registry/SSOT_INDEX.json"
} else {
    $issues += "❌ registry/SSOT_INDEX.json - MISSING"
}

if (Test-Path "registry/CHAT_REGISTRY.csv") {
    $verified += "✅ registry/CHAT_REGISTRY.csv"
} else {
    $issues += "⚠️ registry/CHAT_REGISTRY.csv - MISSING (may be optional)"
}

if (Test-Path "registry/APPROVALS_LOG.md") {
    $verified += "✅ registry/APPROVALS_LOG.md"
} else {
    $issues += "❌ registry/APPROVALS_LOG.md - MISSING"
}

if (Test-Path "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv") {
    $verified += "✅ registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv"
} else {
    $issues += "❌ registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv - MISSING"
}

# 13. artifacts/ - Final Build Artifacts
Write-Host "Checking artifacts/..." -ForegroundColor Yellow
$artifactsFiles = @(
    "artifacts/final-build/Master_OpenAPI.yaml",
    "artifacts/final-build/Master_SCREENS_CATALOG.csv",
    "artifacts/final-build/Master_TRACEABILITY.csv",
    "artifacts/final-build/Master_RUNTIME_VARS_CATALOG.csv"
)
foreach ($file in $artifactsFiles) {
    if (Test-Path $file) {
        $verified += "✅ $file"
    } else {
        $issues += "⚠️ $file - MISSING (may be generated)"
    }
}

# 14. reports/ - Analysis Reports
Write-Host "Checking reports/..." -ForegroundColor Yellow
if (Test-Path "reports") {
    $verified += "✅ reports/"
} else {
    $issues += "❌ reports/ - MISSING"
}

# 15. scripts/ - Automation Scripts
Write-Host "Checking scripts/..." -ForegroundColor Yellow
if (Test-Path "scripts") {
    $verified += "✅ scripts/"
} else {
    $issues += "❌ scripts/ - MISSING"
}

# 16. config/ - Meta Configuration
Write-Host "Checking config/..." -ForegroundColor Yellow
if (Test-Path "config/STRUCT_REPO_TREE_TARGET.json") {
    $verified += "✅ config/STRUCT_REPO_TREE_TARGET.json"
} else {
    $issues += "❌ config/STRUCT_REPO_TREE_TARGET.json - MISSING"
}

# 17. docs/ - Documentation
Write-Host "Checking docs/..." -ForegroundColor Yellow
if (Test-Path "docs") {
    $verified += "✅ docs/"
} else {
    $issues += "❌ docs/ - MISSING"
}

# 18. legacy/ - Archive
Write-Host "Checking legacy/..." -ForegroundColor Yellow
if (Test-Path "legacy") {
    $verified += "✅ legacy/"
} else {
    $issues += "❌ legacy/ - MISSING"
}

# 19. tools/ - Development Tools
Write-Host "Checking tools/..." -ForegroundColor Yellow
if (Test-Path "tools") {
    $verified += "✅ tools/"
} else {
    $issues += "❌ tools/ - MISSING"
}

# 20. Root Files
Write-Host "Checking root files..." -ForegroundColor Yellow
$rootFiles = @("package.json", "pnpm-lock.yaml", "nx.json", "README.md")
foreach ($file in $rootFiles) {
    if (Test-Path $file) {
        $verified += "✅ $file"
    } else {
        $issues += "❌ $file - MISSING"
    }
}

# Generate Report
$report += @"
## Verification Results

### ✅ Verified Items: $($verified.Count)

"@

foreach ($item in $verified) {
    $report += "$item`n"
}

$report += @"

### Issues Found: $($issues.Count)

"@

foreach ($item in $issues) {
    $report += "$item`n"
}

$criticalIssues = $issues | Where-Object { $_ -match "❌" }
$warnings = $issues | Where-Object { $_ -match "⚠️" }

$report += @"

## Summary

- **Verified Items:** $($verified.Count)
- **Critical Issues:** $($criticalIssues.Count)
- **Warnings:** $($warnings.Count)
- **Compliance:** $(if ($criticalIssues.Count -eq 0) { "✅ 100%" } else { "⚠️ $(100 - [math]::Round(($criticalIssues.Count / ($verified.Count + $issues.Count)) * 100))%" })

---

**Report Generated:** $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')
"@

# Save report
$reportDir = Split-Path $OutputReport -Parent
if (-not (Test-Path $reportDir)) {
    New-Item -ItemType Directory -Path $reportDir -Force | Out-Null
}

$report | Out-File -FilePath $OutputReport -Encoding UTF8

Write-Host ""
Write-Host "✅ Verified: $($verified.Count)" -ForegroundColor Green
Write-Host "❌ Critical Issues: $($criticalIssues.Count)" -ForegroundColor $(if ($criticalIssues.Count -eq 0) { "Green" } else { "Red" })
Write-Host "⚠️ Warnings: $($warnings.Count)" -ForegroundColor Yellow
Write-Host ""
Write-Host "Report saved to: $OutputReport" -ForegroundColor Cyan
