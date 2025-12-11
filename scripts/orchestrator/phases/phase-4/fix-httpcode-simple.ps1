# Simple script to fix httpCode violations
param([string]$RepoRoot = "")

if ([string]::IsNullOrWhiteSpace($RepoRoot)) {
    $RepoRoot = "C:\Users\b\Documents\GitHub\bthwani-platform"
}

$file = Join-Path $RepoRoot "registry\master\Master_ROUTES_BACKEND.csv"
$content = Get-Content $file -Raw -Encoding UTF8
$lines = $content -split "`r?`n"

# Rows to fix (1-based): 31, 32, 104, 420, 534
$rowsToFix = @(31, 32, 104, 420, 534)
$fixed = 0

foreach ($rowNum in $rowsToFix) {
    $idx = $rowNum - 1
    if ($idx -ge 0 -and $idx -lt $lines.Count) {
        $line = $lines[$idx]
        # Replace ",ACTIVE" at the end (before record_status) with empty httpCode
        # Pattern: ...",ACTIVE,ACTIVE or ...",,ACTIVE
        if ($line -match ',ACTIVE,ACTIVE$') {
            $lines[$idx] = $line -replace ',ACTIVE,ACTIVE$', ',ACTIVE'
            $fixed++
        } elseif ($line -match ',,ACTIVE,ACTIVE$') {
            $lines[$idx] = $line -replace ',,ACTIVE,ACTIVE$', ',,ACTIVE'
            $fixed++
        } elseif ($line -match '",ACTIVE,ACTIVE$') {
            $lines[$idx] = $line -replace '",ACTIVE,ACTIVE$', '",ACTIVE'
            $fixed++
        }
    }
}

if ($fixed -gt 0) {
    # Backup
    $backup = Join-Path $RepoRoot "registry\ssot\archive\$(Get-Date -Format 'yyyyMMdd-HHmmss')"
    New-Item -ItemType Directory -Force -Path $backup | Out-Null
    Copy-Item $file (Join-Path $backup "Master_ROUTES_BACKEND.csv") -Force
    
    $lines | Set-Content $file -Encoding UTF8
    Write-Host "Fixed $fixed rows" -ForegroundColor Green
} else {
    Write-Host "No fixes needed" -ForegroundColor Gray
}

