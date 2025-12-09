#!/usr/bin/env pwsh
<#
    INSTALL_ORC_FINAL.ps1
    الحل النهائي - تثبيت ORC مع جميع المعاملات
#>

$ErrorActionPreference = "Stop"

Write-Host ""
Write-Host "══════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "  تثبيت ORC - الحل النهائي" -ForegroundColor Cyan
Write-Host "══════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""

# Get paths
$repoRoot = $PWD
$orcPulsePath = Join-Path $repoRoot "scripts\orchestrator\monitoring\orc-pulse.ps1"
$orchestratorPath = Join-Path $repoRoot "scripts\orchestrator\universal-agent-orchestrator.ps1"
$profilePath = $PROFILE

# Verify files exist
if (-not (Test-Path $orcPulsePath)) {
    Write-Host "❌ orc-pulse.ps1 not found at: $orcPulsePath" -ForegroundColor Red
    exit 1
}

if (-not (Test-Path $orchestratorPath)) {
    Write-Host "❌ universal-agent-orchestrator.ps1 not found at: $orchestratorPath" -ForegroundColor Red
    exit 1
}

# Step 1: Remove old function
Write-Host "[1/4] إزالة الـ function القديمة..." -ForegroundColor Yellow
Remove-Item Function:ORC -ErrorAction SilentlyContinue
Remove-Item Alias:ORC -ErrorAction SilentlyContinue
Write-Host "✅ تمت الإزالة" -ForegroundColor Green
Write-Host ""

# Step 2: Read existing profile
Write-Host "[2/4] قراءة الـ Profile الحالي..." -ForegroundColor Yellow
$profileDir = Split-Path -Parent $profilePath
if (-not (Test-Path $profileDir)) {
    New-Item -ItemType Directory -Path $profileDir -Force | Out-Null
}

$existingContent = ""
if (Test-Path $profilePath) {
    $existingContent = Get-Content $profilePath -Raw -ErrorAction SilentlyContinue
}

# Remove old ORC function from content
if ($existingContent -match "function ORC") {
    Write-Host "  إزالة ORC القديمة من الـ Profile..." -ForegroundColor Gray
    $lines = $existingContent -split "`r?`n"
    $newLines = @()
    $skipUntilEnd = $false
    
    foreach ($line in $lines) {
        if ($line -match "^function ORC") {
            $skipUntilEnd = $true
            continue
        }
        if ($skipUntilEnd -and ($line -match "^}$" -or $line -match "^function ")) {
            $skipUntilEnd = $false
            if ($line -notmatch "^function ORC") {
                $newLines += $line
            }
            continue
        }
        if (-not $skipUntilEnd) {
            $newLines += $line
        }
    }
    
    $existingContent = $newLines -join "`n"
}
Write-Host "✅ تمت القراءة" -ForegroundColor Green
Write-Host ""

# Step 3: Add new ORC function
Write-Host "[3/4] إضافة ORC الجديدة مع جميع المعاملات..." -ForegroundColor Yellow

# Escape paths for here-string
$orcPulsePathEscaped = $orcPulsePath -replace '\\', '\\'
$orchestratorPathEscaped = $orchestratorPath -replace '\\', '\\'

$newOrcFunction = @"

# ======================================================
# ORCHESTRATOR STATUS CONSOLE (ORC)
# ======================================================
# ORC = Universal Orchestrator Status & Pulse Monitor
# ======================================================
# NOTE: Orchestrator is Always-On (Governance & Guards)
# ORC is a Read-Only Status Console, not an activation command
# ======================================================

