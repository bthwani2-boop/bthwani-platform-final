# Rule G: Global Guards & Analyze-Only Behavior - Implementation Details

## نظرة عامة

تم تطبيق **Rule G** بشكل كامل في الأوركسترا. هذه القاعدة تضمن:
- عدم نسيان أي قاعدة دائمة (Anti-Forget)
- عدم تخطي أي خطوة مطلوبة (Anti-Skip)
- عدم اختراع أي مقاييس أو نتائج (Anti-Hallucination)

---

## G.1 Global Guards - Guard Layer as First Entry Point

### التطبيق

**الموقع**: `Phase 0.0` (قبل كل شيء، حتى قبل Rule 0)

**الدالة الرئيسية**: `Invoke-OrchestratorGuardsCore`

### ما يتم فحصه:

1. **Valid Repo Root**: التأكد من وجود الريبو
2. **Orchestrator Config**: تحميل والتحقق من الإعدادات
3. **Guard Health**: فحص صحة Guard modules
4. **Permanent Rules Activation**: تفعيل جميع القواعد الدائمة

### إذا فشل Guard:

- **Degraded**: تحذير + ANALYZE ONLY
- **Misconfigured**: خطأ فادح + طلب تدخل بشري

### القواعد الدائمة المفعلة:

```powershell
"Rule0_RepoStateAssessment"
"Rule1_ExecutionFirst"
"Rule1_ContinuousEnforcement"
"RuleG_GlobalGuards"
"ZeroIgnoring"
"ZeroDuplication"
"ZeroGuessing"
"AntiSkip"
"HumanInControl"
"NoApplyWithoutApproval"
"LiveRepoAsPrimaryReality"
```

---

## G.2 CHAOTIC_ANALYZE_ONLY Profile

### التفعيل التلقائي

يتم تفعيل هذا Profile تلقائياً عندما:
- `Mode = B (CHAOTIC)` (من Rule 0)

### القيود المفروضة:

```powershell
Blocked Actions:
- APPLY
- MODIFY
- DELETE
- CREATE
- GIT_COMMIT
- GIT_PUSH
- GIT_BRANCH

Allowed Actions:
- ANALYZE only
```

### القواعد الثلاثة غير القابلة للتفاوض:

#### 1. ZERO IGNORING

**الدالة**: `Invoke-ZeroIgnoringEnforcement`

**ما يتم فحصه**:
- جميع Surfaces (apps, web, dashboards, admin, ops, finance, hr)
- جميع Layers (Backend, OpenAPI, Frontend, Dashboards, SSOT, Inventory, Traceability)

**إذا تم تجاهل شيء**:
- يتم وسمه كـ `GAP` أو `UNRESOLVED`
- يتم إضافة file path + line-range + explanation
- يتم حفظه في `activeReport.data.zeroIgnoringGaps`

#### 2. ZERO DUPLICATION

**الدالة**: `Invoke-ZeroDuplicationEnforcement`

**ما يتم فحصه**:
- Operations (نفس path + method في مصادر متعددة)
- Screens (نفس screen في مصادر متعددة)
- Files (نفس file في مصادر متعددة)

**الحل**:
- توحيد في **صف واحد Canonical**
- إضافة قائمة Sources
- عدم احتسابه أكثر من مرة

#### 3. ZERO GUESSING

**الدالة**: `Invoke-ZeroGuessingEnforcement`

**ما يتم فحصه**:
- Metrics تحتوي على Placeholder patterns
- Numbers بدون source واضح
- Values من نوع "ESTIMATE", "~", "approx"

**الحل**:
- إعادة حساب من:
  - Live repo code
  - Latest Master_* files
  - INVENTORY
  - TRACEABILITY
  - SCREENS_CATALOG

### Multi-Phase Analyze Flow

**الدالة**: `Invoke-MultiPhaseAnalyzeFlow`

**المراحل**:

1. **Phase 1: Discover & Index 100%**
   - OpenAPI operations
   - Backend controllers/endpoints
   - Frontend API calls
   - Dashboards & widgets
   - SSOT artifacts

2. **Phase 2: Build Cross-Layer Mappings**
   - OpenAPI ↔ Backend ↔ Frontend ↔ Dashboards ↔ SSOT
   - لا رابط مفقود بدون وسمه كـ `GAP`

3. **Phase 3: Detect Gaps / Duplications / Contradictions**
   - `GAP_SPEC`
   - `UNUSED_OPERATION`
   - `DUPLICATED_OPERATION`
   - `CONTRADICTION`

4. **Phase 4: Classify Files**
   - `ACTIVE`
   - `LEGACY_CANDIDATE`
   - `TO_BE_REMOVED_CANDIDATE`

