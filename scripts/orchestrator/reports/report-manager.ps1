# ======================================================
# Layer 8: Unified Report Manager (Anti-Report-Explosion)
# ======================================================
# Orchestrator Charter v1.0 - Unified Report Lifecycle
# ======================================================

function Save-ActiveReport {
    param(
        [Parameter(Mandatory = $true)]
        [object]$ReportData,
        [Parameter(Mandatory = $true)]
        [string]$ReportsDir,
        [Parameter(Mandatory = $true)]
        [string]$Task,
        [Parameter(Mandatory = $true)]
        [string]$SessionId
    )
    
    # Single active report path (always overwrites)
    $activeReportPath = Join-Path $ReportsDir "active-report.json"
    
    # Add metadata
    $report = [PSCustomObject]@{
        version = "1.0"
        task = $Task
        sessionId = $SessionId
        generatedAt = (Get-Date).ToString("o")
        data = $ReportData
        seal = if (Test-Path $activeReportPath) {
            (Get-FileHash -Path $activeReportPath -Algorithm SHA256 -ErrorAction SilentlyContinue).Hash
        } else {
            $null
        }
    }
    
    # Overwrite (never create new)
    if (Get-Command Save-Json -ErrorAction SilentlyContinue) {
        Save-Json -Data $report -Path $activeReportPath
    } else {
        $json = $report | ConvertTo-Json -Depth 20
        $dir = Split-Path -Parent $activeReportPath
        if (-not (Test-Path $dir)) {
            New-Item -ItemType Directory -Path $dir -Force | Out-Null
        }
        $json | Out-File -FilePath $activeReportPath -Encoding UTF8
    }
    
    Write-Info "Active report updated (overwritten): $activeReportPath"
    return $activeReportPath
}

function Get-ActiveReport {
    param(
        [Parameter(Mandatory = $true)]
        [string]$ReportsDir
    )
    
    $activeReportPath = Join-Path $ReportsDir "active-report.json"
    
    if (-not (Test-Path $activeReportPath)) {
        return $null
    }
    
    try {
        $json = Get-Content $activeReportPath -Raw -ErrorAction Stop
        return $json | ConvertFrom-Json -ErrorAction Stop
    } catch {
        Write-Warn "Failed to load active report: $_"
        return $null
    }
}

