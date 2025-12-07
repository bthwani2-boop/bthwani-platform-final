# ======================================================
# Metrics Dashboard - Real-time Monitoring & Alerts
# ======================================================
# Enhancement: Metrics dashboard and alerting system
# ======================================================

function Get-OrchestratorMetrics {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        [Parameter(Mandatory = $false)]
        [int]$HoursBack = 24
    )
    
    Write-Info "Collecting orchestrator metrics..."
    
    $metrics = [PSCustomObject]@{
        timestamp = (Get-Date).ToString("o")
        period = "last $HoursBack hours"
        sessions = @{
            total = 0
            analyze = 0
            apply = 0
            failed = 0
        }
        performance = @{
            averageAnalysisTime = 0
            averageApplyTime = 0
            totalOperations = 0
        }
        safety = @{
            blockedOperations = 0
            approvalsGranted = 0
            approvalsRejected = 0
        }
        coverage = @{
            ssoTCoverage = 0
            testCoverage = 0
        }
        alerts = @()
    }
    
    $sessionsDir = Join-Path $RepoRoot "registry/orchestrator/sessions"
    $reportsDir = Join-Path $RepoRoot "registry/orchestrator/reports"
    $approvalsDir = Join-Path $RepoRoot "registry/orchestrator/approvals"
    
    # Count sessions
    if (Test-Path $sessionsDir) {
        $sessions = Get-ChildItem -Path $sessionsDir -Filter "*.json" -ErrorAction SilentlyContinue |
            Where-Object { $_.LastWriteTime -gt (Get-Date).AddHours(-$HoursBack) }
        
        $metrics.sessions.total = $sessions.Count
        
        foreach ($sessionFile in $sessions) {
            try {
                $session = Get-Content $sessionFile.FullName -Raw | ConvertFrom-Json
                if ($session.mode -eq "analyze") {
                    $metrics.sessions.analyze++
                } elseif ($session.mode -eq "apply") {
                    $metrics.sessions.apply++
                }
            } catch { }
        }
    }
    
    # Performance metrics
    if (Test-Path $reportsDir) {
        $timingsFiles = Get-ChildItem -Path $reportsDir -Filter "execution-timings-*.json" -ErrorAction SilentlyContinue |
            Where-Object { $_.LastWriteTime -gt (Get-Date).AddHours(-$HoursBack) }
        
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
        
        if ($analysisTimes.Count -gt 0) {
            $metrics.performance.averageAnalysisTime = [Math]::Round(($analysisTimes | Measure-Object -Average).Average, 2)
        }
        if ($applyTimes.Count -gt 0) {
            $metrics.performance.averageApplyTime = [Math]::Round(($applyTimes | Measure-Object -Average).Average, 2)
        }
    }
    
    # Safety metrics
    if (Test-Path $approvalsDir) {
        $approvals = Get-ChildItem -Path $approvalsDir -Filter "*.json" -ErrorAction SilentlyContinue |
            Where-Object { $_.LastWriteTime -gt (Get-Date).AddHours(-$HoursBack) }
        
        foreach ($approvalFile in $approvals) {
            try {
                $approval = Get-Content $approvalFile.FullName -Raw | ConvertFrom-Json
                if ($approval.decision -eq "approved") {
                    $metrics.safety.approvalsGranted++
                } elseif ($approval.decision -eq "rejected" -or $approval.decision -eq "blocked") {
                    $metrics.safety.approvalsRejected++
                    $metrics.safety.blockedOperations++
                }
            } catch { }
        }
    }
    
    # Generate alerts
    if ($metrics.performance.averageAnalysisTime -gt 300) {
        $metrics.alerts += [PSCustomObject]@{
            severity = "warning"
            message = "Average analysis time ($($metrics.performance.averageAnalysisTime)s) exceeds 5 minutes"
            recommendation = "Consider using incremental analysis or optimizing cache strategy"
        }
    }
    
    if ($metrics.safety.blockedOperations -gt 10) {
        $metrics.alerts += [PSCustomObject]@{
            severity = "info"
            message = "$($metrics.safety.blockedOperations) operations blocked (good safety enforcement)"
        }
    }
    
    return $metrics
}

function Show-MetricsDashboard {
    param(
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        [Parameter(Mandatory = $false)]
        [int]$HoursBack = 24
    )
    
    $metrics = Get-OrchestratorMetrics -RepoRoot $RepoRoot -HoursBack $HoursBack
    
    Write-Host "`n" + "=" * 80 -ForegroundColor Cyan
    Write-Host "ORCHESTRATOR METRICS DASHBOARD" -ForegroundColor Cyan
    Write-Host "=" * 80 -ForegroundColor Cyan
    Write-Host "Period: $($metrics.period)" -ForegroundColor White
    Write-Host ""
    
    Write-Host "Sessions:" -ForegroundColor Yellow
    Write-Host "  Total: $($metrics.sessions.total)" -ForegroundColor White
    Write-Host "  Analyze: $($metrics.sessions.analyze)" -ForegroundColor Green
    Write-Host "  Apply: $($metrics.sessions.apply)" -ForegroundColor Blue
    Write-Host ""
    
    Write-Host "Performance:" -ForegroundColor Yellow
    Write-Host "  Avg Analysis Time: $($metrics.performance.averageAnalysisTime)s" -ForegroundColor White
    Write-Host "  Avg Apply Time: $($metrics.performance.averageApplyTime)s" -ForegroundColor White
    Write-Host ""
    
    Write-Host "Safety:" -ForegroundColor Yellow
    Write-Host "  Blocked Operations: $($metrics.safety.blockedOperations)" -ForegroundColor $(if ($metrics.safety.blockedOperations -gt 0) { "Green" } else { "Gray" })
    Write-Host "  Approvals Granted: $($metrics.safety.approvalsGranted)" -ForegroundColor White
    Write-Host "  Approvals Rejected: $($metrics.safety.approvalsRejected)" -ForegroundColor White
    Write-Host ""
    
    if ($metrics.alerts.Count -gt 0) {
        Write-Host "Alerts:" -ForegroundColor Yellow
        foreach ($alert in $metrics.alerts) {
            $color = switch ($alert.severity) {
                "error" { "Red" }
                "warning" { "Yellow" }
                default { "Cyan" }
            }
            Write-Host "  [$($alert.severity.ToUpper())] $($alert.message)" -ForegroundColor $color
            if ($alert.recommendation) {
                Write-Host "    → $($alert.recommendation)" -ForegroundColor Gray
            }
        }
        Write-Host ""
    }
    
    Write-Host "=" * 80 -ForegroundColor Cyan
    Write-Host ""
    
    return $metrics
}

