# ======================================================
# Success Metrics Definition & Tracking
# ======================================================
# Orchestrator Charter v1.0 - Point 75: Success Metrics
# ======================================================

function Get-SuccessMetricsDefinition {
    param()
    
    # Point 75: Success Metrics Definition
    $metrics = [PSCustomObject]@{
        version = "1.0"
        definedAt = (Get-Date).ToString("o")
        categories = @{
            safety = @{
                description = "Operations blocked and prevented"
                metrics = @(
                    @{
                        name = "blockedOperations"
                        description = "Number of dangerous operations blocked"
                        target = "> 0"
                        unit = "count"
                    },
                    @{
                        name = "protectedPathViolations"
                        description = "Attempts to modify protected paths"
                        target = "= 0"
                        unit = "count"
                    },
                    @{
                        name = "unauthorizedBypassAttempts"
                        description = "Attempts to bypass orchestrator"
                        target = "= 0"
                        unit = "count"
                    }
                )
            }
            coverage = @{
                description = "SSoT, Traceability, and Test coverage"
                metrics = @(
                    @{
                        name = "ssoTCoverage"
                        description = "Percentage of SSoT files present and fresh"
                        target = ">= 90%"
                        unit = "percentage"
                    },
                    @{
                        name = "operationsDocumented"
                        description = "Percentage of operations documented in OpenAPI"
                        target = ">= 80%"
                        unit = "percentage"
                    },
                    @{
                        name = "screensLinked"
                        description = "Percentage of screens linked to operations"
                        target = ">= 75%"
                        unit = "percentage"
                    },
                    @{
                        name = "testCoverage"
                        description = "Percentage of operations with test scenarios"
                        target = ">= 70%"
                        unit = "percentage"
                    },
                    @{
                        name = "criticalPathTestCoverage"
                        description = "Percentage of critical paths with tests"
                        target = ">= 95%"
                        unit = "percentage"
                    }
                )
            }
            quality = @{
                description = "Code and structure quality"
                metrics = @(
                    @{
                        name = "structureCompliance"
                        description = "Percentage of files compliant with STRUCT_REPO_TREE_TARGET"
                        target = ">= 95%"
                        unit = "percentage"
                    },
                    @{
                        name = "dependencyConflicts"
                        description = "Number of critical dependency conflicts"
                        target = "= 0"
                        unit = "count"
                    },
                    @{
                        name = "designDriftViolations"
                        description = "Number of design drift violations"
                        target = "<= 10"
                        unit = "count"
                    },
                    @{
                        name = "orphanFiles"
                        description = "Number of orphan files detected"
                        target = "<= 20"
                        unit = "count"
                    }
                )
            }
            performance = @{
                description = "Orchestrator performance metrics"
                metrics = @(
                    @{
                        name = "averageAnalysisTime"
                        description = "Average time for full analysis (seconds)"
                        target = "<= 300"
                        unit = "seconds"
                    },
                    @{
                        name = "averageApplyTime"
                        description = "Average time for apply operations (seconds)"
                        target = "<= 120"
                        unit = "seconds"
                    },
                    @{
                        name = "cacheHitRate"
                        description = "Percentage of cache hits"
                        target = ">= 60%"
                        unit = "percentage"
                    }
                )
            }
            reliability = @{
                description = "System reliability and error reduction"
                metrics = @(
                    @{
                        name = "humanErrorsPrevented"
                        description = "Number of human errors prevented by orchestrator"
                        target = "> 0"
                        unit = "count"
                    },
                    @{
                        name = "structuralErrors"
                        description = "Number of structural errors detected and prevented"
                        target = "> 0"
                        unit = "count"
                    },
                    @{
                        name = "driftDetections"
                        description = "Number of drift detections that prevented issues"
                        target = "> 0"
                        unit = "count"
                    },
                    @{
                        name = "safeFailures"
                        description = "Number of safe failures (no damage)"
                        target = "> 0"
                        unit = "count"
                    }
                )
            }
        }
    }
    
    return $metrics
}

