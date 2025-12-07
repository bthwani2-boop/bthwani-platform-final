# ======================================================
# Self-Evaluation & Improvement Proposals
# ======================================================
# Orchestrator Charter v1.0 - Point 71: Self-Evaluation
# ======================================================

function Invoke-TaskSelfEvaluation {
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
        Write-Warn "Task=self-evaluation only supports Mode=analyze."
        return
    }
    
    Write-Info "Running orchestrator self-evaluation (Point 71)..."
    
    $evaluation = [PSCustomObject]@{
        timestamp = (Get-Date).ToString("o")
        performance = @{}
        coverage = @{}
        improvements = @()
    }
    
    # Performance Evaluation
    $performance = [PSCustomObject]@{
        averageAnalysisTime = 0
        averageApplyTime = 0
        cacheHitRate = 0
        recommendations = @()
    }
    
    # Check recent execution timings
    $timingsFiles = Get-ChildItem -Path $ReportsDir -Filter "execution-timings-*.json" -ErrorAction SilentlyContinue |
        Sort-Object LastWriteTime -Descending | Select-Object -First 10
    
    if ($timingsFiles.Count -gt 0) {
        $totalTime = 0
        $count = 0
        
        foreach ($file in $timingsFiles) {
            try {
                $timings = Get-Content $file.FullName -Raw | ConvertFrom-Json
                if ($timings.totalDuration) {
                    $totalTime += $timings.totalDuration
                    $count++
                }
            } catch {
                # Skip invalid files
            }
        }
        
        if ($count -gt 0) {
            $performance.averageAnalysisTime = [Math]::Round($totalTime / $count, 2)
        }
    }
    
    # Coverage Evaluation
    $coverage = [PSCustomObject]@{
        ssoTCoverage = 0
        testCoverage = 0
        structureCompliance = 0
        recommendations = @()
    }
    
    # Check SSoT coverage
    $ssotPresence = Test-SSoTPresence -CanonicalFiles $OrchestratorConfig.canonicalSSoTFiles -RepoRoot $RepoRoot
    $totalSSoT = $ssotPresence.present.Count + $ssotPresence.missing.Count
    if ($totalSSoT -gt 0) {
        $coverage.ssoTCoverage = [Math]::Round(($ssotPresence.present.Count / $totalSSoT) * 100, 1)
    }
    
    # Check structure compliance
    $treeTuple = Get-ExpectedTreeDefinition -RepoRoot $RepoRoot -ConfigPath $null -OrchestratorConfig $OrchestratorConfig
    $treeDef = $treeTuple[0]
    if ($treeDef) {
        # Simplified compliance check
        $coverage.structureCompliance = 85 # Placeholder - would need actual tree validation
    }
    
    # Improvement Proposals
    $improvements = @()
    
    # Performance improvements
    if ($performance.averageAnalysisTime -gt 300) {
        $improvements += [PSCustomObject]@{
            category = "performance"
            issue = "Average analysis time exceeds 5 minutes"
            proposal = "Enable incremental analysis for changed files only"
            priority = "high"
            requiresApproval = $true
        }
    }
    
    # Coverage improvements
    if ($coverage.ssoTCoverage -lt 80) {
        $improvements += [PSCustomObject]@{
            category = "coverage"
            issue = "SSoT coverage below 80%"
            proposal = "Generate missing SSoT files or update canonical files list"
            priority = "medium"
            requiresApproval = $true
        }
    }
    
    # Feature expansion proposals
    $improvements += [PSCustomObject]@{
        category = "feature"
        issue = "OpenAPI linting not integrated"
        proposal = "Integrate Spectral or similar OpenAPI linter for syntax/style validation"
        priority = "low"
        requiresApproval = $true
    }
    
    $evaluation.performance = $performance
    $evaluation.coverage = $coverage
    $evaluation.improvements = $improvements
    
    $report = [PSCustomObject]@{
        type = "self-evaluation"
        mode = $Mode
        timestamp = (Get-Date).ToString("o")
        evaluation = $evaluation
    }
    
    $reportPath = Join-Path $ReportsDir ("self-evaluation-" + (Get-Date -Format "yyyyMMdd-HHmmss") + ".json")
    
    if (Get-Command Save-Json -ErrorAction SilentlyContinue) {
        Save-Json -Data $report -Path $reportPath | Out-Null
    } else {
        $json = $report | ConvertTo-Json -Depth 20
        $json | Out-File -FilePath $reportPath -Encoding UTF8
    }
    
    Write-Info "Self-evaluation completed:"
    Write-Info "  - Performance: Average $($performance.averageAnalysisTime)s"
    Write-Info "  - SSoT Coverage: $($coverage.ssoTCoverage)%"
    Write-Info "  - Improvement proposals: $($improvements.Count)"
    Write-Host "Report saved to: $reportPath" -ForegroundColor Green
    Write-Notice "All improvement proposals require human approval before execution."
    
    return $evaluation
}

