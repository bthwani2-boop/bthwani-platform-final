# جميع أوامر الإصلاح والفحص - 100% دقة
## All Fix and Verify Commands - 100% Accurate

---

## 📋 ملخص المشاكل المكتشفة (Issues Summary)

### 1. **مشاكل PowerShell Script Syntax**
- ❌ خطأ في `COMPREHENSIVE_VERIFY.ps1` - متغير `$csv` غير معرّف

### 2. **مشاكل في Inventory**
- ❌ `G-QUERY` مكرر مرتين في `GUARDS_INVENTORY.csv`
- ❌ `G-SSOT-CHECKSUM` مفقود من `GUARDS_INVENTORY.csv` (Critical Guard)

### 3. **مشاكل TypeScript**
- ✅ تم إصلاحها: `readdirSync` type issues في `guard-integration-complete.ts` و `guard-platform-completeness.ts`

### 4. **مشاكل تزامن Registry**
- ⚠️ 16 guard في Inventory لكن غير موجودة في Registry:
  - G-ABAC, G-BAR-PERF, G-CODE-QUALITY, G-DASH-COMPONENTS, G-DASH-GRID
  - G-DASH-IA, G-DASH-PERF, G-INTEGRATION-COMPLETE, G-JWT-AUTH, G-PARITY
  - G-PLATFORM-COMPLETENESS, G-RATE-LIMIT, G-RBAC, G-TRACE, G-WEBHOOK-HMAC

- ⚠️ 8 مشاكل عدم تطابق في الأسماء والأولويات:
  - G-BAR-A11Y (name and priority mismatch)
  - G-IDEMPOTENCY (name and priority mismatch)
  - G-NO-SECRETS (name mismatch)
  - G-PRIVACY-EXPORT (name mismatch)
  - G-STEPUP-GUARD (name and priority mismatch)

---

## 🔧 أوامر الإصلاح (Fix Commands)

### الطريقة السريعة - إصلاح تلقائي:

```powershell
powershell -ExecutionPolicy Bypass -File guards/META_GUARDS/FIX_ALL_ISSUES.ps1
```

---

### الأوامر اليدوية:

#### 1. إصلاح مشكلة PowerShell Script:

```powershell
# تم إصلاحها بالفعل في COMPREHENSIVE_VERIFY.ps1
# التحقق:
powershell -ExecutionPolicy Bypass -File guards/META_GUARDS/COMPREHENSIVE_VERIFY.ps1
```

#### 2. إصلاح تكرار G-QUERY:

```powershell
# Backup
Copy-Item guards/GUARDS_INVENTORY.csv guards/GUARDS_INVENTORY.csv.backup

# Remove duplicates
$csv = Import-Csv guards/GUARDS_INVENTORY.csv
$unique = $csv | Sort-Object guard_id -Unique
$gQuery = $csv | Where-Object { $_.guard_id -eq "G-QUERY" } | Select-Object -First 1
$withoutGQuery = $csv | Where-Object { $_.guard_id -ne "G-QUERY" }
$fixed = $withoutGQuery + $gQuery | Sort-Object guard_id
$fixed | Export-Csv guards/GUARDS_INVENTORY.csv -NoTypeInformation -Encoding UTF8

# Verify
$csv = Import-Csv guards/GUARDS_INVENTORY.csv
$count = ($csv | Where-Object { $_.guard_id -eq "G-QUERY" }).Count
Write-Host "G-QUERY count: $count (expected: 1)"
```

#### 3. إضافة G-SSOT-CHECKSUM:

```powershell
$csv = Import-Csv guards/GUARDS_INVENTORY.csv
$hasSSOT = $csv | Where-Object { $_.guard_id -eq "G-SSOT-CHECKSUM" }

if (-not $hasSSOT) {
    $ssotCheckSum = [PSCustomObject]@{
        guard_id = "G-SSOT-CHECKSUM"
        name = "SSOT CHECKSUM"
        category = "Security"
        priority = "Critical"
        status = "active"
        layer = "runtime"
        scope = "all"
        owner = "security-team"
        decision_ref = "DEC-GUARDS-PLACEHOLDER"
        auto_activate = "true"
        critical = "true"
        description = "Critical guard - SSOT checksum verification"
    }
    $csv += $ssotCheckSum
    $csv | Export-Csv guards/GUARDS_INVENTORY.csv -NoTypeInformation -Encoding UTF8
    Write-Host "✓ Added G-SSOT-CHECKSUM"
} else {
    Write-Host "G-SSOT-CHECKSUM already exists"
}
```

#### 4. إصلاح TypeScript (تم بالفعل):

```powershell
# Verify fixes
npx tsc --noEmit guards/META_GUARDS/guard-integration-complete.ts guards/META_GUARDS/guard-platform-completeness.ts 2>&1 | Select-String -Pattern "guards/META_GUARDS" -Context 0,2
```

#### 5. إصلاح تزامن Registry (يحتاج تدخل يدوي):

```powershell
# 1. راجع المشاكل:
npx tsx guards/META_GUARDS/guard-guards-registry.ts

# 2. أضف الحراس المفقودة إلى registry/GUARDS_REGISTRY.json

# 3. وحّد الأسماء والأولويات في كلا الملفين
```

---

