# أوامر Terminal لحذف legacy و ToBeRemoved
# Terminal Commands to Delete legacy and ToBeRemoved

**تاريخ الإنشاء:** 2025-12-08  
**الحالة:** ✅ جاهز للتنفيذ اليدوي

---

## ⚠️ تحذير مهم / Important Warning

قبل التنفيذ، تأكد من:
- ✅ قراءة التحليل الكامل في `LEGACY_TOBEREMOVED_DEEP_ANALYSIS.md`
- ✅ التأكد من أنك في المجلد الصحيح (`bthwani-platform`)
- ✅ التأكد من أن Git repository محدث

---

## الطريقة الآمنة (موصى بها) / Safe Method (Recommended)

### الخطوة 1: التحقق من الموقع / Step 1: Verify Location

```powershell
# تأكد من أنك في المجلد الصحيح
cd "c:\Users\b\Documents\GitHub\bthwani-platform"

# تحقق من وجود المجلدات
Test-Path "legacy"
Test-Path "ToBeRemoved"
```

### الخطوة 2: حساب الحجم (اختياري) / Step 2: Calculate Size (Optional)

```powershell
# حساب حجم legacy/
$legacySize = (Get-ChildItem -Path "legacy" -Recurse -File -ErrorAction SilentlyContinue | Measure-Object -Property Length -Sum).Sum
Write-Host "legacy/ size: $([math]::Round($legacySize/1MB,2)) MB"

# حساب حجم ToBeRemoved/
$toBeRemovedSize = (Get-ChildItem -Path "ToBeRemoved" -Recurse -File -ErrorAction SilentlyContinue | Measure-Object -Property Length -Sum).Sum
Write-Host "ToBeRemoved/ size: $([math]::Round($toBeRemovedSize/1MB,2)) MB"

# الحجم الإجمالي
$totalSize = $legacySize + $toBeRemovedSize
Write-Host "Total size: $([math]::Round($totalSize/1MB,2)) MB"
```

### الخطوة 3: التحقق النهائي من المراجع (اختياري) / Step 3: Final Reference Check (Optional)

```powershell
# البحث عن أي مراجع مخفية (يجب أن يكون الناتج فارغاً)
git grep -r "legacy/" apps/ services/ web/ libs/ --exclude-dir=node_modules
git grep -r "ToBeRemoved/" apps/ services/ web/ libs/ --exclude-dir=node_modules
```

### الخطوة 4: النسخ الاحتياطي في Git (موصى به) / Step 4: Git Backup (Recommended)

```powershell
# إذا كانت المجلدات متتبعة في Git، قم بعمل commit
git status

# إذا ظهرت في git status، قم بعمل commit
git add legacy/ ToBeRemoved/
git commit -m "Backup: legacy and ToBeRemoved directories before deletion"
```

### الخطوة 5: الحذف / Step 5: Deletion

```powershell
# حذف legacy/
Remove-Item -Path "legacy" -Recurse -Force

# حذف ToBeRemoved/
Remove-Item -Path "ToBeRemoved" -Recurse -Force
```

### الخطوة 6: التحقق من الحذف / Step 6: Verify Deletion

```powershell
# التحقق من أن المجلدات تم حذفها
Test-Path "legacy"  # يجب أن يعيد False
Test-Path "ToBeRemoved"  # يجب أن يعيد False

# أو
Get-ChildItem -Directory | Where-Object { $_.Name -in @("legacy", "ToBeRemoved") }
# يجب أن يكون الناتج فارغاً
```

### الخطوة 7: التحقق من البناء (موصى به) / Step 7: Verify Build (Recommended)

```powershell
# التحقق من أن البناء يعمل
nx build

# التحقق من الاختبارات
nx test

# التحقق من Linting
nx lint
```

---

## الطريقة السريعة (إذا كنت متأكداً) / Quick Method (If You're Sure)

```powershell
# الانتقال للمجلد
cd "c:\Users\b\Documents\GitHub\bthwani-platform"

# حذف مباشر
Remove-Item -Path "legacy" -Recurse -Force
Remove-Item -Path "ToBeRemoved" -Recurse -Force

# التحقق
Test-Path "legacy"
Test-Path "ToBeRemoved"
```

---

## أوامر Git (إذا أردت الاحتفاظ بالتاريخ) / Git Commands (If You Want to Keep History)

```powershell
# إذا كانت المجلدات متتبعة في Git وترغب في الاحتفاظ بالتاريخ
# لا تقم بحذفها من Git، فقط احذفها من القرص

# حذف من القرص فقط (الملفات تبقى في Git history)
Remove-Item -Path "legacy" -Recurse -Force
Remove-Item -Path "ToBeRemoved" -Recurse -Force

# إذا أردت حذفها من Git أيضاً (بعد الحذف من القرص)
git rm -r --cached legacy/
git rm -r --cached ToBeRemoved/
git commit -m "Remove legacy and ToBeRemoved directories"
```

