# ======================================================
# Plan Manager - Enhanced with PlanId, Approval Flow, Reverse Communication
# ======================================================
# Orchestrator Charter v1.0 - Formal Plan Management System
# ======================================================

function New-Plan {
    param(
        [Parameter(Mandatory = $true)]
        [psobject]$NormalizedTask,
        
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        
        [Parameter(Mandatory = $true)]
        [string]$SessionId,
        
        [Parameter(Mandatory = $true)]
        [psobject]$AnalysisResults,
        
        [Parameter(Mandatory = $true)]
        [string]$PlansDir,
        
        [Parameter(Mandatory = $false)]
        [psobject]$TaskHierarchy = $null  # Rule X: Hierarchical decomposition
    )
    
    Write-Info "=== Creating New Plan ==="
    
    # Generate unique PlanId
    $timestamp = Get-Date -Format "yyyy-MM-dd-HHmmss"
    $planId = "PLAN-$timestamp-$(New-Guid | ForEach-Object { $_.ToString('N').Substring(0, 4) })"
    
    # Rule X: Use hierarchical structure if available
    $operations = $AnalysisResults.operations ?? @()
    if ($TaskHierarchy -and $TaskHierarchy.mainTasks) {
        Write-Info "Rule X: Using hierarchical task decomposition"
        # Convert hierarchical tasks to operations
        $hierarchicalOperations = @()
        foreach ($mainTask in $TaskHierarchy.mainTasks) {
            $op = [PSCustomObject]@{
                operationId = $mainTask.taskId
                title = $mainTask.title
                phase = $mainTask.phase
                drive = $mainTask.drive
                wave = $mainTask.wave
                segment = $mainTask.segment
                layer = $mainTask.layer
                scope = $mainTask.scope
                goal = $mainTask.goal
                method = $mainTask.method
                actionSteps = $mainTask.actionSteps
                verificationCommand = $mainTask.verificationCommand
                verificationCriteria = $mainTask.verificationCriteria
                enabledByDefault = $true
            }
            $hierarchicalOperations += $op
        }
        $operations = $hierarchicalOperations
    }
    
    # Build plan structure
    $plan = [PSCustomObject]@{
        planId = $planId
        version = "1.0"
        createdAt = (Get-Date).ToString("o")
        sessionId = $SessionId
        status = "pending_approval"
        
        task = [PSCustomObject]@{
            rawInput = $NormalizedTask.rawInput
            nts = $NormalizedTask.nts
            taskType = $NormalizedTask.taskType
            initialScope = $NormalizedTask.initialScope
        }
        
        # Rule X: Add hierarchical structure if available
        hierarchy = if ($TaskHierarchy) {
            [PSCustomObject]@{
                phase = $TaskHierarchy.phase
                drive = $TaskHierarchy.drive
                wave = $TaskHierarchy.wave
                segment = $TaskHierarchy.segment
                totalMainTasks = $TaskHierarchy.mainTasks.Count
                totalActionSteps = $TaskHierarchy.totalActionSteps
            }
        } else { $null }
        
        metrics = [PSCustomObject]@{
            filesScanned = $AnalysisResults.fullRootAnalysis.filesScanned ?? 0
            touchEstimate = $AnalysisResults.touchEstimate ?? 0
            riskLevel = Calculate-PlanRiskLevel -AnalysisResults $AnalysisResults
            runtimeEstimate = Estimate-Runtime -AnalysisResults $AnalysisResults
        }
        
        snapshot = [PSCustomObject]@{
            gitBranch = $AnalysisResults.gitInfo.branch ?? "unknown"
            gitCommit = $AnalysisResults.gitInfo.commit ?? "unknown"
            timestamp = (Get-Date).ToString("o")
        }
        
        operations = $operations
        
        exclusions = [PSCustomObject]@{
            paths = Extract-ExcludedPaths -NormalizedTask $NormalizedTask
            patterns = @("node_modules/**", ".git/**", "dist/**", ".nx/**", "build/**")
        }
        
        approvals = @()
    }
    
    # Save plan
    $planPath = Join-Path $PlansDir "$planId.json"
    if (Get-Command Save-Json -ErrorAction SilentlyContinue) {
        Save-Json -Data $plan -Path $planPath | Out-Null
    } else {
        $json = $plan | ConvertTo-Json -Depth 20
        $json | Out-File -FilePath $planPath -Encoding UTF8
    }
    
    Write-Info "Plan created: $planId"
    Write-Info "Plan saved to: $planPath"
    
    return [PSCustomObject]@{
        plan = $plan
        planPath = $planPath
        planId = $planId
    }
}