function Calculate-SuccessMetrics {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        [Parameter(Mandatory = $true)]
        [psobject]$OrchestratorConfig,
        [Parameter(Mandatory = $false)]
        [int]$DaysBack = 30
    )
    
    Write-Info "Calculating success metrics (Point 75)..."
    
    $metricsDefinition = Get-SuccessMetricsDefinition
    $calculatedMetrics = [PSCustomObject]@{
        timestamp = (Get-Date).ToString("o")
        period = "last $DaysBack days"
        categories = @{}
    }
    
    # Safety Metrics
    $approvalsDir = Join-Path $RepoRoot "registry/orchestrator/approvals"
    $blockedCount = 0
    $protectedViolations = 0
    
    if (Test-Path $approvalsDir) {
        $approvalFiles = Get-ChildItem -Path $approvalsDir -Filter "*.json" -ErrorAction SilentlyContinue |
            Where-Object { $_.LastWriteTime -gt (Get-Date).AddDays(-$DaysBack) }
        
        foreach ($file in $approvalFiles) {
            try {
                $approval = Get-Content $file.FullName -Raw | ConvertFrom-Json
                if ($approval.decision -eq "blocked" -or $approval.decision -eq "rejected") {
                    $blockedCount++
                }
            } catch { }
        }
    }
    
    $calculatedMetrics.categories.safety = [PSCustomObject]@{
        blockedOperations = $blockedCount
        protectedPathViolations = $protectedViolations
        unauthorizedBypassAttempts = 0  # Would be tracked in enforcement layer
    }
    
    # Coverage Metrics
    $ssotPresence = Test-SSoTPresence -CanonicalFiles $OrchestratorConfig.canonicalSSoTFiles -RepoRoot $RepoRoot
    $totalSSoT = $ssotPresence.present.Count + $ssotPresence.missing.Count
    $ssotCoverage = if ($totalSSoT -gt 0) {
        [Math]::Round(($ssotPresence.present.Count / $totalSSoT) * 100, 1)
    } else { 0 }
    
    # Load operations and calculate coverage
    $operationsUniverse = Load-OperationsUniverse -RepoRoot $RepoRoot
    $openAPI = Load-OpenAPI -RepoRoot $RepoRoot
    $traceability = Load-Traceability -RepoRoot $RepoRoot
    
    $opsDocumented = 0
    $totalOps = $operationsUniverse.operations.Count
    foreach ($op in $operationsUniverse.operations) {
        $inOpenAPI = $openAPI.operations | Where-Object { $_.operationId -eq $op.operation_key } | Select-Object -First 1
        if ($inOpenAPI) { $opsDocumented++ }
    }
    $opsDocCoverage = if ($totalOps -gt 0) {
        [Math]::Round(($opsDocumented / $totalOps) * 100, 1)
    } else { 0 }
    
    $totalScreens = ($traceability.entries | Select-Object -ExpandProperty screen_id -Unique).Count
    $screensWithOps = ($traceability.entries | Where-Object { $_.operation_key } | Select-Object -ExpandProperty screen_id -Unique).Count
    $screensLinked = if ($totalScreens -gt 0) {
        [Math]::Round(($screensWithOps / $totalScreens) * 100, 1)
    } else { 0 }
    
    # Test coverage
    $scenarioManifestPath = Join-Path $RepoRoot "contracts/test/SCENARIO_MANIFEST.json"
    $testCoverage = 0
    $criticalTestCoverage = 0
    
    if (Test-Path $scenarioManifestPath) {
        try {
            $scenarioManifest = Get-Content $scenarioManifestPath -Raw | ConvertFrom-Json
            $opsWithTests = ($scenarioManifest.scenarios | Where-Object { $_.scenarios.Count -gt 0 }).Count
            $testCoverage = if ($totalOps -gt 0) {
                [Math]::Round(($opsWithTests / $totalOps) * 100, 1)
            } else { 0 }
        } catch { }
    }
    
    $calculatedMetrics.categories.coverage = [PSCustomObject]@{
        ssoTCoverage = $ssotCoverage
        operationsDocumented = $opsDocCoverage
        screensLinked = $screensLinked
        testCoverage = $testCoverage
        criticalPathTestCoverage = $criticalTestCoverage
    }
    
    # Quality Metrics
    $fullRootAnalysis = Invoke-FullRootDeepAnalysis `
        -RepoRoot $RepoRoot `
        -KeyDirs $OrchestratorConfig.keyDirs `
        -TreeDefinition $null `
        -MaxDepth 10 `
        -SkipDirs @("node_modules", "dist", ".nx", "build", ".git", "legacy", "ToBeRemoved")
    
    $totalFiles = $fullRootAnalysis.findings.totalFiles
    $compliantFiles = $fullRootAnalysis.findings.treeCompliance.compliant.Count
    $structureCompliance = if ($totalFiles -gt 0) {
        [Math]::Round(($compliantFiles / $totalFiles) * 100, 1)
    } else { 0 }
    
    $dependencyMap = Scan-AllDependencies -RepoRoot $RepoRoot
    $conflicts = Test-DependencyConflicts -DependencyMap $dependencyMap
    $criticalConflicts = if ($conflicts.hasCriticalConflicts) { 1 } else { 0 }
    
    $calculatedMetrics.categories.quality = [PSCustomObject]@{
        structureCompliance = $structureCompliance
        dependencyConflicts = $criticalConflicts
        designDriftViolations = 0  # Would come from UI consistency report
        orphanFiles = $fullRootAnalysis.findings.drift.extra.Count
    }
    
    # Performance Metrics
    $reportsDir = Join-Path $RepoRoot "registry/orchestrator/reports"
    $timingsFiles = Get-ChildItem -Path $reportsDir -Filter "execution-timings-*.json" -ErrorAction SilentlyContinue |
        Where-Object { $_.LastWriteTime -gt (Get-Date).AddDays(-$DaysBack) } |
        Select-Object -First 20
    
    $analysisTimes = @()
    $applyTimes = @()
    
    foreach ($file in $timingsFiles) {
        try {
            $timings = Get-Content $file.FullName -Raw | ConvertFrom-Json
            foreach ($task in $timings.tasks) {
                if ($task.task -match "analysis|full-root") {
                    $analysisTimes += $task.durationSeconds
                }
                if ($task.task -match "apply") {
                    $applyTimes += $task.durationSeconds
                }
            }
        } catch { }
    }
    
    $avgAnalysisTime = if ($analysisTimes.Count -gt 0) {
        [Math]::Round(($analysisTimes | Measure-Object -Average).Average, 2)
    } else { 0 }
    
    $avgApplyTime = if ($applyTimes.Count -gt 0) {
        [Math]::Round(($applyTimes | Measure-Object -Average).Average, 2)
    } else { 0 }
    
    $calculatedMetrics.categories.performance = [PSCustomObject]@{
        averageAnalysisTime = $avgAnalysisTime
        averageApplyTime = $avgApplyTime
        cacheHitRate = 0  # Would be calculated from cache manager
    }
    
    # Reliability Metrics
    $calculatedMetrics.categories.reliability = [PSCustomObject]@{
        humanErrorsPrevented = $blockedCount
        structuralErrors = $fullRootAnalysis.findings.treeCompliance.nonCompliant.Count
        driftDetections = 0  # Would be tracked from drift checks
        safeFailures = 0  # Would be tracked from safe failure invocations
    }
    
    # Compare with targets
    $evaluation = [PSCustomObject]@{
        timestamp = (Get-Date).ToString("o")
        metrics = $calculatedMetrics
        targets = $metricsDefinition
        evaluation = @{}
    }
    
    # Evaluate each metric against targets
    foreach ($categoryName in $metricsDefinition.categories.PSObject.Properties.Name) {
        $category = $metricsDefinition.categories.$categoryName
        $calculated = $calculatedMetrics.categories.$categoryName
        
        $evaluation.evaluation[$categoryName] = @()
        
        foreach ($metricDef in $category.metrics) {
            $metricName = $metricDef.name
            $target = $metricDef.target
            $actual = $calculated.$metricName
            
            $meetsTarget = $false
            if ($target -match "^>=") {
                $targetValue = [double]($target -replace ">=\s*", "" -replace "%", "")
                $actualValue = if ($metricDef.unit -eq "percentage") { $actual } else { $actual }
                $meetsTarget = $actualValue -ge $targetValue
            } elseif ($target -match "^<=") {
                $targetValue = [double]($target -replace "<=\s*", "" -replace "%", "")
                $actualValue = if ($metricDef.unit -eq "percentage") { $actual } else { $actual }
                $meetsTarget = $actualValue -le $targetValue
            } elseif ($target -match "^=") {
                $targetValue = [double]($target -replace "=\s*", "" -replace "%", "")
                $actualValue = if ($metricDef.unit -eq "percentage") { $actual } else { $actual }
                $meetsTarget = $actualValue -eq $targetValue
            } elseif ($target -match "^>") {
                $targetValue = [double]($target -replace ">\s*", "" -replace "%", "")
                $actualValue = if ($metricDef.unit -eq "percentage") { $actual } else { $actual }
                $meetsTarget = $actualValue -gt $targetValue
            }
            
            $evaluation.evaluation[$categoryName] += [PSCustomObject]@{
                metric = $metricName
                actual = $actual
                target = $target
                unit = $metricDef.unit
                meetsTarget = $meetsTarget
                description = $metricDef.description
            }
        }
    }
    
    return $evaluation
}

function Invoke-TaskSuccessMetrics {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        [Parameter(Mandatory = $true)]
        [string]$Mode,
        [Parameter(Mandatory = $true)]
        [string]$ReportsDir,
        [Parameter(Mandatory = $true)]
        [psobject]$OrchestratorConfig
    )
    
    if ($Mode -eq "apply") {
        Write-Warn "Task=success-metrics only supports Mode=analyze."
        return
    }
    
    Write-Info "Calculating success metrics (Point 75)..."
    
    $evaluation = Calculate-SuccessMetrics -RepoRoot $RepoRoot -OrchestratorConfig $OrchestratorConfig -DaysBack 30
    
    $report = [PSCustomObject]@{
        type = "success-metrics"
        mode = $Mode
        timestamp = (Get-Date).ToString("o")
        evaluation = $evaluation
    }
    
    $reportPath = Join-Path $ReportsDir ("success-metrics-" + (Get-Date -Format "yyyyMMdd-HHmmss") + ".json")
    
    if (Get-Command Save-Json -ErrorAction SilentlyContinue) {
        Save-Json -Data $report -Path $reportPath | Out-Null
    } else {
        $json = $report | ConvertTo-Json -Depth 20
        $json | Out-File -FilePath $reportPath -Encoding UTF8
    }
    
    # Print summary
    Write-Host "`n=== SUCCESS METRICS SUMMARY ===" -ForegroundColor Cyan
    foreach ($categoryName in $evaluation.evaluation.PSObject.Properties.Name) {
        $categoryEval = $evaluation.evaluation.$categoryName
        Write-Host "`n$categoryName" -ForegroundColor Yellow
        foreach ($metric in $categoryEval) {
            $status = if ($metric.meetsTarget) { "✅" } else { "⚠️" }
            Write-Host "  $status $($metric.metric): $($metric.actual) $($metric.unit) (target: $($metric.target))" -ForegroundColor $(if ($metric.meetsTarget) { "Green" } else { "Yellow" })
        }
    }
    Write-Host ""
    
    Write-Info "Success metrics report saved: $reportPath"
    return $evaluation
}

