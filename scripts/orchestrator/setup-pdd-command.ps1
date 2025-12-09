# ======================================================
# Setup PDD Command - إعداد أمر pdd في PowerShell
# ======================================================
# هذا السكربت يضيف أمر pdd إلى PowerShell profile
# ======================================================

$ErrorActionPreference = "Stop"

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Setup PDD Command" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

# التحقق من جذر الريبو
if (-not (Test-Path ".\package.json")) {
    Write-Host "❌ Not at repo root (missing package.json)" -ForegroundColor Red
    Write-Host "   Please run this script from the repository root." -ForegroundColor Yellow
    exit 1
}

$repoRoot = (Get-Location).Path
$scriptPath = Join-Path $repoRoot "scripts\orchestrator\run-pdd.ps1"

# التحقق من وجود run-pdd.ps1
if (-not (Test-Path $scriptPath)) {
    Write-Host "❌ run-pdd.ps1 not found at: $scriptPath" -ForegroundColor Red
    Write-Host "   Please ensure the PDDR implementation is complete." -ForegroundColor Yellow
    exit 1
}

Write-Host "✅ Found run-pdd.ps1 at: $scriptPath" -ForegroundColor Green

# الحصول على PowerShell profile path
$profilePath = $PROFILE.CurrentUserAllHosts
$profileDir = Split-Path -Parent $profilePath

# إنشاء مجلد profile إذا لم يكن موجودًا
if (-not (Test-Path $profileDir)) {
    New-Item -ItemType Directory -Path $profileDir -Force | Out-Null
    Write-Host "✅ Created profile directory: $profileDir" -ForegroundColor Green
}

# قراءة profile الحالي
$profileContent = ""
if (Test-Path $profilePath) {
    $profileContent = Get-Content $profilePath -Raw -ErrorAction SilentlyContinue
}

# التحقق من وجود تعريف pdd مسبقًا
$pddFunction = @"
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

if ($profileContent -match "function pdd") {
    Write-Host "⚠️  PDD function already exists in profile" -ForegroundColor Yellow
    Write-Host "   Updating existing definition..." -ForegroundColor Yellow
    
    # استبدال التعريف القديم
    $profileContent = $profileContent -replace "(?s)function pdd.*?^}", $pddFunction
} else {
    # إضافة التعريف الجديد
    $profileContent += "`n`n# PDD Command - Platform Deep Diagnostic Report`n"
    $profileContent += $pddFunction
}

# حفظ profile
$profileContent | Set-Content -Path $profilePath -Encoding UTF8
Write-Host "✅ Updated PowerShell profile: $profilePath" -ForegroundColor Green

# تعريف الدالة في الجلسة الحالية
Invoke-Expression $pddFunction
Write-Host "✅ Defined pdd function in current session" -ForegroundColor Green

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "  Setup Complete!" -ForegroundColor Green
Write-Host "========================================`n" -ForegroundColor Cyan
Write-Host "You can now use:" -ForegroundColor White
Write-Host "  pdd              - Run full PDDR" -ForegroundColor Cyan
Write-Host "  pdd -Quick       - Run quick PDDR" -ForegroundColor Cyan
Write-Host "  pdd -Verbose     - Run with verbose output" -ForegroundColor Cyan
Write-Host "`nNote: The function will be available in new PowerShell sessions automatically." -ForegroundColor DarkGray
Write-Host "      For current session, it's already loaded." -ForegroundColor DarkGray