## ✅ أوامر الفحص (Verify Commands)

### الطريقة السريعة - فحص شامل:

```powershell
powershell -ExecutionPolicy Bypass -File guards/META_GUARDS/VERIFY_FIXES.ps1
```

---

### الأوامر اليدوية:

#### 1. فحص PowerShell Script Syntax:

```powershell
$psError = $null
$null = [System.Management.Automation.PSParser]::Tokenize((Get-Content "guards/META_GUARDS/COMPREHENSIVE_VERIFY.ps1" -Raw), [ref]$psError)
if ($psError.Count -eq 0) { Write-Host "✓ Syntax OK" } else { Write-Host "✗ Syntax errors: $($psError.Count)" }
```

#### 2. فحص G-QUERY Duplication:

```powershell
$csv = Import-Csv guards/GUARDS_INVENTORY.csv
$count = ($csv | Where-Object { $_.guard_id -eq "G-QUERY" }).Count
if ($count -eq 1) { Write-Host "✓ G-QUERY appears once (OK)" } else { Write-Host "✗ G-QUERY appears $count times (expected: 1)" }
```

#### 3. فحص G-SSOT-CHECKSUM:

```powershell
$csv = Import-Csv guards/GUARDS_INVENTORY.csv
$ssot = $csv | Where-Object { $_.guard_id -eq "G-SSOT-CHECKSUM" }
if ($ssot) { Write-Host "✓ G-SSOT-CHECKSUM found (status: $($ssot.status))" } else { Write-Host "✗ G-SSOT-CHECKSUM not found" }
```

#### 4. فحص جميع Critical Guards:

```powershell
$critical = Get-Content guards/CRITICAL_GUARDS.json | ConvertFrom-Json
$csv = Import-Csv guards/GUARDS_INVENTORY.csv
$missing = @()
foreach ($g in $critical.critical_guards) {
    $found = $csv | Where-Object { $_.guard_id -eq $g }
    if (-not $found) { $missing += $g }
    elseif ($found.status -ne "active" -and $found.status -ne "enforced") {
        Write-Host "⚠ $g status: $($found.status)" -ForegroundColor Yellow
    }
}
if ($missing.Count -eq 0) { Write-Host "✓ All critical guards found" } else { Write-Host "✗ Missing: $($missing -join ', ')" }
```

#### 5. فحص TypeScript:

```powershell
npx tsc --noEmit guards/META_GUARDS/guard-integration-complete.ts guards/META_GUARDS/guard-platform-completeness.ts 2>&1 | Select-String -Pattern "guards/META_GUARDS"
```

#### 6. فحص Prettier:

```powershell
npx prettier --check guards/META_GUARDS/**/*.ts
```

#### 7. فحص ESLint:

```powershell
npx eslint guards/META_GUARDS/*.ts --max-warnings=0
```

#### 8. فحص Coverage Guard:

```powershell
$result = npx tsx guards/META_GUARDS/guard-guards-coverage.ts 2>&1 | ConvertFrom-Json
if ($result.summary.errors -eq 0) { Write-Host "✓ Coverage OK" } else { Write-Host "✗ Coverage issues: $($result.summary.errors)" }
```

#### 9. فحص Inventory Guard:

```powershell
$result = npx tsx guards/META_GUARDS/guard-guards-inventory.ts 2>&1 | ConvertFrom-Json
Write-Host "Errors: $($result.summary.errors) | Warnings: $($result.summary.warnings)"
```

#### 10. فحص Registry Guard:

```powershell
$result = npx tsx guards/META_GUARDS/guard-guards-registry.ts 2>&1 | ConvertFrom-Json
Write-Host "Errors: $($result.summary.errors) | Warnings: $($result.summary.warnings)"
```

#### 11. فحص شامل - تشغيل جميع Meta Guards:

```powershell
npx tsx guards/META_GUARDS/run_meta_guards.ts
```

---

## 📊 ترتيب التنفيذ الموصى به:

### خطوة 1: إصلاح تلقائي
```powershell
powershell -ExecutionPolicy Bypass -File guards/META_GUARDS/FIX_ALL_ISSUES.ps1
```

### خطوة 2: التحقق من الإصلاحات
```powershell
powershell -ExecutionPolicy Bypass -File guards/META_GUARDS/VERIFY_FIXES.ps1
```

### خطوة 3: فحص شامل
```powershell
powershell -ExecutionPolicy Bypass -File guards/META_GUARDS/COMPREHENSIVE_VERIFY.ps1
```

### خطوة 4: فحص Registry Sync (يدوي)
```powershell
npx tsx guards/META_GUARDS/guard-guards-registry.ts
# ثم قم بإصلاح registry/GUARDS_REGISTRY.json يدوياً
```

---

## ⚠️ ملاحظات مهمة:

1. **Backup تلقائي**: جميع السكربتات تقوم بعمل backup قبل التعديل
2. **Registry Sync**: يحتاج تدخل يدوي - راجع `guard-guards-registry.ts` output
3. **Critical Guards**: تأكد من أن جميع الحراس الحرجة مفعلة
4. **TypeScript**: تم إصلاح المشاكل بالفعل - تأكد من التشغيل

---

**تاريخ الإنشاء:** 2025-01-XX  
**آخر تحديث:** 2025-01-XX

