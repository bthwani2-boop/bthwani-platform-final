param(
    [string]$ProcessName = "pwsh",
    [int]$IntervalSeconds = 5,
    [int]$IdleChecksToStop = 3
)

Write-Host "========================================"
Write-Host "CPU Activity Loop Monitor"
Write-Host "Process : $ProcessName"
Write-Host "Interval: $IntervalSeconds sec"
Write-Host "IdleThreshold: $IdleChecksToStop checks"
Write-Host "========================================`n"

$idleCount = 0

while ($true) {
    $proc = Get-Process -Name $ProcessName -ErrorAction SilentlyContinue |
            Sort-Object CPU -Descending | Select-Object -First 1

    if (-not $proc) {
        Write-Host "Process not found. Exiting." -ForegroundColor Yellow
        break
    }

    $start = $proc.CPU
    Start-Sleep -Seconds $IntervalSeconds

    try {
        $proc = Get-Process -Id $proc.Id -ErrorAction Stop
    } catch {
        Write-Host "Process finished during interval. Exiting." -ForegroundColor Yellow
        break
    }

    $end   = $proc.CPU
    $delta = [math]::Round($end - $start, 3)

    Write-Host ("[{0}] ΔCPU = {1}" -f (Get-Date -Format "HH:mm:ss"), $delta)

    if ($delta -gt 0.1) {
        $idleCount = 0
        Write-Host "  → ACTIVE" -ForegroundColor Green
    } else {
        $idleCount++
        Write-Host "  → IDLE (#{0})" -f $idleCount -ForegroundColor Yellow
        if ($idleCount -ge $IdleChecksToStop) {
            Write-Host "`nIdle for $IdleChecksToStop consecutive checks. Stopping monitor." -ForegroundColor Magenta
            break
        }
    }
}
