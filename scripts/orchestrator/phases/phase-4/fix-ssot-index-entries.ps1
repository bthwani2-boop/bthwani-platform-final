# Fix SSOT_INDEX.json entries field validation issue
$repoRoot = $PSScriptRoot | Split-Path -Parent | Split-Path -Parent | Split-Path -Parent | Split-Path -Parent
$jsonFile = Join-Path $repoRoot "registry\SSOT_INDEX.json"

# Create backup
$archiveDir = Join-Path $repoRoot "registry\ssot\archive"
New-Item -ItemType Directory -Force -Path $archiveDir | Out-Null
$timestamp = Get-Date -Format "yyyyMMddHHmmss"
$backupFile = Join-Path $archiveDir "SSOT_INDEX_$timestamp.json"
Copy-Item $jsonFile $backupFile
Write-Host "✅ Backup created: $backupFile" -ForegroundColor Green

# Read JSON
$jsonContent = Get-Content $jsonFile -Raw -Encoding UTF8
$jsonObject = $jsonContent | ConvertFrom-Json

# Ensure entries field exists and is an array
if (-not $jsonObject.PSObject.Properties.Name -contains 'entries') {
    Write-Host "⚠️  Adding missing 'entries' field" -ForegroundColor Yellow
    $jsonObject | Add-Member -MemberType NoteProperty -Name "entries" -Value @()
} elseif ($jsonObject.entries -isnot [Array]) {
    Write-Host "⚠️  Converting 'entries' to array" -ForegroundColor Yellow
    $jsonObject.entries = @($jsonObject.entries)
}

# Save fixed JSON (pretty formatted)
$jsonObject | ConvertTo-Json -Depth 100 | Set-Content -Path $jsonFile -Encoding UTF8
Write-Host "✅ Fixed SSOT_INDEX.json" -ForegroundColor Green

# Log to remediation log
$remediationDir = Join-Path $repoRoot "registry\ssot\remediation"
New-Item -ItemType Directory -Force -Path $remediationDir | Out-Null
$logFile = Join-Path $remediationDir "ssot-remediation-log.csv"
$logLine = "$(Get-Date -Format 'yyyy-MM-ddTHH:mm:ss.fffffffK'),registry/SSOT_INDEX.json,entries,FIXED_SCHEMA,0,0,Ensured entries field exists as array,fix-ssot-index-entries,$timestamp"

if (Test-Path $logFile) {
    Add-Content -Path $logFile -Value $logLine -Encoding UTF8
} else {
    $header = "timestamp,file,row_key,action,old_values_hash,new_values_hash,reason,operator,batch_id"
    Set-Content -Path $logFile -Value $header -Encoding UTF8
    Add-Content -Path $logFile -Value $logLine -Encoding UTF8
}

Write-Host "✅ Logged to remediation log" -ForegroundColor Green

