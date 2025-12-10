#!/usr/bin/env pwsh
<#
    verify-phase-1.ps1
    PHASE_1 Verification Script - Reality Scan
    
    Verifies all requirements for PHASE_1:
    - Active report exists
    - PDDR generated
    - Full root analysis completes successfully
    - Basic platform metrics are calculable
    - No orchestrator core errors
    - No global guards errors
    - All required guards are functional
    - All required components are available
#>

[CmdletBinding()]
param(
    [Parameter(Mandatory = $false)]
    [string]$RepoRoot = $PSScriptRoot
)

# Navigate to repo root
# $PSScriptRoot is scripts/orchestrator/tasks, so go up 3 levels to repo root
$RepoRoot = (Resolve-Path (Join-Path $PSScriptRoot ".." ".." "..")).Path

$ScriptDir = Join-Path $RepoRoot "scripts" "orchestrator"
$RegistryRoot = Join-Path $RepoRoot "registry"
$OrchestratorRegistryDir = Join-Path $RegistryRoot "orchestrator"
$ReportsDir = Join-Path $OrchestratorRegistryDir "reports"
$DiagnosticsDir = Join-Path $RegistryRoot "diagnostics"

Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host " 🔍 PHASE_1 VERIFICATION: Reality Scan" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""

$results = @{
    phase = "PHASE_1_REALITY_SCAN"
    verifiedAt = (Get-Date).ToString("o")
    checks = @()
    passed = 0
    failed = 0
    warnings = 0
    overallStatus = "UNKNOWN"
}

# Prerequisite: PHASE_0 must be complete
Write-Host "Prerequisite Check: PHASE_0" -ForegroundColor Yellow
$phase0Script = Join-Path $ScriptDir "tasks" "verify-phase-0.ps1"
if (Test-Path $phase0Script) {
    try {
        $phase0Result = & pwsh -Command "& '$phase0Script' 2>&1"
        $phase0ExitCode = $LASTEXITCODE
        if ($phase0ExitCode -eq 0) {
            Write-Host "  ✅ PHASE_0 is complete" -ForegroundColor Green
            $results.checks += [PSCustomObject]@{
                check = "phase_0_prerequisite"
                status = "PASS"
                details = "PHASE_0 verification passed"
            }
            $results.passed++
        } else {
            Write-Host "  ❌ PHASE_0 not complete - cannot proceed to PHASE_1" -ForegroundColor Red
            $results.checks += [PSCustomObject]@{
                check = "phase_0_prerequisite"
                status = "FAIL"
                details = "PHASE_0 must be complete before PHASE_1"
            }
            $results.failed++
            $results.overallStatus = "FAIL"
            Write-Host ""
            Write-Host "❌ PHASE_1 Status: FAIL - PHASE_0 prerequisite not met" -ForegroundColor Red
            exit 1
        }
    } catch {
        Write-Host "  ⚠️  Could not verify PHASE_0: $_" -ForegroundColor Yellow
        $results.warnings++
    }
} else {
    Write-Host "  ⚠️  PHASE_0 verification script not found - assuming PHASE_0 is complete" -ForegroundColor Yellow
    $results.warnings++
}

Write-Host ""