function Calculate-PlanRiskLevel {
    param(
        [Parameter(Mandatory = $true)]
        [psobject]$AnalysisResults
    )
    
    $riskScore = 0
    
    # Factor in dependency conflicts
    if ($AnalysisResults.layerResults.dependencies.conflicts.hasCriticalConflicts) {
        $riskScore += 3
    }
    
    # Factor in SSoT issues
    if ($AnalysisResults.layerResults.ssot.integrity.violations -and $AnalysisResults.layerResults.ssot.integrity.violations.Count -gt 0) {
        $riskScore += 2
    }
    
    # Factor in touch estimate
    $touchEst = $AnalysisResults.touchEstimate ?? 0
    if ($touchEst -gt 50) {
        $riskScore += 2
    } elseif ($touchEst -gt 20) {
        $riskScore += 1
    }
    
    if ($riskScore -ge 5) {
        return "high"
    } elseif ($riskScore -ge 2) {
        return "medium"
    } else {
        return "low"
    }
}

function Estimate-Runtime {
    param(
        [Parameter(Mandatory = $true)]
        [psobject]$AnalysisResults
    )
    
    $baseTime = 30
    $filesScanned = $AnalysisResults.fullRootAnalysis.filesScanned ?? 0
    $additionalTime = [Math]::Ceiling($filesScanned / 100) * 5
    
    return "$($baseTime + $additionalTime)s"
}

function Extract-ExcludedPaths {
    param(
        [Parameter(Mandatory = $true)]
        [psobject]$NormalizedTask
    )
    
    $excluded = @()
    
    if ($NormalizedTask.hints.exclusions) {
        $excluded += $NormalizedTask.hints.exclusions
    }
    
    # Always exclude orchestrator if protected
    if ($NormalizedTask.hints.constraints -contains "Do not touch orchestrator/*") {
        $excluded += "scripts/orchestrator/**"
    }
    
    return $excluded
}

