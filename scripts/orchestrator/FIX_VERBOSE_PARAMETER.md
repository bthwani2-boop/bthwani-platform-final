# إصلاح مشكلة Verbose Parameter

## المشكلة
كان يظهر الخطأ:
```
MetadataError: A parameter with the name 'Verbose' was defined multiple times for the command.
```

## السبب
في `run-pdd.ps1`:
- `[CmdletBinding()]` يضيف تلقائياً Common Parameter `-Verbose`
- كان هناك أيضاً `[switch]$Verbose` في `param`
- هذا يسبب تعارض

## الحل المطبق

### 1. تعديل run-pdd.ps1
- ✅ إزالة `[switch]$Verbose` من `param`
- ✅ استخدام `$PSBoundParameters.ContainsKey('Verbose')` للتحقق من حالة Verbose
- ✅ الاعتماد على Common Parameter من `[CmdletBinding()]`

### 2. تحديث دوال pdd
- ✅ تحديث جميع ملفات الإعداد لاستخدام `@params` بدلاً من تمرير مباشر
- ✅ هذا يضمن عدم وجود تعارضات

## الاستخدام بعد الإصلاح

```powershell
# إعادة تعريف الدالة في الجلسة الحالية
function pdd {
    param([switch]$Quick, [switch]$Verbose)
    $scriptPath = Join-Path (Get-Location).Path "scripts\orchestrator\run-pdd.ps1"
    $params = @()
    if ($Quick) { $params += "-Quick" }
    if ($Verbose) { $params += "-Verbose" }
    pwsh -NoProfile -ExecutionPolicy Bypass -File $scriptPath @params
}

# الآن يمكنك استخدام:
pdd              # تشغيل كامل
pdd -Quick       # تشغيل سريع
pdd -Verbose     # مع إخراج Verbose
```

## تحديث PowerShell Profile

إذا كان `pdd` موجود في profile، قم بتحديثه:

```powershell
notepad $PROFILE.CurrentUserAllHosts
```

واستبدل تعريف `pdd` بالتعريف الجديد أعلاه.

## التحقق

بعد الإصلاح، تحقق من أن الأمر يعمل:

```powershell
pdd -Quick
```

يجب ألا يظهر خطأ `MetadataError` بعد الآن.

