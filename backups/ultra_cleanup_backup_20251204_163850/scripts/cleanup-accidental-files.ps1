$paths = @(
  '$null',
  'where.exe'
)

foreach ($p in $paths) {
  if (Test-Path -LiteralPath $p) {
    Write-Host "Removing accidental file: $p"

    # إزالة من Git إن كان متتبع
    git ls-files --error-unmatch $p 2>$null
    if ($LASTEXITCODE -eq 0) {
      git rm --cached --force $p
    }

    Remove-Item -LiteralPath $p -Force
  }
}

Write-Host "Done. Verify with: git status"
