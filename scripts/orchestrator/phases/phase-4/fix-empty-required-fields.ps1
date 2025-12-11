# Fix empty required fields in Master_ROUTES_BACKEND.csv
# Remove rows with empty 'path' or 'method' (required fields)

$ErrorActionPreference = "Stop"
$repoRoot = $PSScriptRoot | Split-Path -Parent | Split-Path -Parent | Split-Path -Parent | Split-Path -Parent
$csvFile = Join-Path $repoRoot "registry\master\Master_ROUTES_BACKEND.csv"
$archiveDir = Join-Path $repoRoot "registry\ssot\archive"
$remediationDir = Join-Path $repoRoot "registry\ssot\remediation"
$toBeRemovedDir = Join-Path $repoRoot "registry\ssot\to_be_removed"

# Ensure directories exist
New-Item -ItemType Directory -Force -Path $archiveDir | Out-Null
New-Item -ItemType Directory -Force -Path $remediationDir | Out-Null
New-Item -ItemType Directory -Force -Path $toBeRemovedDir | Out-Null

# Create backup
$timestamp = Get-Date -Format "yyyyMMddHHmmss"
$backupFile = Join-Path $archiveDir "Master_ROUTES_BACKEND_$timestamp.csv"
Copy-Item $csvFile $backupFile
Write-Host "✅ Backup created: $backupFile" -ForegroundColor Green

# Read CSV
Write-Host "Reading CSV file..." -ForegroundColor Cyan
$rows = Import-Csv -Path $csvFile

# Find rows with empty required fields
$rowsToRemove = @()
$removedRows = @()

for ($i = 0; $i -lt $rows.Count; $i++) {
    $row = $rows[$i]
    $shouldRemove = $false
    $reason = ""
    
    if ([string]::IsNullOrWhiteSpace($row.path)) {
        $shouldRemove = $true
        $reason = "empty_path"
    } elseif ([string]::IsNullOrWhiteSpace($row.method)) {
        $shouldRemove = $true
        $reason = "empty_method"
    }
    
    if ($shouldRemove) {
        $rowsToRemove += $i
        $removedRows += [PSCustomObject]@{
            row_number = $i + 1
            route_uid = $row.route_uid
            reason = $reason
            row_data = $row
        }
    }
}

Write-Host "Found $($rowsToRemove.Count) rows to remove:" -ForegroundColor Yellow
Write-Host "  - Empty path: $(($removedRows | Where-Object { $_.reason -eq 'empty_path' }).Count)" -ForegroundColor Cyan
Write-Host "  - Empty method: $(($removedRows | Where-Object { $_.reason -eq 'empty_method' }).Count)" -ForegroundColor Cyan

if ($rowsToRemove.Count -gt 0) {
    # Save removed rows to to_be_removed
    $removedFile = Join-Path $toBeRemovedDir "Master_ROUTES_BACKEND_removed_$timestamp.csv"
    $removedRows | ForEach-Object { $_.row_data } | Export-Csv -Path $removedFile -NoTypeInformation -Append -UseQuotes AsNeeded
    Write-Host "✅ Removed rows saved to: $removedFile" -ForegroundColor Green
    
    # Remove rows from main file (process from end to avoid index shifting)
    $rowsToRemove = $rowsToRemove | Sort-Object -Descending
    foreach ($idx in $rowsToRemove) {
        $rows = $rows[0..($idx-1)] + $rows[($idx+1)..($rows.Count-1)]
    }
    
    # Save fixed CSV
    $rows | Export-Csv -Path $csvFile -NoTypeInformation -UseQuotes AsNeeded
    Write-Host "✅ Fixed CSV saved (removed $($rowsToRemove.Count) rows)" -ForegroundColor Green
    
    # Log to remediation log
    $logFile = Join-Path $remediationDir "ssot-remediation-log.csv"
    $logEntry = [PSCustomObject]@{
        timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
        action = "REMOVE_EMPTY_REQUIRED_FIELDS"
        file = "registry/master/Master_ROUTES_BACKEND.csv"
        rows_removed = $rowsToRemove.Count
        details = "Removed rows with empty required fields (path or method). Moved to to_be_removed."
        backup_file = $backupFile
        removed_file = $removedFile
    }
    
    if (Test-Path $logFile) {
        $logEntry | Export-Csv -Path $logFile -NoTypeInformation -Append -UseQuotes AsNeeded
    } else {
        $logEntry | Export-Csv -Path $logFile -NoTypeInformation -UseQuotes AsNeeded
    }
    
    Write-Host "✅ Logged to remediation log" -ForegroundColor Green
} else {
    Write-Host "⚠️  No rows to remove" -ForegroundColor Yellow
}

Write-Host "`n✅ Task complete!" -ForegroundColor Green


