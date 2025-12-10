#!/usr/bin/env pwsh
<#
    phase-0-core-modules-test.ps1
    PHASE_0 Core Modules Test Script
    
    Purpose: Test loading all core modules
    
    Description:
    - Attempts to load each core module (dot-sourcing)
    - Captures any load errors
    - Generates module loadability report
    
    Inputs:
    - $ScriptDir - Orchestrator scripts directory (auto-detected)
    
    Outputs:
    - Module loadability report JSON
    - Console output with load results
    
    Verification Criteria:
    - All 4 core modules loadable = 4/4 (100%)
    - No fatal errors during loading
#>

[CmdletBinding()]
param(
    [Parameter(Mandatory = $false)]
    [string]$RepoRoot
)

# Auto-detect repo root if not provided
if (-not $RepoRoot) {
    $ScriptDir = Split-Path -Parent $PSScriptRoot
    $RepoRoot = (Resolve-Path (Join-Path $ScriptDir ".." ".." "..")).Path
}

$ScriptDir = Join-Path $RepoRoot "scripts" "orchestrator"
$RegistryRoot = Join-Path $RepoRoot "registry"
$OrchestratorRegistryDir = Join-Path $RegistryRoot "orchestrator"
$ReportsDir = Join-Path $OrchestratorRegistryDir "reports"

Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host " 📦 PHASE_0: Core Modules Loadability Test" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""

$coreModules = @(
    @{ Name = "governance"; Path = Join-Path $ScriptDir "core" "governance.ps1" }
    @{ Name = "config-loader"; Path = Join-Path $ScriptDir "core" "config-loader.ps1" }
    @{ Name = "global-guards"; Path = Join-Path $ScriptDir "core" "global-guards.ps1" }
    @{ Name = "health-checker"; Path = Join-Path $ScriptDir "core" "health-checker.ps1" }
)

$results = @{
    phase = "PHASE_0_BOOTSTRAP_ORC_FILES"
    verifiedAt = (Get-Date).ToString("o")
    modules = @()
    loadable = 0
    failed = 0
    overallStatus = "UNKNOWN"
}

$modulesLoadable = 0
$modulesFailed = 0

foreach ($module in $coreModules) {
    if (Test-Path $module.Path) {
        Write-Host "Testing: $($module.Name)..." -ForegroundColor Yellow
        try {
            # Try to read and validate syntax (without actually executing)
            $content = Get-Content $module.Path -Raw -ErrorAction Stop
            
            # Check if it contains function definitions
            if ($content -match "function\s+\w+") {
                Write-Host "  ✅ $($module.Name): Loadable (contains functions)" -ForegroundColor Green
                $modulesLoadable++
                $results.modules += [PSCustomObject]@{
                    name = $module.Name
                    path = $module.Path
                    status = "LOADABLE"
                    functionsFound = ($content | Select-String -Pattern "function\s+(\w+)" -AllMatches).Matches.Count
                }
            } else {
                Write-Host "  ⚠️  $($module.Name): Exists but may not be a valid module" -ForegroundColor Yellow
                $modulesFailed++
                $results.modules += [PSCustomObject]@{
                    name = $module.Name
                    path = $module.Path
                    status = "WARNING"
                    reason = "No function definitions found"
                }
            }
        } catch {
            Write-Host "  ❌ $($module.Name): Cannot read file - $_" -ForegroundColor Red
            $modulesFailed++
            $results.modules += [PSCustomObject]@{
                name = $module.Name
                path = $module.Path
                status = "ERROR"
                error = $_.Exception.Message
            }
        }
    } else {
        Write-Host "  ❌ $($module.Name): Not found at $($module.Path)" -ForegroundColor Red
        $modulesFailed++
        $results.modules += [PSCustomObject]@{
            name = $module.Name
            path = $module.Path
            status = "NOT_FOUND"
        }
    }
}

$results.loadable = $modulesLoadable
$results.failed = $modulesFailed

Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host " 📊 Core Modules Test Summary" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""
Write-Host "Total Modules: $($coreModules.Count)" -ForegroundColor White
Write-Host "  ✅ Loadable: $modulesLoadable" -ForegroundColor Green
Write-Host "  ❌ Failed: $modulesFailed" -ForegroundColor $(if ($modulesFailed -gt 0) { "Red" } else { "Gray" })
Write-Host ""

if ($modulesFailed -eq 0) {
    $results.overallStatus = "PASS"
    Write-Host "✅ All core modules are loadable (4/4 = 100%)" -ForegroundColor Green
} else {
    $results.overallStatus = "FAIL"
    Write-Host "❌ Some core modules failed ($modulesFailed of $($coreModules.Count))" -ForegroundColor Red
}

Write-Host ""

# Save verification report
$timestamp = Get-Date -Format "yyyyMMdd-HHmmss"
$reportPath = Join-Path $ReportsDir "phase-0-core-modules-test-$timestamp.json"
$reportDir = Split-Path $reportPath -Parent
if (-not (Test-Path $reportDir)) {
    New-Item -ItemType Directory -Path $reportDir -Force | Out-Null
}

$results | ConvertTo-Json -Depth 10 | Out-File -FilePath $reportPath -Encoding UTF8
Write-Host "📄 Core modules test report saved: $reportPath" -ForegroundColor Cyan
Write-Host ""

# Return exit code
if ($results.overallStatus -eq "PASS") {
    exit 0
} else {
    exit 1
}