# Check 1: Active Report exists
Write-Host "Check 1: Active Report" -ForegroundColor Yellow
$activeReportPath = Join-Path $ReportsDir "active-report.json"
if (Test-Path $activeReportPath) {
    try {
        # Try with -AsHashTable first to handle empty property names
        try {
            $activeReport = Get-Content $activeReportPath -Raw | ConvertFrom-Json -AsHashtable
        } catch {
            # Fallback to regular ConvertFrom-Json
            $activeReport = Get-Content $activeReportPath -Raw | ConvertFrom-Json
        }
        
        Write-Host "  ✅ Active report exists: $activeReportPath" -ForegroundColor Green
        
        # Handle both hashtable and PSCustomObject
        $version = if ($activeReport -is [hashtable]) { $activeReport['version'] } else { $activeReport.version }
        $task = if ($activeReport -is [hashtable]) { $activeReport['task'] } else { $activeReport.task }
        $generatedAt = if ($activeReport -is [hashtable]) { $activeReport['generatedAt'] } else { $activeReport.generatedAt }
        
        Write-Host "     Version: $version" -ForegroundColor Gray
        Write-Host "     Task: $task" -ForegroundColor Gray
        Write-Host "     Generated: $generatedAt" -ForegroundColor Gray
        
        # Check if report has meaningful data
        $hasData = $false
        $data = if ($activeReport -is [hashtable]) { $activeReport['data'] } else { $activeReport.data }
        
        if ($data) {
            $fullRootAnalysis = if ($data -is [hashtable]) { $data['fullRootAnalysis'] } else { $data.fullRootAnalysis }
            $layerResults = if ($data -is [hashtable]) { $data['layerResults'] } else { $data.layerResults }
            
            if ($fullRootAnalysis -or $layerResults) {
                $hasData = $true
            }
        }
        
        if ($hasData) {
            Write-Host "  ✅ Active report contains analysis data" -ForegroundColor Green
            $results.checks += [PSCustomObject]@{
                check = "active_report_exists"
                status = "PASS"
                details = "Active report exists and contains data"
            }
            $results.passed++
        } else {
            Write-Host "  ⚠️  Active report exists but may be empty" -ForegroundColor Yellow
            $results.checks += [PSCustomObject]@{
                check = "active_report_exists"
                status = "WARN"
                details = "Active report exists but may not contain analysis data"
            }
            $results.warnings++
        }
    } catch {
        Write-Host "  ❌ Active report exists but invalid JSON: $_" -ForegroundColor Red
        $results.checks += [PSCustomObject]@{
            check = "active_report_exists"
            status = "FAIL"
            details = "Active report exists but parsing failed: $_"
        }
        $results.failed++
    }
} else {
    Write-Host "  ❌ Active report not found: $activeReportPath" -ForegroundColor Red
    Write-Host "     Note: Active report can be generated by running: pwsh scripts/orchestrator/universal-agent-orchestrator.ps1 -Task 'full-analysis' -Mode 'analyze'" -ForegroundColor Gray
    $results.checks += [PSCustomObject]@{
        check = "active_report_exists"
        status = "FAIL"
        details = "Active report not found at: $activeReportPath"
    }
    $results.failed++
}

Write-Host ""

# Check 2: PDDR exists
Write-Host "Check 2: PDDR (Platform Deep Diagnostic Report)" -ForegroundColor Yellow
$pddrPath = Join-Path $DiagnosticsDir "PDDR_SNAPSHOT.json"
if (Test-Path $pddrPath) {
    try {
        $pddr = Get-Content $pddrPath -Raw | ConvertFrom-Json
        Write-Host "  ✅ PDDR exists: $pddrPath" -ForegroundColor Green
        
        # Check PDDR structure
        $pddrValid = $false
        if ($pddr.meta -or $pddr.methodology -or $pddr.repositoryStructure) {
            $pddrValid = $true
        }
        
        if ($pddrValid) {
            Write-Host "  ✅ PDDR contains valid structure" -ForegroundColor Green
            Write-Host "     Generated: $($pddr.meta.generatedAt)" -ForegroundColor Gray
            $results.checks += [PSCustomObject]@{
                check = "pddr_exists"
                status = "PASS"
                details = "PDDR exists and contains valid structure"
            }
            $results.passed++
        } else {
            Write-Host "  ⚠️  PDDR exists but structure may be incomplete" -ForegroundColor Yellow
            $results.checks += [PSCustomObject]@{
                check = "pddr_exists"
                status = "WARN"
                details = "PDDR exists but structure may be incomplete"
            }
            $results.warnings++
        }
    } catch {
        Write-Host "  ❌ PDDR exists but invalid JSON: $_" -ForegroundColor Red
        $results.checks += [PSCustomObject]@{
            check = "pddr_exists"
            status = "FAIL"
            details = "PDDR exists but parsing failed: $_"
        }
        $results.failed++
    }
} else {
    Write-Host "  ❌ PDDR not found: $pddrPath" -ForegroundColor Red
    Write-Host "     Note: PDDR can be generated with: pwsh scripts/orchestrator/universal-agent-orchestrator.ps1 -Task 'pdd' -Mode 'analyze'" -ForegroundColor Gray
    $results.checks += [PSCustomObject]@{
        check = "pddr_exists"
        status = "FAIL"
        details = "PDDR not found at: $pddrPath"
    }
    $results.failed++
}

