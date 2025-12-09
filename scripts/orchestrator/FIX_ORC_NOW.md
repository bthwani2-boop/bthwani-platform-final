# إصلاح ORC Command - خطوات فورية

## المشكلة
`ORC -FullAnalysis` و `ORC -Reactivate` لا يعملان لأن الـ function القديمة محملة في الذاكرة.

## الحل الفوري

**في التيرمنال الحالي، نفّذ هذه الأوامر بالترتيب:**

```powershell
# 1. إزالة الـ function القديمة من الذاكرة
Remove-Item Function:ORC -ErrorAction SilentlyContinue

# 2. تشغيل سكربت الإصلاح
pwsh scripts/orchestrator/force-fix-orc.ps1

# 3. إعادة تحميل الـ Profile
. $PROFILE

# 4. التحقق من أن كل شيء يعمل
Get-Command ORC | Select-Object -ExpandProperty Parameters | Format-Table Name
```

## أو استخدم هذا الأمر الواحد:

```powershell
Remove-Item Function:ORC -ErrorAction SilentlyContinue; pwsh scripts/orchestrator/force-fix-orc.ps1; . $PROFILE; Write-Host "`n✅ ORC command fixed! Test with: ORC -FullAnalysis" -ForegroundColor Green
```

## بعد الإصلاح

ستكون هذه الأوامر متاحة:

```powershell
# 1. عرض الحالة
ORC

# 2. عرض الحالة + اقتراح Full Analysis
ORC -FullAnalysis

# 3. إعادة التنشيط الكاملة
ORC -Reactivate
```

## إذا لم يعمل

1. أغلق التيرمنال وافتحه من جديد
2. أو نفّذ:
   ```powershell
   Remove-Item Function:ORC -ErrorAction SilentlyContinue
   . $PROFILE
   ```
