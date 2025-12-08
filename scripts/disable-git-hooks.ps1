# ============================================================
# Disable All Git Hooks (GIT_MANUAL_ONLY)
# ============================================================

$ErrorActionPreference = "Stop"

$RepoRoot = if ($PSScriptRoot) {
    Split-Path (Split-Path $PSScriptRoot -Parent) -Parent
} else {
    $PWD
}

$hooksPath = Join-Path $RepoRoot ".git\hooks"

if (-not (Test-Path $hooksPath)) {
    Write-Host "[INFO] No .git/hooks directory found. Nothing to disable." -ForegroundColor Yellow
    exit 0
}

Write-Host "`n=== Disabling All Active Git Hooks (GIT_MANUAL_ONLY) ===" -ForegroundColor Cyan
Write-Host ""

$hooksToDisable = @("pre-commit", "post-commit", "post-commit.bat", "post-merge", "post-checkout")
$disabledCount = 0

foreach ($hookName in $hooksToDisable) {
    $hookPath = Join-Path $hooksPath $hookName
    
    if (Test-Path $hookPath) {
        $timestamp = Get-Date -Format "yyyyMMdd-HHmmss"
        $newName = "$hookName.disabled_$timestamp"
        $newPath = Join-Path $hooksPath $newName
        
        try {
            Rename-Item -Path $hookPath -NewName $newName -Force
            Write-Host "✓ Disabled: $hookName -> $newName" -ForegroundColor Green
            $disabledCount++
        } catch {
            Write-Host "✗ Failed to disable: $hookName - $_" -ForegroundColor Red
        }
    }
}

# Check for any other non-sample, non-disabled files
$remainingHooks = Get-ChildItem -Path $hooksPath -File | 
    Where-Object { 
        $_.Extension -ne '.sample' -and 
        $_.Name -notlike '*.disabled_*' 
    }

if ($remainingHooks.Count -gt 0) {
    Write-Host ""
    Write-Host "[WARNING] Found additional active hooks:" -ForegroundColor Yellow
    foreach ($hook in $remainingHooks) {
        Write-Host "  - $($hook.Name)" -ForegroundColor Yellow
        $timestamp = Get-Date -Format "yyyyMMdd-HHmmss"
        $newName = "$($hook.Name).disabled_$timestamp"
        try {
            Rename-Item -Path $hook.FullName -NewName $newName -Force
            Write-Host "    → Disabled: $newName" -ForegroundColor Green
            $disabledCount++
        } catch {
            Write-Host "    → Failed: $_" -ForegroundColor Red
        }
    }
}

Write-Host ""
if ($disabledCount -gt 0) {
    Write-Host "[OK] Disabled $disabledCount hook(s). All git hooks are now inactive." -ForegroundColor Green
} else {
    Write-Host "[INFO] No active hooks found to disable." -ForegroundColor Yellow
}

# Verify final state
Write-Host ""
Write-Host "Active hooks remaining:" -ForegroundColor Cyan
$active = Get-ChildItem -Path $hooksPath -File | 
    Where-Object { 
        $_.Extension -ne '.sample' -and 
        $_.Name -notlike '*.disabled_*' 
    }

if ($active.Count -eq 0) {
    Write-Host "  ✓ None (all disabled or sample files only)" -ForegroundColor Green
} else {
    Write-Host "  ✗ $($active.Count) active hook(s) remain:" -ForegroundColor Red
    foreach ($hook in $active) {
        Write-Host "    - $($hook.Name)" -ForegroundColor Red
    }
}

Write-Host ""
