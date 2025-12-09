# Quick Setup PDD Command

## المشكلة
عند محاولة تشغيل `pdd` في PowerShell، يظهر الخطأ:
```
PDD: The term 'PDD' is not recognized...
```

## الحل السريع

### الطريقة 1: إعداد دائم (مُوصى به)

قم بتشغيل هذا السكربت من جذر الريبو:

```powershell
pwsh -NoProfile -ExecutionPolicy Bypass -File scripts/orchestrator/setup-pdd-command.ps1
```

هذا سيقوم بـ:
- ✅ إضافة دالة `pdd` إلى PowerShell profile
- ✅ تعريف الدالة في الجلسة الحالية
- ✅ جعل الأمر متاحاً في جميع الجلسات المستقبلية

بعد ذلك يمكنك استخدام:
```powershell
pdd              # تشغيل PDDR كامل
pdd -Quick       # تشغيل سريع
pdd -Verbose     # تشغيل مع تفاصيل أكثر
```

### الطريقة 2: تعريف مؤقت للجلسة الحالية فقط

قم بتشغيل هذا في PowerShell:

```powershell
function pdd {
    param(
        [switch]$Quick,
        [switch]$Verbose
    )
    $scriptPath = Join-Path (Get-Location).Path "scripts\orchestrator\run-pdd.ps1"
    pwsh -NoProfile -ExecutionPolicy Bypass -File $scriptPath -Quick:$Quick.IsPresent -Verbose:$Verbose.IsPresent
}
```

بعد ذلك يمكنك استخدام `pdd` في هذه الجلسة فقط.

### الطريقة 3: تشغيل مباشر بدون تعريف

```powershell
pwsh scripts/orchestrator/run-pdd.ps1
```

أو:

```powershell
pwsh scripts/orchestrator/run-pdd.ps1 -Quick
pwsh scripts/orchestrator/run-pdd.ps1 -Verbose
```

## التحقق من الإعداد

بعد الإعداد، تحقق من أن الأمر يعمل:

```powershell
pdd
```

يجب أن ترى:
```
=== Platform Deep Diagnostic Report (PDDR) ===
Mode: ANALYZE_ONLY
Repository: C:\Users\b\Documents\GitHub\bthwani-platform
...
```

## ملاحظات

- `run-pdd.ps1` موجود بالفعل في `scripts/orchestrator/`
- السكربت يعمل في وضع `ANALYZE_ONLY` (لا تعديلات على الكود)
- جميع التقارير تُحفظ في `registry/diagnostics/`

## استكشاف الأخطاء

إذا ظهر خطأ:
1. تأكد أنك في جذر الريبو
2. تأكد من وجود `scripts/orchestrator/run-pdd.ps1`
3. تأكد من وجود `scripts/orchestrator/diagnostics/pddr-generator.ps1`

