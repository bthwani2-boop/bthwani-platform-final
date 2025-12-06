# أوامر التحقق النهائية للحراس (Meta Guards)
# قم بتنفيذ هذه الأوامر واحداً تلو الآخر للتحقق من صحة الكود

Write-Host "=== Meta Guards Verification ===" -ForegroundColor Cyan
Write-Host ""

# 1. Check Prettier (Formatting)
Write-Host "[1/7] Checking Prettier..." -ForegroundColor Yellow
npx prettier --check guards/META_GUARDS/**/*.ts
if ($LASTEXITCODE -eq 0) {
    Write-Host "✓ Prettier: OK" -ForegroundColor Green
} else {
    Write-Host "✗ Prettier: هناك أخطاء في التنسيق" -ForegroundColor Red
    Write-Host "  قم بتشغيل: npx prettier --write guards/META_GUARDS/**/*.ts" -ForegroundColor Yellow
}
Write-Host ""

# 2. Check ESLint
Write-Host "[2/7] Checking ESLint..." -ForegroundColor Yellow
npx eslint guards/META_GUARDS/*.ts --max-warnings=0
if ($LASTEXITCODE -eq 0) {
    Write-Host "✓ ESLint: OK" -ForegroundColor Green
} else {
    Write-Host "✗ ESLint: هناك أخطاء" -ForegroundColor Red
}
Write-Host ""

# 3. Check TypeScript
Write-Host "[3/7] Checking TypeScript..." -ForegroundColor Yellow
npx tsc --noEmit guards/META_GUARDS/guard-guards-coverage.ts guards/META_GUARDS/guard-guards-duplication.ts guards/META_GUARDS/guard-guards-health.ts guards/META_GUARDS/guard-guards-inventory.ts guards/META_GUARDS/guard-guards-registry.ts guards/META_GUARDS/guard-code-quality.ts guards/META_GUARDS/guard-integration-complete.ts guards/META_GUARDS/guard-platform-completeness.ts guards/META_GUARDS/run_meta_guards.ts
if ($LASTEXITCODE -eq 0) {
    Write-Host "✓ TypeScript: OK" -ForegroundColor Green
} else {
    Write-Host "✗ TypeScript: هناك أخطاء في الأنواع" -ForegroundColor Red
}
Write-Host ""

# 4. Guard Statistics
Write-Host "[4/7] Guard Statistics..." -ForegroundColor Yellow
$csv = Import-Csv guards/GUARDS_INVENTORY.csv
$total = $csv.Count
$active = ($csv | Where-Object {$_.status -eq 'active' -or $_.status -eq 'enforced'}).Count
$pending = ($csv | Where-Object {$_.status -eq 'pending'}).Count
$disabled = ($csv | Where-Object {$_.status -eq 'disabled' -or $_.status -eq 'deprecated'}).Count
$percentage = [math]::Round(($active / $total) * 100, 2)

Write-Host "  Total: $total" -ForegroundColor White
Write-Host "  Active (active/enforced): $active" -ForegroundColor Green
Write-Host "  Pending: $pending" -ForegroundColor Yellow
Write-Host "  Disabled (disabled/deprecated): $disabled" -ForegroundColor Gray
Write-Host "  Activation Rate: $percentage%" -ForegroundColor Cyan
Write-Host ""

# 5. Git Status
Write-Host "[5/7] Git Status..." -ForegroundColor Yellow
git status --short guards/META_GUARDS/
Write-Host ""

# 6. Changes Summary
Write-Host "[6/7] Changes Summary..." -ForegroundColor Yellow
git diff --stat guards/META_GUARDS/
Write-Host ""

# 7. Test One Guard (Optional)
Write-Host "[7/7] Test One Guard (Optional)..." -ForegroundColor Yellow
Write-Host "  Run: npx tsx guards/META_GUARDS/guard-guards-coverage.ts" -ForegroundColor Gray
Write-Host ""

Write-Host "=== Verification Complete ===" -ForegroundColor Cyan

