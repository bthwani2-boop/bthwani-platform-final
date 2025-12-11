# Fix duplicates in a single file
# Usage: .\fix-duplicates-single-file.ps1 -TargetFile "registry/master/Master_SCREENS_CATALOG.csv"

param(
    [Parameter(Mandatory = $true)]
    [string]$TargetFile,
    
    [Parameter(Mandatory = $false)]
    [switch]$DryRun = $false
)

$ErrorActionPreference = "Stop"
$repoRoot = $PSScriptRoot | Split-Path -Parent | Split-Path -Parent | Split-Path -Parent | Split-Path -Parent
$duplicatesReport = Get-Content (Join-Path $repoRoot "registry\orchestrator\reports\phase-4-task-4.2-duplicates.json") -Raw | ConvertFrom-Json

# Find critical duplicates for this file
$criticalGroups = @()
foreach ($type in $duplicatesReport.duplicatesByType.PSObject.Properties.Name) {
    $duplicates = $duplicatesReport.duplicatesByType.$type
    foreach ($dup in $duplicates) {
        if ($dup.severity -eq "CRITICAL" -and $dup.file -eq $TargetFile) {
            $criticalGroups += $dup
        }
    }
}

if ($criticalGroups.Count -eq 0) {
    Write-Host "✅ No critical duplicates found in $TargetFile" -ForegroundColor Green
    exit 0
}

Write-Host "`n=== FIXING DUPLICATES IN: $TargetFile ===" -ForegroundColor Cyan
Write-Host "Found $($criticalGroups.Count) critical duplicate groups" -ForegroundColor Yellow
if ($DryRun) {
    Write-Host "MODE: DRY RUN" -ForegroundColor Yellow
} else {
    Write-Host "MODE: APPLY" -ForegroundColor Red
}

# Load the target CSV file
$csvPath = Join-Path $repoRoot $TargetFile
if (-not (Test-Path $csvPath)) {
    Write-Error "File not found: $csvPath"
    exit 1
}

# Create backup
$archiveDir = Join-Path $repoRoot "registry\ssot\archive"
New-Item -ItemType Directory -Force -Path $archiveDir | Out-Null
$timestamp = Get-Date -Format "yyyyMMddHHmmss"
$backupFile = Join-Path $archiveDir "$(Split-Path $TargetFile -Leaf)_$timestamp.csv"
if (-not $DryRun) {
    Copy-Item $csvPath $backupFile
    Write-Host "✅ Backup created: $backupFile" -ForegroundColor Green
}

# Read CSV (handle duplicate columns)
$csvContent = Get-Content -Path $csvPath -Raw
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
$rowsToRemove = @()
$rowsToUpdate = @()

# Process each duplicate group
foreach ($group in $criticalGroups) {
    Write-Host "`nProcessing group: $($group.value) ($($group.occurrences) occurrences)" -ForegroundColor Cyan
    
    # Get all rows in this duplicate group
    $groupRows = @()
    foreach ($rowNum in $group.rowNumbers) {
        $idx = $rowNum - 1  # Convert 1-based to 0-based
        if ($idx -ge 0 -and $idx -lt $rows.Count) {
            $groupRows += [PSCustomObject]@{
                index = $idx
                row_number = $rowNum
                row = $rows[$idx]
            }
        }
    }
    
    if ($groupRows.Count -eq 0) {
        Write-Host "  ⚠️  No rows found (may have been already removed)" -ForegroundColor Yellow
        continue
    }
    
    # Select canonical row (first row with most complete data)
    $canonicalRow = $groupRows[0]
    $maxScore = 0
    
    foreach ($gr in $groupRows) {
        $score = 0
        $data = $gr.row
        
        # Score based on completeness
        $nonEmpty = 0
        foreach ($prop in $data.PSObject.Properties.Name) {
            if ($data.$prop -and $data.$prop.ToString().Trim() -ne '') {
                $nonEmpty++
            }
        }
        $score = $nonEmpty * 10
        
        # Bonus for key fields
        if ($data.operationId -or $data.operation_id) { $score += 100 }
        if ($data.summary -or $data.description) { $score += 50 }
        if ($data.service_code -or $data.service) { $score += 30 }
        if ($data.method) { $score += 25 }
        if ($data.path) { $score += 25 }
        
        if ($score -gt $maxScore) {
            $maxScore = $score
            $canonicalRow = $gr
        }
    }
    
    Write-Host "  ✅ Canonical row: $($canonicalRow.row_number) (score: $maxScore)" -ForegroundColor Green
    
    # Mark other rows for removal
    foreach ($gr in $groupRows) {
        if ($gr.index -ne $canonicalRow.index) {
            $rowsToRemove += $gr.index
            Write-Host "  🗑️  Marking row $($gr.row_number) for removal" -ForegroundColor Yellow
        }
    }
}

