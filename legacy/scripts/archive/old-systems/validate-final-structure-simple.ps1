# Simple Final Structure Validation

Write-Host "Final Repository Structure Validation" -ForegroundColor Cyan

$config = Get-Content "config/STRUCT_REPO_TREE_TARGET.json" -Raw | ConvertFrom-Json
Write-Host "Loaded config: $($config.title)" -ForegroundColor Green

# Check key directories
$keyDirs = @('contracts', 'registry', 'config', 'scripts', 'docs', 'reports', 'legacy')
$missing = @()

foreach ($dir in $keyDirs) {
    if (-not (Test-Path $dir)) {
        $missing += $dir
        Write-Host "MISSING: $dir" -ForegroundColor Red
    } else {
        Write-Host "OK: $dir" -ForegroundColor Green
    }
}

# Check SSoT files
$ssotFiles = @(
    'contracts/master/Master_OpenAPI.yaml',
    'contracts/ui/Master_SCREENS_CATALOG.csv',
    'contracts/trace/Master_TRACEABILITY.csv',
    'config/STRUCT_REPO_TREE_TARGET.json',
    'registry/SSoT_INDEX.json'
)

foreach ($file in $ssotFiles) {
    if (-not (Test-Path $file)) {
        $missing += $file
        Write-Host "MISSING SSOT: $file" -ForegroundColor Red
    } else {
        Write-Host "OK SSOT: $file" -ForegroundColor Green
    }
}

if ($missing.Count -eq 0) {
    Write-Host "SUCCESS: All key components present" -ForegroundColor Green
} else {
    Write-Host "ISSUES: $($missing.Count) missing components" -ForegroundColor Red
}
