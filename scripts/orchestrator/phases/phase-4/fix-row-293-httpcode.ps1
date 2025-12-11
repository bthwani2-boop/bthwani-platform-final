# Fix httpCode in row 293 specifically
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

# Fix row 293 (index 292)
if ($rows.Count -gt 292) {
    $row293 = $rows[292]
    Write-Host "Row 293 before fix:" -ForegroundColor Yellow
    Write-Host "  httpCode: '$($row293.httpCode)'" -ForegroundColor Gray
    Write-Host "  route_uid: '$($row293.route_uid)'" -ForegroundColor Gray
    
    if ($row293.httpCode -eq "ACTIVE") {
        $row293.httpCode = ""
        $fixed++
        Write-Host "✅ Fixed httpCode in row 293 (ACTIVE -> empty)" -ForegroundColor Green
    } else {
        Write-Host "⚠️  Row 293 httpCode is not 'ACTIVE', it is: '$($row293.httpCode)'" -ForegroundColor Yellow
    }
}

# Also check all rows for httpCode = ACTIVE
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
$logLine = "$(Get-Date -Format 'yyyy-MM-ddTHH:mm:ss.fffffffK'),registry/master/Master_ROUTES_BACKEND.csv,row_293_httpCode,FIXED_SCHEMA,0,0,Fixed $fixed httpCode violations (ACTIVE -> empty),fix-row-293-httpcode,$timestamp"

if (Test-Path $logFile) {
    Add-Content -Path $logFile -Value $logLine -Encoding UTF8
} else {
    $header = "timestamp,file,row_key,action,old_values_hash,new_values_hash,reason,operator,batch_id"
    Set-Content -Path $logFile -Value $header -Encoding UTF8
    Add-Content -Path $logFile -Value $logLine -Encoding UTF8
}

Write-Host "✅ Logged to remediation log" -ForegroundColor Green

