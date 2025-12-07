# Repository Inventory Verification Guide
# دليل التحقق من جرد المستودع

## ✅ التحديث التلقائي / Automatic Updates

### Git Hooks المفعّلة / Active Hooks

النظام يستخدم 4 git hooks للتحديث التلقائي:

1. **pre-commit** - يحدّث الجرد قبل كل commit
2. **post-commit** - يحدّث الجرد بعد كل commit
3. **post-merge** - يحدّث الجرد بعد كل merge
4. **post-checkout** - يحدّث الجرد بعد كل checkout

### التحقق من التفعيل / Verify Activation

```bash
# Check if hooks exist
ls .git/hooks/pre-commit
ls .git/hooks/post-commit
ls .git/hooks/post-merge
ls .git/hooks/post-checkout

# Verify hooks are active
grep -i "generate-repo-inventory" .git/hooks/pre-commit
```

### إعادة التفعيل / Re-activate

إذا لم تكن الـ hooks مفعّلة:

```powershell
pwsh scripts/setup-repo-inventory-hooks.ps1
```

## 🔍 الشمولية / Completeness

### ما يتم تضمينه / What's Included

✅ **جميع الملفات المتتبعة (Tracked Files)**
- كل الملفات في git index
- يتم الحصول عليها عبر `git ls-files`

✅ **الملفات غير المتتبعة (Untracked Files)**
- الملفات الجديدة التي لم تُضف بعد
- يتم الحصول عليها عبر `git ls-files --others --exclude-standard`

✅ **احترام .gitignore**
- الملفات المهملة في `.gitignore` لا تُضاف تلقائياً
- هذا السلوك صحيح لأن هذه الملفات عادة غير مهمة (node_modules, dist, etc.)

### ما لا يتم تضمينه / What's Excluded

❌ **الملفات المهملة (Ignored Files)**
- الملفات في `.gitignore` (node_modules, dist, build, etc.)
- هذا مقصود لأنها ملفات مؤقتة أو مبنية

❌ **ملفات .git**
- مجلد `.git` نفسه

### التحقق من الشمولية / Verify Completeness

```bash
# Run verification script
node scripts/verify-inventory-completeness.js

# Manual check
node scripts/generate-repo-inventory.js
git ls-files | wc -l  # Compare with inventory.metadata.totalFiles
```

## 📊 الإحصائيات الحالية / Current Statistics

من آخر جرد:
- **إجمالي الملفات:** 3,995 ملف
- **إجمالي المجلدات:** 913 مجلد
- **الحجم الإجمالي:** ~139 MB

## 🔄 التحديث اليدوي / Manual Update

إذا أردت تحديث الجرد يدوياً:

```bash
# Using Node.js (recommended)
node scripts/generate-repo-inventory.js

# Using PowerShell
pwsh scripts/repo-file-inventory.ps1
```

## ⚠️ ملاحظات مهمة / Important Notes

1. **الشمولية 100%**: الجرد يشمل كل الملفات التي يجب تتبعها (tracked + untracked غير مهملة)

2. **التحديث التلقائي**: مفعّل عبر git hooks، لكن قد يحتاج إعادة تفعيل بعد clone جديد

3. **الملفات المهملة**: إذا كان لديك ملفات مهمة في `.gitignore` وتريد تضمينها، يجب:
   - إزالتها من `.gitignore` أولاً
   - أو تعديل السكريبت لتضمينها بشكل خاص

4. **الأداء**: الجرد الكامل قد يستغرق بضع ثوانٍ للمستودعات الكبيرة

## 🛠️ استكشاف الأخطاء / Troubleshooting

### الجرد غير محدث
```bash
# Regenerate manually
node scripts/generate-repo-inventory.js
```

### Git hooks لا تعمل
```powershell
# Re-setup hooks
pwsh scripts/setup-repo-inventory-hooks.ps1
```

### ملفات مفقودة في الجرد
```bash
# Check what's missing
node scripts/verify-inventory-completeness.js
```
