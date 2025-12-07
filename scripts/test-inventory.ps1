# Quick test script
$RepoRoot = $PWD.Path
Write-Host "Repo root: $RepoRoot" -ForegroundColor Green

$OutputPath = Join-Path $RepoRoot "registry\REPO_FILE_INVENTORY.json"
Write-Host "Output path: $OutputPath" -ForegroundColor Green

# Test if we can write
$testData = @{
    test = "data"
    timestamp = (Get-Date).ToString("o")
}

$json = $testData | ConvertTo-Json
$dir = Split-Path -Parent $OutputPath
if (-not (Test-Path $dir)) {
    New-Item -ItemType Directory -Path $dir -Force | Out-Null
    Write-Host "Created directory: $dir" -ForegroundColor Yellow
}

$json | Out-File -FilePath $OutputPath -Encoding UTF8
Write-Host "Test file written to: $OutputPath" -ForegroundColor Green

if (Test-Path $OutputPath) {
    Write-Host "SUCCESS: File exists!" -ForegroundColor Green
    $file = Get-Item $OutputPath
    Write-Host "Size: $($file.Length) bytes" -ForegroundColor Cyan
} else {
    Write-Host "FAILED: File does not exist" -ForegroundColor Red
}
