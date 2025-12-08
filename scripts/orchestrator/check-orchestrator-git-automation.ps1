# ============================================================
# GIT_MANUAL_ONLY Verification Script
# ============================================================
# This script checks that no orchestrator scripts contain
# git commit/push/gh commands that would violate GIT_MANUAL_ONLY
# ============================================================

$ErrorActionPreference = "Stop"

$RepoRoot = if ($PSScriptRoot) {
    Split-Path (Split-Path $PSScriptRoot -Parent) -Parent
} else {
    $PWD
}

$orchestratorDir = Join-Path $RepoRoot "scripts\orchestrator"

if (-not (Test-Path $orchestratorDir)) {
    Write-Host "[ERROR] Orchestrator directory not found: $orchestratorDir" -ForegroundColor Red
    exit 1
}

Write-Host "`n=== GIT_MANUAL_ONLY Verification ===" -ForegroundColor Cyan
Write-Host "Scanning: $orchestratorDir"
Write-Host ""

$violations = @()

# Patterns that violate GIT_MANUAL_ONLY
$forbiddenPatterns = @(
    @{ Pattern = 'git\s+commit'; Description = 'git commit' },
    @{ Pattern = 'git\s+push'; Description = 'git push' },
    @{ Pattern = 'gh\s+(pr|issue|release)'; Description = 'GitHub CLI commands' },
    @{ Pattern = 'Invoke-Git.*commit'; Description = 'Invoke-Git with commit' },
    @{ Pattern = 'Invoke-Git.*push'; Description = 'Invoke-Git with push' },
    @{ Pattern = '\.git/hooks'; Description = 'Direct .git/hooks modification' }
)

$ps1Files = Get-ChildItem -Path $orchestratorDir -Recurse -Filter "*.ps1" -File

foreach ($file in $ps1Files) {
    $content = Get-Content -Path $file.FullName -Raw -ErrorAction SilentlyContinue
    if (-not $content) { continue }
    
    $relativePath = $file.FullName.Replace($RepoRoot, '').TrimStart('\')
    
    foreach ($patternInfo in $forbiddenPatterns) {
        $matches = [regex]::Matches($content, $patternInfo.Pattern, [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)
        
        if ($matches.Count -gt 0) {
            # Check if it's a legitimate case (comment, documentation, or error message)
            $isViolation = $false
            foreach ($match in $matches) {
                $lineNum = ($content.Substring(0, $match.Index) -split "`n").Count
                $line = ($content -split "`n")[$lineNum - 1]
                
                # Skip if it's in a comment or error message about being disabled
                if ($line -match '^\s*#|GIT_MANUAL_ONLY|disabled|blocked|NEVER allowed') {
                    continue
                }
                
                $isViolation = $true
                $violations += [PSCustomObject]@{
                    File = $relativePath
                    Line = $lineNum
                    Pattern = $patternInfo.Description
                    Context = $line.Trim()
                }
            }
        }
    }
}

# Check .git/hooks for active hooks
$hooksPath = Join-Path $RepoRoot ".git\hooks"
if (Test-Path $hooksPath) {
    $activeHooks = Get-ChildItem -Path $hooksPath -File | 
        Where-Object { $_.Extension -ne '.sample' -and $_.Name -notlike '*.disabled_*' }
    
    if ($activeHooks.Count -gt 0) {
        Write-Host "[WARNING] Active Git hooks found:" -ForegroundColor Yellow
        foreach ($hook in $activeHooks) {
            Write-Host "  - $($hook.Name)" -ForegroundColor Yellow
            $violations += [PSCustomObject]@{
                File = ".git/hooks/$($hook.Name)"
                Line = 0
                Pattern = "Active Git hook"
                Context = "Hook is active (should be disabled)"
            }
        }
        Write-Host ""
    }
}

# Report results
if ($violations.Count -eq 0) {
    Write-Host "[OK] No GIT_MANUAL_ONLY violations found." -ForegroundColor Green
    Write-Host ""
    Write-Host "Summary:" -ForegroundColor Cyan
    Write-Host "  - Scanned $($ps1Files.Count) PowerShell scripts" -ForegroundColor White
    Write-Host "  - No git commit/push/gh commands found" -ForegroundColor White
    Write-Host "  - All Git hooks are disabled or sample files only" -ForegroundColor White
    Write-Host ""
    exit 0
} else {
    Write-Host "[VIOLATION] Found $($violations.Count) potential GIT_MANUAL_ONLY violations:" -ForegroundColor Red
    Write-Host ""
    
    foreach ($v in $violations) {
        Write-Host "File: $($v.File)" -ForegroundColor Yellow
        if ($v.Line -gt 0) {
            Write-Host "  Line $($v.Line): $($v.Pattern)" -ForegroundColor Red
            Write-Host "  Context: $($v.Context)" -ForegroundColor Gray
        } else {
            Write-Host "  Issue: $($v.Pattern)" -ForegroundColor Red
            Write-Host "  Context: $($v.Context)" -ForegroundColor Gray
        }
        Write-Host ""
    }
    
    Write-Host "[ACTION REQUIRED]" -ForegroundColor Red
    Write-Host "These violations must be resolved to maintain GIT_MANUAL_ONLY compliance." -ForegroundColor Yellow
    Write-Host ""
    exit 1
}
