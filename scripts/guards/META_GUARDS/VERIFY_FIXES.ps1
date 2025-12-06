# Verify Fixes Script - 100% Accurate Verification
# Run this after FIX_ALL_ISSUES.ps1 to verify all fixes

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  VERIFY ALL FIXES" -ForegroundColor Cyan
Write-Host "  100% Accurate Verification" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

$allPassed = $true

# ========================================
# 1. Verify PowerShell Script Syntax
# ========================================
Write-Host "[1/7] Verifying PowerShell script syntax..." -ForegroundColor Yellow
$psError = $null
try {
    $null = [System.Management.Automation.PSParser]::Tokenize((Get-Content "guards/META_GUARDS/COMPREHENSIVE_VERIFY.ps1" -Raw), [ref]$psError)
    if ($psError.Count -eq 0) {
        Write-Host "  [OK] PowerShell script syntax is valid" -ForegroundColor Green
    } else {
        Write-Host "  [ERROR] PowerShell script has syntax errors" -ForegroundColor Red
        $allPassed = $false
    }
} catch {
    Write-Host "  [ERROR] Error checking PowerShell syntax: $_" -ForegroundColor Red
    $allPassed = $false
}
Write-Host ""

# ========================================
# 2. Verify G-QUERY Duplication Fixed
# ========================================
Write-Host "[2/7] Verifying G-QUERY duplication fix..." -ForegroundColor Yellow
if (Test-Path "guards/GUARDS_INVENTORY.csv") {
    $csv = Import-Csv "guards/GUARDS_INVENTORY.csv"
    $gQueryMatches = @($csv | Where-Object { $_.guard_id -eq "G-QUERY" })
    $gQueryCount = $gQueryMatches.Count
    
    if ($gQueryCount -eq 1) {
        Write-Host "  [OK] G-QUERY appears exactly once (expected: 1, found: $gQueryCount)" -ForegroundColor Green
    } elseif ($gQueryCount -eq 0) {
        Write-Host "  [ERROR] G-QUERY is missing (expected: 1, found: 0)" -ForegroundColor Red
        $allPassed = $false
    } else {
        Write-Host "  [ERROR] G-QUERY appears $gQueryCount times (expected: 1)" -ForegroundColor Red
        $allPassed = $false
    }
} else {
    Write-Host "  [ERROR] GUARDS_INVENTORY.csv not found" -ForegroundColor Red
    $allPassed = $false
}
Write-Host ""

# ========================================
# 3. Verify G-SSOT-CHECKSUM Added
# ========================================
Write-Host "[3/7] Verifying G-SSOT-CHECKSUM exists..." -ForegroundColor Yellow
if (Test-Path "guards/GUARDS_INVENTORY.csv") {
    $csv = Import-Csv "guards/GUARDS_INVENTORY.csv"
    $ssotCheckSum = $csv | Where-Object { $_.guard_id -eq "G-SSOT-CHECKSUM" }
    
    if ($ssotCheckSum) {
        Write-Host "  [OK] G-SSOT-CHECKSUM found in inventory" -ForegroundColor Green
        if ($ssotCheckSum.status -eq "active" -or $ssotCheckSum.status -eq "enforced") {
            Write-Host "  [OK] G-SSOT-CHECKSUM status is active/enforced" -ForegroundColor Green
        } else {
            Write-Host "  [WARN] G-SSOT-CHECKSUM status is: $($ssotCheckSum.status)" -ForegroundColor Yellow
        }
    } else {
        Write-Host "  [ERROR] G-SSOT-CHECKSUM not found in inventory" -ForegroundColor Red
        $allPassed = $false
    }
} else {
    Write-Host "  [ERROR] GUARDS_INVENTORY.csv not found" -ForegroundColor Red
    $allPassed = $false
}
Write-Host ""

