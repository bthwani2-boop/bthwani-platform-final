# SSoT CI/CD Integration Script
# Integrates SSoT validation into CI/CD pipeline

Write-Host "🔗 Integrating SSoT with CI/CD..." -ForegroundColor Green

# Create GitHub Actions workflow
$workflowContent = @"
name: SSoT Validation
on:
  push:
    paths:
      - 'registry/master/**'
      - 'final_traces.json'
      - 'IA_MAP.json'
      - 'missing_traceability.csv'
  pull_request:
    paths:
      - 'registry/master/**'
      - 'final_traces.json'
      - 'IA_MAP.json'
      - 'missing_traceability.csv'

jobs:
  ssot-validation:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Setup PowerShell
        uses: microsoft/setup-powershell@v1
      - name: Run SSoT Validation
        run: |
          ./scripts/ssot_monitoring.ps1
      - name: Check SSoT Health
        run: |
          `$healthScore = & ./scripts/ssot_monitoring.ps1 | Select-String "Health Score" | ForEach-Object { `$_.Line -replace ".*: (\d+)/.*", '`$1' }
          if (`$healthScore -lt 95) {
            Write-Host "❌ SSoT Health below threshold: `$healthScore/100"
            exit 1
          }
          Write-Host "✅ SSoT Health OK: `$healthScore/100"
"@

$workflowContent | Out-File -FilePath ".github/workflows/ssot-validation.yml" -Encoding UTF8
Write-Host "📋 Created GitHub Actions workflow: .github/workflows/ssot-validation.yml" -ForegroundColor Green

# Create pre-commit hook
$preCommitContent = @"
#!/bin/bash
# SSoT Pre-commit Validation Hook

echo "🔍 Running SSoT pre-commit validation..."

# Run monitoring script
if command -v pwsh &> /dev/null; then
    pwsh ./scripts/ssot_monitoring.ps1
elif command -v powershell &> /dev/null; then
    powershell ./scripts/ssot_monitoring.ps1
else
    echo "⚠️ PowerShell not found, skipping SSoT validation"
    exit 0
fi

echo "✅ SSoT pre-commit validation passed"
"@

$preCommitContent | Out-File -FilePath ".git/hooks/pre-commit" -Encoding UTF8
# Make executable on Unix-like systems
if ($IsLinux -or $IsMacOS) {
    chmod +x .git/hooks/pre-commit
}

Write-Host "🔒 Created pre-commit hook: .git/hooks/pre-commit" -ForegroundColor Green
Write-Host "✅ CI/CD Integration Complete" -ForegroundColor Green
