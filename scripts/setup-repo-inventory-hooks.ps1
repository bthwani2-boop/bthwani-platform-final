# ======================================================
# Setup Repository Inventory Git Hooks
# ======================================================
# Configures git hooks to automatically update
# the repository file inventory
# ======================================================

param(
    [string]$RepoRoot = ""
)

if ([string]::IsNullOrEmpty($RepoRoot)) {
    # Try to find repo root from script location
    $scriptPath = $MyInvocation.MyCommand.Path
    if ($scriptPath) {
        $RepoRoot = (Get-Item $scriptPath).Directory.Parent.Parent.FullName
    } else {
        $RepoRoot = $PWD.Path
    }
}

try {
    $RepoRoot = (Resolve-Path $RepoRoot).Path
} catch {
    $RepoRoot = $PWD.Path
}
$HooksDir = Join-Path $RepoRoot ".git\hooks"
$InventoryScript = Join-Path $RepoRoot "scripts\repo-file-inventory.ps1"

if (-not (Test-Path $HooksDir)) {
    Write-Error "Git hooks directory not found: $HooksDir"
    exit 1
}

# ======================================================
# Pre-Commit Hook
# ======================================================

$preCommitContent = @"
@echo off
rem Pre-commit hook: Update repository file inventory
rem This ensures the inventory is updated before each commit

setlocal

set REPO_ROOT=%~dp0..\..
set INVENTORY_SCRIPT_FULL=%REPO_ROOT%\scripts\generate-repo-inventory-full.js
set INVENTORY_SCRIPT_COMPLETE=%REPO_ROOT%\scripts\generate-repo-inventory-complete.js
set INVENTORY_SCRIPT_JS=%REPO_ROOT%\scripts\generate-repo-inventory.js
set INVENTORY_SCRIPT_PS1=%REPO_ROOT%\scripts\repo-file-inventory.ps1

rem Try full scan first (includes all files on disk), fallback to others
if exist "%INVENTORY_SCRIPT_FULL%" (
    node "%INVENTORY_SCRIPT_FULL%" >nul 2>&1
) else if exist "%INVENTORY_SCRIPT_COMPLETE%" (
    node "%INVENTORY_SCRIPT_COMPLETE%" >nul 2>&1
    if errorlevel 1 (
        if exist "%INVENTORY_SCRIPT_JS%" (
            node "%INVENTORY_SCRIPT_JS%" >nul 2>&1
        ) else if exist "%INVENTORY_SCRIPT_PS1%" (
            pwsh -ExecutionPolicy Bypass -NoProfile -File "%INVENTORY_SCRIPT_PS1%" -Quiet >nul 2>&1
        )
    ) else (
        git add registry\REPO_FILE_INVENTORY.json >nul 2>&1
    )
) else if exist "%INVENTORY_SCRIPT_JS%" (
    node "%INVENTORY_SCRIPT_JS%" >nul 2>&1
    if errorlevel 1 (
        if exist "%INVENTORY_SCRIPT_PS1%" (
            pwsh -ExecutionPolicy Bypass -NoProfile -File "%INVENTORY_SCRIPT_PS1%" -Quiet >nul 2>&1
        )
    ) else (
        git add registry\REPO_FILE_INVENTORY.json >nul 2>&1
    )
) else if exist "%INVENTORY_SCRIPT_PS1%" (
    pwsh -ExecutionPolicy Bypass -NoProfile -File "%INVENTORY_SCRIPT_PS1%" -Quiet >nul 2>&1
    if not errorlevel 1 (
        git add registry\REPO_FILE_INVENTORY.json >nul 2>&1
    )
)

endlocal
exit 0
"@

$preCommitPath = Join-Path $HooksDir "pre-commit"
$preCommitContent | Out-File -FilePath $preCommitPath -Encoding ASCII -NoNewline
Write-Host "[ OK  ] Created/updated pre-commit hook" -ForegroundColor Green

# ======================================================
# Post-Commit Hook
# ======================================================

$postCommitContent = @"
@echo off
rem Post-commit hook: Update repository file inventory
rem This ensures the inventory is updated after each commit

setlocal

set REPO_ROOT=%~dp0..\..
set INVENTORY_SCRIPT_FULL=%REPO_ROOT%\scripts\generate-repo-inventory-full.js
set INVENTORY_SCRIPT_COMPLETE=%REPO_ROOT%\scripts\generate-repo-inventory-complete.js
set INVENTORY_SCRIPT_JS=%REPO_ROOT%\scripts\generate-repo-inventory.js
set INVENTORY_SCRIPT_PS1=%REPO_ROOT%\scripts\repo-file-inventory.ps1