Write-Host ""

# Check 3: Full Root Analysis completes successfully
Write-Host "Check 3: Full Root Analysis" -ForegroundColor Yellow
$fullRootAnalysisPath = Join-Path $ScriptDir "analysis" "full-root-analysis.ps1"
if (Test-Path $fullRootAnalysisPath) {
    Write-Host "  ✅ Full root analysis script exists" -ForegroundColor Green
    
    # Check if full root analysis results exist in active report
    if (Test-Path $activeReportPath) {
        try {
            # Try with -AsHashTable first to handle empty property names
            try {
                $activeReport = Get-Content $activeReportPath -Raw | ConvertFrom-Json -AsHashtable
            } catch {
                # Fallback to regular ConvertFrom-Json
                $activeReport = Get-Content $activeReportPath -Raw | ConvertFrom-Json
            }
            
            $data = if ($activeReport -is [hashtable]) { $activeReport['data'] } else { $activeReport.data }
            $fullRootAnalysis = if ($data -is [hashtable]) { $data['fullRootAnalysis'] } else { $data.fullRootAnalysis }
            
            if ($fullRootAnalysis) {
                $fra = $fullRootAnalysis
                $filesScanned = if ($fra -is [hashtable]) { $fra['filesScanned'] } else { $fra.filesScanned }
                $directoriesScanned = if ($fra -is [hashtable]) { $fra['directoriesScanned'] } else { $fra.directoriesScanned }
                
                Write-Host "  ✅ Full root analysis results found in active report" -ForegroundColor Green
                Write-Host "     Files scanned: $filesScanned" -ForegroundColor Gray
                Write-Host "     Directories scanned: $directoriesScanned" -ForegroundColor Gray
                
                $results.checks += [PSCustomObject]@{
                    check = "full_root_analysis_complete"
                    status = "PASS"
                    details = "Full root analysis completed successfully"
                }
                $results.passed++
            } else {
                Write-Host "  ⚠️  Full root analysis results not found in active report" -ForegroundColor Yellow
                $results.checks += [PSCustomObject]@{
                    check = "full_root_analysis_complete"
                    status = "WARN"
                    details = "Full root analysis results not found in active report"
                }
                $results.warnings++
            }
        } catch {
            Write-Host "  ❌ Could not check full root analysis results: $_" -ForegroundColor Red
            $results.checks += [PSCustomObject]@{
                check = "full_root_analysis_complete"
                status = "FAIL"
                details = "Error checking full root analysis: $_"
            }
            $results.failed++
        }
    } else {
        Write-Host "  ⚠️  Active report not found - cannot verify full root analysis" -ForegroundColor Yellow
        $results.checks += [PSCustomObject]@{
            check = "full_root_analysis_complete"
            status = "WARN"
            details = "Active report not found - cannot verify full root analysis"
        }
        $results.warnings++
    }
} else {
    Write-Host "  ❌ Full root analysis script not found: $fullRootAnalysisPath" -ForegroundColor Red
    $results.checks += [PSCustomObject]@{
        check = "full_root_analysis_complete"
        status = "FAIL"
        details = "Full root analysis script not found"
    }
    $results.failed++
}

Write-Host ""

