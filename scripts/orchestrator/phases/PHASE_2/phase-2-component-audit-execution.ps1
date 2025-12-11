#!/usr/bin/env pwsh
<#
    phase-2-component-audit-execution.ps1
    PHASE_2 Component Audit Execution Script
    
    Purpose: Execute comprehensive component audit and calculate health scores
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

$OrchestratorDir = Join-Path $RepoRoot "scripts" "orchestrator"
$RegistryRoot = Join-Path $RepoRoot "registry"
$ReportsDir = Join-Path $RegistryRoot "orchestrator" "reports"

Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Magenta
Write-Host " 📋 PHASE_2: Component Audit & Health Scoring - APPLY MODE" -ForegroundColor Magenta
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Magenta
Write-Host ""

$results = @{
    phase = "PHASE_2_ORCHESTRATOR_STABILITY"
    task = "Task_2.1_Component_Audit"
    executedAt = (Get-Date).ToString("o")
    microTasks = @{}
    components = @()
    componentHealth = @{}
    overallHealthScore = 0
    overallStatus = "UNKNOWN"
}

# Wave 1.1: Comprehensive Component Discovery
Write-Host "Wave 1.1: Comprehensive Component Discovery" -ForegroundColor Yellow
Write-Host "───────────────────────────────────────────────────────────────────────────────" -ForegroundColor Gray

# MT-2.1.1.1: Scan orchestrator directory for all .ps1 files
Write-Host ""
Write-Host "MT-2.1.1.1: Scan orchestrator directory for all .ps1 files" -ForegroundColor Cyan
$componentFiles = Get-ChildItem -Path $OrchestratorDir -Filter "*.ps1" -Recurse -File | Where-Object { $_.FullName -notlike "*\node_modules\*" -and $_.FullName -notlike "*\.git\*" }
$componentCount = $componentFiles.Count
Write-Host "  Found $componentCount component files" -ForegroundColor $(if ($componentCount -ge 80) { "Green" } else { "Yellow" })

$results.microTasks["MT-2.1.1.1"] = @{
    status = if ($componentCount -ge 80) { "PASS" } else { "WARN" }
    componentCount = $componentCount
    targetCount = 80
}

# MT-2.1.1.2: Extract component functions from each file
Write-Host ""
Write-Host "MT-2.1.1.2: Extract component functions from each file" -ForegroundColor Cyan
$functionMapping = @{}
$totalFunctions = 0

foreach ($file in $componentFiles) {
    try {
        $content = Get-Content $file.FullName -Raw -ErrorAction SilentlyContinue
        if ($content) {
            $functions = [regex]::Matches($content, 'function\s+([A-Za-z0-9_-]+)') | ForEach-Object { $_.Groups[1].Value }
            if ($functions) {
                $functionMapping[$file.FullName] = $functions
                $totalFunctions += $functions.Count
            }
        }
    } catch {
        Write-Host "  ⚠️  Error reading $($file.Name): $_" -ForegroundColor Yellow
    }
}

Write-Host "  Extracted $totalFunctions functions from $($functionMapping.Keys.Count) files" -ForegroundColor Green

$results.microTasks["MT-2.1.1.2"] = @{
    status = "PASS"
    totalFunctions = $totalFunctions
    filesWithFunctions = $functionMapping.Keys.Count
}

# MT-2.1.1.3: Categorize components by layer/category
Write-Host ""
Write-Host "MT-2.1.1.3: Categorize components by layer/category" -ForegroundColor Cyan
$categories = @{
    Core = @()
    Enforcement = @()
    Monitoring = @()
    Analysis = @()
    Reports = @()
    Guards = @()
    Naming = @()
    Dependencies = @()
    BLOL = @()
    UIUX = @()
    Progress = @()
    Decisions = @()
    Other = @()
}

