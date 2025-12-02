# ============================================================
#  BThwani - Fix step-up crypto requires + SharedModule parse
#  Usage: Run from repo root:
#    powershell -ExecutionPolicy Bypass -File scripts/fix-stepup-and-shared.ps1
# ============================================================

$ErrorActionPreference = "Stop"

Write-Host "============================================================"
Write-Host "  BThwani - Fix step-up + shared.module.ts and re-run lint"
Write-Host "  RepoRoot: $(Get-Location)"
Write-Host "  Time    : $(Get-Date)"
Write-Host "============================================================"
Write-Host ""

$repoRoot = Get-Location

# ------------------------------------------------------------
# Step 1) Fix require('crypto').randomUUID() in step-up files
# ------------------------------------------------------------

Write-Host "Step 1) Patching step-up files (crypto requires -> randomUUID import)..."
Write-Host "------------------------------------------------------------"

$stepUpFiles = @(
  "src/core/controllers/step-up.controller.ts",
  "src/core/guards/step-up.guard.ts",
  "src/core/services/step-up.service.ts"
)

foreach ($relPath in $stepUpFiles) {
  $fullPath = Join-Path $repoRoot $relPath

  if (-not (Test-Path $fullPath)) {
    Write-Host "Skip (not found): $relPath" -ForegroundColor Yellow
    continue
  }

  $text = Get-Content $fullPath -Raw
  $originalText = $text

  $importAdded = $false
  $replacements = 0

  # 1. Inject "import { randomUUID } from 'crypto';" إذا لم يكن موجوداً
  if ($text -notmatch "from\s+['""]crypto['""]" -and $text -notmatch "randomUUID\s*\(") {
    $lines = $text -split "`n"
    $importMatches = Select-String -InputObject $lines -Pattern '^\s*import\s'

    $importLine = "import { randomUUID } from 'crypto';"

    if ($importMatches) {
      $idx = ($importMatches | Select-Object -Last 1).LineNumber
      # LineNumber هي 1-based
      $before = $lines[0..($idx-1)]
      $after  = $lines[$idx..($lines.Length-1)]

      $newLines = @()
      $newLines += $before
      $newLines += $importLine
      $newLines += $after
      $text = $newLines -join "`n"
    } else {
      # لا يوجد import، ضعها في أول الملف
      $text = $importLine + "`n" + $text
    }

    $importAdded = $true
  }

  # 2. استبدال require('crypto').randomUUID() --> randomUUID()
  $patternSingle = "require\('crypto'\)\.randomUUID\(\)"
  $patternDouble = "require\(""crypto""\)\.randomUUID\(\)"

  $newText = [regex]::Replace($text, $patternSingle, {
    $script:replacements += 1
    "randomUUID()"
  })

  $newText = [regex]::Replace($newText, $patternDouble, {
    $script:replacements += 1
    "randomUUID()"
  })

  if ($newText -ne $originalText) {
    Set-Content -Path $fullPath -Value $newText -Encoding UTF8
    Write-Host ("Patched: {0} (importAdded={1}, replacements={2})" -f $relPath, $importAdded, $replacements)
  } else {
    Write-Host ("No changes needed: {0}" -f $relPath)
  }
}

Write-Host ""

# ------------------------------------------------------------
# Step 2) Try to fix SharedModule parse error (line 59 ',')
# ------------------------------------------------------------

Write-Host "Step 2) Attempting to fix src/shared/shared.module.ts parse issue..."
Write-Host "------------------------------------------------------------"

$sharedPath = Join-Path $repoRoot "src/shared/shared.module.ts"

if (Test-Path $sharedPath) {
  $text = Get-Content $sharedPath -Raw
  $orig = $text

  # نفترض النمط:
  #   inject: ['ConfigService'],
  #   controllers: [...]
  # ونضيف "]" قبل controllers
  $pattern = 'inject:\s*\[''ConfigService''\],\s*\r?\n\s*controllers:'
  $replacement = "inject: ['ConfigService'],`r`n  ],`r`n  controllers:"

  $newText = [regex]::Replace($text, $pattern, $replacement, [System.Text.RegularExpressions.RegexOptions]::Multiline)

  if ($newText -ne $text) {
    Set-Content -Path $sharedPath -Value $newText -Encoding UTF8
    Write-Host "Patched providers/controllers block in src/shared/shared.module.ts"
  } else {
    Write-Host "Pattern not found. SharedModule not auto-patched; please open src/shared/shared.module.ts around the controllers/providers block and fix manually." -ForegroundColor Yellow
  }
} else {
  Write-Host "SharedModule file not found at src/shared/shared.module.ts" -ForegroundColor Yellow
}

Write-Host ""

# ------------------------------------------------------------
# Step 3) Re-run ESLint
# ------------------------------------------------------------

Write-Host "Step 3) Running ESLint: pnpm run lint"
Write-Host "------------------------------------------------------------"

try {
  pnpm run lint
} catch {
  Write-Host ""
  Write-Host "ESLint finished with errors. Check the output above for any remaining issues." -ForegroundColor Red
  throw
}

Write-Host ""
Write-Host "All done."
Write-Host "============================================================"
