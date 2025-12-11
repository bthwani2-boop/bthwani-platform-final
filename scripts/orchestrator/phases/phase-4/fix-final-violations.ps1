# Fix final violations in Master_ROUTES_BACKEND.csv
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
$rowsToRemove = @()
$fixed = 0

# Find and fix violations
for ($i = 0; $i -lt $rows.Count; $i++) {
    $row = $rows[$i]
    $shouldRemove = $false
    
    # Check for empty required fields
    if ([string]::IsNullOrWhiteSpace($row.path) -or [string]::IsNullOrWhiteSpace($row.method) -or [string]::IsNullOrWhiteSpace($row.route_uid)) {
        $shouldRemove = $true
        Write-Host "Row $($i+1): Empty required field - marking for removal" -ForegroundColor Yellow
        Write-Host "  route_uid: '$($row.route_uid)'" -ForegroundColor Gray
        Write-Host "  path: '$($row.path)'" -ForegroundColor Gray
        Write-Host "  method: '$($row.method)'" -ForegroundColor Gray
    }
    
    # Fix httpCode violations
    if ($row.httpCode -eq "ACTIVE") {
        $row.httpCode = ""
        $fixed++
        Write-Host "Row $($i+1): Fixed httpCode (ACTIVE -> empty)" -ForegroundColor Cyan
    }
    
    if ($shouldRemove) {
        $rowsToRemove += $i
    }
}

# Remove rows with empty required fields
if ($rowsToRemove.Count -gt 0) {
    Write-Host "`nFound $($rowsToRemove.Count) rows to remove" -ForegroundColor Yellow
    
    # Save removed rows
    $toBeRemovedDir = Join-Path $repoRoot "registry\ssot\to_be_removed"
    New-Item -ItemType Directory -Force -Path $toBeRemovedDir | Out-Null
    $removedFile = Join-Path $toBeRemovedDir "Master_ROUTES_BACKEND_removed_$timestamp.csv"
    
    $removedRows = @()
    foreach ($idx in $rowsToRemove) {
        $removedRows += $rows[$idx]
    }
    $removedRows | Export-Csv -Path $removedFile -NoTypeInformation -UseQuotes AsNeeded
    Write-Host "✅ Removed rows saved to: $removedFile" -ForegroundColor Green
    
    # Remove from main file (sort descending to avoid index shifting)
    $rowsToRemove = $rowsToRemove | Sort-Object -Descending
    foreach ($idx in $rowsToRemove) {
        $rows = $rows[0..($idx-1)] + $rows[($idx+1)..($rows.Count-1)]
    }
}

# Save fixed CSV
$rows | Export-Csv -Path $csvFile -NoTypeInformation -UseQuotes AsNeeded
Write-Host "✅ Fixed CSV saved (now has $($rows.Count) rows)" -ForegroundColor Green
if ($fixed -gt 0) {
    Write-Host "✅ Fixed $fixed httpCode violations" -ForegroundColor Green
}
if ($rowsToRemove.Count -gt 0) {
    Write-Host "✅ Removed $($rowsToRemove.Count) rows with empty required fields" -ForegroundColor Green
}

# Log to remediation log
$remediationDir = Join-Path $repoRoot "registry\ssot\remediation"
New-Item -ItemType Directory -Force -Path $remediationDir | Out-Null
$logFile = Join-Path $remediationDir "ssot-remediation-log.csv"
$logLine = "$(Get-Date -Format 'yyyy-MM-ddTHH:mm:ss.fffffffK'),registry/master/Master_ROUTES_BACKEND.csv,FINAL_FIX,FIXED_SCHEMA,0,0,Fixed $fixed httpCode violations and removed $($rowsToRemove.Count) rows with empty required fields,fix-final-violations,$timestamp"

if (Test-Path $logFile) {
    Add-Content -Path $logFile -Value $logLine -Encoding UTF8
} else {
    $header = "timestamp,file,row_key,action,old_values_hash,new_values_hash,reason,operator,batch_id"
    Set-Content -Path $logFile -Value $header -Encoding UTF8
    Add-Content -Path $logFile -Value $logLine -Encoding UTF8
}

Write-Host "✅ Logged to remediation log" -ForegroundColor Green
Write-Host "`n✅ Task complete!" -ForegroundColor Green

