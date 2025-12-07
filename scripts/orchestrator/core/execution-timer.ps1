# ======================================================
# Execution Timer - Performance Monitoring
# ======================================================
# Orchestrator Charter v1.0 - Point 68: Detailed Execution Time Tracking
# ======================================================

$script:ExecutionTimings = @{}

function Start-ExecutionTimer {
    param(
        [Parameter(Mandatory = $true)]
        [string]$TaskName
    )
    
    $script:ExecutionTimings[$TaskName] = @{
        startTime = Get-Date
        endTime = $null
        duration = $null
    }
}

function Stop-ExecutionTimer {
    param(
        [Parameter(Mandatory = $true)]
        [string]$TaskName
    )
    
    if (-not $script:ExecutionTimings.ContainsKey($TaskName)) {
        Write-Warn "Timer not started for task: $TaskName"
        return
    }
    
    $endTime = Get-Date
    $startTime = $script:ExecutionTimings[$TaskName].startTime
    $duration = $endTime - $startTime
    
    $script:ExecutionTimings[$TaskName].endTime = $endTime
    $script:ExecutionTimings[$TaskName].duration = $duration
    
    Write-Info "Task '$TaskName' completed in $([Math]::Round($duration.TotalSeconds, 2)) seconds"
    
    return $duration
}

function Get-ExecutionTimings {
    param()
    
    $summary = [PSCustomObject]@{
        timestamp = (Get-Date).ToString("o")
        tasks = @()
        totalDuration = $null
    }
    
    $totalSeconds = 0
    
    foreach ($taskName in $script:ExecutionTimings.Keys) {
        $timing = $script:ExecutionTimings[$taskName]
        
        if ($timing.duration) {
            $seconds = $timing.duration.TotalSeconds
            $totalSeconds += $seconds
            
            $summary.tasks += [PSCustomObject]@{
                task = $taskName
                startTime = $timing.startTime.ToString("o")
                endTime = $timing.endTime.ToString("o")
                durationSeconds = [Math]::Round($seconds, 2)
                durationFormatted = "$([Math]::Round($seconds, 2))s"
            }
        }
    }
    
    $summary.totalDuration = [Math]::Round($totalSeconds, 2)
    
    return $summary
}

function Save-ExecutionTimings {
    param(
        [Parameter(Mandatory = $true)]
        [string]$SessionId,
        [Parameter(Mandatory = $true)]
        [string]$ReportsDir
    )
    
    $timings = Get-ExecutionTimings
    
    $timingsPath = Join-Path $ReportsDir "execution-timings-$SessionId.json"
    
    if (Get-Command Save-Json -ErrorAction SilentlyContinue) {
        Save-Json -Data $timings -Path $timingsPath
    } else {
        $json = $timings | ConvertTo-Json -Depth 20
        $json | Out-File -FilePath $timingsPath -Encoding UTF8
    }
    
    Write-Info "Execution timings saved: $timingsPath"
    return $timingsPath
}

function Test-ExecutionTimeThreshold {
    param(
        [Parameter(Mandatory = $true)]
        [string]$TaskName,
        [Parameter(Mandatory = $false)]
        [int]$MaxSeconds = 300
    )
    
    if (-not $script:ExecutionTimings.ContainsKey($TaskName)) {
        return $true
    }
    
    $timing = $script:ExecutionTimings[$TaskName]
    if (-not $timing.duration) {
        return $true
    }
    
    $seconds = $timing.duration.TotalSeconds
    
    if ($seconds -gt $MaxSeconds) {
        Write-Warn "Task '$TaskName' exceeded threshold: $([Math]::Round($seconds, 2))s > ${MaxSeconds}s"
        Write-Notice "Consider optimizing this task for better performance."
        return $false
    }
    
    return $true
}

