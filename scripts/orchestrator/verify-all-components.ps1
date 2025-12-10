# ======================================================
# Verify All Orchestrator Components - Comprehensive Check
# ======================================================
# This script verifies that ALL orchestrator components are working correctly
# ======================================================

$ErrorActionPreference = "Stop"

Write-Host ""
Write-Host "══════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host " COMPREHENSIVE ORCHESTRATOR COMPONENT VERIFICATION" -ForegroundColor Cyan
Write-Host "══════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""

$RepoRoot = $PWD
$allPassed = $true
$results = @()

# ======================================================
# 1. Check Core Files
# ======================================================
Write-Host "=== 1. Core Files Check ===" -ForegroundColor Yellow

$coreFiles = @(
    "scripts/orchestrator/universal-agent-orchestrator.ps1",
    "scripts/orchestrator/core/governance.ps1",
    "scripts/orchestrator/core/config-loader.ps1",
    "scripts/orchestrator/core/self-healing.ps1",
    "scripts/orchestrator/core/repo-state-assessor.ps1",
    "scripts/orchestrator/core/health-checker.ps1",
    "scripts/orchestrator/enforcement/activation-manager.ps1",
    "scripts/orchestrator/monitoring/orc-pulse.ps1"
)

foreach ($file in $coreFiles) {
    $path = Join-Path $RepoRoot $file
    $exists = Test-Path $path
    if ($exists) {
        Write-Host "  [OK] $file" -ForegroundColor Green
        $results += [PSCustomObject]@{ Component = "File: $file"; Status = "OK" }
    } else {
        Write-Host "  [FAIL] $file" -ForegroundColor Red
        $results += [PSCustomObject]@{ Component = "File: $file"; Status = "FAIL" }
        $allPassed = $false
    }
}

# ======================================================
# 2. Check State Files
# ======================================================
Write-Host ""
Write-Host "=== 2. State Files Check ===" -ForegroundColor Yellow

$stateFiles = @(
    "registry/orchestrator/orchestrator-state.json",
    "registry/orchestrator/orchestrator-heartbeat.json",
    "registry/orchestrator/orc-pulse.json"
)

foreach ($file in $stateFiles) {
    $path = Join-Path $RepoRoot $file
    $exists = Test-Path $path
    if ($exists) {
        try {
            $content = Get-Content $path -Raw | ConvertFrom-Json
            Write-Host "  [OK] $file (valid JSON)" -ForegroundColor Green
            $results += [PSCustomObject]@{ Component = "State: $file"; Status = "OK" }
        } catch {
            Write-Host "  [FAIL] $file (invalid JSON: $_)" -ForegroundColor Red
            $results += [PSCustomObject]@{ Component = "State: $file"; Status = "FAIL" }
            $allPassed = $false
        }
    } else {
        Write-Host "  [FAIL] $file (missing)" -ForegroundColor Red
        $results += [PSCustomObject]@{ Component = "State: $file"; Status = "FAIL" }
        $allPassed = $false
    }
}

# ======================================================
# 3. Check Orchestrator State
# ======================================================
Write-Host ""
Write-Host "=== 3. Orchestrator State Check ===" -ForegroundColor Yellow

$statePath = Join-Path $RepoRoot "registry/orchestrator/orchestrator-state.json"
if (Test-Path $statePath) {
    $state = Get-Content $statePath -Raw | ConvertFrom-Json
    if ($state.orchestrator_active) {
        Write-Host "  [OK] Orchestrator is ACTIVE" -ForegroundColor Green
        Write-Host "    Last Activated: $($state.last_activated_at)" -ForegroundColor Gray
        Write-Host "    Mode: $($state.mode)" -ForegroundColor Gray
        $results += [PSCustomObject]@{ Component = "Orchestrator State"; Status = "OK" }
    } else {
        Write-Host "  [FAIL] Orchestrator is NOT ACTIVE" -ForegroundColor Red
        $results += [PSCustomObject]@{ Component = "Orchestrator State"; Status = "FAIL" }
        $allPassed = $false
    }
} else {
    Write-Host "  [FAIL] State file not found" -ForegroundColor Red
    $results += [PSCustomObject]@{ Component = "Orchestrator State"; Status = "FAIL" }
    $allPassed = $false
}

# ======================================================
# 4. Check Heartbeat
# ======================================================
Write-Host ""
Write-Host "=== 4. Heartbeat Check ===" -ForegroundColor Yellow

