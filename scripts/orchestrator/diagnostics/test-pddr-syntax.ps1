$ErrorActionPreference = "Stop"

Write-Host "=== PDDR Syntax Deep Check ===" -ForegroundColor Cyan

# 1) تأكيد أننا في جذر الريبو
if (-not (Test-Path ".\package.json")) {
  Write-Host "⚠️ انت لست في جذر الريبو" -ForegroundColor Yellow
  exit 1
}

# 2) قائمة كل سكربتات PDDR المهمة
$files = @(
  "scripts/orchestrator/run-pdd.ps1",
  "scripts/orchestrator/diagnostics/pddr-generator.ps1",
  "scripts/orchestrator/diagnostics/pddr-sections.ps1",
  "scripts/orchestrator/diagnostics/pddr-sections-complete.ps1",
  "scripts/orchestrator/diagnostics/pddr-deep-enhancements.ps1",
  "scripts/orchestrator/diagnostics/pddr-exports.ps1"
)

function Test-FileSyntax([string]$path) {
  $full = Resolve-Path $path -ErrorAction SilentlyContinue
  if (-not $full) {
    Write-Host "$path : MISSING" -ForegroundColor Red
    return
  }

  $tokens = $null
  $errors = $null
  $ast = [System.Management.Automation.Language.Parser]::ParseFile(
    $full.Path,
    [ref]$tokens,
    [ref]$errors
  )
  if (-not $errors -or $errors.Count -eq 0) {
    Write-Host "$path : OK" -ForegroundColor Green
  }
  else {
    Write-Host "$path : SYNTAX ERRORS" -ForegroundColor Red
    foreach ($e in $errors) {
      Write-Host ("  Line {0}, Column {1}" -f $e.Extent.StartLineNumber, $e.Extent.StartColumnNumber) -ForegroundColor Yellow
      Write-Host ("  Text : {0}" -f $e.Extent.Text.Trim()) -ForegroundColor Gray
      Write-Host ("  Error: {0}" -f $e.Message) -ForegroundColor Red
      Write-Host "  ----------------------------------------"
    }
  }
}

Write-Host "`n[1] Checking syntax for PDDR files..." -ForegroundColor Cyan
foreach ($f in $files) {
  Test-FileSyntax $f
}

Write-Host "`n[2] Running pdd -Quick to confirm..." -ForegroundColor Cyan
try {
  & pdd -Quick
}
catch {
  Write-Host "pdd -Quick threw an exception:" -ForegroundColor Red
  Write-Host $_.Exception.Message -ForegroundColor Red
  if ($_.InvocationInfo) {
    Write-Host ("Source: {0}" -f $_.InvocationInfo.ScriptName) -ForegroundColor Yellow
    Write-Host ("Line  : {0}" -f $_.InvocationInfo.ScriptLineNumber) -ForegroundColor Yellow
    Write-Host ("Text  : {0}" -f $_.InvocationInfo.Line.Trim()) -ForegroundColor Gray
  }
}

