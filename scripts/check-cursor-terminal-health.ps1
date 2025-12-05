param(
    [string]$RepoRoot = "",
    [switch]$RemoveVenvFolder  # إذا مررته سيتم حذف مجلد .venv نهائيًا
)

# ================================================
# BThwani - Dev Shell Reset & Cursor Terminal Health Check
# ================================================

# 0) تحديد مجلد الريبو
if (-not $RepoRoot -or [string]::IsNullOrWhiteSpace($RepoRoot)) {
    $RepoRoot = (Get-Location).ProviderPath
}

Write-Host "=== BThwani - Dev Shell Reset & Terminal Health Check ==="
Write-Host ("Time      : {0}" -f (Get-Date))
Write-Host ("RepoRoot  : {0}" -f $RepoRoot)

if (-not (Test-Path $RepoRoot)) {
    Write-Host "ERROR: RepoRoot not found." -ForegroundColor Red
    exit 1
}

Set-Location $RepoRoot

# 1) إلغاء تفعيل أي Python venv في الجلسة الحالية
Write-Host "`n[STEP] Deactivating Python virtual environment (if any)..." -ForegroundColor Cyan

$hadVenv = $false

if ($env:VIRTUAL_ENV) {
    Write-Host (" - VIRTUAL_ENV detected: {0}" -f $env:VIRTUAL_ENV)
    $hadVenv = $true
}

if (Get-Command -Name 'deactivate' -ErrorAction SilentlyContinue) {
    Write-Host " - Calling 'deactivate' function..."
    try { deactivate } catch { Write-Host "   WARN: deactivate() threw an error: $($_.Exception.Message)" -ForegroundColor Yellow }
} else {
    Write-Host " - No 'deactivate' function found (maybe venv not active)." -ForegroundColor DarkYellow
}

if ($env:VIRTUAL_ENV) {
    Write-Host " - Removing VIRTUAL_ENV environment variable..."
    Remove-Item Env:VIRTUAL_ENV -ErrorAction SilentlyContinue
}

# 2) إعادة الـ prompt إلى شكل بسيط
Write-Host "`n[STEP] Resetting prompt..." -ForegroundColor Cyan
function global:prompt {
    "PS $($executionContext.SessionState.Path.CurrentLocation)> "
}
Write-Host " - Prompt reset to simple 'PS <path> >' format."

# 3) (اختياري) حذف مجلد .venv بالكامل
$venvPath = Join-Path $RepoRoot ".venv"
if ($RemoveVenvFolder) {
    Write-Host "`n[STEP] Removing .venv folder (permanent)..." -ForegroundColor Cyan
    if (Test-Path $venvPath) {
        Write-Host (" - Removing folder: {0}" -f $venvPath)
        try {
            Remove-Item -Recurse -Force $venvPath
            Write-Host " - .venv folder removed successfully." -ForegroundColor Green
        }
        catch {
            Write-Host ("ERROR: Failed to remove .venv: {0}" -f $_.Exception.Message) -ForegroundColor Red
        }
    }
    else {
        Write-Host " - No .venv folder found, nothing to remove."
    }
}
else {
    Write-Host "`n[STEP] .venv folder NOT removed (run with -RemoveVenvFolder to delete it)." -ForegroundColor DarkYellow
    if (Test-Path $venvPath) {
        Write-Host (" - Current .venv folder path: {0}" -f $venvPath)
    }
}

# 4) تعريف دالة اختبار واحدة
Write-Host "`n[STEP] Running terminal output tests..." -ForegroundColor Cyan

Write-Host ("Host      : {0}" -f $Host.Name)
Write-Host ("PSVersion : {0}" -f $PSVersionTable.PSVersion.ToString())
Write-Host "==============================================`n"

