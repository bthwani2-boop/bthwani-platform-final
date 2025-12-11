# Fix httpCode violations directly
$repoRoot = $PSScriptRoot | Split-Path -Parent | Split-Path -Parent | Split-Path -Parent | Split-Path -Parent
$csvFile = Join-Path $repoRoot "registry\master\Master_ROUTES_BACKEND.csv"

# Create backup
$archiveDir = Join-Path $repoRoot "registry\ssot\archive"
New-Item -ItemType Directory -Force -Path $archiveDir | Out-Null
$timestamp = Get-Date -Format "yyyyMMddHHmmss"
$backupFile = Join-Path $archiveDir "Master_ROUTES_BACKEND_$timestamp.csv"
Copy-Item $csvFile $backupFile
Write-Host "✅ Backup created: $backupFile" -ForegroundColor Green

# Read CSV
$rows = Import-Csv -Path $csvFile
$fixed = 0

# Fix httpCode violations
foreach ($row in $rows) {
    if ($row.httpCode -eq "ACTIVE") {
        $row.httpCode = ""
        $fixed++
        Write-Host "Fixed httpCode: ACTIVE -> empty" -ForegroundColor Cyan
    }
}

if ($fixed -gt 0) {
    $rows | Export-Csv -Path $csvFile -NoTypeInformation -UseQuotes AsNeeded
    Write-Host "✅ Fixed $fixed httpCode violations" -ForegroundColor Green
} else {
    Write-Host "⚠️  No httpCode violations found" -ForegroundColor Yellow
}

# Log
$remediationDir = Join-Path $repoRoot "registry\ssot\remediation"
New-Item -ItemType Directory -Force -Path $remediationDir | Out-Null
$logFile = Join-Path $remediationDir "ssot-remediation-log.csv"
$logLine = "$(Get-Date -Format 'yyyy-MM-ddTHH:mm:ss.fffffffK'),registry/master/Master_ROUTES_BACKEND.csv,httpCode,FIXED_SCHEMA,0,0,Fixed $fixed httpCode violations (ACTIVE -> empty),fix-httpcode-direct,$timestamp"

if (Test-Path $logFile) {
    Add-Content -Path $logFile -Value $logLine -Encoding UTF8
} else {
    $header = "timestamp,file,row_key,action,old_values_hash,new_values_hash,reason,operator,batch_id"
    Set-Content -Path $logFile -Value $header -Encoding UTF8
    Add-Content -Path $logFile -Value $logLine -Encoding UTF8
}

Write-Host "✅ Logged to remediation log" -ForegroundColor Green

