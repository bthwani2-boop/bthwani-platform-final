# Performance Monitoring System

$script:PerfLogPath = Join-Path $PSScriptRoot "..\reports\performance_log.txt"

function Start-PerformanceTimer {
    param([string]$OperationName)

    $script:PerfTimer = @{
        Operation = $OperationName
        StartTime = Get-Date
    }
}

function Stop-PerformanceTimer {
    param([string]$AdditionalInfo = "")

    if ($script:PerfTimer) {
        $duration = (Get-Date) - $script:PerfTimer.StartTime
        $logEntry = ("{0:yyyy-MM-dd HH:mm:ss} - {1} - Duration: {2:F2}s - {3}" -f
            (Get-Date), $script:PerfTimer.Operation, $duration.TotalSeconds, $AdditionalInfo)

        Add-Content $script:PerfLogPath $logEntry
        Write-Host ("Performance: {0} completed in {1:F2}s" -f $script:PerfTimer.Operation, $duration.TotalSeconds)

        $script:PerfTimer = $null
    }
}

function Get-PerformanceStats {
    if (Test-Path $script:PerfLogPath) {
        Write-Host "Recent Performance Statistics:"
        Get-Content $script:PerfLogPath -Tail 10
    } else {
        Write-Host "No performance data available yet."
    }
}

Export-ModuleMember -Function Start-PerformanceTimer, Stop-PerformanceTimer, Get-PerformanceStats
