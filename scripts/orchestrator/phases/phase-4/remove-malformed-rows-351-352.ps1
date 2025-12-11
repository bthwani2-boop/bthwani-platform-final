# Remove malformed rows 351 and 352 (they contain code fragments, not valid CSV data)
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

# Check lines 351 and 352 (indices 350 and 351)
$linesToRemove = @()
for ($i = 349; $i -le 351; $i++) {
    if ($i -lt $lines.Count) {
        $line = $lines[$i]
        $lineNum = $i + 1
        Write-Host "`nLine $lineNum (index $i):" -ForegroundColor Yellow
        Write-Host $line -ForegroundColor Gray
        
        # Check if line looks like code fragment (starts with async, @Body, etc.)
        if ($line -match '^(async|@Body|@Request|@Require|@UseGuards)') {
            Write-Host "  ⚠️  Malformed line (code fragment) - marking for removal" -ForegroundColor Red
            $linesToRemove += $i
        } elseif ($line -match '^[^,]*,\s*,\s*,\s*,\s*,\s*,\s*,\s*,\s*,\s*,\s*,\s*,\s*,\s*,\s*,\s*DUPLICATE_NORMALIZED') {
            Write-Host "  ⚠️  Malformed line (mostly empty with DUPLICATE_NORMALIZED) - marking for removal" -ForegroundColor Red
            $linesToRemove += $i
        } else {
            Write-Host "  ✅ Line looks valid" -ForegroundColor Green
        }
    }
}

# Remove malformed lines
if ($linesToRemove.Count -gt 0) {
    Write-Host "`nFound $($linesToRemove.Count) malformed lines to remove" -ForegroundColor Yellow
    
    # Save removed lines
    $toBeRemovedDir = Join-Path $repoRoot "registry\ssot\to_be_removed"
    New-Item -ItemType Directory -Force -Path $toBeRemovedDir | Out-Null
    $removedFile = Join-Path $toBeRemovedDir "Master_ROUTES_BACKEND_malformed_$timestamp.csv"
    
    $removedLines = @()
    foreach ($idx in $linesToRemove) {
        $removedLines += $lines[$idx]
    }
    $removedLines | Set-Content -Path $removedFile -Encoding UTF8
    Write-Host "✅ Removed lines saved to: $removedFile" -ForegroundColor Green
    
    # Remove from main file (sort descending to avoid index shifting)
    $linesToRemove = $linesToRemove | Sort-Object -Descending
    foreach ($idx in $linesToRemove) {
        $lines = $lines[0..($idx-1)] + $lines[($idx+1)..($lines.Count-1)]
    }
    
    # Save fixed file
    $lines | Set-Content -Path $csvFile -Encoding UTF8
    Write-Host "✅ Fixed CSV saved (now has $($lines.Count) lines)" -ForegroundColor Green
    
    # Log
    $remediationDir = Join-Path $repoRoot "registry\ssot\remediation"
    New-Item -ItemType Directory -Force -Path $remediationDir | Out-Null
    $logFile = Join-Path $remediationDir "ssot-remediation-log.csv"
    $logLine = "$(Get-Date -Format 'yyyy-MM-ddTHH:mm:ss.fffffffK'),registry/master/Master_ROUTES_BACKEND.csv,rows_351_352,REMOVE_MALFORMED,0,0,Removed $($linesToRemove.Count) malformed lines (code fragments),remove-malformed-rows-351-352,$timestamp"
    
    if (Test-Path $logFile) {
        Add-Content -Path $logFile -Value $logLine -Encoding UTF8
    } else {
        $header = "timestamp,file,row_key,action,old_values_hash,new_values_hash,reason,operator,batch_id"
        Set-Content -Path $logFile -Value $header -Encoding UTF8
        Add-Content -Path $logFile -Value $logLine -Encoding UTF8
    }
    
    Write-Host "✅ Logged to remediation log" -ForegroundColor Green
} else {
    Write-Host "`n✅ No malformed lines found!" -ForegroundColor Green
}

Write-Host "`n✅ Task complete!" -ForegroundColor Green