function Test-Step {
    param(
        [string]$Name,
        [scriptblock]$Block
    )

    Write-Host ("[TEST] {0} ..." -f $Name) -NoNewline

    try {
        # نفّذ الأمر والتقط الخرج
        $result = & $Block 2>&1

        # جهّز معاينة قصيرة للخرج
        if ($null -eq $result) {
            $hasOutput = $false
            $preview   = "<null>"
        }
        else {
            $text = ($result | Out-String)
            if ([string]::IsNullOrWhiteSpace($text)) {
                $hasOutput = $false
                $preview   = "<empty>"
            }
            else {
                $hasOutput = $true
                # خذ أول سطور للمعاينة فقط
                $previewLines = $text -split "`r?`n"
                $preview = ($previewLines | Select-Object -First 5) -join "`n"
            }
        }

        if ($hasOutput) {
            Write-Host " OK" -ForegroundColor Green
            Write-Host ("       Preview:`n{0}" -f $preview)
            return [pscustomobject]@{
                Name    = $Name
                Success = $true
                Preview = $preview
            }
        }
        else {
            Write-Host " FAIL" -ForegroundColor Red
            Write-Host ("       Preview:`n{0}" -f $preview)
            return [pscustomobject]@{
                Name    = $Name
                Success = $false
                Preview = $preview
            }
        }
    }
    catch {
        Write-Host " ERROR" -ForegroundColor Red
        Write-Host ("       Exception: {0}" -f $_.Exception.Message)
        return [pscustomobject]@{
            Name    = $Name
            Success = $false
            Preview = $_.Exception.Message
        }
    }
}

$results = @()

# 5) الاختبارات الفعلية

# 5.1) اختبار نص بسيط
$results += Test-Step -Name "Basic Write-Host output" -Block {
    "Hello from Cursor terminal - BThwani check"
}

# 5.2) اختبار أوامر PowerShell بسيطة
$results += Test-Step -Name "PowerShell pipeline (Get-ChildItem)" -Block {
    Get-ChildItem | Select-Object -First 5
}

# 5.3) اختبار CMD من داخل Cursor
$results += Test-Step -Name "CMD echo via cmd /c" -Block {
    cmd /c "echo TEST_CMD_FROM_CURSOR"
}

# 5.4) اختبار git
$results += Test-Step -Name "git --version" -Block {
    git --version
}

# 5.5) اختبار node (إن وجد)
$results += Test-Step -Name "node --version" -Block {
    try { node --version } catch { "node not installed or not in PATH" }
}

# 5.6) اختبار pnpm (إن وجد)
$results += Test-Step -Name "pnpm --version" -Block {
    try { pnpm --version } catch { "pnpm not installed or not in PATH" }
}

# 5.7) اختبار أمر يبقى في الشاشة قليلًا (Start-Sleep)
$results += Test-Step -Name "Start-Sleep visibility" -Block {
    "Sleeping 1 second..."
    Start-Sleep -Seconds 1
    "Awake again."
}

# 6) ملخص النتائج
$failed = $results | Where-Object { -not $_.Success }

Write-Host "`n=============================================="
if ($failed.Count -gt 0) {
    Write-Host "SUMMARY: Terminal output is STILL BROKEN or PARTIAL." -ForegroundColor Red
    Write-Host ("Failed tests: {0}" -f ($failed.Name -join ", "))
    $exitCode = 1
}
else {
    Write-Host "SUMMARY: Terminal OUTPUT is HEALTHY inside Cursor." -ForegroundColor Green
    $exitCode = 0
}
Write-Host "=============================================="

Write-Host "`n=== Session Summary ==="
if ($hadVenv) {
    Write-Host " - Python venv WAS active and has been deactivated in this session." -ForegroundColor Green
} else {
    Write-Host " - No active Python venv detected in this session." -ForegroundColor DarkYellow
}
if ($RemoveVenvFolder) {
    Write-Host " - .venv folder removal was requested (see logs above)." -ForegroundColor Cyan
}

Write-Host (" - Final exit code: {0}" -f $exitCode)

exit $exitCode
