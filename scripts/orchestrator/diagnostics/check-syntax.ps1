# Syntax Check Script for PDDR Files
$ErrorActionPreference = "Stop"

Write-Host "=== PDDR Syntax Deep Check ===" -ForegroundColor Cyan
Write-Host ""

$files = @(
    "scripts/orchestrator/run-pdd.ps1",
    "scripts/orchestrator/diagnostics/pddr-generator.ps1",
    "scripts/orchestrator/diagnostics/pddr-sections.ps1",
    "scripts/orchestrator/diagnostics/pddr-sections-complete.ps1",
    "scripts/orchestrator/diagnostics/pddr-deep-enhancements.ps1",
    "scripts/orchestrator/diagnostics/pddr-exports.ps1"
)

$allOk = $true

foreach ($file in $files) {
    if (-not (Test-Path $file)) {
        Write-Host "$file : MISSING" -ForegroundColor Red
        $allOk = $false
        continue
    }
    
    try {
        $tokens = $null
        $errors = $null
        $fullPath = (Resolve-Path $file).Path
        $ast = [System.Management.Automation.Language.Parser]::ParseFile($fullPath, [ref]$tokens, [ref]$errors)
        
        if ($errors -and $errors.Count -gt 0) {
            Write-Host "$file : SYNTAX ERRORS" -ForegroundColor Red
            foreach ($e in $errors) {
                Write-Host ("  Line {0}, Column {1}" -f $e.Extent.StartLineNumber, $e.Extent.StartColumnNumber) -ForegroundColor Yellow
                Write-Host ("  Text : {0}" -f $e.Extent.Text.Trim()) -ForegroundColor Gray
                Write-Host ("  Error: {0}" -f $e.Message) -ForegroundColor Red
                Write-Host "  ----------------------------------------"
            }
            $allOk = $false
        } else {
            Write-Host "$file : OK" -ForegroundColor Green
        }
    } catch {
        Write-Host "$file : EXCEPTION" -ForegroundColor Red
        Write-Host ("  $_" -f $_.Exception.Message) -ForegroundColor Yellow
        $allOk = $false
    }
}

Write-Host ""
if ($allOk) {
    Write-Host "All files passed syntax check!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Testing pdd -Quick..." -ForegroundColor Cyan
    try {
        & pdd -Quick
    } catch {
        Write-Host "pdd -Quick failed:" -ForegroundColor Red
        Write-Host $_.Exception.Message -ForegroundColor Red
        if ($_.InvocationInfo) {
            Write-Host ("Source: {0}" -f $_.InvocationInfo.ScriptName) -ForegroundColor Yellow
            Write-Host ("Line  : {0}" -f $_.InvocationInfo.ScriptLineNumber) -ForegroundColor Yellow
        }
    }
} else {
    Write-Host "Some files have syntax errors. Please fix them first." -ForegroundColor Red
}

