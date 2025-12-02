param(
  [switch]$Fix
)

Write-Host "=== [GUARD] Searching for lock files (package-lock.json, yarn.lock) ==="

# نتجاهل أخطاء المجلدات المفقودة داخل node_modules
$locks = Get-ChildItem -Recurse -File -Include 'package-lock.json','yarn.lock' -ErrorAction SilentlyContinue |
  Where-Object { -not $_.FullName.Contains('node_modules') }

if (-not $locks) {
  Write-Host "No lockfiles found. OK."
  exit 0
}

Write-Host "Found lockfiles:"
$locks | Select-Object FullName | Format-Table -AutoSize

if (-not $Fix) {
  Write-Host "`nRun with -Fix to remove them from Git and disk:" -ForegroundColor Yellow
  Write-Host "  powershell -ExecutionPolicy Bypass -File scripts/guard-lock-files.ps1 -Fix"
  exit 1
}

foreach ($f in $locks) {
  Write-Host "Removing lockfile: $($f.FullName)"
  git ls-files --error-unmatch $f.FullName 2>$null
  if ($LASTEXITCODE -eq 0) {
    git rm --cached --force $f.FullName
  }
  Remove-Item -LiteralPath $f.FullName -Force
}

Write-Host "`nDone. Verify with: git status"