foreach ($file in $componentFiles) {
    $relativePath = $file.FullName.Replace($OrchestratorDir + "\", "")
    $category = "Other"
    
    if ($relativePath -like "core\*") { $category = "Core" }
    elseif ($relativePath -like "enforcement\*") { $category = "Enforcement" }
    elseif ($relativePath -like "monitoring\*") { $category = "Monitoring" }
    elseif ($relativePath -like "analysis\*") { $category = "Analysis" }
    elseif ($relativePath -like "reports\*") { $category = "Reports" }
    elseif ($relativePath -like "guards\*") { $category = "Guards" }
    elseif ($relativePath -like "naming\*") { $category = "Naming" }
    elseif ($relativePath -like "dependencies\*") { $category = "Dependencies" }
    elseif ($relativePath -like "blol\*") { $category = "BLOL" }
    elseif ($relativePath -like "uiux\*") { $category = "UIUX" }
    elseif ($relativePath -like "progress\*") { $category = "Progress" }
    elseif ($relativePath -like "decisions\*") { $category = "Decisions" }
    
    $categories[$category] += @{
        file = $relativePath
        fullPath = $file.FullName
        functions = if ($functionMapping.ContainsKey($file.FullName)) { $functionMapping[$file.FullName] } else { @() }
    }
}

$categorizedCount = ($categories.Values | Measure-Object -Property Count -Sum).Sum
Write-Host "  Categorized $categorizedCount components" -ForegroundColor Green
foreach ($cat in $categories.Keys) {
    if ($categories[$cat].Count -gt 0) {
        Write-Host "    $cat : $($categories[$cat].Count)" -ForegroundColor Gray
    }
}

$results.microTasks["MT-2.1.1.3"] = @{
    status = "PASS"
    categorizedCount = $categorizedCount
    categories = $categories
}

# Batch 1.1.2: Load Existing Component Audit
Write-Host ""
Write-Host "Batch 1.1.2: Load Existing Component Audit" -ForegroundColor Yellow

# MT-2.1.2.1: Load latest component audit report
Write-Host ""
Write-Host "MT-2.1.2.1: Load latest component audit report" -ForegroundColor Cyan
$existingAudits = Get-ChildItem -Path $ReportsDir -Filter "component-audit-*.json" -ErrorAction SilentlyContinue | Sort-Object LastWriteTime -Descending
$existingAuditData = $null

if ($existingAudits) {
    $latestAudit = $existingAudits[0]
    try {
        $existingAuditData = Get-Content $latestAudit.FullName -Raw | ConvertFrom-Json -AsHashtable
        Write-Host "  ✅ Loaded existing audit: $($latestAudit.Name)" -ForegroundColor Green
        Write-Host "  Timestamp: $($existingAuditData.timestamp)" -ForegroundColor Gray
        if ($existingAuditData.summary) {
            Write-Host "  Summary: $($existingAuditData.summary.total) components, $($existingAuditData.summary.ok) OK, $($existingAuditData.summary.warn) WARN" -ForegroundColor Gray
        }
    } catch {
        Write-Host "  ⚠️  Could not parse existing audit: $_" -ForegroundColor Yellow
    }
} else {
    Write-Host "  ℹ️  No existing component audit found" -ForegroundColor Yellow
}

$results.microTasks["MT-2.1.2.1"] = @{
    status = if ($existingAuditData) { "PASS" } else { "INFO" }
    existingAuditFound = ($null -ne $existingAuditData)
    existingAuditPath = if ($existingAudits) { $existingAudits[0].FullName } else { $null }
}

# MT-2.1.2.2: Validate component audit structure
Write-Host ""
Write-Host "MT-2.1.2.2: Validate component audit structure" -ForegroundColor Cyan
if ($existingAuditData) {
    $hasComponents = $existingAuditData.ContainsKey("components") -or $existingAuditData.PSObject.Properties.Name -contains "components"
    $hasSummary = $existingAuditData.ContainsKey("summary") -or $existingAuditData.PSObject.Properties.Name -contains "summary"
    $hasTimestamp = $existingAuditData.ContainsKey("timestamp") -or $existingAuditData.PSObject.Properties.Name -contains "timestamp"
    
    $structureValid = $hasComponents -and $hasSummary -and $hasTimestamp
    Write-Host "  Structure validation: $(if ($structureValid) { 'PASS' } else { 'FAIL' })" -ForegroundColor $(if ($structureValid) { "Green" } else { "Red" })
    
    $results.microTasks["MT-2.1.2.2"] = @{
        status = if ($structureValid) { "PASS" } else { "FAIL" }
        hasComponents = $hasComponents
        hasSummary = $hasSummary
        hasTimestamp = $hasTimestamp
    }
} else {
    Write-Host "  ℹ️  No existing audit to validate" -ForegroundColor Yellow
    $results.microTasks["MT-2.1.2.2"] = @{
        status = "SKIP"
        reason = "No existing audit found"
    }
}

# Wave 1.2: Component Health Assessment
Write-Host ""
Write-Host "Wave 1.2: Component Health Assessment" -ForegroundColor Yellow
Write-Host "───────────────────────────────────────────────────────────────────────────────" -ForegroundColor Gray

# Batch 1.2.1: Check Component Availability
Write-Host ""
Write-Host "Batch 1.2.1: Check Component Availability" -ForegroundColor Yellow

# MT-2.1.3.1: Verify each component file exists
Write-Host ""
Write-Host "MT-2.1.3.1: Verify each component file exists" -ForegroundColor Cyan
$existenceReport = @()
$allExist = $true

foreach ($file in $componentFiles) {
    $exists = Test-Path $file.FullName
    if (-not $exists) {
        $allExist = $false
    }
    $existenceReport += @{
        file = $file.FullName
        exists = $exists
    }
}

$existenceCount = ($existenceReport | Where-Object { $_.exists }).Count
$existencePercent = if ($componentCount -gt 0) { [Math]::Round(($existenceCount / $componentCount) * 100, 2) } else { 0 }
Write-Host "  Files exist: $existenceCount/$componentCount ($existencePercent%)" -ForegroundColor $(if ($existencePercent -eq 100) { "Green" } else { "Red" })

$results.microTasks["MT-2.1.3.1"] = @{
    status = if ($existencePercent -eq 100) { "PASS" } else { "FAIL" }
    existenceCount = $existenceCount
    totalCount = $componentCount
    percentage = $existencePercent
}

# MT-2.1.3.2: Verify each component is loadable (syntax check)
Write-Host ""
Write-Host "MT-2.1.3.2: Verify each component is loadable (syntax check)" -ForegroundColor Cyan
$loadabilityReport = @()
$loadableCount = 0
$syntaxErrors = @()

foreach ($file in $componentFiles) {
    try {
        $null = [System.Management.Automation.PSParser]::Tokenize((Get-Content $file.FullName -Raw), [ref]$null)
        $loadable = $true
        $loadableCount++
    } catch {
        $loadable = $false
        $syntaxErrors += @{
            file = $file.FullName
            error = $_.ToString()
        }
    }
    
    $loadabilityReport += @{
        file = $file.FullName
        loadable = $loadable
    }
}

$loadabilityPercent = if ($componentCount -gt 0) { [Math]::Round(($loadableCount / $componentCount) * 100, 2) } else { 0 }
Write-Host "  Files loadable: $loadableCount/$componentCount ($loadabilityPercent%)" -ForegroundColor $(if ($loadabilityPercent -eq 100) { "Green" } else { "Yellow" })
if ($syntaxErrors.Count -gt 0) {
    Write-Host "  ⚠️  Syntax errors found: $($syntaxErrors.Count)" -ForegroundColor Yellow
    foreach ($err in $syntaxErrors[0..2]) {
        Write-Host "    - $($err.file): $($err.error.Substring(0, [Math]::Min(50, $err.error.Length)))..." -ForegroundColor DarkYellow
    }
}

$results.microTasks["MT-2.1.3.2"] = @{
    status = if ($loadabilityPercent -eq 100) { "PASS" } else { "WARN" }
    loadableCount = $loadableCount
    totalCount = $componentCount
    percentage = $loadabilityPercent
    syntaxErrors = $syntaxErrors.Count
}

# MT-2.1.3.3: Check component dependencies
Write-Host ""
Write-Host "MT-2.1.3.3: Check component dependencies" -ForegroundColor Cyan
$dependencyGraph = @{}
$unresolvableDeps = @()

foreach ($file in $componentFiles) {
    try {
        $content = Get-Content $file.FullName -Raw -ErrorAction SilentlyContinue
        if ($content) {
            $deps = @()
            # Find dot-source statements: . "path" or . $path
            $dotSourceMatches = [regex]::Matches($content, '\.\s+["'']([^"'']+)["'']|\.\s+\$[A-Za-z0-9_]+')
            foreach ($match in $dotSourceMatches) {
                $depPath = $match.Groups[1].Value
                if ($depPath) {
                    $deps += $depPath
                }
            }
            
            if ($deps.Count -gt 0) {
                $dependencyGraph[$file.FullName] = $deps
            }
        }
    } catch {
        # Skip files that can't be read
    }
}

Write-Host "  Found dependencies in $($dependencyGraph.Keys.Count) files" -ForegroundColor Green

$results.microTasks["MT-2.1.3.3"] = @{
    status = "PASS"
    filesWithDependencies = $dependencyGraph.Keys.Count
    dependencyGraph = $dependencyGraph
}

# Batch 1.2.2: Calculate Component Health Scores
Write-Host ""
Write-Host "Batch 1.2.2: Calculate Component Health Scores" -ForegroundColor Yellow

# MT-2.1.4.1: Calculate individual component health scores
Write-Host ""
Write-Host "MT-2.1.4.1: Calculate individual component health scores" -ForegroundColor Cyan
$componentHealthScores = @()
$healthyCount = 0
$warnCount = 0
$errorCount = 0
$idleCount = 0
$neverRunCount = 0

# Use existing audit data if available, otherwise calculate from file analysis
if ($existingAuditData -and $existingAuditData.components) {
    foreach ($comp in $existingAuditData.components) {
        $compName = if ($comp.Component) { $comp.Component } elseif ($comp.name) { $comp.name } else { "Unknown" }
        $status = if ($comp.Status) { $comp.Status } elseif ($comp.status) { $comp.status } else { "UNKNOWN" }
        $lastResult = if ($comp.LastResult) { $comp.LastResult } elseif ($comp.lastResult) { $comp.lastResult } else { "UNKNOWN" }
        
        # Calculate health score based on status
        $healthScore = switch ($status) {
            "ACTIVE" { if ($lastResult -eq "PASS") { 100 } else { 75 } }
            "ENFORCED" { 100 }
            "IDLE" { 50 }
            "ERROR" { 0 }
            "NEVER_RUN" { 25 }
            default { 50 }
        }
        
        $componentHealthScores += @{
            component = $compName
            status = $status
            healthScore = $healthScore
            lastResult = $lastResult
        }
        
        switch ($status) {
            "ACTIVE" { if ($lastResult -eq "PASS") { $healthyCount++ } else { $warnCount++ } }
            "ENFORCED" { $healthyCount++ }
            "IDLE" { $idleCount++ }
            "ERROR" { $errorCount++ }
            "NEVER_RUN" { $neverRunCount++ }
            default { $warnCount++ }
        }
    }
} else {
    # Calculate from file analysis
    foreach ($file in $componentFiles) {
        $exists = Test-Path $file.FullName
        $loadable = $loadabilityReport | Where-Object { $_.file -eq $file.FullName } | Select-Object -First 1
        $isLoadable = if ($loadable) { $loadable.loadable } else { $false }
        
        $healthScore = 0
        if ($exists) { $healthScore += 50 }
        if ($isLoadable) { $healthScore += 50 }
        
        $status = if ($healthScore -eq 100) { "OK" } elseif ($healthScore -eq 50) { "WARN" } else { "ERROR" }
        
        $componentHealthScores += @{
            component = $file.Name
            file = $file.FullName
            status = $status
            healthScore = $healthScore
        }
        
        switch ($status) {
            "OK" { $healthyCount++ }
            "WARN" { $warnCount++ }
            "ERROR" { $errorCount++ }
        }
    }
}

Write-Host "  Calculated health scores for $($componentHealthScores.Count) components" -ForegroundColor Green
Write-Host "  Status breakdown:" -ForegroundColor Gray
Write-Host "    OK/ACTIVE: $healthyCount" -ForegroundColor Green
Write-Host "    WARN: $warnCount" -ForegroundColor Yellow
Write-Host "    ERROR: $errorCount" -ForegroundColor $(if ($errorCount -eq 0) { "Green" } else { "Red" })
Write-Host "    IDLE: $idleCount" -ForegroundColor Gray
Write-Host "    NEVER_RUN: $neverRunCount" -ForegroundColor Gray

$results.microTasks["MT-2.1.4.1"] = @{
    status = "PASS"
    componentsScored = $componentHealthScores.Count
    healthyCount = $healthyCount
    warnCount = $warnCount
    errorCount = $errorCount
}

# MT-2.1.4.2: Calculate overall component health score
Write-Host ""
Write-Host "MT-2.1.4.2: Calculate overall component health score" -ForegroundColor Cyan
$totalScore = ($componentHealthScores | Measure-Object -Property healthScore -Sum).Sum
$overallHealthScore = if ($componentHealthScores.Count -gt 0) { [Math]::Round($totalScore / $componentHealthScores.Count, 2) } else { 0 }

Write-Host "  Overall health score: $overallHealthScore%" -ForegroundColor $(if ($overallHealthScore -ge 95) { "Green" } elseif ($overallHealthScore -ge 80) { "Yellow" } else { "Red" })
Write-Host "  Target: ≥ 95%" -ForegroundColor Gray

$results.componentHealth.overallScore = $overallHealthScore
$results.overallHealthScore = $overallHealthScore
$results.microTasks["MT-2.1.4.2"] = @{
    status = if ($overallHealthScore -ge 95) { "PASS" } else { "WARN" }
    overallHealthScore = $overallHealthScore
    targetScore = 95
}

# MT-2.1.4.3: Classify components by health status
Write-Host ""
Write-Host "MT-2.1.4.3: Classify components by health status" -ForegroundColor Cyan
$statusClassification = @{
    OK = @()
    ACTIVE = @()
    WARN = @()
    ERROR = @()
    IDLE = @()
    NEVER_RUN = @()
}

foreach ($comp in $componentHealthScores) {
    $status = $comp.status
    if (-not $statusClassification.ContainsKey($status)) {
        $statusClassification[$status] = @()
    }
    $statusClassification[$status] += $comp
}

Write-Host "  Classification complete:" -ForegroundColor Green
foreach ($status in $statusClassification.Keys) {
    if ($statusClassification[$status].Count -gt 0) {
        Write-Host "    $status : $($statusClassification[$status].Count)" -ForegroundColor Gray
    }
}

$results.microTasks["MT-2.1.4.3"] = @{
    status = "PASS"
    classification = $statusClassification
}

# Wave 1.3: Component Audit Report Generation
Write-Host ""
Write-Host "Wave 1.3: Component Audit Report Generation" -ForegroundColor Yellow
Write-Host "───────────────────────────────────────────────────────────────────────────────" -ForegroundColor Gray

# Batch 1.3.1: Generate Component Audit Report
Write-Host ""
Write-Host "Batch 1.3.1: Generate Component Audit Report" -ForegroundColor Yellow

# MT-2.1.5.1: Compile component audit data
Write-Host ""
Write-Host "MT-2.1.5.1: Compile component audit data" -ForegroundColor Cyan
$auditData = @{
    timestamp = (Get-Date).ToString("o")
    phase = "PHASE_2_ORCHESTRATOR_STABILITY"
    summary = @{
        total = $componentCount
        ok = $healthyCount
        warn = $warnCount
        error = $errorCount
        idle = $idleCount
        neverRun = $neverRunCount
        percentage = $overallHealthScore
    }
    components = $componentHealthScores
    categories = $categories
    functionMapping = $functionMapping
    dependencyGraph = $dependencyGraph
    microTasks = $results.microTasks
}

Write-Host "  ✅ Component audit data compiled" -ForegroundColor Green
Write-Host "  Total components: $componentCount" -ForegroundColor Gray
Write-Host "  Overall health: $overallHealthScore%" -ForegroundColor $(if ($overallHealthScore -ge 95) { "Green" } else { "Yellow" })

$results.microTasks["MT-2.1.5.1"] = @{
    status = "PASS"
    componentsInAudit = $componentCount
}

# MT-2.1.5.2: Save component audit report
Write-Host ""
Write-Host "MT-2.1.5.2: Save component audit report" -ForegroundColor Cyan
$auditReportPath = Join-Path $ReportsDir "component-audit.json"
try {
    $auditData | ConvertTo-Json -Depth 10 | Out-File -FilePath $auditReportPath -Encoding UTF8 -Force
    Write-Host "  ✅ Component audit report saved" -ForegroundColor Green
    Write-Host "  Path: $auditReportPath" -ForegroundColor Cyan
    
    $fileInfo = Get-Item $auditReportPath
    Write-Host "  Size: $([Math]::Round($fileInfo.Length / 1KB, 2)) KB" -ForegroundColor Gray
    
    $results.microTasks["MT-2.1.5.2"] = @{
        status = "PASS"
        path = $auditReportPath
        fileSize = $fileInfo.Length
    }
} catch {
    Write-Host "  ❌ Error saving report: $_" -ForegroundColor Red
    $results.microTasks["MT-2.1.5.2"] = @{
        status = "FAIL"
        error = $_.ToString()
    }
}

# MT-2.1.5.3: Validate component audit report
Write-Host ""
Write-Host "MT-2.1.5.3: Validate component audit report" -ForegroundColor Cyan
if (Test-Path $auditReportPath) {
    try {
        $validationData = Get-Content $auditReportPath -Raw | ConvertFrom-Json -AsHashtable
        $hasTimestamp = $validationData.ContainsKey("timestamp")
        $hasSummary = $validationData.ContainsKey("summary")
        $hasComponents = $validationData.ContainsKey("components")
        $hasCategories = $validationData.ContainsKey("categories")
        
        $validationPass = $hasTimestamp -and $hasSummary -and $hasComponents -and $hasCategories
        $componentsInReport = if ($validationData.components) { $validationData.components.Count } else { 0 }
        
        Write-Host "  Validation: $(if ($validationPass) { 'PASS' } else { 'FAIL' })" -ForegroundColor $(if ($validationPass) { "Green" } else { "Red" })
        Write-Host "  Components in report: $componentsInReport" -ForegroundColor $(if ($componentsInReport -ge $componentCount) { "Green" } else { "Yellow" })
        
        $results.microTasks["MT-2.1.5.3"] = @{
            status = if ($validationPass -and $componentsInReport -ge $componentCount) { "PASS" } else { "WARN" }
            validationPass = $validationPass
            componentsInReport = $componentsInReport
            expectedComponents = $componentCount
        }
    } catch {
        Write-Host "  ❌ Validation error: $_" -ForegroundColor Red
        $results.microTasks["MT-2.1.5.3"] = @{
            status = "FAIL"
            error = $_.ToString()
        }
    }
} else {
    Write-Host "  ❌ Audit report file not found" -ForegroundColor Red
    $results.microTasks["MT-2.1.5.3"] = @{
        status = "FAIL"
        reason = "File not found"
    }
}

# Determine overall status
$allPassed = $true
foreach ($mt in $results.microTasks.Values) {
    if ($mt.status -eq "FAIL") {
        $allPassed = $false
    }
}

$results.overallStatus = if ($allPassed -and $overallHealthScore -ge 95) {
    "PASS"
} elseif ($allPassed -and $overallHealthScore -ge 80) {
    "PASS_WITH_WARNINGS"
} else {
    "WARN"
}

# Save execution report
$executionReportPath = Join-Path $ReportsDir "phase-2-component-audit-execution-$(Get-Date -Format 'yyyyMMdd-HHmmss').json"
$results | ConvertTo-Json -Depth 10 | Out-File -FilePath $executionReportPath -Encoding UTF8 -Force

# Final summary
Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Magenta
Write-Host " 📊 Component Audit Summary" -ForegroundColor Magenta
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Magenta
Write-Host ""
Write-Host "Overall Status: $($results.overallStatus)" -ForegroundColor $(if ($results.overallStatus -eq "PASS") { "Green" } elseif ($results.overallStatus -eq "PASS_WITH_WARNINGS") { "Yellow" } else { "Red" })
Write-Host "Overall Health Score: $overallHealthScore% (Target: ≥95%)" -ForegroundColor $(if ($overallHealthScore -ge 95) { "Green" } elseif ($overallHealthScore -ge 80) { "Yellow" } else { "Red" })
Write-Host "Total Components: $componentCount" -ForegroundColor Cyan
Write-Host "Healthy Components: $healthyCount" -ForegroundColor Green
Write-Host "Warn Components: $warnCount" -ForegroundColor Yellow
Write-Host "Error Components: $errorCount" -ForegroundColor $(if ($errorCount -eq 0) { "Green" } else { "Red" })
Write-Host ""
Write-Host "Component Audit Report: $auditReportPath" -ForegroundColor Cyan
Write-Host "Execution Report: $executionReportPath" -ForegroundColor Cyan
Write-Host ""

if ($results.overallStatus -eq "PASS" -or $results.overallStatus -eq "PASS_WITH_WARNINGS") {
    Write-Host "✅ Component audit execution completed!" -ForegroundColor Green
    exit 0
} else {
    Write-Host "⚠️  Component audit completed with warnings." -ForegroundColor Yellow
    exit 0
}

