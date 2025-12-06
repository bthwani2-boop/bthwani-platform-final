# ================================================
# Cursor Agent FULL Hard Reset Script (Safe for repo)
# ================================================
Write-Host "=== Cursor Agent FULL Hard Reset ===" -ForegroundColor Cyan
Write-Host ""
Write-Host "This script will:"
Write-Host "  - Stop any running Cursor processes"
Write-Host "  - Delete Cursor config/cache/agent/sandbox folders from AppData/LocalAppData"
Write-Host "  - Delete .cursor-related folders inside THIS repo"
Write-Host ""
Write-Host "It will NOT touch:"
Write-Host "  - .git"
Write-Host "  - source code, apps, services, web, dashboards"
Write-Host ""

$confirmation = Read-Host "Type YES in ALL CAPS to continue, or anything else to cancel"
if ($confirmation -ne "YES") {
    Write-Host "Cancelled by user. No changes were made." -ForegroundColor Yellow
    return
}

# -----------------------------
# 1) Stop Cursor-related processes
# -----------------------------
Write-Host ""
Write-Host "Stopping Cursor processes..." -ForegroundColor Cyan
$processNames = @("Cursor", "cursor-agent", "cursor-sandbox")

foreach ($name in $processNames) {
    try {
        Get-Process -Name $name -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue
        Write-Host "  - Stopped process: $name (if running)"
    }
    catch {
        Write-Host "  - Error stopping $name (ignored): $($_.Exception.Message)"
    }
}

# -----------------------------
# 2) Delete Cursor folders in AppData / LocalAppData
# -----------------------------
Write-Host ""
Write-Host "Cleaning Cursor folders from AppData/LocalAppData..." -ForegroundColor Cyan

$paths = @(
    Join-Path $env:AppData "Cursor",
    Join-Path $env:LocalAppData "Cursor",
    Join-Path $env:LocalAppData "cursor-agent",
    Join-Path $env:LocalAppData "cursor-sandbox",
    Join-Path $env:LocalAppData "cursor-cache"
)

foreach ($p in $paths) {
    if (Test-Path $p) {
        try {
            Write-Host "  - Deleting $p"
            Remove-Item -Path $p -Recurse -Force -ErrorAction Stop
        }
        catch {
            Write-Host "    ! Failed to delete $p : $($_.Exception.Message)" -ForegroundColor Yellow
        }
    }
    else {
        Write-Host "  - Skipping (not found): $p"
    }
}

# -----------------------------
# 3) Clean TEMP cursor* items
# -----------------------------
Write-Host ""
Write-Host "Cleaning TEMP cursor* items..." -ForegroundColor Cyan

try {
    $tempRoot = Join-Path $env:LocalAppData "Temp"
    if (Test-Path $tempRoot) {
        Get-ChildItem $tempRoot -Filter "cursor*" -Force -ErrorAction SilentlyContinue | ForEach-Object {
            try {
                Write-Host "  - Deleting temp item: $($_.FullName)"
                Remove-Item $_.FullName -Recurse -Force -ErrorAction Stop
            }
            catch {
                Write-Host "    ! Failed to delete temp item $($_.FullName): $($_.Exception.Message)" -ForegroundColor Yellow
            }
        }
    }
    else {
        Write-Host "  - Temp root not found: $tempRoot" -ForegroundColor Yellow
    }
}
catch {
    Write-Host "  ! Error while cleaning TEMP (ignored): $($_.Exception.Message)" -ForegroundColor Yellow
}

# -----------------------------
# 4) Clean .cursor-related folders inside repo
# -----------------------------
Write-Host ""
Write-Host "Cleaning .cursor-related folders inside the repo..." -ForegroundColor Cyan

# Derive repo root from script location: scripts\ = PSScriptRoot, so parent = repo root
$repoRoot = Split-Path $PSScriptRoot -Parent
Set-Location $repoRoot

Write-Host "  Repo root detected as: $repoRoot"

$repoItems = @(
    ".cursor",
    ".cursorTools",
    ".cursor-session",
    ".cursor-history",
    ".cursorcaches",
    "session-context.json"
)

foreach ($rel in $repoItems) {
    $target = Join-Path $repoRoot $rel
    if (Test-Path $target) {
        try {
            Write-Host "  - Deleting $rel"
            Remove-Item -Path $target -Recurse -Force -ErrorAction Stop
        }
        catch {
            Write-Host "    ! Failed to delete $rel : $($_.Exception.Message)" -ForegroundColor Yellow
        }
    }
    else {
        Write-Host "  - Skipping (not found): $rel"
    }
}

Write-Host ""
Write-Host "=== Cursor Agent FULL Hard Reset Completed (script level) ===" -ForegroundColor Green
Write-Host ""
Write-Host "Next manual steps:"
Write-Host "  1) RESTART Windows (very important)."
Write-Host "  2) Download and reinstall Cursor from: https://cursor.com/download"
Write-Host "  3) Open this repo again via: File -> Open Folder -> bthwani-platform"
Write-Host "  4) Run a small agent test: create a temp file and check git status from normal terminal."
Write-Host ""
