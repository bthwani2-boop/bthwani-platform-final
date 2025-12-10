# ======================================================
# Comprehensive Orchestrator Component Audit
# ======================================================
# سرد شامل وعميق لجميع مكونات الأوركسترا والتحقق من حالتها
# ======================================================

$ErrorActionPreference = "Continue"

Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host " COMPREHENSIVE ORCHESTRATOR COMPONENT AUDIT - تقرير شامل لجميع المكونات" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""

$RepoRoot = $PWD
$results = @()

# ======================================================
# 1. Pulse Components (26 مكون)
# ======================================================
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Yellow
Write-Host " 1. PULSE COMPONENTS (26 مكون أساسي)" -ForegroundColor Yellow
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Yellow
Write-Host ""

$pulsePath = Join-Path $RepoRoot "registry/orchestrator/orc-pulse.json"
if (Test-Path $pulsePath) {
    $pulse = Get-Content $pulsePath -Raw | ConvertFrom-Json
    $components = $pulse.components
    
    $activeCount = 0
    $enforcedCount = 0
    $idleCount = 0
    $errorCount = 0
    $neverRunCount = 0
    
    foreach ($compName in ($components.PSObject.Properties | Sort-Object Name).Name) {
        $comp = $components.$compName
        $status = $comp.status
        $lastRun = if ($comp.lastRun) { [DateTime]::Parse($comp.lastRun) } else { $null }
        $lastResult = $comp.lastResult
        $reasonIdle = $comp.reasonIdle
        
        $age = if ($lastRun) { ([DateTime]::Now - $lastRun).TotalMinutes } else { $null }
        
        switch ($status) {
            "ACTIVE" { 
                $activeCount++
                $color = "Green"
                $icon = "✅"
            }
            "ENFORCED" { 
                $enforcedCount++
                $color = "Cyan"
                $icon = "🔒"
            }
            "IDLE" { 
                $idleCount++
                $color = "Yellow"
                $icon = "⏸️"
            }
            "ERROR" { 
                $errorCount++
                $color = "Red"
                $icon = "❌"
            }
            "NEVER_RUN" { 
                $neverRunCount++
                $color = "Gray"
                $icon = "❓"
            }
            default {
                $color = "White"
                $icon = "❓"
            }
        }
        
        $ageStr = if ($age) { "$([math]::Round($age, 1)) min ago" } else { "Never" }
        $resultStr = if ($lastResult) { "($lastResult)" } else { "" }
        $idleStr = if ($reasonIdle) { " - $reasonIdle" } else { "" }
        
        Write-Host "  $icon $compName" -ForegroundColor $color -NoNewline
        Write-Host " : $status $resultStr" -ForegroundColor $color -NoNewline
        Write-Host " (Last: $ageStr)" -ForegroundColor Gray
        if ($reasonIdle) {
            Write-Host "      └─ Reason: $reasonIdle" -ForegroundColor DarkGray
        }
        
        $results += [PSCustomObject]@{
            Component = $compName
            Status = $status
            LastRun = $ageStr
            LastResult = $lastResult
            ReasonIdle = $reasonIdle
            Category = "Pulse"
        }
    }
    
    Write-Host ""
    Write-Host "  Summary:" -ForegroundColor White
    Write-Host "    ✅ ACTIVE   : $activeCount" -ForegroundColor Green
    Write-Host "    🔒 ENFORCED : $enforcedCount" -ForegroundColor Cyan
    Write-Host "    ⏸️  IDLE     : $idleCount" -ForegroundColor Yellow
    Write-Host "    ❌ ERROR    : $errorCount" -ForegroundColor Red
    Write-Host "    ❓ NEVER_RUN: $neverRunCount" -ForegroundColor Gray
} else {
    Write-Host "  ❌ Pulse file not found!" -ForegroundColor Red
}

# ======================================================
# 2. Layers (12 طبقة)
# ======================================================
Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Yellow
Write-Host " 2. LAYERS (12 طبقة معمارية)" -ForegroundColor Yellow
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Yellow
Write-Host ""

