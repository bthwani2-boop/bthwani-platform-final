# Core Orchestration Contract - Implementation Summary

## نظرة عامة

تم دمج **Rule 0** و **Rule 1** و **Rule G** من Core Orchestration Contract في الأوركسترا الرئيسي (`universal-agent-orchestrator.ps1`) بدقة 100%.

---

## Rule 0: Repo State Assessment & Adaptive Strategy

### الملفات المضافة

- **`scripts/orchestrator/core/repo-state-assessor.ps1`**
  - يحتوي على جميع دوال Rule 0
  - Mode A (STRUCTURED/CLEAN) و Mode B (CHAOTIC/PARTIALLY BROKEN)
  - كشف حالة الريبو التلقائي

### التكامل في الأوركسترا

**Phase 0.0** (قبل Phase 1):
```powershell
# Select orchestrator mode based on repo state
$modeSelection = Select-OrchestratorMode -RepoRoot $RepoRoot -OrchestratorConfig $OrchestratorConfig
$selectedModeStrategy = $modeSelection.strategy
```

### الميزات

1. **0.0 Time-Agnostic Principle**: يعمل في أي مرحلة من دورة حياة الريبو
2. **0.1 Repo State Detection**: 
   - Inventory vs Git comparison
   - SSoT Artifacts presence & validation
   - Orchestrator health signals
   - Chaos indicators detection
3. **0.2 Mode A**: ANALYZE + APPLY (with human confirmation)
4. **0.3 Mode B**: ANALYZE ONLY (strict, no apply) - **Default**
5. **0.4 Mode Switching**: ترقية/تخفيض تلقائي حسب حالة الريبو

### كيفية العمل

1. في كل تشغيل، يبدأ الأوركسترا بـ **Phase 0.0**
2. يتم فحص حالة الريبو عبر قراءة فقط (read-only)
3. يتم اختيار Mode A أو B تلقائياً
4. إذا Mode B: يتم منع أي APPLY operations فوراً
5. يتم حفظ Mode Strategy في `$script:OrchestratorModeStrategy` للاستخدام لاحقاً

---

## Rule G: Global Guards & Analyze-Only Behavior

### الملفات المضافة

- **`scripts/orchestrator/core/global-guards.ps1`**
  - Rule G: Global Guards & Analyze-Only Behavior
  - Guard Layer as First Entry Point
  - CHAOTIC_ANALYZE_ONLY Profile
  - Result-Focused, Minimal Reports

### التكامل في الأوركسترا

**Phase 0.0** (قبل كل شيء):
```powershell
# Invoke central guard routine BEFORE any analysis
$guardResult = Invoke-OrchestratorGuardsCore -RepoRoot $RepoRoot -Task $Task -Mode $Mode
```

**Phase 0.1**: Rule 0 - Mode Selection (بعد Guard validation)

**Phase 3**: Rule G.2 - ZERO rules enforcement (في Mode B)

**Phase 5**: Rule G.3 - Report Minimization

### الميزات

1. **G.1 Global Guards**:
   - ✅ Guard Activation on Every Run
   - ✅ Guard Layer as First Entry Point
   - ✅ Execution-First, Not Report-First
   - ✅ Guard Enforcement Scope (Surfaces, Layers, Artifacts)

2. **G.2 CHAOTIC_ANALYZE_ONLY Profile**:
   - ✅ ANALYZE ONLY Constraint (Mode B)
   - ✅ ZERO IGNORING Enforcement
   - ✅ ZERO DUPLICATION Enforcement
   - ✅ ZERO GUESSING Enforcement
   - ✅ Live Repo as Primary Reality
   - ✅ Multi-Phase Analyze Flow

3. **G.3 Result-Focused, Minimal Reports**:
   - ✅ Result-Focused Principle
   - ✅ Report Minimization Rules
   - ✅ Automatic Report Purging

### CHAOTIC_ANALYZE_ONLY_AGENT_CONTRACT

تم تضمين عقد الـ Agent كـ documentation string في `global-guards.ps1`:

```powershell
$CHAOTIC_ANALYZE_ONLY_AGENT_CONTRACT
```

يحدد هذا العقد:
- ANALYZE ONLY behavior
- ZERO IGNORING / DUPLICATION / GUESSING rules
- Multi-phase analyze flow
- Live repo as primary reality

---

## Rule 1: Execution-First & Continuous Enforcement

### الملفات المضافة

- **`scripts/orchestrator/core/execution-first-enforcer.ps1`**
  - يحتوي على جميع دوال Rule 1
  - Script Pack Generator
  - Verification Commands Generator
  - Reliability & Anti-Skip checks

### التكامل في الأوركسترا

#### Phase 1: Continuous Task Enforcement
```powershell
$enforcementResult = Invoke-ContinuousTaskEnforcement -SessionId $SessionId -Mode $Mode -RepoRoot $RepoRoot
```

#### Phase 2: Anti-Skip Mechanism
```powershell
$script:ExecutionResults = @{ "Backend" = $false; "OpenAPI" = $false; ... }
$script:RequiredSteps = @("Backend", "OpenAPI", "Frontend", ...)
```

#### Phase 5: Script Pack Preparation
```powershell
$scriptPack = New-ScriptPack -Task $Task -RepoRoot $RepoRoot -SessionId $SessionId
$scriptPackPaths = Save-ScriptPack -ScriptPack $scriptPack -RepoRoot $RepoRoot
```

#### Phase 7: State-Locked Execution
```powershell
$stateLockCheck = Test-StateLockedExecution -ModeStrategy $script:OrchestratorModeStrategy -RequestedAction "APPLY"
```

