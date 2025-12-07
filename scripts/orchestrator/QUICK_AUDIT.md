# Quick Cross-Layer Audit - بدء سريع

بما أن هناك مشكلة في عرض output في terminal، يمكنك تشغيل الفحص يدوياً:

## الطريقة السريعة

افتح PowerShell في مجلد المشروع وقم بتشغيل:

```powershell
cd "C:\Users\b\Documents\GitHub\bthwani-platform"

# تشغيل النسخة المبسطة
pwsh -File ".\scripts\orchestrator\analysis\cross-layer-simple.ps1"

# أو استخدام الأوركسترا الرئيسي
pwsh .\scripts\orchestrator\universal-agent-orchestrator.ps1 `
    -Task "cross-layer deep audit" `
    -Mode "analyze"
```

## الملفات المنشأة

بعد التنفيذ، تحقق من:
- `registry/orchestrator/reports/cross-layer-audit-log.txt` - سجل التنفيذ
- `registry/orchestrator/reports/cross-layer-audit-simple.json` - النتائج المبسطة
- `registry/orchestrator/reports/phase1-discovery.json` - نتائج Phase 1 (إن تم إنشاؤها)

## الخطوات التالية

1. شغّل السكريبت يدوياً في PowerShell
2. راجع الملفات المولدة في `registry/orchestrator/reports/`
3. إذا لم تكن الملفات موجودة، تحقق من أخطاء PowerShell

## ملاحظة

إذا استمرت المشكلة، قد تحتاج إلى:
- تشغيل PowerShell كمسؤول
- التحقق من ExecutionPolicy: `Get-ExecutionPolicy`
- تعديل ExecutionPolicy إذا لزم: `Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser`
