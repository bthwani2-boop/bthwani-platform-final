# Remove row 383 (last row with empty path/method)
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
Write-Host "Total rows before: $($rows.Count)" -ForegroundColor Cyan

# Check row 383 (index 382)
if ($rows.Count -gt 382) {
    $row383 = $rows[382]
    Write-Host "`nRow 383 details:" -ForegroundColor Yellow
    Write-Host "  route_uid: '$($row383.route_uid)'" -ForegroundColor Gray
    Write-Host "  path: '$($row383.path)'" -ForegroundColor Gray
    Write-Host "  method: '$($row383.method)'" -ForegroundColor Gray
    
    # Save removed row
    $toBeRemovedDir = Join-Path $repoRoot "registry\ssot\to_be_removed"
    New-Item -ItemType Directory -Force -Path $toBeRemovedDir | Out-Null
    $removedFile = Join-Path $toBeRemovedDir "Master_ROUTES_BACKEND_removed_$timestamp.csv"
    $row383 | Export-Csv -Path $removedFile -NoTypeInformation -UseQuotes AsNeeded
    Write-Host "✅ Removed row saved to: $removedFile" -ForegroundColor Green
    
    # Remove row 383 (last row)
    $rows = $rows[0..381]
    Write-Host "✅ Removed row 383" -ForegroundColor Green
} else {
    Write-Host "⚠️  Row 383 does not exist (file has only $($rows.Count) rows)" -ForegroundColor Yellow
}

# Save fixed CSV
$rows | Export-Csv -Path $csvFile -NoTypeInformation -UseQuotes AsNeeded
Write-Host "✅ Fixed CSV saved (now has $($rows.Count) rows)" -ForegroundColor Green

# Log to remediation log
$remediationDir = Join-Path $repoRoot "registry\ssot\remediation"
New-Item -ItemType Directory -Force -Path $remediationDir | Out-Null
$logFile = Join-Path $remediationDir "ssot-remediation-log.csv"
$logLine = "$(Get-Date -Format 'yyyy-MM-ddTHH:mm:ss.fffffffK'),registry/master/Master_ROUTES_BACKEND.csv,row_383,REMOVE_EMPTY_FIELDS,0,0,Removed row 383 with empty path and method,remove-row-383-final,$timestamp"

if (Test-Path $logFile) {
    Add-Content -Path $logFile -Value $logLine -Encoding UTF8
} else {
    $header = "timestamp,file,row_key,action,old_values_hash,new_values_hash,reason,operator,batch_id"
    Set-Content -Path $logFile -Value $header -Encoding UTF8
    Add-Content -Path $logFile -Value $logLine -Encoding UTF8
}

Write-Host "✅ Logged to remediation log" -ForegroundColor Green
Write-Host "`n✅ Task complete!" -ForegroundColor Green

