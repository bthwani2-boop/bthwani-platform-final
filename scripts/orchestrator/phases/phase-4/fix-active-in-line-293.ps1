# Fix ACTIVE in line 293 (raw CSV line)
$repoRoot = $PSScriptRoot | Split-Path -Parent | Split-Path -Parent | Split-Path -Parent | Split-Path -Parent
$csvFile = Join-Path $repoRoot "registry\master\Master_ROUTES_BACKEND.csv"

# Create backup
$archiveDir = Join-Path $repoRoot "registry\ssot\archive"
New-Item -ItemType Directory -Force -Path $archiveDir | Out-Null
$timestamp = Get-Date -Format "yyyyMMddHHmmss"
$backupFile = Join-Path $archiveDir "Master_ROUTES_BACKEND_$timestamp.csv"
Copy-Item $csvFile $backupFile
Write-Host "✅ Backup created: $backupFile" -ForegroundColor Green

# Read raw lines
$lines = Get-Content $csvFile
Write-Host "Total lines: $($lines.Count)" -ForegroundColor Cyan

# Fix line 293 (index 292)
if ($lines.Count -gt 292) {
    $line293 = $lines[292]
    Write-Host "`nLine 293 before fix:" -ForegroundColor Yellow
    Write-Host $line293 -ForegroundColor Gray
    
    # Check if line ends with ,ACTIVE
    if ($line293 -match ',ACTIVE$') {
        $lines[292] = $line293 -replace ',ACTIVE$', ','
        Write-Host "✅ Fixed line 293 (removed trailing ,ACTIVE)" -ForegroundColor Green
    } elseif ($line293 -match ',ACTIVE,') {
        $lines[292] = $line293 -replace ',ACTIVE,', ',,'
        Write-Host "✅ Fixed line 293 (replaced ,ACTIVE, with ,,)" -ForegroundColor Green
    } else {
        Write-Host "⚠️  Line 293 does not contain ACTIVE in expected format" -ForegroundColor Yellow
    }
    
    Write-Host "`nLine 293 after fix:" -ForegroundColor Yellow
    Write-Host $lines[292] -ForegroundColor Gray
}

# Save fixed file
$lines | Set-Content $csvFile -Encoding UTF8
Write-Host "`n✅ Fixed CSV saved" -ForegroundColor Green

# Log
$remediationDir = Join-Path $repoRoot "registry\ssot\remediation"
New-Item -ItemType Directory -Force -Path $remediationDir | Out-Null
$logFile = Join-Path $remediationDir "ssot-remediation-log.csv"
$logLine = "$(Get-Date -Format 'yyyy-MM-ddTHH:mm:ss.fffffffK'),registry/master/Master_ROUTES_BACKEND.csv,line_293,FIXED_SCHEMA,0,0,Fixed ACTIVE in line 293,fix-active-in-line-293,$timestamp"

if (Test-Path $logFile) {
    Add-Content -Path $logFile -Value $logLine -Encoding UTF8
} else {
    $header = "timestamp,file,row_key,action,old_values_hash,new_values_hash,reason,operator,batch_id"
    Set-Content -Path $logFile -Value $header -Encoding UTF8
    Add-Content -Path $logFile -Value $logLine -Encoding UTF8
}

Write-Host "✅ Logged to remediation log" -ForegroundColor Green

