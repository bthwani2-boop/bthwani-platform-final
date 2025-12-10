# ======================================================
# Deep Phase Blueprint Analysis - Cross-Layer, Reverse, Scenario-Based
# ======================================================
# تحليل عميق ومتعدد الطبقات لتصميم 12 Phase Blueprint
# ======================================================

$ErrorActionPreference = "Stop"

Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host " DEEP PHASE BLUEPRINT ANALYSIS - Cross-Layer, Reverse, Scenario-Based" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""

$RepoRoot = $PWD
$analysisResults = @{
    timestamp = (Get-Date).ToString("o")
    repoRoot = $RepoRoot
    branch = git branch --show-current 2>$null
    commitHash = git rev-parse HEAD 2>$null
    analysis = @{}
}

# ======================================================
# Phase 1: تحليل الكود الحي (Live Code Analysis)
# ======================================================
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Yellow
Write-Host " Phase 1: Live Code Analysis - تحليل الكود الحي" -ForegroundColor Yellow
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Yellow
Write-Host ""

$liveCodeAnalysis = @{
    backend = @{}
    frontend = @{}
    apps = @{}
    orchestrator = @{}
    ssot = @{}
}

# Backend Services
Write-Host "  Analyzing Backend Services..." -ForegroundColor White
$services = Get-ChildItem -Path (Join-Path $RepoRoot "services") -Directory -ErrorAction SilentlyContinue
$liveCodeAnalysis.backend = @{
    totalServices = ($services | Measure-Object).Count
    services = @()
    totalControllers = 0
    totalRoutes = 0
    totalOperations = 0
}

foreach ($service in $services) {
    $serviceName = $service.Name
    $controllers = Get-ChildItem -Path $service.FullName -Recurse -Filter "*controller*.ts" -ErrorAction SilentlyContinue
    $modules = Get-ChildItem -Path $service.FullName -Recurse -Filter "*.module.ts" -ErrorAction SilentlyContinue
    
    $liveCodeAnalysis.backend.services += [PSCustomObject]@{
        name = $serviceName
        controllersCount = ($controllers | Measure-Object).Count
        modulesCount = ($modules | Measure-Object).Count
        hasAppModule = (Test-Path (Join-Path $service.FullName "src/app.module.ts"))
    }
    
    $liveCodeAnalysis.backend.totalControllers += ($controllers | Measure-Object).Count
}

# Frontend (Web)
Write-Host "  Analyzing Frontend (Web)..." -ForegroundColor White
$webSurfaces = @("webapp", "website", "dashboards")
$liveCodeAnalysis.frontend = @{
    surfaces = @()
    totalScreens = 0
    totalRoutes = 0
}

foreach ($surface in $webSurfaces) {
    $surfacePath = Join-Path $RepoRoot "web/$surface"
    if (Test-Path $surfacePath) {
        $screens = Get-ChildItem -Path $surfacePath -Recurse -Filter "*.tsx" -ErrorAction SilentlyContinue | Where-Object { $_.FullName -match "screens|pages" }
        $routes = Get-ChildItem -Path $surfacePath -Recurse -Filter "*.tsx" -ErrorAction SilentlyContinue | Where-Object { $_.FullName -match "app/\[locale\]|pages" }
        
        $liveCodeAnalysis.frontend.surfaces += [PSCustomObject]@{
            name = $surface
            screensCount = ($screens | Measure-Object).Count
            routesCount = ($routes | Measure-Object).Count
            exists = $true
        }
        
        $liveCodeAnalysis.frontend.totalScreens += ($screens | Measure-Object).Count
        $liveCodeAnalysis.frontend.totalRoutes += ($routes | Measure-Object).Count
    }
}

# Mobile Apps
Write-Host "  Analyzing Mobile Apps..." -ForegroundColor White
$apps = Get-ChildItem -Path (Join-Path $RepoRoot "apps") -Directory -ErrorAction SilentlyContinue
$liveCodeAnalysis.apps = @{
    totalApps = ($apps | Measure-Object).Count
    apps = @()
    totalScreens = 0
}

foreach ($app in $apps) {
    $appName = $app.Name
    $screens = Get-ChildItem -Path $app.FullName -Recurse -Filter "*.tsx" -ErrorAction SilentlyContinue | Where-Object { $_.FullName -match "screens" }
    
    $liveCodeAnalysis.apps.apps += [PSCustomObject]@{
        name = $appName
        screensCount = ($screens | Measure-Object).Count
        hasAppTsx = (Test-Path (Join-Path $app.FullName "App.tsx"))
    }
    
    $liveCodeAnalysis.apps.totalScreens += ($screens | Measure-Object).Count
}