# ========================================
# 4. Verify Critical Guards
# ========================================
Write-Host "[4/7] Verifying all critical guards..." -ForegroundColor Yellow
if ((Test-Path "guards/CRITICAL_GUARDS.json") -and (Test-Path "guards/GUARDS_INVENTORY.csv")) {
    $critical = Get-Content "guards/CRITICAL_GUARDS.json" | ConvertFrom-Json
    $csv = Import-Csv "guards/GUARDS_INVENTORY.csv"
    
    $missingCritical = @()
    $inactiveCritical = @()
    
    foreach ($guardId in $critical.critical_guards) {
        $found = $csv | Where-Object { $_.guard_id -eq $guardId }
        if (-not $found) {
            $missingCritical += $guardId
        } elseif ($found.status -ne "active" -and $found.status -ne "enforced") {
            $inactiveCritical += "$guardId ($($found.status))"
        }
    }
    
    if ($missingCritical.Count -eq 0 -and $inactiveCritical.Count -eq 0) {
        Write-Host "  [OK] All $($critical.critical_guards.Count) critical guards are registered and active" -ForegroundColor Green
    } else {
        if ($missingCritical.Count -gt 0) {
            Write-Host "  [ERROR] Missing critical guards: $($missingCritical -join ', ')" -ForegroundColor Red
            $allPassed = $false
        }
        if ($inactiveCritical.Count -gt 0) {
            Write-Host "  [ERROR] Inactive critical guards: $($inactiveCritical -join ', ')" -ForegroundColor Red
            $allPassed = $false
        }
    }
} else {
    Write-Host "  [WARN] Cannot verify - files not found" -ForegroundColor Yellow
}
Write-Host ""

# ========================================
# 5. Verify TypeScript Compilation
# ========================================
Write-Host "[5/7] Verifying TypeScript compilation..." -ForegroundColor Yellow
$tsFiles = @(
    "guards/META_GUARDS/guard-integration-complete.ts",
    "guards/META_GUARDS/guard-platform-completeness.ts"
)

$tscErrors = @()
foreach ($file in $tsFiles) {
    if (Test-Path $file) {
        $tscResult = npx tsc --noEmit $file 2>&1 | Where-Object { $_ -match $file.Replace('\', '/') }
        if ($tscResult) {
            $tscErrors += $file
            $tscResult | ForEach-Object { Write-Host "    $_" -ForegroundColor Red }
        }
    }
}

if ($tscErrors.Count -eq 0) {
    Write-Host "  [OK] TypeScript files compile without errors" -ForegroundColor Green
} else {
    Write-Host "  [ERROR] TypeScript errors in $($tscErrors.Count) files" -ForegroundColor Red
    $allPassed = $false
}
Write-Host ""

# ========================================
# 6. Verify Prettier Formatting
# ========================================
Write-Host "[6/7] Verifying Prettier formatting..." -ForegroundColor Yellow
$prettierResult = npx prettier --check guards/META_GUARDS/**/*.ts 2>&1
if ($LASTEXITCODE -eq 0) {
    Write-Host "  [OK] All files are properly formatted" -ForegroundColor Green
} else {
    Write-Host "  [ERROR] Formatting issues found" -ForegroundColor Red
    Write-Host "    Run: npx prettier --write guards/META_GUARDS/**/*.ts" -ForegroundColor Yellow
    $allPassed = $false
}
Write-Host ""

# ========================================
# 7. Verify ESLint
# ========================================
Write-Host "[7/7] Verifying ESLint..." -ForegroundColor Yellow
$eslintResult = npx eslint guards/META_GUARDS/*.ts --max-warnings=0 2>&1 | Where-Object { $_ -notmatch "WARNING:" -and $_ -notmatch "TypeScript" }
if ($LASTEXITCODE -eq 0) {
    Write-Host "  [OK] No ESLint errors or warnings" -ForegroundColor Green
} else {
    Write-Host "  [ERROR] ESLint errors found" -ForegroundColor Red
    $allPassed = $false
}
Write-Host ""

# ========================================
# FINAL SUMMARY
# ========================================
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  VERIFICATION SUMMARY" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

if ($allPassed) {
    Write-Host "  [SUCCESS] ALL VERIFICATIONS PASSED" -ForegroundColor Green
    Write-Host ""
    exit 0
} else {
    Write-Host "  [ERROR] SOME VERIFICATIONS FAILED" -ForegroundColor Red
    Write-Host ""
    Write-Host "  Please fix the issues above and rerun verification." -ForegroundColor Yellow
    Write-Host ""
    exit 1
}