function Show-ReverseCommunication {
    param(
        [Parameter(Mandatory = $true)]
        [psobject]$Plan,
        
        [Parameter(Mandatory = $true)]
        [psobject]$NormalizedTask
    )
    
    Write-Host ""
    Write-Host ("=" * 80) -ForegroundColor Cyan
    Write-Host "ORCHESTRATOR ANALYSIS COMPLETE - AWAITING APPROVAL" -ForegroundColor Cyan
    Write-Host ("=" * 80) -ForegroundColor Cyan
    Write-Host ""
    
    # Summary (بالعربي مختصر)
    Write-Host "=== الملخص (Summary) ===" -ForegroundColor Yellow
    $scopeInfo = if ($Plan.task.initialScope.paths.Count -gt 0) {
        "سيتم تحليل $($Plan.task.initialScope.paths.Count) مسار/مسارات"
    } else {
        "سيتم تحليل المشروع بالكامل"
    }
    Write-Host $scopeInfo -ForegroundColor White
    
    $touchInfo = "مع احتمال تعديل حوالي $($Plan.metrics.touchEstimate) ملف"
    Write-Host $touchInfo -ForegroundColor White
    
    $riskInfo = "مستوى المخاطر: $($Plan.metrics.riskLevel)"
    $riskColor = if ($Plan.metrics.riskLevel -eq "high") { "Red" } elseif ($Plan.metrics.riskLevel -eq "medium") { "Yellow" } else { "Green" }
    Write-Host $riskInfo -ForegroundColor $riskColor
    
    if ($Plan.exclusions.paths.Count -gt 0) {
        Write-Host "بدون لمس: $($Plan.exclusions.paths -join ', ')" -ForegroundColor Gray
    }
    Write-Host ""
    
    # NTS (كيف فُهم الطلب)
    Write-Host "=== فهم الطلب (NTS - Normalized Task Statement) ===" -ForegroundColor Yellow
    Write-Host $Plan.task.nts -ForegroundColor White
    Write-Host ""
    
    # Core Metrics (أرقام أساسية)
    Write-Host "=== المقاييس الأساسية (Core Metrics) ===" -ForegroundColor Yellow
    $metricsLine = "PlanId=$($Plan.planId) | scanned=$($Plan.metrics.filesScanned) | touch_est=$($Plan.metrics.touchEstimate) | risk=$($Plan.metrics.riskLevel) | runtime≈$($Plan.metrics.runtimeEstimate)"
    Write-Host $metricsLine -ForegroundColor Cyan
    Write-Host ""
    
    # ما لن يُلمس (Excluded Paths)
    Write-Host "=== ما لن يُلمس (Excluded Paths) ===" -ForegroundColor Yellow
    if ($Plan.exclusions.paths.Count -gt 0) {
        foreach ($path in $Plan.exclusions.paths) {
            Write-Host "  - $path" -ForegroundColor Gray
        }
    }
    if ($Plan.exclusions.patterns.Count -gt 0) {
        foreach ($pattern in $Plan.exclusions.patterns) {
            Write-Host "  - $pattern" -ForegroundColor Gray
        }
    }
    Write-Host ""
    
    # Next Step (الخطوة التالية)
    Write-Host "=== الخطوة التالية (Next Step) ===" -ForegroundColor Yellow
    Write-Host "To apply this plan, reply with:" -ForegroundColor White
    Write-Host ""
    Write-Host "  APPROVE PLAN $($Plan.planId)" -ForegroundColor Green
    Write-Host ""
    Write-Host "Or to cancel:" -ForegroundColor White
    Write-Host "  CANCEL PLAN $($Plan.planId)" -ForegroundColor Red
    Write-Host ""
    Write-Host "Or to view details:" -ForegroundColor White
    Write-Host "  SHOW PLAN $($Plan.planId)" -ForegroundColor Cyan
    Write-Host ""
    
    # Reassurance Checks (optional - can run quick terminal checks)
    Write-Host "=== فحوصات طمأنة سريعة (Quick Reassurance Checks) ===" -ForegroundColor Yellow
    Write-Host "Run these commands manually for verification:" -ForegroundColor White
    Write-Host "  git status -sb" -ForegroundColor Gray
    Write-Host "  pnpm lint --filter <service>  (if applicable)" -ForegroundColor Gray
    Write-Host ""
    
    Write-Host ("=" * 80) -ForegroundColor Cyan
    Write-Host ""
}

function Process-ControlCommand {
    param(
        [Parameter(Mandatory = $true)]
        [string]$Command,
        
        [Parameter(Mandatory = $true)]
        [string]$PlansDir,
        
        [Parameter(Mandatory = $false)]
        [string]$Argument = $null
    )
    
    $commandUpper = $Command.ToUpperInvariant()
    
    # APPROVE PLAN <PlanId>
    if ($commandUpper -match "^APPROVE PLAN (.+)$") {
        $planId = $matches[1].Trim()
        return [PSCustomObject]@{
            action = "approve"
            planId = $planId
            valid = $true
        }
    }
    
    # CANCEL PLAN <PlanId>
    if ($commandUpper -match "^CANCEL PLAN (.+)$") {
        $planId = $matches[1].Trim()
        return [PSCustomObject]@{
            action = "cancel"
            planId = $planId
            valid = $true
        }
    }
    
    # SHOW PLAN <PlanId>
    if ($commandUpper -match "^SHOW PLAN (.+)$") {
        $planId = $matches[1].Trim()
        return [PSCustomObject]@{
            action = "show"
            planId = $planId
            valid = $true
        }
    }
    
    # SHOW LAST PLAN
    if ($commandUpper -eq "SHOW LAST PLAN") {
        return [PSCustomObject]@{
            action = "show_last"
            valid = $true
        }
    }
    
    # RESTORE ORCHESTRATOR TO <SnapshotId>
    if ($commandUpper -match "^RESTORE ORCHESTRATOR TO (.+)$") {
        $snapshotId = $matches[1].Trim()
        return [PSCustomObject]@{
            action = "restore"
            snapshotId = $snapshotId
            valid = $true
        }
    }
    
    # ORC (Orchestrator Pulse View)
    if ($commandUpper -eq "ORC" -or $commandUpper -eq "PULSE") {
        return [PSCustomObject]@{
            action = "orc"
            valid = $true
        }
    }
    
    # ORCR (Deprecated - kept for backward compatibility)
    # Note: Use full-analysis task directly instead
    if ($commandUpper -eq "ORCR" -or $commandUpper -eq "REACTIVATE") {
        return [PSCustomObject]@{
            action = "orcr"
            valid = $true
            deprecated = $true
            suggestion = "Use 'full-analysis' task directly instead"
        }
    }
    
    return [PSCustomObject]@{
        action = "unknown"
        valid = $false
    }
}

