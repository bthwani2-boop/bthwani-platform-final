$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot\..

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Git Commit Process" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Check current branch
$branch = git branch --show-current
Write-Host "Current branch: $branch" -ForegroundColor Yellow
Write-Host ""

# Check status before
Write-Host "Checking status before commit..." -ForegroundColor Yellow
$statusBefore = git status --porcelain
$changeCount = ($statusBefore | Measure-Object -Line).Lines
Write-Host "Found $changeCount changes" -ForegroundColor Yellow
Write-Host ""

# Stage all changes
Write-Host "Staging all changes..." -ForegroundColor Yellow
git add -A
if ($LASTEXITCODE -ne 0) {
    Write-Host "ERROR: Failed to stage changes" -ForegroundColor Red
    exit 1
}
Write-Host "✓ All changes staged" -ForegroundColor Green
Write-Host ""

# Create commit
Write-Host "Creating commit..." -ForegroundColor Yellow
$commitMessage = @"
fix: resolve duplicate files_created key and add execution reports

- Remove duplicate files_created key in session-context.json
- Add comprehensive execution verification reports
- Add repository orchestrator PowerShell scripts
- Update package.json and analysis scripts
- Add orchestrator reports and self-check utilities
"@

git commit -m $commitMessage
if ($LASTEXITCODE -ne 0) {
    Write-Host "ERROR: Failed to create commit" -ForegroundColor Red
    exit 1
}
Write-Host "✓ Commit created successfully" -ForegroundColor Green
Write-Host ""

# Show last commit
Write-Host "Last commit:" -ForegroundColor Yellow
git log -1 --oneline --no-decorate
Write-Host ""

# Push to remote
Write-Host "Pushing to origin/$branch..." -ForegroundColor Yellow
git push origin $branch
if ($LASTEXITCODE -ne 0) {
    Write-Host "ERROR: Failed to push to remote" -ForegroundColor Red
    exit 1
}
Write-Host "✓ Pushed to origin/$branch successfully" -ForegroundColor Green
Write-Host ""

# Check status after
Write-Host "Checking status after commit..." -ForegroundColor Yellow
$statusAfter = git status --porcelain
$remainingCount = ($statusAfter | Measure-Object -Line).Lines
if ($remainingCount -eq 0) {
    Write-Host "✓ All changes committed and pushed!" -ForegroundColor Green
} else {
    Write-Host "⚠ Warning: $remainingCount changes still remain" -ForegroundColor Yellow
    git status --short | Select-Object -First 10
}
Write-Host ""

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Process Complete!" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
