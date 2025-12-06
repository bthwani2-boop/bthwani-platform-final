Set-Location $PSScriptRoot\..
Write-Host "Current directory: $(Get-Location)"
Write-Host "Current branch: $(git branch --show-current)"
Write-Host "`nAdding all changes..."
git add -A
Write-Host "`nChecking status..."
git status --short | Select-Object -First 30
Write-Host "`nCreating commit..."
git commit -m "chore: add execution reports and orchestrator utilities

- Add comprehensive execution verification reports
- Add repository orchestrator PowerShell scripts  
- Update package.json and analysis scripts
- Add orchestrator reports and self-check utilities"
Write-Host "`nCommit result:"
git log -1 --oneline
Write-Host "`nFinal status:"
git status --short
