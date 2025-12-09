#!/usr/bin/env pwsh
<#
    fix-profile-syntax.ps1
    إصلاح خطأ الـ Profile Syntax
#>

Write-Host ""
Write-Host "══════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "  إصلاح خطأ Profile Syntax" -ForegroundColor Cyan
Write-Host "══════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""

$profilePath = $PROFILE

if (-not (Test-Path $profilePath)) {
    Write-Host "❌ Profile not found at: $profilePath" -ForegroundColor Red
    exit 1
}

Write-Host "قراءة الـ Profile..." -ForegroundColor Yellow
$content = Get-Content $profilePath -Raw
$lines = Get-Content $profilePath

# Find the error around line 28
Write-Host ""
Write-Host "فحص السطور حول السطر 28..." -ForegroundColor Yellow
$errorFound = $false
$fixedContent = $content

# Try to parse and find syntax errors
try {
    [System.Management.Automation.PSParser]::Tokenize($content, [ref]$null) | Out-Null
    Write-Host "✅ Profile syntax is valid" -ForegroundColor Green
} catch {
    Write-Host "❌ Syntax error found: $($_.Exception.Message)" -ForegroundColor Red
    $errorFound = $true
    
    # Common fixes
    # 1. Check for unmatched braces
    $openBraces = ($content -split '\{').Count - 1
    $closeBraces = ($content -split '\}').Count - 1
    
    Write-Host ""
    Write-Host "تحليل الأقواس:" -ForegroundColor Yellow
    Write-Host "  { count: $openBraces" -ForegroundColor White
    Write-Host "  } count: $closeBraces" -ForegroundColor White
    
    if ($openBraces -ne $closeBraces) {
        Write-Host "⚠️  عدد الأقواس غير متطابق!" -ForegroundColor Yellow
        
        # Try to find and fix around line 28
        $linesArray = $lines
        $newLines = @()
        $braceCount = 0
        
        for ($i = 0; $i -lt $linesArray.Count; $i++) {
            $line = $linesArray[$i]
            $lineNum = $i + 1
            
            # Count braces in this line
            $lineOpen = ($line -split '\{').Count - 1
            $lineClose = ($line -split '\}').Count - 1
            $braceCount += $lineOpen - $lineClose
            
            # If we're around line 28 and there's an extra closing brace
            if ($lineNum -eq 28 -and $line.Trim() -eq '}' -and $braceCount -lt 0) {
                Write-Host "  ⚠️  سطر $lineNum : قوس إغلاق إضافي - سيتم تخطيه" -ForegroundColor Yellow
                continue  # Skip this line
            }
            
            $newLines += $line
        }
        
        if ($newLines.Count -lt $linesArray.Count) {
            $fixedContent = $newLines -join "`n"
            Write-Host "✅ تم إصلاح الـ Profile" -ForegroundColor Green
        }
    }
}

# Backup original
$backupPath = "$profilePath.backup.$(Get-Date -Format 'yyyyMMddHHmmss')"
Write-Host ""
Write-Host "إنشاء نسخة احتياطية: $backupPath" -ForegroundColor Yellow
Copy-Item $profilePath $backupPath -Force

# Write fixed content
if ($errorFound -and $fixedContent -ne $content) {
    Write-Host "كتابة الـ Profile المُصلح..." -ForegroundColor Yellow
    try {
        $fixedContent | Out-File -FilePath $profilePath -Encoding UTF8 -Force
        Write-Host "✅ تم إصلاح الـ Profile!" -ForegroundColor Green
        Write-Host ""
        Write-Host "الآن جرب:" -ForegroundColor Cyan
        Write-Host "  . `$PROFILE" -ForegroundColor White
    } catch {
        Write-Host "❌ خطأ في الكتابة: $_" -ForegroundColor Red
        Write-Host "استعادة النسخة الاحتياطية..." -ForegroundColor Yellow
        Copy-Item $backupPath $profilePath -Force
    }
} else {
    Write-Host "⚠️  لم يتم العثور على خطأ واضح" -ForegroundColor Yellow
    Write-Host "عرض السطور حول السطر 28:" -ForegroundColor Yellow
    Write-Host ""
    for ($i = [Math]::Max(0, 25); $i -lt [Math]::Min($lines.Count, 35); $i++) {
        $lineNum = $i + 1
        $marker = if ($lineNum -eq 28) { ' <<< LINE 28' } else { '' }
        Write-Host "  $lineNum : $($lines[$i])$marker" -ForegroundColor $(if ($lineNum -eq 28) { "Red" } else { "White" })
    }
}

Write-Host ""
