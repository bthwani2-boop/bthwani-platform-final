# Fix final duplicates in Master_OAS_OPERATIONS.csv
$repoRoot = $PSScriptRoot | Split-Path -Parent | Split-Path -Parent | Split-Path -Parent | Split-Path -Parent
$csvFile = Join-Path $repoRoot "registry\master\Master_OAS_OPERATIONS.csv"

# Create backup
$archiveDir = Join-Path $repoRoot "registry\ssot\archive"
New-Item -ItemType Directory -Force -Path $archiveDir | Out-Null
$timestamp = Get-Date -Format "yyyyMMddHHmmss"
$backupFile = Join-Path $archiveDir "Master_OAS_OPERATIONS_$timestamp.csv"
Copy-Item $csvFile $backupFile
Write-Host "✅ Backup created: $backupFile" -ForegroundColor Green

# Read CSV
$rows = Import-Csv -Path $csvFile
Write-Host "Total rows: $($rows.Count)" -ForegroundColor Cyan

$rowsToRemove = @()

# Find duplicates for HR:POST:/api/hr/timesheets/{timesheet_id}/approve
# Keep row 1 (index 0), remove rows 2 and 2462 (indices 1 and 2461)
for ($i = 0; $i -lt $rows.Count; $i++) {
    $row = $rows[$i]
    $operationId = $row.operationId
    $path = $row.path
    $method = $row.method
    
    # Check for HR:POST:/api/hr/timesheets/{timesheet_id}/approve
    if ($operationId -eq "HR:POST:/api/hr/timesheets/{timesheet_id}/approve") {
        if ($i -eq 0) {
            Write-Host "Keeping row $($i+1) (HR:POST:/api/hr/timesheets/{timesheet_id}/approve - canonical)" -ForegroundColor Green
        } else {
            $rowsToRemove += $i
            Write-Host "Marking row $($i+1) for removal (HR:POST:/api/hr/timesheets/{timesheet_id}/approve duplicate)" -ForegroundColor Yellow
        }
    }
    
    # Check for /api/hr/timesheets/{timesheet_id}/approve|GET
    if ($path -eq "/api/hr/timesheets/{timesheet_id}/approve" -and $method -eq "GET") {
        if ($i -eq 969) {
            # Row 970 (index 969) - keep it (canonical)
            Write-Host "Keeping row $($i+1) (/api/hr/timesheets/{timesheet_id}/approve|GET - canonical)" -ForegroundColor Green
        } else {
            # Other rows - remove them
            if ($i -ne 969) {
                $rowsToRemove += $i
                Write-Host "Marking row $($i+1) for removal (/api/hr/timesheets/{timesheet_id}/approve|GET duplicate)" -ForegroundColor Yellow
            }
        }
    }
}

# Remove duplicates
if ($rowsToRemove.Count -gt 0) {
    Write-Host "`nFound $($rowsToRemove.Count) duplicate rows to remove" -ForegroundColor Yellow
    
    # Save removed rows
    $toBeRemovedDir = Join-Path $repoRoot "registry\ssot\to_be_removed"
    New-Item -ItemType Directory -Force -Path $toBeRemovedDir | Out-Null
    $removedFile = Join-Path $toBeRemovedDir "Master_OAS_OPERATIONS_removed_$timestamp.csv"
    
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
    $logLine = "$(Get-Date -Format 'yyyy-MM-ddTHH:mm:ss.fffffffK'),registry/master/Master_OAS_OPERATIONS.csv,duplicates_final,REMOVE_DUPLICATES,0,0,Removed $($rowsToRemove.Count) duplicate rows (HR timesheets approve),fix-oas-duplicates-final,$timestamp"
    
    if (Test-Path $logFile) {
        Add-Content -Path $logFile -Value $logLine -Encoding UTF8
    } else {
        $header = "timestamp,file,row_key,action,old_values_hash,new_values_hash,reason,operator,batch_id"
        Set-Content -Path $logFile -Value $header -Encoding UTF8
        Add-Content -Path $logFile -Value $logLine -Encoding UTF8
    }
    
    Write-Host "✅ Logged to remediation log" -ForegroundColor Green
} else {
    Write-Host "`n✅ No duplicate rows found!" -ForegroundColor Green
}

Write-Host "`n✅ Task complete!" -ForegroundColor Green