#### Phase 8: Reliability Check
```powershell
$reliabilityCheck = Test-OrchestrationReliability -ExecutionResults $script:ExecutionResults -RequiredLayers $script:RequiredSteps
```

### الميزات

1. **1.1 Execution-First**: التنفيذ أولاً، التقارير ثانياً
2. **1.2 Continuous Task Enforcement**: تفعيل القواعد الدائمة في كل تشغيل
3. **1.3 100% Reliability**: فحص أن جميع الطبقات تم تنفيذها
4. **1.4 Script Pack**: تحضير سكربتات جاهزة للتنفيذ اليدوي
5. **1.5 Verification Commands**: أوامر تحقق مستمرة
6. **1.6 Anti-Skip Mechanism**: منع تخطي الخطوات المطلوبة
7. **1.7 State-Locked Execution**: ربط التنفيذ بحالة الريبو (Mode)
8. **1.8 Human-in-Control**: ضمان التحكم البشري الكامل

---

## الملفات المحفوظة

### Script Pack
- **JSON**: `registry/orchestrator/script-packs/script-pack-{SessionId}.json`
- **Markdown**: `registry/orchestrator/script-packs/script-pack-{SessionId}.md`

### Mode Selection Results
- يتم حفظ نتائج Mode Selection في `activeReport.data.modeSelection`
- يتم عرضها في التقارير النهائية

---

## كيفية الاستخدام

### تشغيل عادي (Mode B افتراضياً)
```powershell
pwsh scripts/orchestrator/universal-agent-orchestrator.ps1 -Task "full-analysis" -Mode "analyze"
```

### إجبار Mode A (للتجربة فقط)
```powershell
# في repo-state-assessor.ps1، يمكن تمرير -ForcedMode "A"
# لكن هذا غير موصى به في الإنتاج
```

### عرض Script Pack
```powershell
# بعد التشغيل، ابحث عن:
# registry/orchestrator/script-packs/script-pack-{SessionId}.md
```

---

## القواعد المطبقة

### Mode B (Default - CHAOTIC)
- ✅ ANALYZE ONLY
- ✅ ZERO IGNORING
- ✅ ZERO DUPLICATION
- ✅ ZERO GUESSING
- ❌ APPLY محظور تماماً
- ❌ Git operations محظورة

### Mode A (STRUCTURED)
- ✅ ANALYZE
- ✅ APPLY (مع موافقة بشرية)
- ✅ SSoT Trust Level: HIGH
- ❌ Git operations محظورة (يدوي فقط)

---

## التحقق من التطبيق

### 1. فحص Mode Selection
```powershell
# في Phase 0.0، يجب أن ترى:
# "Selected Mode: B (CHAOTIC_PARTIALLY_BROKEN)"
# أو
# "Selected Mode: A (STRUCTURED_CLEAN)"
```

### 2. فحص Script Pack
```powershell
# في Phase 5، يجب أن ترى:
# "Script Pack saved:"
# "  - JSON: registry/orchestrator/script-packs/..."
# "  - Markdown: registry/orchestrator/script-packs/..."
```

### 3. فحص Reliability
```powershell
# في Phase 8، يجب أن ترى:
# "Rule 1.3: Effectiveness is 100% - All required layers executed"
# أو تحذير إذا كان أقل من 100%
```

### 4. فحص State-Locked Execution
```powershell
# في Phase 7 (إذا Mode=apply)، يجب أن ترى:
# "Rule 1.7: State-Locked Execution - Mode A allows APPLY with human approval"
# أو خطأ إذا Mode B
```

---

## ملاحظات مهمة

1. **Mode B هو الافتراضي**: حتى يتم استيفاء شروط Mode A بالكامل
2. **Git operations محظورة دائماً**: حتى في Mode A، يجب تنفيذ Git يدوياً
3. **Script Pack للتنفيذ اليدوي**: الأوركسترا يجهّز السكربتات، لكن المستخدم هو من ينفذها
4. **100% Reliability مطلوب**: إذا كان أقل من 100%، يتم محاولة إعادة تشغيل الأجزاء المفقودة
5. **Anti-Skip Mechanism**: يمنع تخطي أي خطوة مطلوبة في سلسلة التحليل

---

## التكامل بين القواعد

### Rule G + Rule 0
- Rule G.1 (Guards) يعمل **قبل** Rule 0 (Mode Selection)
- Rule G.2 (CHAOTIC_ANALYZE_ONLY) يتم تفعيله تلقائياً في Mode B

### Rule G + Rule 1
- Rule G.1.1 (Permanent Rules Activation) يتضمن Rule 1.2 (Continuous Enforcement)
- Rule G.3 (Report Minimization) يعمل مع Rule 1.4 (Script Pack)

### Rule 0 + Rule G.2
- Mode B → CHAOTIC_ANALYZE_ONLY Profile تلقائياً
- Mode A → Structured mode مع تطبيق جزئي لـ ZERO rules

## التحديثات المستقبلية

- [ ] إضافة سكربتات التحقق الفعلية (verify-*.ps1)
- [ ] تحسين كشف Chaos Indicators
- [ ] إضافة Mode A upgrade criteria أكثر دقة
- [ ] تحسين Script Pack discovery
- [ ] تطبيق ZERO DUPLICATION على Operations/Screens mapping
- [ ] تحسين Multi-Phase Analyze Flow implementation

---

**تاريخ التطبيق**: 2025-12-08  
**الإصدار**: 1.1 (مع Rule G)  
**الحالة**: ✅ مكتمل ومدمج