$layers = @(
    @{ Number = 0; Name = "Governance & Safety Foundation"; Files = @("governance.ps1", "global-guards.ps1", "approval-gates.ps1"); Status = "✅" },
    @{ Number = 1; Name = "Config & Repo Layout"; Files = @("config-loader.ps1", "tree-validator.ps1"); Status = "✅" },
    @{ Number = 2; Name = "SSoT & Master Artifacts"; Files = @("ssot-validator.ps1", "master-files-manager.ps1", "api-validator.ps1"); Status = "✅" },
    @{ Number = 3; Name = "Naming & Lifecycle"; Files = @("naming-enforcer.ps1", "name-index-manager.ps1", "lifecycle-handler.ps1"); Status = "✅" },
    @{ Number = 4; Name = "Dependencies"; Files = @("dependency-scanner.ps1", "version-conflict-detector.ps1"); Status = "✅" },
    @{ Number = 5; Name = "Analysis Engine"; Files = @("full-root-analysis.ps1", "reverse-logical-technical.ps1", "code-analyzer.ps1"); Status = "✅" },
    @{ Number = 6; Name = "Business Logic (BLOL)"; Files = @("business-logic-graph.ps1", "missing-logic-validator.ps1"); Status = "✅" },
    @{ Number = 7; Name = "UI/UX Orchestration"; Files = @("ui-consistency-checker.ps1"); Status = "✅" },
    @{ Number = 8; Name = "Reports & Lifecycle"; Files = @("report-manager.ps1", "report-purger.ps1"); Status = "✅" },
    @{ Number = 9; Name = "Progress & Roadmap"; Files = @("progress-tracker.ps1", "next-step-calculator.ps1"); Status = "✅" },
    @{ Number = 10; Name = "Human Decision Panel"; Files = @("decision-panel.ps1", "risk-assessor.ps1"); Status = "✅" },
    @{ Number = 11; Name = "Guards (Git, Terminal, Path)"; Files = @("git-safe-guard.ps1", "terminal-guard.ps1", "path-index-manager.ps1"); Status = "✅" },
    @{ Number = 12; Name = "Enforcement & Activation"; Files = @("activation-manager.ps1", "heartbeat.ps1", "audit-trail.ps1"); Status = "✅" }
)

foreach ($layer in $layers) {
    $allExist = $true
    foreach ($file in $layer.Files) {
        $path = Join-Path $RepoRoot "scripts/orchestrator" 
        if ($file -match "ssot|naming|dependencies|blol|uiux|guards|enforcement") {
            $dir = $file -replace ".*-", "" -replace "\.ps1", ""
            $dir = switch ($dir) {
                "validator" { "ssot" }
                "enforcer" { "naming" }
                "scanner" { "dependencies" }
                "graph" { "blol" }
                "checker" { "uiux" }
                "guard" { "guards" }
                "manager" { if ($file -match "activation|heartbeat|audit") { "enforcement" } else { "guards" } }
                default { "" }
            }
            if ($dir) {
                $path = Join-Path $path $dir
            }
        }
        $fullPath = Join-Path $path $file
        if (-not (Test-Path $fullPath)) {
            $allExist = $false
        }
    }
    
    $status = if ($allExist) { "✅" } else { "⚠️" }
    Write-Host "  $status Layer $($layer.Number): $($layer.Name)" -ForegroundColor $(if ($allExist) { "Green" } else { "Yellow" })
    
    $results += [PSCustomObject]@{
        Component = "Layer $($layer.Number): $($layer.Name)"
        Status = if ($allExist) { "OK" } else { "WARN" }
        LastRun = "N/A"
        LastResult = "N/A"
        ReasonIdle = "N/A"
        Category = "Layer"
    }
}

# ======================================================
# 3. Tasks (26+ مهمة)
# ======================================================
Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Yellow
Write-Host " 3. TASKS (26+ مهمة متاحة)" -ForegroundColor Yellow
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Yellow
Write-Host ""