---

## أوامر Linux/Mac (إذا كنت تستخدم WSL أو Mac)

```bash
# الانتقال للمجلد
cd ~/Documents/GitHub/bthwani-platform

# حساب الحجم
du -sh legacy/
du -sh ToBeRemoved/

# الحذف
rm -rf legacy/
rm -rf ToBeRemoved/

# التحقق
ls -la | grep -E "(legacy|ToBeRemoved)"
```

---

## سكربت PowerShell كامل (نسخ ولصق) / Complete PowerShell Script (Copy & Paste)

```powershell
# ======================================================
# Safe Legacy and ToBeRemoved Deletion Script
# ======================================================

# الانتقال للمجلد
cd "c:\Users\b\Documents\GitHub\bthwani-platform"

Write-Host "=== Legacy & ToBeRemoved Deletion ===" -ForegroundColor Cyan
Write-Host ""

# حساب الحجم
Write-Host "Calculating sizes..." -ForegroundColor Yellow
$legacySize = 0
$toBeRemovedSize = 0

if (Test-Path "legacy") {
    $legacySize = (Get-ChildItem -Path "legacy" -Recurse -File -ErrorAction SilentlyContinue | Measure-Object -Property Length -Sum).Sum
    Write-Host "  legacy/: $([math]::Round($legacySize/1MB,2)) MB" -ForegroundColor Cyan
}

if (Test-Path "ToBeRemoved") {
    $toBeRemovedSize = (Get-ChildItem -Path "ToBeRemoved" -Recurse -File -ErrorAction SilentlyContinue | Measure-Object -Property Length -Sum).Sum
    Write-Host "  ToBeRemoved/: $([math]::Round($toBeRemovedSize/1MB,2)) MB" -ForegroundColor Cyan
}

$totalSize = $legacySize + $toBeRemovedSize
Write-Host "  Total: $([math]::Round($totalSize/1MB,2)) MB" -ForegroundColor Green
Write-Host ""

# التحقق النهائي
Write-Host "⚠️  WARNING: This will delete:" -ForegroundColor Yellow
if (Test-Path "legacy") {
    Write-Host "  - legacy/ ($([math]::Round($legacySize/1MB,2)) MB)" -ForegroundColor Yellow
}
if (Test-Path "ToBeRemoved") {
    Write-Host "  - ToBeRemoved/ ($([math]::Round($toBeRemovedSize/1MB,2)) MB)" -ForegroundColor Yellow
}
Write-Host ""

$confirm = Read-Host "Type 'DELETE' to confirm"
if ($confirm -ne "DELETE") {
    Write-Host "Cancelled." -ForegroundColor Red
    exit
}

# الحذف
Write-Host ""
Write-Host "Deleting..." -ForegroundColor Yellow

if (Test-Path "legacy") {
    Remove-Item -Path "legacy" -Recurse -Force
    Write-Host "  ✅ Deleted legacy/" -ForegroundColor Green
}

if (Test-Path "ToBeRemoved") {
    Remove-Item -Path "ToBeRemoved" -Recurse -Force
    Write-Host "  ✅ Deleted ToBeRemoved/" -ForegroundColor Green
}

# التحقق
Write-Host ""
Write-Host "Verifying..." -ForegroundColor Yellow
if (-not (Test-Path "legacy") -and -not (Test-Path "ToBeRemoved")) {
    Write-Host "  ✅ Both directories deleted successfully!" -ForegroundColor Green
    Write-Host "  💾 Total space freed: $([math]::Round($totalSize/1MB,2)) MB" -ForegroundColor Green
} else {
    Write-Host "  ⚠️  Warning: Some directories may still exist" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "✅ Done!" -ForegroundColor Green
```

---

## ملاحظات مهمة / Important Notes

1. **النسخ الاحتياطي**: جميع الملفات محفوظة في Git history ويمكن استعادتها
2. **التحقق من البناء**: بعد الحذف، تأكد من أن `nx build` و `nx test` يعملان
3. **التراجع**: إذا احتجت التراجع، استخدم `git checkout HEAD -- legacy/ ToBeRemoved/`

---

## استعادة الملفات (إذا احتجتها) / Restore Files (If Needed)

```powershell
# استعادة من Git history
git checkout HEAD -- legacy/
git checkout HEAD -- ToBeRemoved/

# أو استعادة من commit محدد
git checkout <commit-hash> -- legacy/ ToBeRemoved/
```

---

**آخر تحديث:** 2025-12-08  
**الحالة:** ✅ جاهز للتنفيذ