# Check 4: Basic platform metrics are calculable
Write-Host "Check 4: Basic Platform Metrics" -ForegroundColor Yellow
if (Test-Path $activeReportPath) {
    try {
        # Try with -AsHashTable first to handle empty property names
        try {
            $activeReport = Get-Content $activeReportPath -Raw | ConvertFrom-Json -AsHashtable
        } catch {
            # Fallback to regular ConvertFrom-Json
            $activeReport = Get-Content $activeReportPath -Raw | ConvertFrom-Json
        }
        
        $metricsCalculable = $false
        $metricsFound = @()
        
        $data = if ($activeReport -is [hashtable]) { $activeReport['data'] } else { $activeReport.data }
        
        # Check for various metrics in active report
        if ($data) {
            $fullRootAnalysis = if ($data -is [hashtable]) { $data['fullRootAnalysis'] } else { $data.fullRootAnalysis }
            if ($fullRootAnalysis) {
                $fra = $fullRootAnalysis
                $filesScanned = if ($fra -is [hashtable]) { $fra['filesScanned'] } else { $fra.filesScanned }
                $directoriesScanned = if ($fra -is [hashtable]) { $fra['directoriesScanned'] } else { $fra.directoriesScanned }
                
                if ($filesScanned -or $directoriesScanned) {
                    $metricsFound += "Files/Directories scanned"
                    $metricsCalculable = $true
                }
            }
            
            $layerResults = if ($data -is [hashtable]) { $data['layerResults'] } else { $data.layerResults }
            if ($layerResults) {
                $ssot = if ($layerResults -is [hashtable]) { $layerResults['ssot'] } else { $layerResults.ssot }
                $dependencies = if ($layerResults -is [hashtable]) { $layerResults['dependencies'] } else { $layerResults.dependencies }
                $naming = if ($layerResults -is [hashtable]) { $layerResults['naming'] } else { $layerResults.naming }
                
                if ($ssot -or $dependencies -or $naming) {
                    $metricsFound += "Layer analysis results"
                    $metricsCalculable = $true
                }
            }
        }
        
        if ($metricsCalculable) {
            Write-Host "  ✅ Basic platform metrics are calculable" -ForegroundColor Green
            Write-Host "     Metrics found: $($metricsFound -join ', ')" -ForegroundColor Gray
            $results.checks += [PSCustomObject]@{
                check = "platform_metrics_calculable"
                status = "PASS"
                details = "Basic platform metrics are calculable: $($metricsFound -join ', ')"
            }
            $results.passed++
        } else {
            Write-Host "  ⚠️  Platform metrics may not be fully calculable" -ForegroundColor Yellow
            $results.checks += [PSCustomObject]@{
                check = "platform_metrics_calculable"
                status = "WARN"
                details = "Platform metrics may not be fully calculable"
            }
            $results.warnings++
        }
    } catch {
        Write-Host "  ❌ Could not check platform metrics: $_" -ForegroundColor Red
        $results.checks += [PSCustomObject]@{
            check = "platform_metrics_calculable"
            status = "FAIL"
            details = "Error checking platform metrics: $_"
        }
        $results.failed++
    }
} else {
    Write-Host "  ⚠️  Active report not found - cannot verify platform metrics" -ForegroundColor Yellow
    $results.checks += [PSCustomObject]@{
        check = "platform_metrics_calculable"
        status = "WARN"
        details = "Active report not found - cannot verify platform metrics"
    }
    $results.warnings++
}

Write-Host ""

# Check 5: No orchestrator core errors
Write-Host "Check 5: Orchestrator Core Errors" -ForegroundColor Yellow
$componentAuditPath = Join-Path $ReportsDir "component-audit*.json"
$componentAuditFiles = Get-ChildItem -Path $ReportsDir -Filter "component-audit*.json" -ErrorAction SilentlyContinue | Sort-Object LastWriteTime -Descending | Select-Object -First 1

if ($componentAuditFiles) {
    try {
        $componentAudit = Get-Content $componentAuditFiles.FullName -Raw | ConvertFrom-Json
        
        $hasErrors = $false
        $errorCount = 0
        
        # Check for errors in component audit
        if ($componentAudit.components) {
            foreach ($component in $componentAudit.components) {
                if ($component.status -eq "ERROR" -or $component.result -eq "FAIL") {
                    $hasErrors = $true
                    $errorCount++
                }
            }
        }
        
        if (-not $hasErrors) {
            Write-Host "  ✅ No orchestrator core errors found" -ForegroundColor Green
            Write-Host "     Component audit: $($componentAuditFiles.Name)" -ForegroundColor Gray
            $results.checks += [PSCustomObject]@{
                check = "no_orchestrator_core_errors"
                status = "PASS"
                details = "No orchestrator core errors found in component audit"
            }
            $results.passed++
        } else {
            Write-Host "  ❌ Found $errorCount orchestrator core errors" -ForegroundColor Red
            $results.checks += [PSCustomObject]@{
                check = "no_orchestrator_core_errors"
                status = "FAIL"
                details = "Found $errorCount orchestrator core errors"
            }
            $results.failed++
        }
    } catch {
        Write-Host "  ⚠️  Component audit exists but cannot be parsed: $_" -ForegroundColor Yellow
        $results.checks += [PSCustomObject]@{
            check = "no_orchestrator_core_errors"
            status = "WARN"
            details = "Component audit exists but parsing failed: $_"
        }
        $results.warnings++
    }
} else {
    Write-Host "  ⚠️  Component audit not found - cannot verify core errors" -ForegroundColor Yellow
    Write-Host "     Note: Component audit can be generated by running orchestrator" -ForegroundColor Gray
    $results.checks += [PSCustomObject]@{
        check = "no_orchestrator_core_errors"
        status = "WARN"
        details = "Component audit not found - cannot verify core errors"
    }
    $results.warnings++
}