$tasks = @(
    @{ Name = "self-test"; Category = "Diagnostics"; Description = "Basic orchestrator health check" },
    @{ Name = "show-config"; Category = "Diagnostics"; Description = "Display current configuration" },
    @{ Name = "validate-config"; Category = "Diagnostics"; Description = "Validate orchestrator configuration" },
    @{ Name = "orchestrator-health"; Category = "Diagnostics"; Description = "Comprehensive health check" },
    @{ Name = "analyze-agent-failure"; Category = "Diagnostics"; Description = "Analyze agent failure logs" },
    @{ Name = "snapshot"; Category = "Snapshots"; Description = "Generate live repo snapshot" },
    @{ Name = "check-tree"; Category = "Snapshots"; Description = "Validate repo structure" },
    @{ Name = "git-status-summary"; Category = "Snapshots"; Description = "Git status summary" },
    @{ Name = "deep-analysis"; Category = "Analysis"; Description = "Full-Root Deep Analysis" },
    @{ Name = "full-analysis"; Category = "Analysis"; Description = "Complete analysis cycle" },
    @{ Name = "reverse-logical-technical-analysis"; Category = "Analysis"; Description = "Reverse-Logical-Technical Analysis" },
    @{ Name = "find-gaps"; Category = "Analysis"; Description = "SSoT presence/freshness gaps" },
    @{ Name = "detect-duplicates"; Category = "Analysis"; Description = "Find duplicate files" },
    @{ Name = "validate-apis-from-openapi"; Category = "SSoT"; Description = "API parity validation" },
    @{ Name = "validate-operations-universe"; Category = "SSoT"; Description = "Operations Universe validation" },
    @{ Name = "validate-ssot-index"; Category = "SSoT"; Description = "SSoT Index validation" },
    @{ Name = "discover-apps-and-surfaces"; Category = "UI/UX"; Description = "Discover all UI surfaces" },
    @{ Name = "map-screens-to-routes"; Category = "UI/UX"; Description = "Map screens to routing files" },
    @{ Name = "validate-screens-vs-screen-catalog"; Category = "UI/UX"; Description = "Screen catalog validation" },
    @{ Name = "ui-consistency-report"; Category = "UI/UX"; Description = "UI consistency report" },
    @{ Name = "business-logic-graph"; Category = "Business Logic"; Description = "Generate Business Logic Graph" },
    @{ Name = "generate-test-scenarios"; Category = "Tests"; Description = "Generate test scenarios" },
    @{ Name = "run-scenarios-for-operation"; Category = "Tests"; Description = "Run test scenarios" },
    @{ Name = "plan-tree-cleanup"; Category = "Planning"; Description = "Generate tree cleanup plan" },
    @{ Name = "plan-bootstrap-structure"; Category = "Planning"; Description = "Generate bootstrap structure plan" },
    @{ Name = "apply-plan"; Category = "Planning"; Description = "Apply a precomputed plan" },
    @{ Name = "sync-path-index"; Category = "Indexing"; Description = "Sync PATH_INDEX.json" },
    @{ Name = "self-evaluation"; Category = "Self-Improvement"; Description = "Orchestrator self-evaluation" }
)

$taskGroups = $tasks | Group-Object Category
foreach ($group in $taskGroups) {
    Write-Host "  📋 $($group.Name):" -ForegroundColor Cyan
    foreach ($task in $group.Group) {
        Write-Host "     • $($task.Name) - $($task.Description)" -ForegroundColor White
        $results += [PSCustomObject]@{
            Component = "Task: $($task.Name)"
            Status = "Available"
            LastRun = "N/A"
            LastResult = "N/A"
            ReasonIdle = "N/A"
            Category = "Task"
        }
    }
    Write-Host ""
}

# ======================================================
# 4. Guards (5 حراس)
# ======================================================
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Yellow
Write-Host " 4. GUARDS (5 حراس أمنية)" -ForegroundColor Yellow
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Yellow
Write-Host ""

$guards = @(
    @{ Name = "GitSafeGuard"; File = "guards/git-safe-guard.ps1"; Description = "Git safety protection" },
    @{ Name = "TerminalGuard"; File = "guards/terminal-guard.ps1"; Description = "Terminal command protection" },
    @{ Name = "PathIndexManager"; File = "guards/path-index-manager.ps1"; Description = "Path index management" },
    @{ Name = "OrchestratorPathGuard"; File = "guards/orchestrator-path-guard.ps1"; Description = "Orchestrator path validation" },
    @{ Name = "ScriptDiscovery"; File = "guards/script-discovery.ps1"; Description = "Script discovery" }
)

foreach ($guard in $guards) {
    $path = Join-Path $RepoRoot "scripts/orchestrator/$($guard.File)"
    $exists = Test-Path $path
    $status = if ($exists) { "✅" } else { "❌" }
    Write-Host "  $status $($guard.Name) - $($guard.Description)" -ForegroundColor $(if ($exists) { "Green" } else { "Red" })
    
    $results += [PSCustomObject]@{
        Component = "Guard: $($guard.Name)"
        Status = if ($exists) { "OK" } else { "MISSING" }
        LastRun = "N/A"
        LastResult = "N/A"
        ReasonIdle = "N/A"
        Category = "Guard"
    }
}

# ======================================================
# 5. Core Functions
# ======================================================
Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Yellow
Write-Host " 5. CORE FUNCTIONS (وظائف أساسية)" -ForegroundColor Yellow
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Yellow
Write-Host ""