function Load-Plan {
    param(
        [Parameter(Mandatory = $true)]
        [string]$PlanId,
        
        [Parameter(Mandatory = $true)]
        [string]$PlansDir
    )
    
    # Handle full path or just PlanId
    $planPath = if ($PlanId.Contains("\") -or $PlanId.Contains("/")) {
        $PlanId
    } else {
        Join-Path $PlansDir "$PlanId.json"
    }
    
    if (-not (Test-Path $planPath)) {
        Write-Warn "Plan not found at: $planPath"
        return $null
    }
    
    try {
        $planJson = Get-Content $planPath -Raw
        $plan = $planJson | ConvertFrom-Json
        return $plan
    } catch {
        Write-Warn "Failed to load plan: $_"
        return $null
    }
}

function Get-LastPlan {
    param(
        [Parameter(Mandatory = $true)]
        [string]$PlansDir
    )
    
    if (-not (Test-Path $PlansDir)) {
        return $null
    }
    
    $plans = Get-ChildItem -Path $PlansDir -Filter "PLAN-*.json" -ErrorAction SilentlyContinue | Sort-Object LastWriteTime -Descending
    
    if ($plans.Count -eq 0) {
        return $null
    }
    
    $lastPlanPath = $plans[0].FullName
    try {
        $planJson = Get-Content $lastPlanPath -Raw
        $plan = $planJson | ConvertFrom-Json
        return $plan
    } catch {
        Write-Warn "Failed to load last plan: $_"
        return $null
    }
}

function Update-PlanStatus {
    param(
        [Parameter(Mandatory = $true)]
        [string]$PlanId,
        
        [Parameter(Mandatory = $true)]
        [string]$Status,
        
        [Parameter(Mandatory = $true)]
        [string]$PlansDir,
        
        [Parameter(Mandatory = $false)]
        [string]$ApprovedBy = $null
    )
    
    $plan = Load-Plan -PlanId $PlanId -PlansDir $PlansDir
    if (-not $plan) {
        return $false
    }
    
    $plan.status = $Status
    
    # Add updatedAt property if it doesn't exist
    if (-not $plan.PSObject.Properties.Name -contains "updatedAt") {
        $plan | Add-Member -MemberType NoteProperty -Name "updatedAt" -Value (Get-Date).ToString("o")
    } else {
        $plan.updatedAt = (Get-Date).ToString("o")
    }
    
    if ($ApprovedBy) {
        $approval = [PSCustomObject]@{
            approvedBy = $ApprovedBy
            approvedAt = (Get-Date).ToString("o")
            status = $Status
        }
        $plan.approvals += $approval
    }
    
    $planPath = Join-Path $PlansDir "$PlanId.json"
    if (Get-Command Save-Json -ErrorAction SilentlyContinue) {
        Save-Json -Data $plan -Path $planPath | Out-Null
    } else {
        $json = $plan | ConvertTo-Json -Depth 20
        $json | Out-File -FilePath $planPath -Encoding UTF8
    }
    
    return $true
}
