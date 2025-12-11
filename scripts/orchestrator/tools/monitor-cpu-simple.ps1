param(
    [string]$ProcessName = "pwsh",
    [int]$IntervalSeconds = 5
)

Write-Host "========================================"
Write-Host "Simple CPU Activity Check"
Write-Host "Process : $ProcessName"
Write-Host "Interval: $IntervalSeconds sec"
Write-Host "========================================`n"

$proc = Get-Process -Name $ProcessName -ErrorAction SilentlyContinue |
        Sort-Object CPU -Descending | Select-Object -First 1

if (-not $proc) {
    Write-Warning "Process '$ProcessName' not found."
    exit 1
}

$startCpu = $proc.CPU
Write-Host "Initial CPU: $startCpu" -ForegroundColor Cyan

Start-Sleep -Seconds $IntervalSeconds

try {
    $proc = Get-Process -Id $proc.Id -ErrorAction Stop
} catch {
    Write-Host "Process finished during interval." -ForegroundColor Yellow
    exit 0
}

$endCpu = $proc.CPU
$delta  = [math]::Round(($endCpu - $startCpu),3)

Write-Host "CPU after $IntervalSeconds sec: $endCpu"
Write-Host "ΔCPU: $delta" -ForegroundColor Cyan

if ($delta -gt 0.1) {
    Write-Host "`nResult: CPU is ACTIVE (process is doing work)." -ForegroundColor Green
} else {
    Write-Host "`nResult: CPU is IDLE (no noticeable work in this interval)." -ForegroundColor Yellow
}
