# ======================================================
# Reverse Operational Analysis
# ======================================================
# تحليل عكسي وتشغيلي وتجريبي شامل لكل عملية ومسار ونقطة
# ======================================================

function Invoke-ReverseOperationalAnalysis {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        
        [Parameter(Mandatory = $false)]
        [string]$ReportsDir
    )
    
    if (-not $ReportsDir) {
        $ReportsDir = Join-Path $RepoRoot "registry" "orchestrator" "reports"
    }
    
    Write-Host "=== Reverse Operational Analysis ===" -ForegroundColor Cyan
    Write-Host "تحليل عكسي وتشغيلي وتجريبي شامل" -ForegroundColor Yellow
    Write-Host ""
    
    # Load complete operation graph
    $graphPath = Join-Path $ReportsDir "complete-operation-graph.json"
    if (-not (Test-Path $graphPath)) {
        Write-Error "Complete operation graph not found. Run build-complete-operation-graph.ps1 first."
        return
    }
    
    $graphData = Get-Content $graphPath -Raw | ConvertFrom-Json
    $operations = $graphData.operations
    
    Write-Host "  Loaded $($operations.Count) operations for analysis" -ForegroundColor Gray
    
    $analysisResults = @{
        timestamp = (Get-Date).ToString("o")
        scenarios = @()
        gaps = @()
        conflicts = @()
        duplicates = @()
        edgeCases = @()
        stakeholders = @{}
        dependencies = @()
        recommendations = @()
    }
    
    # Analyze each operation
    foreach ($op in $operations) {
        $scenario = [PSCustomObject]@{
            operationId = $op.operationId
            serviceCode = $op.serviceCode
            path = $op.path
            method = $op.method
            completeness = $op.completeness
            completenessScore = $op.completenessScore
            completenessStatus = $op.completenessStatus
            missingLinks = $op.missingLinks
            stakeholders = @()
            affectedSurfaces = @()
            dependencies = @()
            edgeCases = @()
            testScenarios = @()
            recommendations = @()
        }
        
        # Identify stakeholders
        if ($op.frontendCalls.Count -gt 0) {
            $surfaces = $op.frontendCalls | Select-Object -ExpandProperty surfaceId -Unique
            $scenario.affectedSurfaces = $surfaces
            
            foreach ($surface in $surfaces) {
                if ($surface -match 'app-') {
                    $scenario.stakeholders += "Mobile User ($surface)"
                } elseif ($surface -eq "webapp") {
                    $scenario.stakeholders += "Web User"
                } elseif ($surface -eq "website") {
                    $scenario.stakeholders += "Public User"
                } elseif ($surface -eq "dashboards") {
                    $scenario.stakeholders += "Admin/Dashboard User"
                }
            }
        }
        
        # Identify dependencies
        if ($op.backendEndpoint) {
            $scenario.dependencies += "Backend: $($op.backendEndpoint.controllerFile)"
        }
        
        if ($op.frontendCalls.Count -gt 0) {
            $scenario.dependencies += "Frontend: $($op.frontendCalls.Count) call(s)"
        }
        
        if ($op.screens.Count -gt 0) {
            $scenario.dependencies += "Screens: $($op.screens.Count) screen(s)"
        }
        
        # Identify edge cases
        if ($op.completenessStatus -eq "missing") {
            $scenario.edgeCases += "Missing links: $($op.missingLinks -join ', ')"
        }
        
        if ($op.completeness.hasBackend -and -not $op.completeness.hasFrontend) {
            $scenario.edgeCases += "Backend endpoint exists but not used by Frontend"
        }
        
        if ($op.completeness.hasFrontend -and -not $op.completeness.hasBackend) {
            $scenario.edgeCases += "Frontend calls exist but no Backend endpoint"
        }
        
        # Generate test scenarios
        $testScenario = [PSCustomObject]@{
            operationId = $op.operationId
            description = "Test $($op.method) $($op.path)"
            stakeholders = $scenario.stakeholders
            affectedSurfaces = $scenario.affectedSurfaces
            testInputs = @{
                path = $op.path
                method = $op.method
                parameters = "To be determined from OpenAPI schema"
            }
            executionSteps = @(
                "1. Send $($op.method) request to $($op.path)",
                "2. Verify response status and data",
                "3. Check all affected surfaces for updates",
                "4. Verify notifications/updates routing"
            )
            expectedResults = @{
                backend = "Endpoint responds with correct status and data"
                frontend = "All affected surfaces receive/display updated data"
                notifications = "Stakeholders receive appropriate notifications"
            }
            edgeCases = $scenario.edgeCases
            acceptanceCriteria = @(
                "Response matches OpenAPI specification",
                "All surfaces updated correctly",
                "No data inconsistencies",
                "Proper error handling"
            )
            rollbackSteps = @(
                "1. Revert code changes",
                "2. Restore database state",
                "3. Clear caches",
                "4. Verify system stability"
            )
        }
        
        $scenario.testScenarios = @($testScenario)
        
        # Generate recommendations
        if ($op.completenessStatus -ne "complete") {
            $recommendation = [PSCustomObject]@{
                operationId = $op.operationId
                issue = "Incomplete operation chain"
                missingLinks = $op.missingLinks
                priority = if ($op.completenessScore -lt 50) { "high" } else { "medium" }
                action = "Fix missing links: $($op.missingLinks -join ', ')"
                owner = "TBD"
                timeline = "TBD"
            }
            $scenario.recommendations += $recommendation
            $analysisResults.recommendations += $recommendation
        }
        
        $analysisResults.scenarios += $scenario
    }
    
    # Identify gaps
    $gaps = $operations | Where-Object { $_.completenessStatus -eq "missing" } | ForEach-Object {
        [PSCustomObject]@{
            operationId = $_.operationId
            serviceCode = $_.serviceCode
            path = $_.path
            method = $_.method
            missingLinks = $_.missingLinks
            impact = "high"
            recommendation = "Implement missing links"
        }
    }
    $analysisResults.gaps = $gaps
    
    # Identify conflicts (from previous mappings)
    # This would be populated from mapping reports
    
    # Identify duplicates
    $duplicates = $operations | Group-Object { "$($_.path):$($_.method)" } | Where-Object { $_.Count -gt 1 } | ForEach-Object {
        [PSCustomObject]@{
            key = $_.Name
            operations = $_.Group
            count = $_.Count
            recommendation = "Consolidate duplicate operations"
        }
    }
    $analysisResults.duplicates = $duplicates
    
    # Generate comprehensive report
    $reportPath = Join-Path $ReportsDir "reverse-operational-analysis.json"
    $analysisResults | ConvertTo-Json -Depth 10 | Out-File $reportPath -Encoding UTF8
    
    Write-Host "`n✅ Reverse operational analysis saved to: $reportPath" -ForegroundColor Green
    
    # Generate actionable plan
    $actionPlan = [PSCustomObject]@{
        timestamp = (Get-Date).ToString("o")
        totalOperations = $operations.Count
        gapsCount = $gaps.Count
        duplicatesCount = $duplicates.Count
        recommendationsCount = $analysisResults.recommendations.Count
        highPriorityGaps = $gaps | Where-Object { $_.impact -eq "high" }
        actionItems = $analysisResults.recommendations | ForEach-Object {
            [PSCustomObject]@{
                operationId = $_.operationId
                issue = $_.issue
                action = $_.action
                priority = $_.priority
                owner = $_.owner
                timeline = $_.timeline
            }
        }
    }
    
    $actionPlanPath = Join-Path $ReportsDir "reverse-operational-action-plan.json"
    $actionPlan | ConvertTo-Json -Depth 10 | Out-File $actionPlanPath -Encoding UTF8
    
    Write-Host "✅ Action plan saved to: $actionPlanPath" -ForegroundColor Green
    
    Write-Host "`n=== Summary ===" -ForegroundColor Cyan
    Write-Host "  Total Operations Analyzed: $($operations.Count)" -ForegroundColor White
    Write-Host "  Gaps Found: $($gaps.Count)" -ForegroundColor Yellow
    Write-Host "  Duplicates Found: $($duplicates.Count)" -ForegroundColor Yellow
    Write-Host "  Recommendations: $($analysisResults.recommendations.Count)" -ForegroundColor White
    
    return $analysisResults
}
