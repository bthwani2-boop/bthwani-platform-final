param(
    [switch]$WhatIf
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

Write-Host "=== Cursor Agent Hard Reset Script ===" -ForegroundColor Cyan
Write-Host "This script will stop Cursor processes and delete agent/sandbox/cache folders." -ForegroundColor Yellow
Write-Host ""

# 1) Stop Cursor processes if running
$processNames = @("Cursor")
foreach ($name in $processNames) {
    $procs = Get-Process -Name $name -ErrorAction SilentlyContinue
    foreach ($p in $procs) {
        Write-Host "Stopping process $($p.ProcessName) (Id=$($p.Id))..." -ForegroundColor DarkYellow
        if (-not $WhatIf) {
            Stop-Process -Id $p.Id -Force -ErrorAction SilentlyContinue
        }
    }
}

# 2) Build paths to delete
$paths = @(
    (Join-Path $env:APPDATA "Cursor"),
    (Join-Path $env:LOCALAPPDATA "Cursor"),
    (Join-Path $env:LOCALAPPDATA "cursor-agent"),
    (Join-Path $env:LOCALAPPDATA "cursor-sandbox"),
    (Join-Path $env:LOCALAPPDATA "cursor-cache")
)

Write-Host ""
Write-Host "The following paths will be deleted if they exist:" -ForegroundColor Yellow
foreach ($p in $paths) {
    Write-Host "  - $p"
}
Write-Host "  - $($env:TEMP)\cursor*" 
Write-Host ""

# 3) Final confirmation
$confirm = Read-Host "Type YES (all caps) to confirm deletion, or anything else to cancel"
if ($confirm -ne "YES") {
    Write-Host "Aborted by user. No deletions performed." -ForegroundColor Red
    exit 0
}

# 4) Delete main folders
foreach ($p in $paths) {
    if (Test-Path $p) {
        Write-Host "Deleting $p ..." -ForegroundColor DarkYellow
        if (-not $WhatIf) {
            Remove-Item $p -Recurse -Force -ErrorAction SilentlyContinue
        }
    }
    else {
        Write-Host "Skipping $p (not found)..." -ForegroundColor DarkGray
    }
}

# 5) Delete TEMP\cursor* items
Write-Host ""
Write-Host "Scanning TEMP for cursor* ..." -ForegroundColor Yellow
$cursorTempItems = Get-ChildItem -Path $env:TEMP -Filter "cursor*" -ErrorAction SilentlyContinue
if ($cursorTempItems) {
    foreach ($item in $cursorTempItems) {
        Write-Host "Deleting temp item $($item.FullName) ..." -ForegroundColor DarkYellow
        if (-not $WhatIf) {
            Remove-Item $item.FullName -Recurse -Force -ErrorAction SilentlyContinue
        }
    }
}
else {
    Write-Host "No cursor* items found in TEMP." -ForegroundColor DarkGray
}

Write-Host ""
Write-Host "Done. Cursor Agent / Sandbox / Cache folders have been cleaned (where present)." -ForegroundColor Green
Write-Host "Next steps:" -ForegroundColor Yellow
Write-Host "  1) Download and reinstall Cursor from https://cursor.com/download"
Write-Host "  2) Open your repo folder again in the new Cursor."
Write-Host ""