# Orchestrator Scripts
Write-Host "  Analyzing Orchestrator Scripts..." -ForegroundColor White
$orchestratorPath = Join-Path $RepoRoot "scripts/orchestrator"
$liveCodeAnalysis.orchestrator = @{
    totalScripts = 0
    coreScripts = 0
    guardScripts = 0
    analysisScripts = 0
    enforcementScripts = 0
    monitoringScripts = 0
    exists = (Test-Path $orchestratorPath)
}

if ($liveCodeAnalysis.orchestrator.exists) {
    $allScripts = Get-ChildItem -Path $orchestratorPath -Recurse -Filter "*.ps1" -ErrorAction SilentlyContinue
    $liveCodeAnalysis.orchestrator.totalScripts = ($allScripts | Measure-Object).Count
    $liveCodeAnalysis.orchestrator.coreScripts = (Get-ChildItem -Path (Join-Path $orchestratorPath "core") -Filter "*.ps1" -ErrorAction SilentlyContinue | Measure-Object).Count
    $liveCodeAnalysis.orchestrator.guardScripts = (Get-ChildItem -Path (Join-Path $orchestratorPath "guards") -Filter "*.ps1" -ErrorAction SilentlyContinue | Measure-Object).Count
    $liveCodeAnalysis.orchestrator.analysisScripts = (Get-ChildItem -Path (Join-Path $orchestratorPath "analysis") -Filter "*.ps1" -ErrorAction SilentlyContinue | Measure-Object).Count
    $liveCodeAnalysis.orchestrator.enforcementScripts = (Get-ChildItem -Path (Join-Path $orchestratorPath "enforcement") -Filter "*.ps1" -ErrorAction SilentlyContinue | Measure-Object).Count
    $liveCodeAnalysis.orchestrator.monitoringScripts = (Get-ChildItem -Path (Join-Path $orchestratorPath "monitoring") -Filter "*.ps1" -ErrorAction SilentlyContinue | Measure-Object).Count
}

$analysisResults.analysis.liveCode = $liveCodeAnalysis
Write-Host "  ✅ Live Code Analysis Complete" -ForegroundColor Green

# ======================================================
# Phase 2: تحليل ملفات SSOT (SSOT Files Analysis)
# ======================================================
Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Yellow
Write-Host " Phase 2: SSOT Files Analysis - تحليل ملفات SSOT" -ForegroundColor Yellow
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Yellow
Write-Host ""

$ssotAnalysis = @{
    masterOpenAPI = @{}
    masterOperationsUniverse = @{}
    masterTraceability = @{}
    masterScreensCatalog = @{}
    ssotIndex = @{}
}

# Master_OpenAPI.yaml
Write-Host "  Analyzing Master_OpenAPI.yaml..." -ForegroundColor White
$openApiPath = Join-Path $RepoRoot "contracts/master/Master_OpenAPI.yaml"
if (Test-Path $openApiPath) {
    $openApiContent = Get-Content $openApiPath -Raw
    $pathsMatch = [regex]::Matches($openApiContent, "^\s+/\S+:", [System.Text.RegularExpressions.RegexOptions]::Multiline)
    $operationsMatch = [regex]::Matches($openApiContent, "operationId:\s+", [System.Text.RegularExpressions.RegexOptions]::Multiline)
    
    $ssotAnalysis.masterOpenAPI = @{
        exists = $true
        pathsCount = $pathsMatch.Count
        operationsCount = $operationsMatch.Count
        fileSize = (Get-Item $openApiPath).Length
        lastModified = (Get-Item $openApiPath).LastWriteTime
        canParse = $true
    }
} else {
    $ssotAnalysis.masterOpenAPI = @{
        exists = $false
        error = "File not found at expected location"
    }
}

# Master_OPERATIONS_UNIVERSE_normalized.csv
Write-Host "  Analyzing Master_OPERATIONS_UNIVERSE_normalized.csv..." -ForegroundColor White
$opsUniversePath = Join-Path $RepoRoot "registry/master/Master_OPERATIONS_UNIVERSE_normalized.csv"
if (Test-Path $opsUniversePath) {
    $opsContent = Get-Content $opsUniversePath
    $opsLines = $opsContent | Where-Object { $_ -notmatch "^op_uid," -and $_ -match "," }
    
    $ssotAnalysis.masterOperationsUniverse = @{
        exists = $true
        totalRows = ($opsLines | Measure-Object).Count
        fileSize = (Get-Item $opsUniversePath).Length
        lastModified = (Get-Item $opsUniversePath).LastWriteTime
        canParse = $true
        hasDuplicates = $false  # TODO: Check for duplicates
    }
} else {
    $ssotAnalysis.masterOperationsUniverse = @{
        exists = $false
        error = "File not found"
    }
}

