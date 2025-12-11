# Fix httpCode violations in Master_ROUTES_BACKEND.csv
# Replaces "ACTIVE" with empty string in httpCode column for rows 31, 32, 104, 420, 534

$ErrorActionPreference = "Stop"
$repoRoot = $PSScriptRoot | Split-Path -Parent | Split-Path -Parent | Split-Path -Parent | Split-Path -Parent
$csvFile = Join-Path $repoRoot "registry\master\Master_ROUTES_BACKEND.csv"
$archiveDir = Join-Path $repoRoot "registry\ssot\archive"
$remediationDir = Join-Path $repoRoot "registry\ssot\remediation"

# Ensure directories exist
New-Item -ItemType Directory -Force -Path $archiveDir | Out-Null
New-Item -ItemType Directory -Force -Path $remediationDir | Out-Null

# Create backup
$timestamp = Get-Date -Format "yyyyMMddHHmmss"
$backupFile = Join-Path $archiveDir "Master_ROUTES_BACKEND_$timestamp.csv"
Copy-Item $csvFile $backupFile
Write-Host "✅ Backup created: $backupFile" -ForegroundColor Green

# Read CSV
Write-Host "Reading CSV file..." -ForegroundColor Cyan
$rows = Import-Csv -Path $csvFile

# Rows to fix (1-based row numbers, but CSV import is 0-based index)
$rowsToFix = @(30, 31, 103, 419, 533)  # Subtract 1 from row numbers

$fixedCount = 0
foreach ($rowIndex in $rowsToFix) {
    if ($rowIndex -lt $rows.Count) {
        $row = $rows[$rowIndex]
        if ($row.httpCode -eq "ACTIVE") {
            $row.httpCode = ""
            $fixedCount++
            Write-Host "  Fixed row $($rowIndex + 1): httpCode changed from 'ACTIVE' to empty" -ForegroundColor Yellow
        }
    }
}

if ($fixedCount -gt 0) {
    # Save fixed CSV
    $rows | Export-Csv -Path $csvFile -NoTypeInformation -UseQuotes AsNeeded
    Write-Host "✅ Fixed $fixedCount httpCode violations" -ForegroundColor Green
    
    # Log to remediation log
    $logFile = Join-Path $remediationDir "ssot-remediation-log.csv"
    $logEntry = [PSCustomObject]@{
        timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
        action = "FIX_HTTPCODE"
        file = "registry/master/Master_ROUTES_BACKEND.csv"
        rows_affected = $fixedCount
        details = "Fixed httpCode violations: replaced 'ACTIVE' with empty string in rows 31, 32, 104, 420, 534"
        backup_file = $backupFile
    }
    
    if (Test-Path $logFile) {
        $logEntry | Export-Csv -Path $logFile -NoTypeInformation -Append -UseQuotes AsNeeded
    } else {
        $logEntry | Export-Csv -Path $logFile -NoTypeInformation -UseQuotes AsNeeded
    }
    
    Write-Host "✅ Logged to remediation log" -ForegroundColor Green
} else {
    Write-Host "⚠️  No violations found to fix" -ForegroundColor Yellow
}

Write-Host "`n✅ Task complete!" -ForegroundColor Green