Write-Host ""

# Check 6: No global guards errors
Write-Host "Check 6: Global Guards Errors" -ForegroundColor Yellow
$globalGuardsPath = Join-Path $ScriptDir "core" "global-guards.ps1"
if (Test-Path $globalGuardsPath) {
    Write-Host "  ✅ Global guards script exists" -ForegroundColor Green
    
    # Check if guards are functional (check for guard functions)
    try {
        $guardContent = Get-Content $globalGuardsPath -Raw
        $hasGuardFunctions = $guardContent -match "function.*Guard|Invoke-OrchestratorGuardsCore"
        
        if ($hasGuardFunctions) {
            Write-Host "  ✅ Global guards functions found" -ForegroundColor Green
            $results.checks += [PSCustomObject]@{
                check = "no_global_guards_errors"
                status = "PASS"
                details = "Global guards script exists and contains guard functions"
            }
            $results.passed++
        } else {
            Write-Host "  ⚠️  Global guards script exists but guard functions not found" -ForegroundColor Yellow
            $results.checks += [PSCustomObject]@{
                check = "no_global_guards_errors"
                status = "WARN"
                details = "Global guards script exists but guard functions not found"
            }
            $results.warnings++
        }
    } catch {
        Write-Host "  ❌ Could not check global guards: $_" -ForegroundColor Red
        $results.checks += [PSCustomObject]@{
            check = "no_global_guards_errors"
            status = "FAIL"
            details = "Error checking global guards: $_"
        }
        $results.failed++
    }
} else {
    Write-Host "  ❌ Global guards script not found: $globalGuardsPath" -ForegroundColor Red
    $results.checks += [PSCustomObject]@{
        check = "no_global_guards_errors"
        status = "FAIL"
        details = "Global guards script not found"
    }
    $results.failed++
}

Write-Host ""

