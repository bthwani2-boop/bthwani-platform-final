# ======================================================
# Quick Setup PDD - إعداد سريع لأمر pdd
# ======================================================
# انسخ هذا السكربت والصقه في PowerShell من جذر الريبو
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

# 2) التحقق من وجود run-pdd.ps1
if (-not (Test-Path $scriptPath)) {
    Write-Host "❌ run-pdd.ps1 not found at: $scriptPath" -ForegroundColor Red
    Write-Host "   Please ensure the PDDR implementation is complete." -ForegroundColor Yellow
    return
}

Write-Host "✅ Found run-pdd.ps1" -ForegroundColor Green

# 3) تعريف دالة pdd في هذه الجلسة
function pdd {
    param(
        [switch]$Quick,
        [switch]$Verbose
    )
    $scriptPath = Join-Path (Get-Location).Path "scripts\orchestrator\run-pdd.ps1"
    $params = @()
    if ($Quick) { $params += "-Quick" }
    if ($Verbose) { $params += "-Verbose" }
    pwsh -NoProfile -ExecutionPolicy Bypass -File $scriptPath @params
}

# 4) إضافة إلى PowerShell profile (اختياري)
$addToProfile = Read-Host "`nAdd pdd to PowerShell profile? (y/n)"
if ($addToProfile -eq "y" -or $addToProfile -eq "Y") {
    $profilePath = $PROFILE.CurrentUserAllHosts
    $profileDir = Split-Path -Parent $profilePath
    
    if (-not (Test-Path $profileDir)) {
        New-Item -ItemType Directory -Path $profileDir -Force | Out-Null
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
        Write-Host "✅ Added pdd to PowerShell profile" -ForegroundColor Green
    } else {
        Write-Host "⚠️  pdd already exists in profile" -ForegroundColor Yellow
    }
}

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "  Setup Complete!" -ForegroundColor Green
Write-Host "========================================`n" -ForegroundColor Cyan
Write-Host "You can now use:" -ForegroundColor White
Write-Host "  pdd              - Run full PDDR" -ForegroundColor Cyan
Write-Host "  pdd -Quick       - Run quick PDDR" -ForegroundColor Cyan
Write-Host "  pdd -Verbose     - Run with verbose output" -ForegroundColor Cyan
Write-Host "`nTesting pdd command..." -ForegroundColor DarkGray

# 5) اختبار الأمر
try {
    pdd -Quick
} catch {
    Write-Host "⚠️  Error running pdd: $_" -ForegroundColor Yellow
    Write-Host "   You can still use: pwsh scripts/orchestrator/run-pdd.ps1" -ForegroundColor Gray
}

