# ======================================================
# انسخ هذا السكربت بالكامل والصقه في PowerShell
# من جذر الريبو: C:\Users\b\Documents\GitHub\bthwani-platform
# ======================================================

# 1) التأكد من أننا في جذر الريبو
if (-not (Test-Path ".\package.json")) {
    Write-Host "⚠️ انت لست في جذر الريبو. نفّذ أولاً:" -ForegroundColor Yellow
    Write-Host "   cd 'C:\Users\b\Documents\GitHub\bthwani-platform'" -ForegroundColor Yellow
    return
}

$repoRoot   = (Get-Location).Path
$scriptDir  = Join-Path $repoRoot "scripts\orchestrator"
$scriptPath = Join-Path $scriptDir "run-pdd.ps1"

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "  Platform Deep Diagnostic Report (PDDR)" -ForegroundColor Cyan
Write-Host "  Setting up pdd command" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

# 2) التحقق من وجود run-pdd.ps1
if (-not (Test-Path $scriptPath)) {
    Write-Host "❌ run-pdd.ps1 not found at: $scriptPath" -ForegroundColor Red
    Write-Host "   The PDDR implementation should have created this file." -ForegroundColor Yellow
    Write-Host "   Please check: scripts/orchestrator/run-pdd.ps1" -ForegroundColor Yellow
    return
}

Write-Host "[0] Repo Root: $repoRoot" -ForegroundColor DarkCyan
Write-Host "[1] Found run-pdd.ps1 at: $scriptPath" -ForegroundColor Green

# 3) تعريف دالة pdd في هذه الجلسة
function pdd {
    param(
        [switch]$Quick,
        [switch]$Verbose
    )
    $scriptPath = Join-Path (Get-Location).Path "scripts\orchestrator\run-pdd.ps1"
    $params = @()
    if ($Quick) { $params += "-Quick" }
    # -Verbose is a Common Parameter, pass it directly
    if ($Verbose) { 
        pwsh -NoProfile -ExecutionPolicy Bypass -File $scriptPath -Quick:$Quick.IsPresent -Verbose
    } else {
        pwsh -NoProfile -ExecutionPolicy Bypass -File $scriptPath -Quick:$Quick.IsPresent
    }
}

Write-Host "[2] Defined pdd function in current session" -ForegroundColor Green

# 4) إضافة إلى PowerShell profile (اختياري)
$addToProfile = Read-Host "`nAdd pdd to PowerShell profile for all sessions? (y/n)"
if ($addToProfile -eq "y" -or $addToProfile -eq "Y") {
    $profilePath = $PROFILE.CurrentUserAllHosts
    $profileDir = Split-Path -Parent $profilePath
    
    if (-not (Test-Path $profileDir)) {
        New-Item -ItemType Directory -Path $profileDir -Force | Out-Null
        Write-Host "[3] Created profile directory: $profileDir" -ForegroundColor Green
    }
    
    $pddFunction = @"
`n# PDD Command - Platform Deep Diagnostic Report
function pdd {
    param(
        [switch]`$Quick,
        [switch]`$Verbose
    )
    `$scriptPath = Join-Path (Get-Location).Path "scripts\orchestrator\run-pdd.ps1"
    `$params = @()
    if (`$Quick) { `$params += "-Quick" }
    if (`$Verbose) { `$params += "-Verbose" }
    pwsh -NoProfile -ExecutionPolicy Bypass -File `$scriptPath @params
}
"@
    
    $profileContent = ""
    if (Test-Path $profilePath) {
        $profileContent = Get-Content $profilePath -Raw -ErrorAction SilentlyContinue
    }
    
    if ($profileContent -notmatch "function pdd") {
        $profileContent += $pddFunction
        $profileContent | Set-Content -Path $profilePath -Encoding UTF8
        Write-Host "[4] Added pdd to PowerShell profile: $profilePath" -ForegroundColor Green
    } else {
        Write-Host "[4] pdd already exists in profile (skipped)" -ForegroundColor Yellow
    }
} else {
    Write-Host "[3] Skipped adding to profile (function available in current session only)" -ForegroundColor DarkGray
}

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "  Setup Complete!" -ForegroundColor Green
Write-Host "========================================`n" -ForegroundColor Cyan
Write-Host "You can now use:" -ForegroundColor White
Write-Host "  pdd              - Run full PDDR" -ForegroundColor Cyan
Write-Host "  pdd -Quick       - Run quick PDDR" -ForegroundColor Cyan
Write-Host "  pdd -Verbose     - Run with verbose output" -ForegroundColor Cyan
Write-Host "`nTesting pdd command..." -ForegroundColor DarkGray
Write-Host ""

# 5) اختبار الأمر (اختياري)
$testNow = Read-Host "Run pdd now? (y/n)"
if ($testNow -eq "y" -or $testNow -eq "Y") {
    Write-Host "`nRunning: pdd -Quick`n" -ForegroundColor Cyan
    pdd -Quick
} else {
    Write-Host "`nYou can run pdd anytime by typing: pdd" -ForegroundColor Green
}