# Master_TRACEABILITY.csv
Write-Host "  Analyzing Master_TRACEABILITY.csv..." -ForegroundColor White
$tracePath = Join-Path $RepoRoot "contracts/trace/Master_TRACEABILITY.csv"
if (Test-Path $tracePath) {
    $traceContent = Get-Content $tracePath
    $traceLines = $traceContent | Where-Object { $_ -match "," }
    
    $ssotAnalysis.masterTraceability = @{
        exists = $true
        totalRows = ($traceLines | Measure-Object).Count
        fileSize = (Get-Item $tracePath).Length
        lastModified = (Get-Item $tracePath).LastWriteTime
        canParse = $true
        hasDuplicateKeys = $false  # TODO: Check for duplicate SurfaceId/OperationId
    }
} else {
    $ssotAnalysis.masterTraceability = @{
        exists = $false
        error = "File not found"
    }
}

# Master_SCREENS_CATALOG.csv
Write-Host "  Analyzing Master_SCREENS_CATALOG.csv..." -ForegroundColor White
$screensCatalogPath = Join-Path $RepoRoot "contracts/ui/Master_SCREENS_CATALOG.csv"
if (Test-Path $screensCatalogPath) {
    $screensContent = Get-Content $screensCatalogPath
    $screensLines = $screensContent | Where-Object { $_ -match "," }
    
    $ssotAnalysis.masterScreensCatalog = @{
        exists = $true
        totalRows = ($screensLines | Measure-Object).Count
        fileSize = (Get-Item $screensCatalogPath).Length
        lastModified = (Get-Item $screensCatalogPath).LastWriteTime
        canParse = $true
    }
} else {
    $ssotAnalysis.masterScreensCatalog = @{
        exists = $false
        error = "File not found"
    }
}

# SSOT_INDEX.json
Write-Host "  Analyzing SSOT_INDEX.json..." -ForegroundColor White
$ssotIndexPath = Join-Path $RepoRoot "registry/SSOT_INDEX.json"
if (Test-Path $ssotIndexPath) {
    try {
        $ssotIndex = Get-Content $ssotIndexPath -Raw | ConvertFrom-Json
        $ssotAnalysis.ssotIndex = @{
            exists = $true
            version = $ssotIndex.version
            totalServices = ($ssotIndex.services | Measure-Object).Count
            lastUpdated = $ssotIndex.updated_at
            canParse = $true
        }
    } catch {
        $ssotAnalysis.ssotIndex = @{
            exists = $true
            canParse = $false
            error = $_.Exception.Message
        }
    }
} else {
    $ssotAnalysis.ssotIndex = @{
        exists = $false
        error = "File not found"
    }
}

$analysisResults.analysis.ssot = $ssotAnalysis
Write-Host "  ✅ SSOT Analysis Complete" -ForegroundColor Green

# ======================================================
# Phase 3: تحليل تقارير الأوركسترا (Orchestrator Reports Analysis)
# ======================================================
Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Yellow
Write-Host " Phase 3: Orchestrator Reports Analysis - تحليل تقارير الأوركسترا" -ForegroundColor Yellow
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Yellow
Write-Host ""

$reportsAnalysis = @{
    pddr = @{}
    activeReport = @{}
    componentAudit = @{}
    inventoryCheck = @{}
    parityReports = @{}
    testCoverage = @{}
}

# PDDR
Write-Host "  Analyzing PDDR..." -ForegroundColor White
$pddrPath = Join-Path $RepoRoot "registry/diagnostics/PDDR_SNAPSHOT.json"
if (Test-Path $pddrPath) {
    try {
        $pddr = Get-Content $pddrPath -Raw | ConvertFrom-Json
        $reportsAnalysis.pddr = @{
            exists = $true
            snapshotId = $pddr.meta.snapshotId
            overallStatus = $pddr.meta.overallStatus
            globalProgressScore = $pddr.meta.globalProgressScore
            totalSections = $pddr.meta.totalSections
            canParse = $true
        }
    } catch {
        $reportsAnalysis.pddr = @{
            exists = $true
            canParse = $false
            error = $_.Exception.Message
        }
    }
} else {
    $reportsAnalysis.pddr = @{
        exists = $false
        error = "PDDR not found"
    }
}

