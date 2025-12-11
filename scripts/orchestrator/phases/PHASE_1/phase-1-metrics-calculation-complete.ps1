#!/usr/bin/env pwsh
<#
    phase-1-metrics-calculation-complete.ps1
    PHASE_1 Complete Platform Metrics Calculation
    
    Purpose: Calculate all 10 platform metrics from actual codebase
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

$RegistryRoot = Join-Path $RepoRoot "registry"
$ReportsDir = Join-Path $RegistryRoot "orchestrator" "reports"
$ServicesDir = Join-Path $RepoRoot "services"
$WebDir = Join-Path $RepoRoot "web"
$ContractsDir = Join-Path $RepoRoot "contracts"

Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Magenta
Write-Host " 📊 PHASE_1: Complete Platform Metrics Calculation - APPLY MODE" -ForegroundColor Magenta
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Magenta
Write-Host ""

$results = @{
    phase = "PHASE_1_REALITY_SCAN"
    task = "Task_1.4_Metrics_Calculation"
    executedAt = (Get-Date).ToString("o")
    microTasks = @{}
    metrics = @{}
    overallStatus = "UNKNOWN"
}

# MT-4.1.1.1: Calculate total operations count
Write-Host "MT-4.1.1.1: Calculate Total Operations Count" -ForegroundColor Yellow
Write-Host "───────────────────────────────────────────────────────────────────────────────" -ForegroundColor Gray

$totalOperations = 0
try {
    $openApiFiles = Get-ChildItem -Path $ServicesDir -Recurse -Filter "openapi.yaml" -ErrorAction SilentlyContinue
    foreach ($file in $openApiFiles) {
        try {
            $content = Get-Content $file.FullName -Raw
            # Count operations (paths with methods)
            $pathMatches = [regex]::Matches($content, '(?m)^\s+/([^:]+):')
            foreach ($pathMatch in $pathMatches) {
                $pathContent = $content.Substring($pathMatch.Index, [Math]::Min(500, $content.Length - $pathMatch.Index))
                $methodMatches = [regex]::Matches($pathContent, '(?m)^\s+(get|post|put|patch|delete):')
                $totalOperations += $methodMatches.Count
            }
        } catch {
            # Skip files that can't be parsed
        }
    }
    Write-Host "  ✅ Total operations: $totalOperations" -ForegroundColor Green
    $results.metrics.totalOperations = $totalOperations
    $results.microTasks["MT-4.1.1.1"] = @{ status = "PASS"; value = $totalOperations }
} catch {
    Write-Host "  ❌ Error: $_" -ForegroundColor Red
    $results.microTasks["MT-4.1.1.1"] = @{ status = "FAIL"; error = $_.ToString() }
}

# MT-4.1.1.2: Calculate total paths count
Write-Host ""
Write-Host "MT-4.1.1.2: Calculate Total Paths Count" -ForegroundColor Yellow
Write-Host "───────────────────────────────────────────────────────────────────────────────" -ForegroundColor Gray

$totalPaths = 0
$uniquePaths = @{}
try {
    foreach ($file in $openApiFiles) {
        try {
            $content = Get-Content $file.FullName -Raw
            $pathMatches = [regex]::Matches($content, '(?m)^\s+/([^:]+):')
            foreach ($match in $pathMatches) {
                $path = $match.Groups[1].Value.Trim()
                if (-not $uniquePaths.ContainsKey($path)) {
                    $uniquePaths[$path] = $true
                    $totalPaths++
                }
            }
        } catch {}
    }
    Write-Host "  ✅ Total unique paths: $totalPaths" -ForegroundColor Green
    $results.metrics.totalPaths = $totalPaths
    $results.microTasks["MT-4.1.1.2"] = @{ status = "PASS"; value = $totalPaths }
} catch {
    Write-Host "  ❌ Error: $_" -ForegroundColor Red
    $results.microTasks["MT-4.1.1.2"] = @{ status = "FAIL"; error = $_.ToString() }
}

# MT-4.1.1.3: Calculate total HTTP methods count
Write-Host ""
Write-Host "MT-4.1.1.3: Calculate Total HTTP Methods Count" -ForegroundColor Yellow
Write-Host "───────────────────────────────────────────────────────────────────────────────" -ForegroundColor Gray

