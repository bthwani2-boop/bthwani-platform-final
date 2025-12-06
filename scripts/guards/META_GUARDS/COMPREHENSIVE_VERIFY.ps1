# Comprehensive Verification Script for Meta Guards
# 100% Deep and Accurate Verification

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  COMPREHENSIVE META GUARDS VERIFICATION" -ForegroundColor Cyan
Write-Host "  100% Deep and Accurate Check" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

$errors = 0
$warnings = 0
$csv = $null

# ========================================
# 1. PRETTIER CHECK (Formatting)
# ========================================
Write-Host "[1/12] Checking Prettier Formatting..." -ForegroundColor Yellow
$prettierResult = npx prettier --check guards/META_GUARDS/**/*.ts 2>&1
if ($LASTEXITCODE -eq 0) {
    Write-Host "  [OK] Prettier: All files formatted correctly" -ForegroundColor Green
} else {
    Write-Host "  [ERROR] Prettier: Formatting errors found" -ForegroundColor Red
    Write-Host "    Fix with: npx prettier --write guards/META_GUARDS/**/*.ts" -ForegroundColor Yellow
    $errors++
}
Write-Host ""

# ========================================
# 2. ESLINT CHECK (Code Quality)
# ========================================
Write-Host "[2/12] Checking ESLint..." -ForegroundColor Yellow
$eslintResult = npx eslint guards/META_GUARDS/*.ts --max-warnings=0 2>&1 | Where-Object { $_ -notmatch "WARNING:" -and $_ -notmatch "TypeScript" }
if ($LASTEXITCODE -eq 0) {
    Write-Host "  [OK] ESLint: No errors or warnings" -ForegroundColor Green
} else {
    Write-Host "  [ERROR] ESLint: Errors found" -ForegroundColor Red
    $eslintResult | Where-Object { $_ -match "error" } | ForEach-Object { Write-Host "    $_" -ForegroundColor Red }
    $errors++
}
Write-Host ""

# ========================================
# 3. TYPESCRIPT CHECK (Type Safety)
# ========================================
Write-Host "[3/12] Checking TypeScript..." -ForegroundColor Yellow
$tscFiles = @(
    "guards/META_GUARDS/guard-guards-coverage.ts",
    "guards/META_GUARDS/guard-guards-duplication.ts",
    "guards/META_GUARDS/guard-guards-health.ts",
    "guards/META_GUARDS/guard-guards-inventory.ts",
    "guards/META_GUARDS/guard-guards-registry.ts",
    "guards/META_GUARDS/guard-code-quality.ts",
    "guards/META_GUARDS/guard-integration-complete.ts",
    "guards/META_GUARDS/guard-platform-completeness.ts",
    "guards/META_GUARDS/run_meta_guards.ts"
)
$tscResult = npx tsc --noEmit $tscFiles 2>&1 | Where-Object { $_ -match "guards/META_GUARDS" }
if ($tscResult.Count -eq 0) {
    Write-Host "  [OK] TypeScript: No type errors in guard files" -ForegroundColor Green
} else {
    Write-Host "  [ERROR] TypeScript: Type errors found" -ForegroundColor Red
    $tscResult | ForEach-Object { Write-Host "    $_" -ForegroundColor Red }
    $errors++
}
Write-Host ""

# ========================================
# 4. GUARD STATISTICS (Detailed)
# ========================================
Write-Host "[4/12] Guard Statistics..." -ForegroundColor Yellow
if (Test-Path "guards/GUARDS_INVENTORY.csv") {
    $csv = Import-Csv guards/GUARDS_INVENTORY.csv
    $total = $csv.Count
    $active = ($csv | Where-Object { $_.status -eq 'active' -or $_.status -eq 'enforced' }).Count
    $pending = ($csv | Where-Object { $_.status -eq 'pending' }).Count
    $disabled = ($csv | Where-Object { $_.status -eq 'disabled' -or $_.status -eq 'deprecated' }).Count
    $critical = ($csv | Where-Object { $_.critical -eq 'true' -or $_.critical -eq 'True' }).Count
    $percentage = [math]::Round(($active / $total) * 100, 2)
    
    Write-Host "  Total Guards: $total" -ForegroundColor White
    Write-Host "  Active (active/enforced): $active" -ForegroundColor Green
    Write-Host "  Pending: $pending" -ForegroundColor Yellow
    Write-Host "  Disabled (disabled/deprecated): $disabled" -ForegroundColor Gray
    Write-Host "  Critical Guards: $critical" -ForegroundColor Magenta
    Write-Host "  Activation Rate: $percentage%" -ForegroundColor Cyan
    
    if ($percentage -ge 95) {
        Write-Host "  [OK] Activation rate is excellent (>=95%)" -ForegroundColor Green
    } elseif ($percentage -ge 80) {
        Write-Host "  [WARN] Activation rate is good but could be improved (>=80%)" -ForegroundColor Yellow
        $warnings++
    } else {
        Write-Host "  [ERROR] Activation rate is below threshold (<80%)" -ForegroundColor Red
        $errors++
    }
} else {
    Write-Host "  [ERROR] GUARDS_INVENTORY.csv not found" -ForegroundColor Red
    $errors++
}
Write-Host ""

# ========================================
# 5. CRITICAL GUARDS VERIFICATION
# ========================================
Write-Host "[5/12] Critical Guards Verification..." -ForegroundColor Yellow
if (Test-Path "guards/CRITICAL_GUARDS.json") {
    $criticalGuardsJson = Get-Content "guards/CRITICAL_GUARDS.json" | ConvertFrom-Json
    $criticalList = $criticalGuardsJson.critical_guards
    
    if (-not $csv -and (Test-Path "guards/GUARDS_INVENTORY.csv")) {
        $csv = Import-Csv guards/GUARDS_INVENTORY.csv
    }
    
    if ($csv) {
        $missingCritical = @()
        foreach ($critGuard in $criticalList) {
            $found = $csv | Where-Object { $_.guard_id -eq $critGuard }
            if (-not $found) {
                $missingCritical += $critGuard
            } else {
                $status = $found.status
                if ($status -ne 'active' -and $status -ne 'enforced') {
                    Write-Host "  [ERROR] Critical guard $critGuard is not active (status: $status)" -ForegroundColor Red
                    $errors++
                }
            }
        }
        
        if ($missingCritical.Count -eq 0) {
            Write-Host "  [OK] All $($criticalList.Count) critical guards are registered and active" -ForegroundColor Green
        } else {
            Write-Host "  [ERROR] Missing critical guards: $($missingCritical -join ', ')" -ForegroundColor Red
            $errors++
        }
    }
} else {
    Write-Host "  [ERROR] CRITICAL_GUARDS.json not found" -ForegroundColor Red
    $errors++
}
Write-Host ""

# ========================================
# 6. REGISTRY SYNCHRONIZATION CHECK
# ========================================
Write-Host "[6/12] Registry Synchronization Check..." -ForegroundColor Yellow
if (Test-Path "registry/GUARDS_REGISTRY.json") {
    Write-Host "  [OK] GUARDS_REGISTRY.json exists" -ForegroundColor Green
    
    # Run registry guard to check sync
    $registryCheck = npx tsx guards/META_GUARDS/guard-guards-registry.ts 2>&1 | ConvertFrom-Json
    if ($registryCheck.summary.errors -eq 0) {
        Write-Host "  [OK] Registry is synchronized (no errors)" -ForegroundColor Green
    } else {
        Write-Host "  [WARN] Registry sync issues: $($registryCheck.summary.errors) errors, $($registryCheck.summary.warnings) warnings" -ForegroundColor Yellow
        $warnings += $registryCheck.summary.warnings
        if ($registryCheck.summary.errors -gt 0) {
            $errors++
        }
    }
} else {
    Write-Host "  [ERROR] GUARDS_REGISTRY.json not found" -ForegroundColor Red
    $errors++
}
Write-Host ""

# ========================================
# 7. COVERAGE GUARD CHECK
# ========================================
Write-Host "[7/12] Coverage Guard Check..." -ForegroundColor Yellow
$coverageCheck = npx tsx guards/META_GUARDS/guard-guards-coverage.ts 2>&1 | ConvertFrom-Json
if ($coverageCheck.summary.errors -eq 0) {
    Write-Host "  [OK] Coverage check passed (no errors)" -ForegroundColor Green
} else {
    Write-Host "  [ERROR] Coverage issues: $($coverageCheck.summary.errors) errors" -ForegroundColor Red
    $coverageCheck.issues | Where-Object { $_.severity -match 'error' } | ForEach-Object {
        Write-Host "    - $($_.problem)" -ForegroundColor Red
    }
    $errors += $coverageCheck.summary.errors
}
Write-Host ""

# ========================================
# 8. INVENTORY GUARD CHECK
# ========================================
Write-Host "[8/12] Inventory Guard Check..." -ForegroundColor Yellow
$inventoryCheck = npx tsx guards/META_GUARDS/guard-guards-inventory.ts 2>&1 | ConvertFrom-Json
if ($inventoryCheck.summary.errors -eq 0) {
    Write-Host "  [OK] Inventory check passed (no errors)" -ForegroundColor Green
} else {
    Write-Host "  [WARN] Inventory issues: $($inventoryCheck.summary.errors) errors, $($inventoryCheck.summary.warnings) warnings" -ForegroundColor Yellow
    $warnings += $inventoryCheck.summary.warnings
    if ($inventoryCheck.summary.errors -gt 0) {
        $errors++
    }
}
Write-Host ""

# ========================================
# 9. GIT STATUS CHECK
# ========================================
Write-Host "[9/12] Git Status Check..." -ForegroundColor Yellow
$gitStatus = git status --short guards/META_GUARDS/ 2>&1
if ($gitStatus) {
    Write-Host "  Modified/Staged files:" -ForegroundColor Cyan
    $gitStatus | ForEach-Object { Write-Host "    $_" -ForegroundColor Gray }
} else {
    Write-Host "  [OK] No uncommitted changes in guards/META_GUARDS/" -ForegroundColor Green
}
Write-Host ""

# ========================================
# 10. CHANGES SUMMARY
# ========================================
Write-Host "[10/12] Changes Summary..." -ForegroundColor Yellow
$gitDiffStat = git diff --stat guards/META_GUARDS/ 2>&1
if ($gitDiffStat -and $gitDiffStat -notmatch "warning:") {
    Write-Host "  Changes:" -ForegroundColor Cyan
    $gitDiffStat | Where-Object { $_ -match "\|" } | ForEach-Object { Write-Host "    $_" -ForegroundColor Gray }
} else {
    Write-Host "  No changes to show" -ForegroundColor Gray
}
Write-Host ""

# ========================================
# 11. REQUIRED FILES CHECK
# ========================================
Write-Host "[11/12] Required Files Check..." -ForegroundColor Yellow
$requiredFiles = @(
    "guards/GUARDS_INVENTORY.csv",
    "guards/CRITICAL_GUARDS.json",
    "registry/GUARDS_REGISTRY.json",
    "guards/META_GUARDS/guard-guards-coverage.ts",
    "guards/META_GUARDS/guard-guards-duplication.ts",
    "guards/META_GUARDS/guard-guards-health.ts",
    "guards/META_GUARDS/guard-guards-inventory.ts",
    "guards/META_GUARDS/guard-guards-registry.ts",
    "guards/META_GUARDS/run_meta_guards.ts"
)

$missingFiles = @()
foreach ($file in $requiredFiles) {
    if (Test-Path $file) {
        Write-Host "  [OK] $file" -ForegroundColor Green
    } else {
        Write-Host "  [ERROR] $file (missing)" -ForegroundColor Red
        $missingFiles += $file
        $errors++
    }
}
Write-Host ""

# ========================================
# 12. GUIDELINES COMPLIANCE CHECK
# ========================================
Write-Host "[12/12] Guidelines Compliance Check..." -ForegroundColor Yellow

# Check if all guards in inventory follow naming convention
if ($csv) {
    $invalidNames = @()
    foreach ($guard in $csv) {
        if ($guard.guard_id -and -not $guard.guard_id.StartsWith("G-")) {
            $invalidNames += $guard.guard_id
        }
    }
    
    if ($invalidNames.Count -eq 0) {
        Write-Host "  [OK] All guards follow naming convention (G-XXX)" -ForegroundColor Green
    } else {
        Write-Host "  [ERROR] Invalid guard names: $($invalidNames -join ', ')" -ForegroundColor Red
        $errors++
    }
    
    # Check required fields
    $requiredFields = @('guard_id', 'name', 'category', 'priority', 'status', 'layer', 'scope')
    $missingFields = @()
    foreach ($guard in $csv) {
        foreach ($field in $requiredFields) {
            if (-not $guard.$field -or $guard.$field -eq '') {
                $missingFields += "$($guard.guard_id).$field"
            }
        }
    }
    
    if ($missingFields.Count -eq 0) {
        Write-Host "  [OK] All guards have required fields" -ForegroundColor Green
    } else {
        Write-Host "  [WARN] Missing fields: $($missingFields.Count) issues" -ForegroundColor Yellow
        $warnings++
    }
    
    # Check valid status values
    $validStatuses = @('active', 'deprecated', 'disabled', 'pending', 'enforced')
    $invalidStatuses = $csv | Where-Object { $_.status -and $validStatuses -notcontains $_.status.ToLower() }
    if ($invalidStatuses.Count -eq 0) {
        Write-Host "  [OK] All guards have valid status values" -ForegroundColor Green
    } else {
        Write-Host "  [ERROR] Invalid status values found: $($invalidStatuses.Count)" -ForegroundColor Red
        $errors++
    }
} else {
    Write-Host "  [ERROR] Cannot check compliance - inventory not loaded" -ForegroundColor Red
    $errors++
}
Write-Host ""

# ========================================
# FINAL SUMMARY
# ========================================
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  VERIFICATION SUMMARY" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

if ($errors -eq 0 -and $warnings -eq 0) {
    Write-Host "  [SUCCESS] ALL CHECKS PASSED - 100% COMPLIANT" -ForegroundColor Green
    Write-Host ""
    exit 0
} else {
    if ($errors -gt 0) {
        Write-Host "  [ERROR] ERRORS: $errors" -ForegroundColor Red
    }
    if ($warnings -gt 0) {
        Write-Host "  [WARN] WARNINGS: $warnings" -ForegroundColor Yellow
    }
    Write-Host ""
    Write-Host "  Please fix the issues above and rerun verification." -ForegroundColor Yellow
    Write-Host ""
    exit 1
}

