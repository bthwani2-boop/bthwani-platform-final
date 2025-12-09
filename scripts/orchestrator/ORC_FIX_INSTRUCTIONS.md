# حل مشكلة ORC - Reactivate و FullAnalysis

## المشكلة
`ORC -Reactivate` و `ORC -FullAnalysis` لا يعملان لأن الـ function القديمة لا تزال محملة في الذاكرة.

## الحل النهائي

### الطريقة 1: إعادة تشغيل التيرمنال (الأسهل)
1. **أغلق التيرمنال الحالي تماماً**
2. **افتح تيرمنال جديد**
3. **جرب:**
   ```powershell
   ORC
   ORC -FullAnalysis
   ORC -Reactivate
   ```

### الطريقة 2: إعادة التحميل اليدوي
في التيرمنال الحالي، نفّذ:

```powershell
# 1. إزالة الـ function القديمة
Remove-Item Function:ORC -ErrorAction SilentlyContinue

# 2. تحديث الـ Profile
pwsh scripts/orchestrator/INSTALL_ORC_FINAL.ps1

# 3. إعادة تحميل الـ Profile
. $PROFILE

# 4. التحقق
Get-Command ORC | Select-Object -ExpandProperty Parameters
```

### الطريقة 3: استخدام السكربت التلقائي
```powershell
pwsh scripts/orchestrator/INSTALL_ORC_FINAL.ps1
```

ثم في نفس التيرمنال:
```powershell
. $PROFILE
```

## التحقق من النجاح

بعد إعادة التحميل، تحقق:

```powershell
$cmd = Get-Command ORC
$cmd.Parameters.Keys
```

يجب أن ترى:
- `RepoRoot`
- `FullAnalysis`
- `Reactivate`

## الأوامر المتاحة بعد الحل

```powershell
# 1. عرض الحالة فقط
ORC

# 2. عرض الحالة + اقتراح Full Analysis
ORC -FullAnalysis

# 3. إعادة التنشيط الكاملة
ORC -Reactivate
```

## ملاحظة مهمة

إذا استمرت المشكلة بعد إعادة التحميل:
- **أغلق التيرمنال تماماً وافتحه من جديد**
- الـ Profile محدث، لكن الـ function القديمة قد تكون محملة في الذاكرة