$totalHttpMethods = 0
try {
    foreach ($file in $openApiFiles) {
        try {
            $content = Get-Content $file.FullName -Raw
            $methodMatches = [regex]::Matches($content, '(?m)^\s+(get|post|put|patch|delete):', [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)
            $totalHttpMethods += $methodMatches.Count
        } catch {}
    }
    Write-Host "  ✅ Total HTTP methods: $totalHttpMethods" -ForegroundColor Green
    $results.metrics.totalHttpMethods = $totalHttpMethods
    $results.microTasks["MT-4.1.1.3"] = @{ status = "PASS"; value = $totalHttpMethods }
} catch {
    Write-Host "  ❌ Error: $_" -ForegroundColor Red
    $results.microTasks["MT-4.1.1.3"] = @{ status = "FAIL"; error = $_.ToString() }
}

# MT-4.1.1.4: Calculate total endpoints count
Write-Host ""
Write-Host "MT-4.1.1.4: Calculate Total Endpoints Count" -ForegroundColor Yellow
Write-Host "───────────────────────────────────────────────────────────────────────────────" -ForegroundColor Gray

$totalEndpoints = 0
try {
    $controllerFiles = Get-ChildItem -Path $ServicesDir -Recurse -Filter "*.controller.ts" -ErrorAction SilentlyContinue
    foreach ($file in $controllerFiles) {
        try {
            $content = Get-Content $file.FullName -Raw
            $endpointMatches = [regex]::Matches($content, '@(Get|Post|Put|Delete|Patch)\(')
            $totalEndpoints += $endpointMatches.Count
        } catch {}
    }
    Write-Host "  ✅ Total endpoints: $totalEndpoints" -ForegroundColor Green
    $results.metrics.totalEndpoints = $totalEndpoints
    $results.microTasks["MT-4.1.1.4"] = @{ status = "PASS"; value = $totalEndpoints }
} catch {
    Write-Host "  ❌ Error: $_" -ForegroundColor Red
    $results.microTasks["MT-4.1.1.4"] = @{ status = "FAIL"; error = $_.ToString() }
}

# MT-4.1.1.5: Calculate total controllers count
Write-Host ""
Write-Host "MT-4.1.1.5: Calculate Total Controllers Count" -ForegroundColor Yellow
Write-Host "───────────────────────────────────────────────────────────────────────────────" -ForegroundColor Gray

$totalControllers = 0
try {
    $totalControllers = ($controllerFiles | Measure-Object).Count
    Write-Host "  ✅ Total controllers: $totalControllers" -ForegroundColor Green
    $results.metrics.totalControllers = $totalControllers
    $results.microTasks["MT-4.1.1.5"] = @{ status = "PASS"; value = $totalControllers }
} catch {
    Write-Host "  ❌ Error: $_" -ForegroundColor Red
    $results.microTasks["MT-4.1.1.5"] = @{ status = "FAIL"; error = $_.ToString() }
}

# MT-4.1.1.6: Calculate total services count
Write-Host ""
Write-Host "MT-4.1.1.6: Calculate Total Services Count" -ForegroundColor Yellow
Write-Host "───────────────────────────────────────────────────────────────────────────────" -ForegroundColor Gray

$totalServices = 0
try {
    $serviceDirs = Get-ChildItem -Path $ServicesDir -Directory -Filter "srv-*" -ErrorAction SilentlyContinue
    $totalServices = ($serviceDirs | Measure-Object).Count
    Write-Host "  ✅ Total services: $totalServices" -ForegroundColor Green
    $results.metrics.totalServices = $totalServices
    $results.microTasks["MT-4.1.1.6"] = @{ status = "PASS"; value = $totalServices }
} catch {
    Write-Host "  ❌ Error: $_" -ForegroundColor Red
    $results.microTasks["MT-4.1.1.6"] = @{ status = "FAIL"; error = $_.ToString() }
}

# MT-4.1.1.7: Calculate total screens count
Write-Host ""
Write-Host "MT-4.1.1.7: Calculate Total Screens Count" -ForegroundColor Yellow
Write-Host "───────────────────────────────────────────────────────────────────────────────" -ForegroundColor Gray

$totalScreens = 0
try {
    # Count screen files in apps and web
    $screenFiles = @()
    $screenFiles += Get-ChildItem -Path (Join-Path $RepoRoot "apps") -Recurse -Filter "*.screen.tsx" -ErrorAction SilentlyContinue
    $screenFiles += Get-ChildItem -Path (Join-Path $RepoRoot "apps") -Recurse -Filter "*.screen.ts" -ErrorAction SilentlyContinue
    $screenFiles += Get-ChildItem -Path $WebDir -Recurse -Filter "*Screen.tsx" -ErrorAction SilentlyContinue
    $screenFiles += Get-ChildItem -Path $WebDir -Recurse -Filter "*Page.tsx" -ErrorAction SilentlyContinue
    $totalScreens = ($screenFiles | Measure-Object).Count
    Write-Host "  ✅ Total screens: $totalScreens" -ForegroundColor Green
    $results.metrics.totalScreens = $totalScreens
    $results.microTasks["MT-4.1.1.7"] = @{ status = "PASS"; value = $totalScreens }
} catch {
    Write-Host "  ❌ Error: $_" -ForegroundColor Red
    $results.microTasks["MT-4.1.1.7"] = @{ status = "FAIL"; error = $_.ToString() }
}

# MT-4.1.1.8: Calculate total dashboard hubs count
Write-Host ""
Write-Host "MT-4.1.1.8: Calculate Total Dashboard Hubs Count" -ForegroundColor Yellow
Write-Host "───────────────────────────────────────────────────────────────────────────────" -ForegroundColor Gray

$totalDashboardHubs = 0
try {
    $dashboardsDir = Join-Path $WebDir "dashboards"
    if (Test-Path $dashboardsDir) {
        $hubDirs = Get-ChildItem -Path $dashboardsDir -Directory -ErrorAction SilentlyContinue
        $totalDashboardHubs = ($hubDirs | Measure-Object).Count
    }
    Write-Host "  ✅ Total dashboard hubs: $totalDashboardHubs" -ForegroundColor Green
    $results.metrics.totalDashboardHubs = $totalDashboardHubs
    $results.microTasks["MT-4.1.1.8"] = @{ status = "PASS"; value = $totalDashboardHubs }
} catch {
    Write-Host "  ❌ Error: $_" -ForegroundColor Red
    $results.microTasks["MT-4.1.1.8"] = @{ status = "FAIL"; error = $_.ToString() }
}

# MT-4.1.1.9: Calculate OpenAPI coverage percentage
Write-Host ""
Write-Host "MT-4.1.1.9: Calculate OpenAPI Coverage Percentage" -ForegroundColor Yellow
Write-Host "───────────────────────────────────────────────────────────────────────────────" -ForegroundColor Gray

$openApiCoverage = 0
$masterOpenApiOps = 0
try {
    # Count operations in Master_OpenAPI.yaml
    $masterOpenApiPath = Join-Path $ContractsDir "master" "Master_OpenAPI.yaml"
    if (-not (Test-Path $masterOpenApiPath)) {
        $masterOpenApiPath = Join-Path $RepoRoot "artifacts" "final-build" "Master_OpenAPI.yaml"
    }
    
    if (Test-Path $masterOpenApiPath) {
        $masterContent = Get-Content $masterOpenApiPath -Raw
        $masterMethodMatches = [regex]::Matches($masterContent, '(?m)^\s+(get|post|put|patch|delete):', [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)
        $masterOpenApiOps = $masterMethodMatches.Count
    }
    
    if ($totalOperations -gt 0) {
        $openApiCoverage = [Math]::Round(($masterOpenApiOps / $totalOperations) * 100, 2)
    }
    
    Write-Host "  ✅ Master OpenAPI operations: $masterOpenApiOps" -ForegroundColor Green
    Write-Host "  ✅ Services operations: $totalOperations" -ForegroundColor Green
    Write-Host "  ✅ OpenAPI coverage: $openApiCoverage%" -ForegroundColor Green
    $results.metrics.masterOpenApiOperations = $masterOpenApiOps
    $results.metrics.openApiCoverage = $openApiCoverage
    $results.microTasks["MT-4.1.1.9"] = @{ status = "PASS"; value = $openApiCoverage; masterOps = $masterOpenApiOps }
} catch {
    Write-Host "  ❌ Error: $_" -ForegroundColor Red
    $results.microTasks["MT-4.1.1.9"] = @{ status = "FAIL"; error = $_.ToString() }
}

# MT-4.1.1.10: Calculate critical gaps count
Write-Host ""
Write-Host "MT-4.1.1.10: Calculate Critical Gaps Count" -ForegroundColor Yellow
Write-Host "───────────────────────────────────────────────────────────────────────────────" -ForegroundColor Gray

$criticalGaps = 0
try {
    if ($totalOperations -gt 0 -and $masterOpenApiOps -gt 0) {
        $criticalGaps = $totalOperations - $masterOpenApiOps
    }
    Write-Host "  ✅ Critical gaps: $criticalGaps" -ForegroundColor Green
    $results.metrics.criticalGaps = $criticalGaps
    $results.microTasks["MT-4.1.1.10"] = @{ status = "PASS"; value = $criticalGaps }
} catch {
    Write-Host "  ❌ Error: $_" -ForegroundColor Red
    $results.microTasks["MT-4.1.1.10"] = @{ status = "FAIL"; error = $_.ToString() }
}

# MT-4.1.2.1: Save metrics calculation report
Write-Host ""
Write-Host "MT-4.1.2.1: Save Metrics Report" -ForegroundColor Yellow
Write-Host "───────────────────────────────────────────────────────────────────────────────" -ForegroundColor Gray

$metricsReportPath = Join-Path $ReportsDir "phase-1-task-1.4-metrics.json"
try {
    $report = @{
        task = "Task_1.4_Metrics_Calculation"
        status = "CALCULATED"
        metrics = $results.metrics
        calculatedAt = (Get-Date).ToString("o")
        phase = "PHASE_1_REALITY_SCAN"
    }
    $report | ConvertTo-Json -Depth 10 | Out-File -FilePath $metricsReportPath -Encoding UTF8 -Force
    Write-Host "  ✅ Metrics report saved" -ForegroundColor Green
    Write-Host "  Path: $metricsReportPath" -ForegroundColor Cyan
    $results.microTasks["MT-4.1.2.1"] = @{ status = "PASS"; path = $metricsReportPath }
} catch {
    Write-Host "  ❌ Error: $_" -ForegroundColor Red
    $results.microTasks["MT-4.1.2.1"] = @{ status = "FAIL"; error = $_.ToString() }
}

# MT-4.1.2.2: Validate metrics report structure
Write-Host ""
Write-Host "MT-4.1.2.2: Validate Metrics Report Structure" -ForegroundColor Yellow
Write-Host "───────────────────────────────────────────────────────────────────────────────" -ForegroundColor Gray

try {
    if (Test-Path $metricsReportPath) {
        $reportContent = Get-Content $metricsReportPath -Raw | ConvertFrom-Json
        $requiredMetrics = @("totalOperations", "totalPaths", "totalHttpMethods", "totalEndpoints", "totalControllers", "totalServices", "totalScreens", "totalDashboardHubs", "openApiCoverage", "criticalGaps")
        $missingMetrics = @()
        
        foreach ($metric in $requiredMetrics) {
            if (-not $reportContent.metrics.PSObject.Properties.Name -contains $metric) {
                $missingMetrics += $metric
            }
        }
        
        if ($missingMetrics.Count -eq 0) {
            Write-Host "  ✅ All required metrics present" -ForegroundColor Green
            $results.microTasks["MT-4.1.2.2"] = @{ status = "PASS"; allMetricsPresent = $true }
        } else {
            Write-Host "  ⚠️  Missing metrics: $($missingMetrics -join ', ')" -ForegroundColor Yellow
            $results.microTasks["MT-4.1.2.2"] = @{ status = "WARN"; missingMetrics = $missingMetrics }
        }
    } else {
        throw "Metrics report file not found"
    }
} catch {
    Write-Host "  ❌ Error: $_" -ForegroundColor Red
    $results.microTasks["MT-4.1.2.2"] = @{ status = "FAIL"; error = $_.ToString() }
}

# Determine overall status
$allPassed = $true
foreach ($mt in $results.microTasks.Values) {
    if ($mt.status -ne "PASS" -and $mt.status -ne "WARN") {
        $allPassed = $false
        break
    }
}

$results.overallStatus = if ($allPassed) { "PASS" } else { "FAIL" }

# Final summary
Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Magenta
Write-Host " 📊 Metrics Calculation Summary" -ForegroundColor Magenta
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Magenta
Write-Host ""
Write-Host "Overall Status: $($results.overallStatus)" -ForegroundColor $(if ($results.overallStatus -eq "PASS") { "Green" } else { "Red" })
Write-Host ""
Write-Host "Calculated Metrics:" -ForegroundColor Yellow
Write-Host "  Total Operations: $($results.metrics.totalOperations)" -ForegroundColor Cyan
Write-Host "  Total Paths: $($results.metrics.totalPaths)" -ForegroundColor Cyan
Write-Host "  Total HTTP Methods: $($results.metrics.totalHttpMethods)" -ForegroundColor Cyan
Write-Host "  Total Endpoints: $($results.metrics.totalEndpoints)" -ForegroundColor Cyan
Write-Host "  Total Controllers: $($results.metrics.totalControllers)" -ForegroundColor Cyan
Write-Host "  Total Services: $($results.metrics.totalServices)" -ForegroundColor Cyan
Write-Host "  Total Screens: $($results.metrics.totalScreens)" -ForegroundColor Cyan
Write-Host "  Total Dashboard Hubs: $($results.metrics.totalDashboardHubs)" -ForegroundColor Cyan
Write-Host "  OpenAPI Coverage: $($results.metrics.openApiCoverage)%" -ForegroundColor Cyan
Write-Host "  Critical Gaps: $($results.metrics.criticalGaps)" -ForegroundColor Cyan
Write-Host ""

if ($results.overallStatus -eq "PASS") {
    Write-Host "✅ Metrics calculation completed successfully!" -ForegroundColor Green
    exit 0
} else {
    Write-Host "❌ Metrics calculation completed with errors." -ForegroundColor Red
    exit 1
}