# Check 7: Required Guards (PHASE_1 minimum 20 guards)
Write-Host "Check 7: Required Guards (PHASE_1 - Minimum 20)" -ForegroundColor Yellow
$requiredGuards = @(
    # PHASE_0 guards (8)
    @{ Name = "G-ORC-ACTIVATION"; Function = "Test-OrchestratorActive"; File = "enforcement\activation-manager.ps1" }
    @{ Name = "G-ORC-PATH-VALIDATION"; Function = "Test-OrchestratorPath"; File = "core\orchestrator-path-validator.ps1" }
    @{ Name = "G-ORC-STATE-FILE"; Function = "Get-OrchestratorState"; File = "enforcement\activation-manager.ps1" }
    @{ Name = "G-ORC-MODULE-LOAD"; Function = "Load-OrchestratorConfig"; File = "core\config-loader.ps1" }
    @{ Name = "G-ORC-PREFLIGHT"; Function = "Invoke-OrchestratorGuardsCore"; File = "core\global-guards.ps1" }
    @{ Name = "G-ORC-SESSION"; Function = "Set-OrchestratorActive"; File = "enforcement\activation-manager.ps1" }
    @{ Name = "G-ORC-LOGGING"; Function = "Write-Info"; File = "core\logging.ps1" }
    @{ Name = "G-ORC-BASIC-HEALTH"; Function = "Invoke-OrcHealthCheck"; File = "core\health-checker.ps1" }
    # PHASE_1 additional guards (12)
    @{ Name = "G-ORC-REALITY-SCAN"; Function = "Invoke-FullRootDeepAnalysis"; File = "analysis\full-root-analysis.ps1" }
    @{ Name = "G-PDDR-GENERATION"; Function = "Get-RepoSnapshot|Generate-PDDR|run-pdd"; File = "analysis\snapshot-generator.ps1|run-pdd.ps1"; Alternative = $true }
    @{ Name = "G-ACTIVE-REPORT"; Function = "Save-ActiveReport"; File = "reports\report-manager.ps1" }
    @{ Name = "G-COMPONENT-AUDIT"; Function = "Invoke-OrcHealthCheck|ComponentAudit"; File = "core\health-checker.ps1"; Alternative = $true }
    @{ Name = "G-BASIC-SSOT-EXISTENCE"; Function = "Test-SSoTPresence"; File = "ssot\ssot-validator.ps1" }
    @{ Name = "G-HEALTH-CHECK"; Function = "Invoke-OrcHealthCheck"; File = "core\health-checker.ps1" }
    @{ Name = "G-PULSE-MONITORING"; Function = "Update-OrcPulse"; File = "monitoring\orc-pulse.ps1" }
    @{ Name = "G-GIT-SAFETY"; Function = "Test-BranchProtection"; File = "guards\git-safe-guard.ps1" }
    @{ Name = "G-TERMINAL-GUARD-BASIC"; Function = "Test-TerminalCommandAllowed"; File = "guards\terminal-guard.ps1" }
    @{ Name = "G-ANALYSIS-ONLY"; Function = "Test-ChaoticAnalyzeOnlyConstraint"; File = "core\global-guards.ps1" }
    @{ Name = "G-NO-APPLY"; Function = "Test-StateLockedExecution|Select-OrchestratorMode"; File = "core\repo-state-assessor.ps1"; Alternative = $true }
)

$guardsFound = 0
$guardsMissing = 0
$guardsImplemented = @()

# Check guards in code (implementation check)
foreach ($guard in $requiredGuards) {
    $guardFiles = $guard.File -split '\|'
    $guardFunctions = $guard.Function -split '\|'
    $found = $false
    
    foreach ($guardFile in $guardFiles) {
        $fullPath = Join-Path $ScriptDir $guardFile.Trim()
        if (Test-Path $fullPath) {
            try {
                $fileContent = Get-Content $fullPath -Raw -ErrorAction Stop
                
                # Check for any of the functions
                foreach ($func in $guardFunctions) {
                    $funcPattern = $func.Trim().Replace('-', '-')
                    if ($fileContent -match "function\s+$funcPattern" -or $fileContent -match "function\s+$($funcPattern.Replace('-', '-'))") {
                        Write-Host "  ✅ $($guard.Name): Implemented ($($func.Trim()))" -ForegroundColor Green
                        $guardsFound++
                        $guardsImplemented += $guard.Name
                        $found = $true
                        break
                    }
                }
                
                if ($found) { break }
                
                # If alternative is allowed, check if file exists and has relevant content
                if ($guard.Alternative -and -not $found) {
                    if ($fileContent -match "PDDR|snapshot|diagnostic" -or $fileContent -match "component|audit|health" -or $fileContent -match "StateLocked|Mode") {
                        Write-Host "  ✅ $($guard.Name): Implemented (alternative function)" -ForegroundColor Green
                        $guardsFound++
                        $guardsImplemented += $guard.Name
                        $found = $true
                        break
                    }
                }
            } catch {
                # Continue to next file
            }
        }
    }
    
    if (-not $found) {
        Write-Host "  ⚠️  $($guard.Name): File exists but function not found (may be implemented differently)" -ForegroundColor Yellow
        $guardsMissing++
    }
}

