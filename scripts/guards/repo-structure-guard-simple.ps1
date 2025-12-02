Write-Host "Simple Repository Structure Guard" -ForegroundColor Cyan

try {
    $config = Get-Content "config/STRUCT_REPO_TREE_TARGET.json" -Raw | ConvertFrom-Json
    Write-Host "Config loaded: $($config.title)" -ForegroundColor Green

    if (Test-Path "analytics") {
        Write-Host "Found analytics directory" -ForegroundColor Red
    } else {
        Write-Host "No analytics directory" -ForegroundColor Green
    }
} catch {
    Write-Host "Error: $($_.Exception.Message)" -ForegroundColor Red
}