# Active Report
Write-Host "  Analyzing Active Report..." -ForegroundColor White
$activeReportPath = Join-Path $RepoRoot "registry/orchestrator/reports/active-report.json"
if (Test-Path $activeReportPath) {
    try {
        $activeReport = Get-Content $activeReportPath -Raw | ConvertFrom-Json
        $reportsAnalysis.activeReport = @{
            exists = $true
            sessionId = $activeReport.sessionId
            generatedAt = $activeReport.generatedAt
            task = $activeReport.task
            hasLayerResults = ($activeReport.data.layerResults -ne $null)
            canParse = $true
        }
    } catch {
        $reportsAnalysis.activeReport = @{
            exists = $true
            canParse = $false
            error = $_.Exception.Message
        }
    }
} else {
    $reportsAnalysis.activeReport = @{
        exists = $false
        error = "Active report not found"
    }
}

# Component Audit
Write-Host "  Analyzing Component Audit..." -ForegroundColor White
$componentAuditFiles = Get-ChildItem -Path (Join-Path $RepoRoot "registry/orchestrator/reports") -Filter "component-audit-*.json" | Sort-Object LastWriteTime -Descending | Select-Object -First 1
if ($componentAuditFiles) {
    try {
        $audit = Get-Content $componentAuditFiles.FullName -Raw | ConvertFrom-Json
        $reportsAnalysis.componentAudit = @{
            exists = $true
            timestamp = $audit.timestamp
            totalComponents = $audit.summary.total
            okComponents = $audit.summary.ok
            percentage = $audit.summary.percentage
            canParse = $true
        }
    } catch {
        $reportsAnalysis.componentAudit = @{
            exists = $true
            canParse = $false
            error = $_.Exception.Message
        }
    }
} else {
    $reportsAnalysis.componentAudit = @{
        exists = $false
        error = "Component audit not found"
    }
}

# Parity Reports
Write-Host "  Analyzing Parity Reports..." -ForegroundColor White
$parityReports = Get-ChildItem -Path (Join-Path $RepoRoot "registry/orchestrator/reports") -Filter "*parity*.json" -ErrorAction SilentlyContinue
$reportsAnalysis.parityReports = @{
    exists = ($parityReports.Count -gt 0)
    count = ($parityReports | Measure-Object).Count
    latest = if ($parityReports) { ($parityReports | Sort-Object LastWriteTime -Descending | Select-Object -First 1).Name } else { $null }
}

$analysisResults.analysis.reports = $reportsAnalysis
Write-Host "  ✅ Reports Analysis Complete" -ForegroundColor Green

# ======================================================
# Phase 4: تحليل حالة الأوركسترا (Orchestrator State Analysis)
# ======================================================
Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Yellow
Write-Host " Phase 4: Orchestrator State Analysis - تحليل حالة الأوركسترا" -ForegroundColor Yellow
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Yellow
Write-Host ""

$stateAnalysis = @{
    orchestratorState = @{}
    heartbeat = @{}
    guards = @{}
    modes = @{}
    plans = @{}
    pulse = @{}
}

# orchestrator-state.json
Write-Host "  Analyzing orchestrator-state.json..." -ForegroundColor White
$statePath = Join-Path $RepoRoot "registry/orchestrator/orchestrator-state.json"
if (Test-Path $statePath) {
    try {
        $state = Get-Content $statePath -Raw | ConvertFrom-Json
        $stateAnalysis.orchestratorState = @{
            exists = $true
            active = $state.orchestrator_active
            mode = $state.mode
            protectionLevel = $state.protection_level
            lastActivated = $state.last_activated_at
            canParse = $true
        }
    } catch {
        $stateAnalysis.orchestratorState = @{
            exists = $true
            canParse = $false
            error = $_.Exception.Message
        }
    }
} else {
    $stateAnalysis.orchestratorState = @{
        exists = $false
        error = "State file not found"
    }
}

