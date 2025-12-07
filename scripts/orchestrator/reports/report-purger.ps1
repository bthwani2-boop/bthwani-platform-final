# ======================================================
# Layer 8: Report Purger (Move old reports to ToBeRemoved)
# ======================================================
# Orchestrator Charter v1.0 - Report Lifecycle Management
# ======================================================

function Invoke-ReportPurge {
    param(
        [Parameter(Mandatory = $true)]
        [string]$ReportsDir,
        [Parameter(Mandatory = $true)]
        [string]$RepoRoot,
        [Parameter(Mandatory = $false)]
        [int]$MaxAgeHours = 48,
        [Parameter(Mandatory = $false)]
        [string]$NameIndexPath
    )
    
    $purged = 0
    $activeReportPath = Join-Path $ReportsDir "active-report.json"
    
    $allReports = Get-ChildItem -Path $ReportsDir -File -Filter "*.json" -ErrorAction SilentlyContinue |
        Where-Object { $_.FullName -ne $activeReportPath }
    
    $cutoffTime = (Get-Date).AddHours(-$MaxAgeHours)
    
    foreach ($report in $allReports) {
        if ($report.LastWriteTime -lt $cutoffTime) {
            $relPath = $report.FullName.Replace($RepoRoot, "").TrimStart('\','/')
            
            # Use Move-ToBeRemoved if available
            if (Get-Command Move-ToBeRemoved -ErrorAction SilentlyContinue) {
                $moved = Move-ToBeRemoved -FilePath $report.FullName -RepoRoot $RepoRoot -Reason "Report older than $MaxAgeHours hours" -SessionId "AUTO-PURGE" -NameIndexPath $NameIndexPath
            } else {
                # Fallback: direct move
                $targetPath = Join-Path $RepoRoot "ToBeRemoved" $relPath
                $targetDir = Split-Path -Parent $targetPath
                if (-not (Test-Path $targetDir)) {
                    New-Item -ItemType Directory -Path $targetDir -Force | Out-Null
                }
                Move-Item -Path $report.FullName -Destination $targetPath -Force
                $moved = $targetPath
            }
            
            if ($moved) {
                $purged++
            }
        }
    }
    
    if ($purged -gt 0) {
        Write-Info "Purged $purged old reports to ToBeRemoved/"
    }
    
    return $purged
}