$coreFunctions = @(
    @{ Name = "Self-Healing"; File = "core/self-healing.ps1" },
    @{ Name = "Health Checker"; File = "core/health-checker.ps1" },
    @{ Name = "Config Loader"; File = "core/config-loader.ps1" },
    @{ Name = "Task Organizer"; File = "core/task-organizer.ps1" },
    @{ Name = "Plan Manager"; File = "core/plan-manager.ps1" },
    @{ Name = "HIIL"; File = "core/hiil.ps1" },
    @{ Name = "Execution First Enforcer"; File = "core/execution-first-enforcer.ps1" },
    @{ Name = "Immutable Lock"; File = "core/immutable-lock.ps1" },
    @{ Name = "Restore Points"; File = "core/restore-points.ps1" }
)

foreach ($func in $coreFunctions) {
    $path = Join-Path $RepoRoot "scripts/orchestrator/$($func.File)"
    $exists = Test-Path $path
    $status = if ($exists) { "✅" } else { "❌" }
    Write-Host "  $status $($func.Name)" -ForegroundColor $(if ($exists) { "Green" } else { "Red" })
    
    $results += [PSCustomObject]@{
        Component = "Function: $($func.Name)"
        Status = if ($exists) { "OK" } else { "MISSING" }
        LastRun = "N/A"
        LastResult = "N/A"
        ReasonIdle = "N/A"
        Category = "Core Function"
    }
}

# ======================================================
# 6. Analysis Scripts
# ======================================================
Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Yellow
Write-Host " 6. ANALYSIS SCRIPTS (سكريبتات التحليل)" -ForegroundColor Yellow
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Yellow
Write-Host ""

$analysisDir = Join-Path $RepoRoot "scripts/orchestrator/analysis"
if (Test-Path $analysisDir) {
    $analysisFiles = Get-ChildItem -Path $analysisDir -Filter "*.ps1" | Select-Object -First 20
    Write-Host "  Found $($analysisFiles.Count) analysis scripts:" -ForegroundColor White
    foreach ($file in $analysisFiles) {
        Write-Host "    • $($file.Name)" -ForegroundColor Gray
    }
    if ((Get-ChildItem -Path $analysisDir -Filter "*.ps1").Count -gt 20) {
        Write-Host "    ... and more" -ForegroundColor Gray
    }
} else {
    Write-Host "  ❌ Analysis directory not found!" -ForegroundColor Red
}

# ======================================================
# Summary
# ======================================================
Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host " SUMMARY - الملخص" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""

$totalComponents = $results.Count
$okComponents = ($results | Where-Object { $_.Status -eq "OK" -or $_.Status -eq "ACTIVE" -or $_.Status -eq "ENFORCED" }).Count
$warnComponents = ($results | Where-Object { $_.Status -eq "WARN" -or $_.Status -eq "IDLE" }).Count
$failComponents = ($results | Where-Object { $_.Status -eq "ERROR" -or $_.Status -eq "MISSING" }).Count

Write-Host "  Total Components Audited: $totalComponents" -ForegroundColor White
Write-Host "  ✅ OK/ACTIVE/ENFORCED: $okComponents" -ForegroundColor Green
Write-Host "  ⚠️  WARN/IDLE: $warnComponents" -ForegroundColor Yellow
Write-Host "  ❌ ERROR/MISSING: $failComponents" -ForegroundColor Red
Write-Host ""

$percentage = [math]::Round(($okComponents / $totalComponents) * 100, 1)
Write-Host "  Overall Health: $percentage%" -ForegroundColor $(if ($percentage -ge 90) { "Green" } elseif ($percentage -ge 70) { "Yellow" } else { "Red" })
Write-Host ""

# Save detailed report
$reportPath = Join-Path $RepoRoot "registry/orchestrator/reports/component-audit-$(Get-Date -Format 'yyyyMMdd-HHmmss').json"
$reportDir = Split-Path $reportPath
if (-not (Test-Path $reportDir)) {
    New-Item -ItemType Directory -Path $reportDir -Force | Out-Null
}

$report = [PSCustomObject]@{
    timestamp = (Get-Date).ToString("o")
    summary = @{
        total = $totalComponents
        ok = $okComponents
        warn = $warnComponents
        fail = $failComponents
        percentage = $percentage
    }
    components = $results
}

$report | ConvertTo-Json -Depth 10 | Out-File -FilePath $reportPath -Encoding UTF8
Write-Host "  📄 Detailed report saved to: $reportPath" -ForegroundColor Cyan
Write-Host ""