# Heartbeat
Write-Host "  Analyzing Heartbeat..." -ForegroundColor White
$heartbeatPath = Join-Path $RepoRoot "registry/orchestrator/orchestrator-heartbeat.json"
if (Test-Path $heartbeatPath) {
    try {
        $heartbeat = Get-Content $heartbeatPath -Raw | ConvertFrom-Json
        $lastHb = [DateTime]::Parse($heartbeat.last_heartbeat)
        $ageMinutes = ([DateTime]::Now - $lastHb).TotalMinutes
        
        $stateAnalysis.heartbeat = @{
            exists = $true
            status = $heartbeat.status
            lastHeartbeat = $heartbeat.last_heartbeat
            ageMinutes = [math]::Round($ageMinutes, 2)
            isFresh = ($ageMinutes -lt 30)
            canParse = $true
        }
    } catch {
        $stateAnalysis.heartbeat = @{
            exists = $true
            canParse = $false
            error = $_.Exception.Message
        }
    }
} else {
    $stateAnalysis.heartbeat = @{
        exists = $false
        error = "Heartbeat file not found"
    }
}

# Guards Registry
Write-Host "  Analyzing Guards Registry..." -ForegroundColor White
$guardsRegistryPath = Join-Path $RepoRoot "registry/GUARDS_REGISTRY.json"
if (Test-Path $guardsRegistryPath) {
    try {
        $guards = Get-Content $guardsRegistryPath -Raw | ConvertFrom-Json
        $stateAnalysis.guards = @{
            exists = $true
            totalGuards = $guards.total_guards
            categories = ($guards.categories.PSObject.Properties | Measure-Object).Count
            version = $guards.version
            canParse = $true
        }
    } catch {
        $stateAnalysis.guards = @{
            exists = $true
            canParse = $false
            error = $_.Exception.Message
        }
    }
} else {
    $stateAnalysis.guards = @{
        exists = $false
        error = "Guards registry not found"
    }
}

# Pulse
Write-Host "  Analyzing Pulse..." -ForegroundColor White
$pulsePath = Join-Path $RepoRoot "registry/orchestrator/orc-pulse.json"
if (Test-Path $pulsePath) {
    try {
        $pulse = Get-Content $pulsePath -Raw | ConvertFrom-Json
        $components = $pulse.components
        $activeCount = ($components.PSObject.Properties | Where-Object { $components.$($_.Name).status -eq "ACTIVE" -or $components.$($_.Name).status -eq "ENFORCED" } | Measure-Object).Count
        $errorCount = ($components.PSObject.Properties | Where-Object { $components.$($_.Name).status -eq "ERROR" } | Measure-Object).Count
        
        $stateAnalysis.pulse = @{
            exists = $true
            totalComponents = ($components.PSObject.Properties | Measure-Object).Count
            activeComponents = $activeCount
            errorComponents = $errorCount
            lastUpdated = $pulse.lastUpdated
            canParse = $true
        }
    } catch {
        $stateAnalysis.pulse = @{
            exists = $true
            canParse = $false
            error = $_.Exception.Message
        }
    }
} else {
    $stateAnalysis.pulse = @{
        exists = $false
        error = "Pulse file not found"
    }
}

# Plans
Write-Host "  Analyzing Plans..." -ForegroundColor White
$plansDir = Join-Path $RepoRoot "registry/orchestrator/plans"
if (Test-Path $plansDir) {
    $plans = Get-ChildItem -Path $plansDir -Filter "PLAN-*.json" -ErrorAction SilentlyContinue
    $stateAnalysis.plans = @{
        exists = $true
        totalPlans = ($plans | Measure-Object).Count
        latestPlan = if ($plans) { ($plans | Sort-Object LastWriteTime -Descending | Select-Object -First 1).Name } else { $null }
    }
} else {
    $stateAnalysis.plans = @{
        exists = $false
        error = "Plans directory not found"
    }
}

$analysisResults.analysis.state = $stateAnalysis
Write-Host "  ✅ State Analysis Complete" -ForegroundColor Green

# ======================================================
# Save Analysis Results
# ======================================================
$reportPath = Join-Path $RepoRoot "registry/orchestrator/reports/deep-phase-blueprint-analysis-$(Get-Date -Format 'yyyyMMdd-HHmmss').json"
$reportDir = Split-Path $reportPath
if (-not (Test-Path $reportDir)) {
    New-Item -ItemType Directory -Path $reportDir -Force | Out-Null
}

$analysisResults | ConvertTo-Json -Depth 20 | Out-File -FilePath $reportPath -Encoding UTF8

Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Green
Write-Host " ✅ Deep Analysis Complete" -ForegroundColor Green
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Green
Write-Host ""
Write-Host "  Report saved to: $reportPath" -ForegroundColor Cyan
Write-Host ""

return $analysisResults

