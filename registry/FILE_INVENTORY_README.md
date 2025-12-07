# ملف جرد الملفات التلقائي | File Inventory System

## نظرة عامة | Overview

نظام جرد تلقائي شامل لجميع الملفات في المستودع. يتم تحديثه تلقائياً بعد كل تغيير أو إضافة أو حذف لأي ملف.

A comprehensive automatic file inventory system for the repository. Automatically updated after every file change, addition, or deletion.

## الملفات | Files

- **`FILE_INVENTORY_COMPLETE.json`** - ملف JSON شامل يحتوي على جميع معلومات الملفات (مسارات، أحجام، تواريخ، إحصائيات)
- **`FILE_INVENTORY_COMPLETE.txt`** - ملف نصي بسيط يحتوي على قائمة بجميع مسارات الملفات (سطر واحد لكل ملف)

## التحديث التلقائي | Automatic Updates

يتم تحديث ملف الجرد تلقائياً عبر:

1. **Pre-commit Hook** (`.git/hooks/pre-commit`) - يتم تحديث الجرد قبل كل commit
2. **Post-commit Hook** (`.git/hooks/post-commit` / `.git/hooks/post-commit.bat`) - يتم تحديث الجرد بعد كل commit (في الخلفية)

## التشغيل اليدوي | Manual Execution

يمكنك تشغيل الجرد يدوياً باستخدام:

```bash
# Generate inventory (tracked files only)
npm run inventory:generate

# Generate with verbose output
npm run inventory:generate:verbose

# Generate including untracked files
npm run inventory:generate:all
```

أو مباشرة:

```powershell
pwsh -ExecutionPolicy Bypass -File scripts/generate-complete-file-inventory.ps1
```

## بنية ملف JSON | JSON Structure

```json
{
  "metadata": {
    "generatedAt": "2025-01-XX...",
    "generatedBy": "scripts/generate-complete-file-inventory.ps1",
    "repositoryRoot": "...",
    "gitCommit": "...",
    "gitBranch": "...",
    "version": "1.0.0"
  },
  "statistics": {
    "totalFiles": 1234,
    "trackedFiles": 1200,
    "untrackedFiles": 34,
    "totalSizeBytes": ...,
    "totalSizeKB": ...,
    "totalSizeMB": ...,
    "totalSizeGB": ...,
    "errors": 0
  },
  "summary": {
    "byExtension": [...],
    "byTopDirectory": [...]
  },
  "files": [
    {
      "path": "relative/path/to/file.ext",
      "name": "file.ext",
      "extension": ".ext",
      "size": 1234,
      "sizeKB": 1.21,
      "sizeMB": 0.0012,
      "created": "2025-01-XX...",
      "modified": "2025-01-XX...",
      "directory": "relative/path/to",
      "tracked": true,
      "lineCount": 42,
      "isBinary": false
    },
    ...
  ]
}
```

## الميزات | Features

- ✅ **جرد شامل 100%** - يمسح جميع الملفات في المستودع
- ✅ **تحديث تلقائي** - يتم التحديث تلقائياً بعد كل commit
- ✅ **احترام .gitignore** - يستخدم `git ls-files` للدقة
- ✅ **إحصائيات مفصلة** - أحجام، أنواع ملفات، مجلدات
- ✅ **تنسيقات متعددة** - JSON مفصل + TXT بسيط
- ✅ **أداء عالي** - معالجة سريعة حتى للمستودعات الكبيرة

## السكربتات | Scripts

- **`scripts/generate-complete-file-inventory.ps1`** - السكربت الرئيسي (موصى به)
- **`scripts/generate-file-inventory.ps1`** - نسخة بديلة مع معالجة .gitignore يدوياً
- **`scripts/generate-file-inventory-simple.ps1`** - نسخة مبسطة

## ملاحظات | Notes

- ملف الجرد **لا يتم تتبعه في Git** (موجود في `.gitignore`) لأنه قابل لإعادة الإنشاء
- يمكنك إضافة الملف يدوياً إلى Git إذا أردت تتبعه: `git add -f registry/FILE_INVENTORY_COMPLETE.json`
- التحديث التلقائي يعمل في الخلفية ولا يبطئ عمليات Git

## استكشاف الأخطاء | Troubleshooting

إذا لم يتم تحديث الجرد تلقائياً:

1. تحقق من وجود Git hooks:
   ```bash
   ls .git/hooks/pre-commit
   ls .git/hooks/post-commit*
   ```

2. تأكد من أن السكربت قابل للتنفيذ:
   ```powershell
   Test-Path scripts/generate-complete-file-inventory.ps1
   ```

3. شغّل السكربت يدوياً للتحقق:
   ```bash
   npm run inventory:generate:verbose
   ```

---

**آخر تحديث | Last Updated:** يتم تحديث هذا الملف تلقائياً مع الجرد
