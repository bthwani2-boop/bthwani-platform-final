# Find missing files in inventory
$RepoRoot = Get-Location | Select-Object -ExpandProperty Path

Write-Host "Finding missing files..." -ForegroundColor Cyan

# Get Git files
$gitFiles = git ls-files --full-name 2>&1
if ($gitFiles -is [array]) {
    $gitFiles = $gitFiles | Where-Object { $_.Trim() -ne '' }
} else {
    $gitFiles = ($gitFiles -split "`n") | Where-Object { $_.Trim() -ne '' }
}

# Get JSON inventory
$jsonPath = Join-Path $RepoRoot "registry\FILE_INVENTORY_COMPLETE.json"
$jsonContent = Get-Content $jsonPath -Raw | ConvertFrom-Json
$jsonFiles = $jsonContent.files | ForEach-Object { $_.path }

Write-Host "Git files: $($gitFiles.Count)" -ForegroundColor Yellow
Write-Host "JSON files: $($jsonFiles.Count)" -ForegroundColor Yellow

# Find missing
$gitSet = [System.Collections.Generic.HashSet[string]]::new([System.StringComparer]::OrdinalIgnoreCase)
$gitFiles | ForEach-Object { $gitSet.Add($_) | Out-Null }

$jsonSet = [System.Collections.Generic.HashSet[string]]::new([System.StringComparer]::OrdinalIgnoreCase)
$jsonFiles | ForEach-Object { $jsonSet.Add($_) | Out-Null }

$missing = @()
foreach ($file in $gitFiles) {
    if (-not $jsonSet.Contains($file)) {
        $missing += $file
    }
}

Write-Host "`nMissing files ($($missing.Count)):" -ForegroundColor Red
$missing | ForEach-Object {
    $fullPath = Join-Path $RepoRoot $_
    $exists = Test-Path $fullPath
    Write-Host "  $_ $(if(-not $exists){'(NOT ON DISK)'}else{'(EXISTS)'})" -ForegroundColor $(if(-not $exists){"Yellow"}else{"Red"})
}