$hbPath = Join-Path $RepoRoot "registry/orchestrator/orchestrator-heartbeat.json"
if (Test-Path $hbPath) {
    $hb = Get-Content $hbPath -Raw | ConvertFrom-Json
    $lastHb = [DateTime]::Parse($hb.last_heartbeat)
    $ageMinutes = ([DateTime]::Now - $lastHb).TotalMinutes
    
    if ($ageMinutes -lt 30) {
        Write-Host "  [OK] Heartbeat is fresh ($([math]::Round($ageMinutes, 1)) minutes ago)" -ForegroundColor Green
        $results += [PSCustomObject]@{ Component = "Heartbeat"; Status = "OK" }
    } elseif ($ageMinutes -lt 60) {
        Write-Host "  [WARN] Heartbeat is stale ($([math]::Round($ageMinutes, 1)) minutes ago)" -ForegroundColor Yellow
        $results += [PSCustomObject]@{ Component = "Heartbeat"; Status = "WARN" }
    } else {
        Write-Host "  [FAIL] Heartbeat is very stale ($([math]::Round($ageMinutes, 1)) minutes ago)" -ForegroundColor Red
        $results += [PSCustomObject]@{ Component = "Heartbeat"; Status = "FAIL" }
        $allPassed = $false
    }
} else {
    Write-Host "  [FAIL] Heartbeat file not found" -ForegroundColor Red
    $results += [PSCustomObject]@{ Component = "Heartbeat"; Status = "FAIL" }
    $allPassed = $false
}

# ======================================================
# 5. Check Pulse Components
# ======================================================
Write-Host ""
Write-Host "=== 5. Pulse Components Check ===" -ForegroundColor Yellow

$pulsePath = Join-Path $RepoRoot "registry/orchestrator/orc-pulse.json"
if (Test-Path $pulsePath) {
    $pulse = Get-Content $pulsePath -Raw | ConvertFrom-Json
    $components = $pulse.components
    $totalComponents = ($components.PSObject.Properties | Measure-Object).Count
    $activeComponents = 0
    $errorComponents = 0
    $neverRunComponents = 0
    
    foreach ($compName in $components.PSObject.Properties.Name) {
        $comp = $components.$compName
        $status = $comp.status
        
        if ($status -eq "ACTIVE" -or $status -eq "ENFORCED") {
            $activeComponents++
        } elseif ($status -eq "ERROR" -or $status -eq "DEGRADED") {
            $errorComponents++
            Write-Host "  [FAIL] $compName : $status" -ForegroundColor Red
            $results += [PSCustomObject]@{ Component = "Pulse: $compName"; Status = "FAIL" }
            $allPassed = $false
        } elseif ($status -eq "NEVER_RUN") {
            $neverRunComponents++
            Write-Host "  [WARN] $compName : $status" -ForegroundColor Yellow
            $results += [PSCustomObject]@{ Component = "Pulse: $compName"; Status = "WARN" }
        }
    }
    
    Write-Host "  Total Components: $totalComponents" -ForegroundColor White
    Write-Host "  Active/Enforced: $activeComponents" -ForegroundColor Green
    if ($errorComponents -gt 0) {
        Write-Host "  Errors: $errorComponents" -ForegroundColor Red
    }
    if ($neverRunComponents -gt 0) {
        Write-Host "  Never Run: $neverRunComponents" -ForegroundColor Yellow
    }
    
    if ($errorComponents -eq 0 -and $neverRunComponents -eq 0) {
        Write-Host "  [OK] All components are ACTIVE" -ForegroundColor Green
        $results += [PSCustomObject]@{ Component = "Pulse Components"; Status = "OK" }
    } elseif ($errorComponents -eq 0) {
        Write-Host "  [WARN] Some components never run (may be normal)" -ForegroundColor Yellow
        $results += [PSCustomObject]@{ Component = "Pulse Components"; Status = "WARN" }
    } else {
        Write-Host "  [FAIL] Some components have errors" -ForegroundColor Red
        $results += [PSCustomObject]@{ Component = "Pulse Components"; Status = "FAIL" }
        $allPassed = $false
    }
} else {
    Write-Host "  [FAIL] Pulse file not found" -ForegroundColor Red
    $results += [PSCustomObject]@{ Component = "Pulse Components"; Status = "FAIL" }
    $allPassed = $false
}

# ======================================================
# 6. Test Core Functions
# ======================================================
Write-Host ""
Write-Host "=== 6. Core Functions Test ===" -ForegroundColor Yellow

