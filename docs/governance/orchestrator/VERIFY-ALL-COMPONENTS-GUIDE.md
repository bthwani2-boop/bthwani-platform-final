# دليل التحقق الشامل من جميع مكونات الأوركسترا
# Comprehensive Orchestrator Component Verification Guide

**تاريخ الإنشاء:** 2025-12-10  
**Created:** 2025-12-10

---

## 🎯 نظرة عامة / Overview

هذا الدليل يشرح **جميع الطرق** للتحقق من أن جميع مكونات الأوركسترا تعمل بشكل دقيق 100%.

This guide explains **all methods** to verify that all orchestrator components are working correctly at 100%.

---

## ✅ الطريقة 1: التحقق السريع (Quick Check)

### استخدام ORC Command

```powershell
ORC
```

**ما يفعله:**
- يعرض Pulse View لجميع المكونات
- يتحقق من Heartbeat
- يعرض حالة كل مكون (ACTIVE/IDLE/ERROR)

**النتيجة المتوقعة:**
- جميع المكونات: ACTIVE أو ENFORCED
- Heartbeat: < 30 دقيقة

---

## ✅ الطريقة 2: التحقق الشامل (Comprehensive Check)

### استخدام السكريبت المخصص

```powershell
pwsh scripts/orchestrator/verify-all-components.ps1
```

**ما يفعله:**
1. ✅ يتحقق من وجود جميع الملفات الأساسية (8 ملفات)
2. ✅ يتحقق من State Files (3 ملفات)
3. ✅ يتحقق من حالة الأوركسترا (ACTIVE)
4. ✅ يتحقق من Heartbeat (fresh/stale)
5. ✅ يتحقق من جميع Pulse Components (26 مكون)
6. ✅ يختبر Core Functions (Health Checker, Config Loader)
7. ✅ يتحقق من ORC Command

**النتيجة المتوقعة:**
```
✅ ALL COMPONENTS VERIFIED - 100% OPERATIONAL
```

---

## ✅ الطريقة 3: Health Check المدمج

### استخدام Health Check Script

```powershell
pwsh scripts/orchestrator/orc-health.ps1
```

**ما يفعله:**
- فحص شامل للحالة الصحية
- فحص Path Convention
- فحص Heartbeat Age
- تقرير مفصل

**النتيجة المتوقعة:**
```
ORCHESTRATOR HEALTH: OK (ACTIVE)
```

---

## ✅ الطريقة 4: Orchestrator Health Task

### استخدام Task المدمج

```powershell
pwsh scripts/orchestrator/universal-agent-orchestrator.ps1 -Task "orchestrator-health" -Mode "analyze"
```

**ما يفعله:**
- فحص شامل للـ Config
- فحص Registry Directories
- فحص SSoT Files
- إنشاء تقرير مفصل

**النتيجة:**
- تقرير JSON في `registry/orchestrator/reports/`

---

## ✅ الطريقة 5: Self-Test Task

### استخدام Self-Test

```powershell
pwsh scripts/orchestrator/universal-agent-orchestrator.ps1 -Task "self-test" -Mode "analyze"
```

**ما يفعله:**
- فحص Git State
- فحص Key Directories
- فحص Protected Paths
- لا يقوم بأي تغييرات

---

## ✅ الطريقة 6: Full Analysis (أشمل طريقة)

### تشغيل Full Analysis

```powershell
ORC -Reactivate
```

أو:

```powershell
pwsh scripts/orchestrator/universal-agent-orchestrator.ps1 -Task "full-analysis" -Mode "analyze"
```

**ما يفعله:**
- تشغيل جميع المكونات
- Full-Root Deep Analysis
- Layer-by-Layer Analysis
- تحديث Pulse بنتائج حقيقية
- تحديث Heartbeat

**النتيجة:**
- جميع المكونات تُحدّث بنتائج حقيقية
- Pulse View محدث
- Heartbeat جديد

---

## 📊 ما يجب التحقق منه

### 1. الملفات الأساسية (Core Files)

يجب أن تكون موجودة:
- ✅ `scripts/orchestrator/universal-agent-orchestrator.ps1`
- ✅ `scripts/orchestrator/core/governance.ps1`
- ✅ `scripts/orchestrator/core/config-loader.ps1`
- ✅ `scripts/orchestrator/core/self-healing.ps1`
- ✅ `scripts/orchestrator/core/repo-state-assessor.ps1`
- ✅ `scripts/orchestrator/core/health-checker.ps1`
- ✅ `scripts/orchestrator/enforcement/activation-manager.ps1`
- ✅ `scripts/orchestrator/monitoring/orc-pulse.ps1`