rem Try full scan first (includes all files on disk), fallback to others
if exist "%INVENTORY_SCRIPT_FULL%" (
    node "%INVENTORY_SCRIPT_FULL%" >nul 2>&1
) else if exist "%INVENTORY_SCRIPT_COMPLETE%" (
    node "%INVENTORY_SCRIPT_COMPLETE%" >nul 2>&1
) else if exist "%INVENTORY_SCRIPT_JS%" (
    node "%INVENTORY_SCRIPT_JS%" >nul 2>&1
) else if exist "%INVENTORY_SCRIPT_PS1%" (
    pwsh -ExecutionPolicy Bypass -NoProfile -File "%INVENTORY_SCRIPT_PS1%" -Quiet >nul 2>&1
)

endlocal
exit 0
"@

$postCommitPath = Join-Path $HooksDir "post-commit"
$postCommitContent | Out-File -FilePath $postCommitPath -Encoding ASCII -NoNewline
Write-Host "[ OK  ] Created/updated post-commit hook" -ForegroundColor Green

# ======================================================
# Post-Merge Hook
# ======================================================

$postMergeContent = @"
@echo off
rem Post-merge hook: Update repository file inventory after merge

setlocal

set REPO_ROOT=%~dp0..\..
set INVENTORY_SCRIPT_FULL=%REPO_ROOT%\scripts\generate-repo-inventory-full.js
set INVENTORY_SCRIPT_COMPLETE=%REPO_ROOT%\scripts\generate-repo-inventory-complete.js
set INVENTORY_SCRIPT_JS=%REPO_ROOT%\scripts\generate-repo-inventory.js
set INVENTORY_SCRIPT_PS1=%REPO_ROOT%\scripts\repo-file-inventory.ps1

rem Try full scan first (includes all files on disk), fallback to others
if exist "%INVENTORY_SCRIPT_FULL%" (
    node "%INVENTORY_SCRIPT_FULL%" >nul 2>&1
) else if exist "%INVENTORY_SCRIPT_COMPLETE%" (
    node "%INVENTORY_SCRIPT_COMPLETE%" >nul 2>&1
) else if exist "%INVENTORY_SCRIPT_JS%" (
    node "%INVENTORY_SCRIPT_JS%" >nul 2>&1
) else if exist "%INVENTORY_SCRIPT_PS1%" (
    pwsh -ExecutionPolicy Bypass -NoProfile -File "%INVENTORY_SCRIPT_PS1%" -Quiet >nul 2>&1
)

endlocal
exit 0
"@

$postMergePath = Join-Path $HooksDir "post-merge"
$postMergeContent | Out-File -FilePath $postMergePath -Encoding ASCII -NoNewline
Write-Host "[ OK  ] Created/updated post-merge hook" -ForegroundColor Green

# ======================================================
# Post-Checkout Hook
# ======================================================

$postCheckoutContent = @"
@echo off
rem Post-checkout hook: Update repository file inventory after checkout

setlocal

set REPO_ROOT=%~dp0..\..
set INVENTORY_SCRIPT_FULL=%REPO_ROOT%\scripts\generate-repo-inventory-full.js
set INVENTORY_SCRIPT_COMPLETE=%REPO_ROOT%\scripts\generate-repo-inventory-complete.js
set INVENTORY_SCRIPT_JS=%REPO_ROOT%\scripts\generate-repo-inventory.js
set INVENTORY_SCRIPT_PS1=%REPO_ROOT%\scripts\repo-file-inventory.ps1

rem Try full scan first (includes all files on disk), fallback to others
if exist "%INVENTORY_SCRIPT_FULL%" (
    node "%INVENTORY_SCRIPT_FULL%" >nul 2>&1
) else if exist "%INVENTORY_SCRIPT_COMPLETE%" (
    node "%INVENTORY_SCRIPT_COMPLETE%" >nul 2>&1
) else if exist "%INVENTORY_SCRIPT_JS%" (
    node "%INVENTORY_SCRIPT_JS%" >nul 2>&1
) else if exist "%INVENTORY_SCRIPT_PS1%" (
    pwsh -ExecutionPolicy Bypass -NoProfile -File "%INVENTORY_SCRIPT_PS1%" -Quiet >nul 2>&1
)

endlocal
exit 0
"@

$postCheckoutPath = Join-Path $HooksDir "post-checkout"
$postCheckoutContent | Out-File -FilePath $postCheckoutPath -Encoding ASCII -NoNewline
Write-Host "[ OK  ] Created/updated post-checkout hook" -ForegroundColor Green

Write-Host ""
Write-Host "[ OK  ] Repository inventory hooks setup complete!" -ForegroundColor Green
Write-Host "       The inventory will be automatically updated on:" -ForegroundColor Cyan
Write-Host "       - Pre-commit (before each commit)" -ForegroundColor Cyan
Write-Host "       - Post-commit (after each commit)" -ForegroundColor Cyan
Write-Host "       - Post-merge (after merges)" -ForegroundColor Cyan
Write-Host "       - Post-checkout (after checkouts)" -ForegroundColor Cyan
