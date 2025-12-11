# Fix APP_USER_WLT_PAYMENT_CONFIRM duplicate - remove row 1 (header is row 0, data starts at row 1)
$repoRoot = $PSScriptRoot | Split-Path -Parent | Split-Path -Parent | Split-Path -Parent | Split-Path -Parent
$csvFile = Join-Path $repoRoot "contracts\trace\Master_TRACEABILITY.csv"

# Create backup
$archiveDir = Join-Path $repoRoot "registry\ssot\archive"
New-Item -ItemType Directory -Force -Path $archiveDir | Out-Null
$timestamp = Get-Date -Format "yyyyMMddHHmmss"
$backupFile = Join-Path $archiveDir "Master_TRACEABILITY_$timestamp.csv"
Copy-Item $csvFile $backupFile
Write-Host "✅ Backup created: $backupFile" -ForegroundColor Green

# Read CSV (handle duplicate columns)
$csvContent = Get-Content -Path $csvFile -Raw
$csvLines = $csvContent -split "`r?`n"
$header = $csvLines[0]

# Remove duplicate columns from header
$headerFields = $header -split ',' | ForEach-Object { $_.Trim('"') }
$seenColumns = @{}
$uniqueHeaderFields = @()
foreach ($field in $headerFields) {
    $cleanField = $field -replace '^[^a-zA-Z]*', '' -replace '[^a-zA-Z0-9_]*$', ''
    if (-not $seenColumns.ContainsKey($cleanField)) {
        $seenColumns[$cleanField] = $true
        $uniqueHeaderFields += $field
    }
}

# Rebuild header
$newHeader = $uniqueHeaderFields -join ','
$csvLines[0] = $newHeader
$tempCsv = $csvLines -join "`n"
$tempFile = [System.IO.Path]::GetTempFileName()
Set-Content -Path $tempFile -Value $tempCsv -Encoding UTF8

# Read CSV from temp file
$rows = Import-Csv -Path $tempFile
Remove-Item $tempFile

Write-Host "Total rows: $($rows.Count)" -ForegroundColor Cyan

# Find APP_USER_WLT_PAYMENT_CONFIRM duplicates
$rowsToRemove = @()
$canonicalRow = $null
$canonicalIndex = -1

for ($i = 0; $i -lt $rows.Count; $i++) {
    $row = $rows[$i]
    if ($row.ScreenId -eq "APP_USER_WLT_PAYMENT_CONFIRM") {
        Write-Host "Found APP_USER_WLT_PAYMENT_CONFIRM at row $($i+1)" -ForegroundColor Cyan
        
        # Select canonical row (prefer row with more complete data)
        if ($null -eq $canonicalRow) {
            $canonicalRow = $row
            $canonicalIndex = $i
            Write-Host "  → Selected as canonical (row $($i+1))" -ForegroundColor Green
        } else {
            # Compare: prefer row with OperationId
            if ([string]::IsNullOrWhiteSpace($canonicalRow.OperationId) -and -not [string]::IsNullOrWhiteSpace($row.OperationId)) {
                # Current row has OperationId, make it canonical
                $rowsToRemove += $canonicalIndex
                $canonicalRow = $row
                $canonicalIndex = $i
                Write-Host "  → Selected as canonical (row $($i+1) - has OperationId)" -ForegroundColor Green
            } else {
                # Remove this duplicate
                $rowsToRemove += $i
                Write-Host "  → Marking for removal (row $($i+1))" -ForegroundColor Yellow
            }
        }
    }
}

# Remove duplicates
if ($rowsToRemove.Count -gt 0) {
    Write-Host "`nRemoving $($rowsToRemove.Count) duplicate row(s)" -ForegroundColor Yellow
    
    # Save removed rows
    $toBeRemovedDir = Join-Path $repoRoot "registry\ssot\to_be_removed"
    New-Item -ItemType Directory -Force -Path $toBeRemovedDir | Out-Null
    $removedFile = Join-Path $toBeRemovedDir "Master_TRACEABILITY_removed_$timestamp.csv"
    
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
    
    # Save fixed CSV
    $rows | Export-Csv -Path $csvFile -NoTypeInformation -UseQuotes AsNeeded
    Write-Host "✅ Fixed CSV saved (now has $($rows.Count) rows)" -ForegroundColor Green
    
    # Log
    $remediationDir = Join-Path $repoRoot "registry\ssot\remediation"
    New-Item -ItemType Directory -Force -Path $remediationDir | Out-Null
    $logFile = Join-Path $remediationDir "ssot-remediation-log.csv"
    $logLine = "$(Get-Date -Format 'yyyy-MM-ddTHH:mm:ss.fffffffK'),contracts/trace/Master_TRACEABILITY.csv,APP_USER_WLT_PAYMENT_CONFIRM,REMOVE_DUPLICATES,0,0,Removed $($rowsToRemove.Count) duplicate row(s) (APP_USER_WLT_PAYMENT_CONFIRM),fix-traceability-duplicate-1,$timestamp"
    
    if (Test-Path $logFile) {
        Add-Content -Path $logFile -Value $logLine -Encoding UTF8
    } else {
        $header = "timestamp,file,row_key,action,old_values_hash,new_values_hash,reason,operator,batch_id"
        Set-Content -Path $logFile -Value $header -Encoding UTF8
        Add-Content -Path $logFile -Value $logLine -Encoding UTF8
    }
    
    Write-Host "✅ Logged to remediation log" -ForegroundColor Green
} else {
    Write-Host "⚠️  No duplicate rows to remove!" -ForegroundColor Yellow
}

Write-Host "`n✅ Task complete!" -ForegroundColor Green