# Remove duplicates (sort descending to avoid index shifting)
$rowsToRemove = $rowsToRemove | Sort-Object -Unique -Descending
$removedCount = $rowsToRemove.Count

if ($removedCount -gt 0) {
    Write-Host "`n=== SUMMARY ===" -ForegroundColor Cyan
    Write-Host "Rows to remove: $removedCount" -ForegroundColor Yellow
    
    if (-not $DryRun) {
        # Save removed rows
        $toBeRemovedDir = Join-Path $repoRoot "registry\ssot\to_be_removed"
        New-Item -ItemType Directory -Force -Path $toBeRemovedDir | Out-Null
        $removedFile = Join-Path $toBeRemovedDir "$(Split-Path $TargetFile -Leaf)_removed_$timestamp.csv"
        
        $removedRows = @()
        foreach ($idx in $rowsToRemove) {
            $removedRows += $rows[$idx]
        }
        $removedRows | Export-Csv -Path $removedFile -NoTypeInformation -UseQuotes AsNeeded
        Write-Host "✅ Removed rows saved to: $removedFile" -ForegroundColor Green
        
        # Remove from main file
        foreach ($idx in $rowsToRemove) {
            $rows = $rows[0..($idx-1)] + $rows[($idx+1)..($rows.Count-1)]
        }
        
        # Save fixed CSV
        $rows | Export-Csv -Path $csvPath -NoTypeInformation -UseQuotes AsNeeded
        Write-Host "✅ Fixed CSV saved" -ForegroundColor Green
        
        # Log to remediation log
        $remediationDir = Join-Path $repoRoot "registry\ssot\remediation"
        New-Item -ItemType Directory -Force -Path $remediationDir | Out-Null
        $logFile = Join-Path $remediationDir "ssot-remediation-log.csv"
        
        # Create log entry compatible with existing format
        $logLine = "$(Get-Date -Format 'yyyy-MM-ddTHH:mm:ss.fffffffK'),$TargetFile,DUPLICATE_REMOVAL,REMOVE_DUPLICATES,0,0,Removed $removedCount duplicate rows. Kept canonical rows.,fix-duplicates-single-file,$timestamp"
        
        if (Test-Path $logFile) {
            Add-Content -Path $logFile -Value $logLine -Encoding UTF8
        } else {
            # Create header if file doesn't exist
            $header = "timestamp,file,row_key,action,old_values_hash,new_values_hash,reason,operator,batch_id"
            Set-Content -Path $logFile -Value $header -Encoding UTF8
            Add-Content -Path $logFile -Value $logLine -Encoding UTF8
        }
        
        Write-Host "✅ Logged to remediation log" -ForegroundColor Green
    } else {
        Write-Host "⚠️  DRY RUN: Would remove $removedCount rows" -ForegroundColor Yellow
    }
} else {
    Write-Host "⚠️  No rows to remove" -ForegroundColor Yellow
}

Write-Host "`n✅ Task complete!" -ForegroundColor Green