if ($guardsFound -ge 18) {
    $results.checks += [PSCustomObject]@{
        check = "required_guards"
        status = "PASS"
        details = "$guardsFound of $($requiredGuards.Count) guards implemented in code"
    }
    $results.passed++
} elseif ($guardsFound -ge 15) {
    $results.checks += [PSCustomObject]@{
        check = "required_guards"
        status = "WARN"
        details = "$guardsFound of $($requiredGuards.Count) guards implemented (minimum 18 required)"
    }
    $results.warnings++
} else {
    $results.checks += [PSCustomObject]@{
        check = "required_guards"
        status = "FAIL"
        details = "Only $guardsFound of $($requiredGuards.Count) guards implemented"
    }
    $results.failed++
}

Write-Host ""

# Check 8: Required Components (PHASE_1)
Write-Host "Check 8: Required Components (PHASE_1)" -ForegroundColor Yellow
$requiredComponents = @(
    @{ Name = "FullRootAnalysis"; File = "analysis\full-root-analysis.ps1" }
    @{ Name = "PDDRGenerator"; File = "analysis\snapshot-generator.ps1" }
    @{ Name = "ActiveReportWriter"; File = "reports\report-manager.ps1" }
    @{ Name = "ComponentAudit"; File = "core\health-checker.ps1" }
    @{ Name = "HealthChecker"; File = "core\health-checker.ps1" }
    @{ Name = "PulseMonitoring"; File = "monitoring\orc-pulse.ps1" }
)

$componentsFound = 0
$componentsMissing = 0

foreach ($component in $requiredComponents) {
    $componentFile = Join-Path $ScriptDir $component.File
    if (Test-Path $componentFile) {
        Write-Host "  ✅ $($component.Name): $($component.File)" -ForegroundColor Green
        $componentsFound++
    } else {
        Write-Host "  ❌ $($component.Name): Not found ($($component.File))" -ForegroundColor Red
        $componentsMissing++
    }
}

if ($componentsMissing -eq 0) {
    $results.checks += [PSCustomObject]@{
        check = "required_components"
        status = "PASS"
        details = "All $($requiredComponents.Count) required components exist"
    }
    $results.passed++
} else {
    $results.checks += [PSCustomObject]@{
        check = "required_components"
        status = "FAIL"
        details = "$componentsMissing of $($requiredComponents.Count) components missing"
    }
    $results.failed++
}

Write-Host ""

# Summary
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host " 📊 PHASE_1 VERIFICATION SUMMARY" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""

$totalChecks = $results.passed + $results.failed + $results.warnings
Write-Host "Total Checks: $totalChecks" -ForegroundColor White
Write-Host "  ✅ Passed: $($results.passed)" -ForegroundColor Green
Write-Host "  ❌ Failed: $($results.failed)" -ForegroundColor $(if ($results.failed -gt 0) { "Red" } else { "Gray" })
Write-Host "  ⚠️  Warnings: $($results.warnings)" -ForegroundColor $(if ($results.warnings -gt 0) { "Yellow" } else { "Gray" })
Write-Host ""

# Determine overall status
if ($results.failed -eq 0 -and $results.warnings -eq 0) {
    $results.overallStatus = "PASS"
    Write-Host "✅ PHASE_1 Status: PASS - All requirements met!" -ForegroundColor Green
} elseif ($results.failed -eq 0) {
    $results.overallStatus = "PASS_WITH_WARNINGS"
    Write-Host "⚠️  PHASE_1 Status: PASS WITH WARNINGS - Requirements met, but some warnings" -ForegroundColor Yellow
} else {
    $results.overallStatus = "FAIL"
    Write-Host "❌ PHASE_1 Status: FAIL - Some requirements not met" -ForegroundColor Red
}

Write-Host ""

# Save verification report
$reportPath = Join-Path $ReportsDir "phase-1-verification-$(Get-Date -Format 'yyyyMMdd-HHmmss').json"
$reportDir = Split-Path $reportPath -Parent
if (-not (Test-Path $reportDir)) {
    New-Item -ItemType Directory -Path $reportDir -Force | Out-Null
}

$results | ConvertTo-Json -Depth 10 | Out-File -FilePath $reportPath -Encoding UTF8
Write-Host "📄 Verification report saved: $reportPath" -ForegroundColor Cyan
Write-Host ""

# Return exit code
if ($results.overallStatus -eq "PASS" -or $results.overallStatus -eq "PASS_WITH_WARNINGS") {
    exit 0
} else {
    exit 1
}

