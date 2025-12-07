# ======================================================
# Layer 9: Progress Tracker
# ======================================================
# Orchestrator Charter v1.0 - Execution Roadmap & Progress Layer
# ======================================================

function Load-Progress {
    param([Parameter(Mandatory = $true)] [string]$ProgressPath)
    
    if (-not (Test-Path $ProgressPath)) {
        return [PSCustomObject]@{
            version = "1.0"
            lastUpdatedAt = (Get-Date).ToString("o")
            summary = @{
                overallStatus = "not_started"
                completedPhasesCount = 0
                totalPhasesCount = 0
                completionRatio = 0.0
            }
            phases = @()
            nextRecommendedStep = $null
        }
    }
    
    try {
        $json = Get-Content $ProgressPath -Raw -ErrorAction Stop
        return $json | ConvertFrom-Json -ErrorAction Stop
    } catch {
        Write-Warn "Failed to load progress: $_"
        return $null
    }
}

function Update-ProgressPhase {
    param(
        [Parameter(Mandatory = $true)]
        [psobject]$Progress,
        [Parameter(Mandatory = $true)]
        [string]$PhaseId,
        [Parameter(Mandatory = $true)]
        [string]$Status,  # "not_started" | "in_progress" | "done" | "blocked"
        [Parameter(Mandatory = $false)]
        [string[]]$Evidence = @(),
        [Parameter(Mandatory = $false)]
        [string[]]$BlockingIssues = @()
    )
    
    $phase = $Progress.phases | Where-Object { $_.id -eq $PhaseId } | Select-Object -First 1
    
    if (-not $phase) {
        $phase = [PSCustomObject]@{
            id = $PhaseId
            name = $PhaseId
            status = $Status
            evidence = $Evidence
            blockingIssues = $BlockingIssues
            lastCheckFromLiveRepoAt = (Get-Date).ToString("o")
        }
        $Progress.phases += $phase
    } else {
        $phase.status = $Status
        $phase.evidence = $Evidence
        $phase.blockingIssues = $BlockingIssues
        $phase.lastCheckFromLiveRepoAt = (Get-Date).ToString("o")
    }
    
    # Update summary
    $Progress.summary.completedPhasesCount = ($Progress.phases | Where-Object { $_.status -eq "done" }).Count
    $Progress.summary.totalPhasesCount = $Progress.phases.Count
    $Progress.summary.completionRatio = if ($Progress.phases.Count -gt 0) {
        $Progress.summary.completedPhasesCount / $Progress.phases.Count
    } else {
        0.0
    }
    
    $Progress.lastUpdatedAt = (Get-Date).ToString("o")
    return $Progress
}

function Save-Progress {
    param(
        [Parameter(Mandatory = $true)]
        [psobject]$Progress,
        [Parameter(Mandatory = $true)]
        [string]$ProgressPath
    )
    
    if (Get-Command Save-Json -ErrorAction SilentlyContinue) {
        Save-Json -Data $Progress -Path $ProgressPath | Out-Null
    } else {
        $json = $Progress | ConvertTo-Json -Depth 20
        $dir = Split-Path -Parent $ProgressPath
        if (-not (Test-Path $dir)) {
            New-Item -ItemType Directory -Path $dir -Force | Out-Null
        }
        $json | Out-File -FilePath $ProgressPath -Encoding UTF8
    }
}