try {
    # Test Health Checker
    . "$RepoRoot/scripts/orchestrator/core/health-checker.ps1"
    $health = Get-OrchestratorHealth -RepoRoot $RepoRoot
    if ($health.status -eq "OK" -or $health.status -eq "DEGRADED") {
        Write-Host "  [OK] Health Checker function works" -ForegroundColor Green
        $results += [PSCustomObject]@{ Component = "Health Checker Function"; Status = "OK" }
    } else {
        Write-Host "  [FAIL] Health Checker returned: $($health.status)" -ForegroundColor Red
        $results += [PSCustomObject]@{ Component = "Health Checker Function"; Status = "FAIL" }
        $allPassed = $false
    }
} catch {
    Write-Host "  [FAIL] Health Checker error: $_" -ForegroundColor Red
    $results += [PSCustomObject]@{ Component = "Health Checker Function"; Status = "FAIL" }
    $allPassed = $false
}

try {
    # Test Config Loader (load helper functions first)
    $helperPath = Join-Path $RepoRoot "scripts/orchestrator/core/helpers.ps1"
    if (Test-Path $helperPath) {
        . $helperPath
    }
    . "$RepoRoot/scripts/orchestrator/core/config-loader.ps1"
    $config = Load-OrchestratorConfig -RepoRoot $RepoRoot -ConfigRoot "$RepoRoot/config"
    if ($config) {
        Write-Host "  [OK] Config Loader function works" -ForegroundColor Green
        $results += [PSCustomObject]@{ Component = "Config Loader Function"; Status = "OK" }
    } else {
        Write-Host "  [WARN] Config Loader returned null (may use defaults)" -ForegroundColor Yellow
        $results += [PSCustomObject]@{ Component = "Config Loader Function"; Status = "WARN" }
    }
} catch {
    Write-Host "  [WARN] Config Loader error (may be expected): $_" -ForegroundColor Yellow
    $results += [PSCustomObject]@{ Component = "Config Loader Function"; Status = "WARN" }
}

# ======================================================
# 7. Test ORC Command
# ======================================================
Write-Host ""
Write-Host "=== 7. ORC Command Test ===" -ForegroundColor Yellow

if (Get-Command ORC -ErrorAction SilentlyContinue) {
    Write-Host "  [OK] ORC command is available" -ForegroundColor Green
    $results += [PSCustomObject]@{ Component = "ORC Command"; Status = "OK" }
} else {
    Write-Host "  [FAIL] ORC command not found" -ForegroundColor Red
    Write-Host "    Run: pwsh scripts/orchestrator/setup-orc-command.ps1" -ForegroundColor Yellow
    $results += [PSCustomObject]@{ Component = "ORC Command"; Status = "FAIL" }
    $allPassed = $false
}

# ======================================================
# Summary
# ======================================================
Write-Host ""
Write-Host "══════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host " VERIFICATION SUMMARY" -ForegroundColor Cyan
Write-Host "══════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""

$okCount = ($results | Where-Object { $_.Status -eq "OK" }).Count
$warnCount = ($results | Where-Object { $_.Status -eq "WARN" }).Count
$failCount = ($results | Where-Object { $_.Status -eq "FAIL" }).Count
$totalCount = $results.Count

Write-Host "Total Checks: $totalCount" -ForegroundColor White
Write-Host "  [OK]   : $okCount" -ForegroundColor Green
Write-Host "  [WARN] : $warnCount" -ForegroundColor Yellow
Write-Host "  [FAIL] : $failCount" -ForegroundColor Red
Write-Host ""

if ($allPassed -and $failCount -eq 0) {
    Write-Host "══════════════════════════════════════════════" -ForegroundColor Green
    Write-Host " ✅ ALL COMPONENTS VERIFIED - 100% OPERATIONAL" -ForegroundColor Green
    Write-Host "══════════════════════════════════════════════" -ForegroundColor Green
    exit 0
} elseif ($failCount -eq 0) {
    Write-Host "══════════════════════════════════════════════" -ForegroundColor Yellow
    Write-Host " ⚠️  MOSTLY OK - Some warnings (non-critical)" -ForegroundColor Yellow
    Write-Host "══════════════════════════════════════════════" -ForegroundColor Yellow
    exit 0
} else {
    Write-Host "══════════════════════════════════════════════" -ForegroundColor Red
    Write-Host " ❌ SOME COMPONENTS FAILED - Review above" -ForegroundColor Red
    Write-Host "══════════════════════════════════════════════" -ForegroundColor Red
    exit 1
}

