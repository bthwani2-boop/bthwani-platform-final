# Cursor Agent Prompt - Orchestrator Path Validation (مصحح)

## ⚠️ Important: PowerShell Syntax Errors

إذا ظهرت في التيرمنال رسائل خطأ من نوع:

- `The term '.PSIsContainer' is not recognized...` أو
- `The term '.Name' is not recognized...` أو
- `The term '+' is not recognized...`

فاعتبر أن السبب هو سكربت/أمر أوركسترا مكتوب بصيغة خاطئة (تم نسخ أسطر diff تبدأ بـ `+` أو تم استخدام `.PSIsContainer` / `.Name` بدون `$_`).

---

## ✅ الحل الصحيح

### 1. لا تكرر الأوامر المكسورة

**لا تفعل**:
- ❌ لا تكرر تشغيل أوامر `pwsh -Command "Get-ChildItem ..."` المولَّدة عشوائيًا
- ❌ لا تستخدم `.PSIsContainer` أو `.Name` بدون `$_`
- ❌ لا تستخدم `+` في بداية السطر (من diff)

### 2. استخدم السكربت الرسمي فقط

**السكربت الرسمي موجود في**:
```
scripts/orchestrator/core/orchestrator-path-validator.ps1
```

**هذا السكربت**:
- ✅ يستخدم الصيغة الصحيحة داخل `Where-Object`:
  ```powershell
  Where-Object { $_.Name -match "orchestrator|orc" -and $_.Name -notmatch "\.(md|txt)$" }
  ```
  (استخدام `$_.Name` فقط، بدون أي `+` أو `.Name` في بداية السطر)

- ✅ يفحص كل ملفات `scripts`، ويحدد أي ملف له علاقة بالأوركسترا لكنه ليس تحت `scripts/orchestrator/`
- ✅ يطبع قائمة `Source -> Target` للانتهاكات
- ✅ يحفظ تقرير JSON في `registry/orchestrator/reports/orchestrator-path-validation-*.json`

### 3. طريقة التشغيل الصحيحة

**الطريقة الموصى بها (عبر Orchestrator)**:
```powershell
pwsh scripts/orchestrator/universal-agent-orchestrator.ps1 -Task "validate-orchestrator-paths" -Mode "analyze"
```

**أو مباشرة (إذا لزم الأمر)**:
```powershell
. scripts/orchestrator/core/orchestrator-path-validator.ps1
Test-OrchestratorPathConvention -RepoRoot $PWD
```

### 4. اعتماد السكربت الرسمي

- ✅ اعتمد `scripts/orchestrator/core/orchestrator-path-validator.ps1` كأداة الفحص الوحيدة
- ✅ تجاهل أي أوامر قديمة أو مكسورة سببت أخطاء `.PSIsContainer` أو `.Name` أو `+`
- ✅ استخدم `universal-agent-orchestrator.ps1` مع task `validate-orchestrator-paths` للفحص الشامل

---

## 📋 ملاحظات مهمة

### المسارات الصحيحة

- ✅ **السكربت**: `scripts/orchestrator/core/orchestrator-path-validator.ps1` (وليس `scripts/orchestrator/orchestrator-path-validator.ps1`)
- ✅ **التقارير**: `registry/orchestrator/reports/orchestrator-path-validation-*.json` (وليس `registry/orchestrator-path-violations.json`)
- ✅ **الفحص الشامل**: عبر `universal-agent-orchestrator.ps1`

### الصيغة الصحيحة في PowerShell

**✅ صحيح**:
```powershell
Get-ChildItem | Where-Object { $_.Name -match "pattern" }
Get-ChildItem | Where-Object { $_.PSIsContainer }
```

**❌ خاطئ**:
```powershell
Get-ChildItem | Where-Object { .Name -match "pattern" }  # بدون $_
Get-ChildItem | Where-Object { .PSIsContainer }          # بدون $_
+ Get-ChildItem | ...                                     # + في البداية (من diff)
```

---

## 🎯 الخلاصة

**استخدم دائماً**:
1. `scripts/orchestrator/core/orchestrator-path-validator.ps1` للفحص المباشر
2. `scripts/orchestrator/universal-agent-orchestrator.ps1 -Task "validate-orchestrator-paths"` للفحص الشامل
3. صيغة `$_.Property` داخل `Where-Object` (وليس `.Property`)

**تجنب**:
- ❌ أوامر `pwsh -Command` معقدة مع `.PSIsContainer` أو `.Name` بدون `$_`
- ❌ نسخ أسطر من diff تبدأ بـ `+`
- ❌ إنشاء سكربتات جديدة للفحص (استخدم الموجود)

---

**تاريخ**: 2025-12-07  
**الحالة**: ✅ **مصحح ومحدث**