**عند Conflict**:
- التوقف عند ANALYZE level
- إبراز التعارضات
- طلب قرارات بشرية صريحة
- **لا** تطبيق "حلول ذكية" تلقائياً

---

## G.3 Result-Focused, Minimal Reports

### المبدأ

**Result-Focused Principle**:
1. Accurate checks أولاً
2. Reliable classification ثانياً
3. Clear next steps ثالثاً
4. Reports أخيراً (إذا لزم الأمر)

### Report Generation Rules

**الدالة**: `Test-ReportMinimization`

**القواعد**:

1. **لا تقارير متداخلة**: لا تقارير متعددة بنفس المحتوى
2. **تحديث الملفات الأساسية**: استخدام "active report" واحد لكل session
3. **إنشاء تقرير جديد فقط إذا**: لا يوجد slot أساسي للبيانات
4. **Purge تلقائي**: حذف/أرشفة التقارير القديمة

**الدالة**: `Invoke-ReportMinimization`

**ما يتم عمله**:
- Purge التقارير الأقدم من 7 أيام
- نقلها إلى `archive/` directory
- الحفاظ على 3 تقارير كحد أقصى لكل session

---

## CHAOTIC_ANALYZE_ONLY_AGENT_CONTRACT

### النص الكامل

تم تضمين العقد كـ documentation string في `global-guards.ps1`:

```powershell
$CHAOTIC_ANALYZE_ONLY_AGENT_CONTRACT
```

### النقاط الرئيسية:

1. **ANALYZE ONLY**: لا تغييرات في الكود
2. **ZERO IGNORING**: لا تجاهل أي شيء
3. **ZERO DUPLICATION**: توحيد التكرارات
4. **ZERO GUESSING**: لا اختراع أرقام
5. **Live Repo as Primary**: الكود الحي هو المصدر الأساسي
6. **Multi-Phase Flow**: تحليل متعدد المراحل
7. **Stop on Conflict**: التوقف عند التعارضات

---

## التكامل في الأوركسترا

### Phase 0.0: Guard Layer (First Entry Point)
```powershell
$guardResult = Invoke-OrchestratorGuardsCore(...)
if (-not $guardResult.passed) {
    exit 1
}
```

### Phase 0.1: Mode Selection (Rule 0)
```powershell
$modeSelection = Select-OrchestratorMode(...)
if ($modeSelection.mode -eq "B") {
    # CHAOTIC_ANALYZE_ONLY Profile active
}
```

### Phase 3: ZERO Rules Enforcement
```powershell
if ($ModeStrategy.mode -eq "B") {
    $guessingCheck = Invoke-ZeroGuessingEnforcement(...)
    $ignoringCheck = Invoke-ZeroIgnoringEnforcement(...)
}
```

### Phase 5: Report Minimization
```powershell
$reportMinCheck = Test-ReportMinimization(...)
$minResult = Invoke-ReportMinimization(...)
```

---

## التحقق من التطبيق

### 1. فحص Guard Layer
```powershell
# في Phase 0.0، يجب أن ترى:
# "Rule G.1: Global Guards - First Entry Point Validation"
# "Rule G.1: Guard validation passed - X permanent rules activated"
```

### 2. فحص CHAOTIC_ANALYZE_ONLY
```powershell
# في Phase 0.1 (إذا Mode B)، يجب أن ترى:
# "Mode B (CHAOTIC) Active - CHAOTIC_ANALYZE_ONLY Profile enforced"
# "Rule G.2: CHAOTIC_ANALYZE_ONLY_AGENT_CONTRACT active"
```

### 3. فحص ZERO Rules
```powershell
# في Phase 3 (إذا Mode B)، يجب أن ترى:
# "Rule G.2: Enforcing ZERO IGNORING / DUPLICATION / GUESSING"
# "Rule G.2: ZERO GUESSING violations detected" (إذا وجدت)
```

### 4. فحص Report Minimization
```powershell
# في Phase 5، يجب أن ترى:
# "Rule G.3: Report minimization violations detected" (إذا وجدت)
# "Rule G.3: Minimized reports - Purged X old reports"
```

---

## ملاحظات مهمة

1. **Guard Layer أولاً دائماً**: لا شيء يعمل قبل Guard validation
2. **Mode B = CHAOTIC_ANALYZE_ONLY**: تلقائياً
3. **ZERO Rules في Mode B فقط**: Mode A تطبق جزئياً
4. **Live Repo هو الحقيقة**: كل التقارير السابقة = فرضيات فقط
5. **Multi-Phase Flow**: يجب اتباع المراحل بالترتيب
6. **Stop on Conflict**: لا حلول تلقائية، فقط تحليل

---

**تاريخ التطبيق**: 2025-12-08  
**الإصدار**: 1.0  
**الحالة**: ✅ مكتمل ومدمج