function ORC {
    param(
        [Parameter(Mandatory = `$false)]
        [string]`$RepoRoot = "$repoRoot",
        
        [Parameter(Mandatory = `$false)]
        [switch]`$FullAnalysis,
        
        [Parameter(Mandatory = `$false)]
        [switch]`$Reactivate
    )

    try {
        # Load orc-pulse module
        . "$orcPulsePath"
        
        # If -Reactivate switch is provided, run full reactivation cycle
        if (`$Reactivate) {
            Write-Host ""
            Write-Host "══════════════════════════════════════════════" -ForegroundColor Cyan
            Write-Host " ORCHESTRATOR REACTIVATION MODE" -ForegroundColor Cyan
            Write-Host "══════════════════════════════════════════════" -ForegroundColor Cyan
            Write-Host ""
            Write-Host "This will perform a complete orchestrator reactivation:" -ForegroundColor White
            Write-Host "  • Run ALL guards, rules, and components (ANALYZE ONLY)" -ForegroundColor Gray
            Write-Host "  • Execute Rule 0 (Repo State Assessment & Mode Selection)" -ForegroundColor Gray
            Write-Host "  • Run Full-Root Deep Analysis + SSoT Validation" -ForegroundColor Gray
            Write-Host "  • Run Reverse Analysis to discover orchestrator issues" -ForegroundColor Gray
            Write-Host "  • Update Heartbeat and health indicators with REAL results" -ForegroundColor Gray
            Write-Host "  • Generate Script Pack + Active Report + Next Step" -ForegroundColor Gray
            Write-Host ""
            Write-Host "Digital Honesty:" -ForegroundColor Yellow
            Write-Host "  • Components that actually run → ACTIVE with real results" -ForegroundColor Gray
            Write-Host "  • Components waiting for events → READY/IDLE with explicit reason" -ForegroundColor Gray
            Write-Host "  • Components with errors → DEGRADED/ERROR with accurate description" -ForegroundColor Gray
            Write-Host ""
            Write-Host "No code modifications allowed. Only state/report files in registry/orchestrator will be updated." -ForegroundColor Green
            Write-Host ""
            
            `$confirm = Read-Host "Continue with reactivation? (y/N)"
            if (`$confirm -ne "y" -and `$confirm -ne "Y") {
                Write-Host "Reactivation cancelled." -ForegroundColor Yellow
                return
            }
            
            Write-Host ""
            Write-Host "Starting orchestrator reactivation..." -ForegroundColor Cyan
            Write-Host ""
            
            try {
                Push-Location `$RepoRoot
                & pwsh "$orchestratorPath" -Task "full-analysis" -Mode "analyze"
                Pop-Location
                
                Write-Host ""
                Write-Host "══════════════════════════════════════════════" -ForegroundColor Cyan
                Write-Host " REACTIVATION COMPLETED" -ForegroundColor Green
                Write-Host "══════════════════════════════════════════════" -ForegroundColor Cyan
                Write-Host ""
                Write-Host "All orchestrator components have been reactivated." -ForegroundColor Green
                Write-Host "Pulse data updated with real execution results." -ForegroundColor Green
                Write-Host ""
                Write-Host "Displaying updated pulse view..." -ForegroundColor Cyan
                Write-Host ""
            }
            catch {
                Write-Host "[ORC] FAILED to run reactivation." -ForegroundColor Red
                Write-Warning `$_
                Pop-Location -ErrorAction SilentlyContinue
                return
            }
        }
        
        # Display Pulse View (Read-Only Status)
        Invoke-OrchestratorPulseView -RepoRoot `$RepoRoot
        
        # If -FullAnalysis switch is provided, suggest running full-analysis task
        if (`$FullAnalysis -and -not `$Reactivate) {
            Write-Host ""
            Write-Host "══════════════════════════════════════════════" -ForegroundColor Cyan
            Write-Host " FULL ANALYSIS TASK SUGGESTION" -ForegroundColor Cyan
            Write-Host "══════════════════════════════════════════════" -ForegroundColor Cyan
            Write-Host ""
            Write-Host "To run a complete deep analysis cycle:" -ForegroundColor White
            Write-Host "  pwsh `"$orchestratorPath`" -Task `"full-analysis`" -Mode `"analyze`"" -ForegroundColor Yellow
            Write-Host ""
            Write-Host "Or use reactivation mode for complete refresh:" -ForegroundColor White
            Write-Host "  ORC -Reactivate" -ForegroundColor Yellow
            Write-Host ""
            Write-Host "This will:" -ForegroundColor Gray
            Write-Host "  • Run Global Guards (Rule G.1)" -ForegroundColor Gray
            Write-Host "  • Run Mode Selection & CHAOTIC Profiles (Rule 0 / G.2)" -ForegroundColor Gray
            Write-Host "  • Run Self-Healing Pre-Check" -ForegroundColor Gray
            Write-Host "  • Run Full-Root Deep Analysis" -ForegroundColor Gray
            Write-Host "  • Run Layer-by-Layer Analysis" -ForegroundColor Gray
            Write-Host "  • Generate Script Pack + Active Report + Next Step" -ForegroundColor Gray
            Write-Host "  • Run Reliability / Anti-Skip / Executive Summary" -ForegroundColor Gray
            Write-Host ""
            Write-Host "No Git operations will be performed automatically." -ForegroundColor Green
            Write-Host ""
        }
    }
    catch {
        Write-Host "[ORC] FAILED to display pulse view." -ForegroundColor Red
        Write-Warning `$_
        Write-Host ""
        Write-Host "Alternative: Run via orchestrator:" -ForegroundColor Yellow
        Write-Host "  pwsh `"$orchestratorPath`" -Task `"orc`" -Mode `"analyze`"" -ForegroundColor Gray
    }
}

"@

# Append to profile
$newContent = $existingContent
if (-not $newContent.EndsWith("`n") -and -not [string]::IsNullOrWhiteSpace($newContent)) {
    $newContent += "`n"
}
$newContent += $newOrcFunction

# Write to profile
try {
    $newContent | Out-File -FilePath $profilePath -Encoding UTF8 -Force
    Write-Host "✅ تمت الإضافة" -ForegroundColor Green
} catch {
    Write-Host "❌ خطأ في كتابة الـ Profile: $_" -ForegroundColor Red
    exit 1
}
Write-Host ""

# Step 4: Reload and verify
Write-Host "[4/4] إعادة التحميل والتحقق..." -ForegroundColor Yellow
try {
    . $profilePath
    $orcCmd = Get-Command ORC -ErrorAction SilentlyContinue
    
    if ($orcCmd) {
        $hasReactivate = $orcCmd.Parameters.ContainsKey('Reactivate')
        $hasFullAnalysis = $orcCmd.Parameters.ContainsKey('FullAnalysis')
        
        Write-Host ""
        Write-Host "══════════════════════════════════════════════" -ForegroundColor Cyan
        Write-Host "  ✅ النجاح!" -ForegroundColor Green
        Write-Host "══════════════════════════════════════════════" -ForegroundColor Cyan
        Write-Host ""
        Write-Host "ORC function محملة بنجاح!" -ForegroundColor Green
        Write-Host ""
        Write-Host "المعاملات المتاحة:" -ForegroundColor Cyan
        if ($hasReactivate) {
            Write-Host "  ✅ -Reactivate" -ForegroundColor Green
        } else {
            Write-Host "  ❌ -Reactivate (MISSING)" -ForegroundColor Red
        }
        if ($hasFullAnalysis) {
            Write-Host "  ✅ -FullAnalysis" -ForegroundColor Green
        } else {
            Write-Host "  ❌ -FullAnalysis (MISSING)" -ForegroundColor Red
        }
        Write-Host ""
        
        if ($hasReactivate -and $hasFullAnalysis) {
            Write-Host "🎉 جميع الأوامر جاهزة الآن!" -ForegroundColor Green
            Write-Host ""
            Write-Host "جرب:" -ForegroundColor Cyan
            Write-Host "  ORC                 - Status & Pulse View" -ForegroundColor White
            Write-Host "  ORC -FullAnalysis   - Status + Full Analysis suggestion" -ForegroundColor White
            Write-Host "  ORC -Reactivate     - Full Orchestrator Reactivation" -ForegroundColor White
            Write-Host ""
        }
    } else {
        Write-Host "❌ ORC function غير موجودة بعد التحميل!" -ForegroundColor Red
        Write-Host ""
        Write-Host "الحل: أغلق التيرمنال وافتحه من جديد" -ForegroundColor Yellow
    }
} catch {
    Write-Host "⚠️  تحذير: $($_.Exception.Message)" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "جرب يدوياً:" -ForegroundColor Yellow
    Write-Host "  . `$PROFILE" -ForegroundColor White
}

Write-Host ""