### 2. State Files

يجب أن تكون موجودة وصحيحة:
- ✅ `registry/orchestrator/orchestrator-state.json`
  - `orchestrator_active = true`
- ✅ `registry/orchestrator/orchestrator-heartbeat.json`
  - `last_heartbeat` < 30 دقيقة
- ✅ `registry/orchestrator/orc-pulse.json`
  - جميع المكونات ACTIVE أو ENFORCED

### 3. Pulse Components (26 مكون)

جميع المكونات يجب أن تكون:
- ✅ **ACTIVE**: المكون يعمل بشكل صحيح
- ✅ **ENFORCED**: المكون مفعّل ويطبق القواعد
- ⚠️ **IDLE**: المكون خامل (قد يكون طبيعي)
- ❌ **ERROR**: المكون به خطأ (يجب إصلاحه)
- ❌ **NEVER_RUN**: المكون لم يُشغّل أبداً (قد يكون طبيعي)

**المكونات الأساسية:**
1. ModeSelector
2. GlobalGuards
3. SelfHealing
4. FullRootAnalysis
5. PlanManager
6. Heartbeat
7. AuditTrail
8. GitSafeGuard
9. DependencyScanner
10. ConfigLoader
11. ... و 16 مكون آخر

### 4. ORC Command

يجب أن يكون متاحاً:
```powershell
Get-Command ORC
```

**النتيجة المتوقعة:**
```
CommandType     Name
-----------     ----
Function        ORC
```

---

## 🔍 تفسير النتائج

### ✅ 100% OK
- جميع الملفات موجودة
- جميع State Files صحيحة
- جميع Pulse Components: ACTIVE
- Heartbeat: fresh (< 30 دقيقة)
- ORC Command: متاح

**الحالة:** ✅ **جميع المكونات تعمل بشكل دقيق 100%**

### ⚠️ Mostly OK (Warnings)
- جميع الملفات موجودة
- State Files صحيحة
- بعض Pulse Components: IDLE أو NEVER_RUN (قد يكون طبيعي)
- Heartbeat: stale (30-60 دقيقة)

**الحالة:** ⚠️ **معظم المكونات تعمل، بعض التحذيرات غير حرجة**

**الحل:**
```powershell
ORC -Reactivate
```

### ❌ Some Failures
- بعض الملفات مفقودة
- بعض Pulse Components: ERROR
- Heartbeat: very stale (> 60 دقيقة)

**الحالة:** ❌ **بعض المكونات فشلت**

**الحل:**
```powershell
# 1. تشغيل Reactivate
ORC -Reactivate

# 2. إعادة التحقق
pwsh scripts/orchestrator/verify-all-components.ps1
```

---

## 📋 Checklist سريع

استخدم هذا Checklist للتحقق السريع:

```powershell
# 1. فحص ORC Command
Get-Command ORC

# 2. فحص State
cat registry/orchestrator/orchestrator-state.json | ConvertFrom-Json | Select-Object orchestrator_active

# 3. فحص Heartbeat
$hb = Get-Content registry/orchestrator/orchestrator-heartbeat.json | ConvertFrom-Json
$age = ([DateTime]::Now - [DateTime]::Parse($hb.last_heartbeat)).TotalMinutes
Write-Host "Heartbeat age: $age minutes"

# 4. فحص Pulse Components
$pulse = Get-Content registry/orchestrator/orc-pulse.json | ConvertFrom-Json
$pulse.components.PSObject.Properties | Where-Object { $_.Value.status -ne "ACTIVE" -and $_.Value.status -ne "ENFORCED" } | Select-Object Name, @{N="Status";E={$_.Value.status}}
```

---

## 🚀 التوصيات

### للتحقق اليومي
```powershell
ORC
```

### للتحقق الأسبوعي
```powershell
pwsh scripts/orchestrator/verify-all-components.ps1
```

### للتحقق الشامل (شهري)
```powershell
ORC -Reactivate
```

---

## 📚 المراجع

- **Testing Guide**: `scripts/orchestrator/TESTING-GUIDE.md`
- **Health Check Protocol**: `docs/governance/orchestrator/ORCHESTRATOR-HEALTH-CHECK-PROTOCOL-2025-12-07.md`
- **Verification Script**: `scripts/orchestrator/verify-all-components.ps1`

---

**آخر تحديث:** 2025-12-10

