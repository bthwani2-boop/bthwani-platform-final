# Orchestrator Pulse System - Real-Time Heartbeat Model

## نظرة عامة

نظام **Orchestrator Pulse** هو نظام مدمج للمتابعة الذاتية يعمل بأسلوب "نبضات القلب"، يوفّر رؤية آنية ودقيقة لحالة كل ضابط وقاعدة ووحدة داخلية في الأوركسترا.

## الهدف

تقديم **صورة لحظية** عن فعالية الأوركسترا بدون:
- تراكم تاريخي
- سجلات مطوّلة
- تحليل زمني خارجي

## المبدأ الأساسي

كل وحدة تشغيلية في الأوركسترا—سواء كانت حارسًا (Guard)، قاعدة تنفيذ، طبقة تصميم، وحدة تحليل، أو آلية حماية—بإرسال "نبضة" (Pulse) صغيرة عند تشغيلها.

**النبضة تحتوي فقط على:**
1. آخر مرة تم تشغيلها فيها
2. نتيجة التشغيل (PASS/FAIL/WARN/SKIP)
3. حالة النشاط الحالية (ACTIVE/IDLE/ERROR/NEVER_RUN)
4. سبب الخمول (إن كان خامل)

## الملفات

### 1. Pulse State File
**الموقع**: `registry/orchestrator/orc-pulse.json`

**المحتوى**: ملف JSON خفيف يحتوي على آخر نبضة لكل مكون

```json
{
  "version": "1.0",
  "lastUpdated": "2025-12-09T23:59:59.000Z",
  "components": {
    "GlobalGuards": {
      "status": "ACTIVE",
      "lastRun": "2025-12-09T23:59:40.000Z",
      "lastResult": "PASS",
      "reasonIdle": null
    },
    "ModeSelector": {
      "status": "ACTIVE",
      "lastRun": "2025-12-09T23:59:38.000Z",
      "lastResult": "PASS",
      "reasonIdle": null
    }
  }
}
```

### 2. Pulse Module
**الموقع**: `scripts/orchestrator/monitoring/orc-pulse.ps1`

**الدوال**:
- `Update-OrcPulse` - تحديث نبضة مكون
- `Invoke-OrchestratorPulseView` - عرض Pulse View
- `Get-OrcPulsePath` - الحصول على مسار ملف Pulse

## الاستخدام

### عرض Pulse View

```powershell
# طريقة 1: عبر Control Command
pwsh scripts/orchestrator/universal-agent-orchestrator.ps1 -Task "orc" -Mode "analyze"

# طريقة 2: مباشرة
Invoke-OrchestratorPulseView -RepoRoot $RepoRoot
```

### تحديث نبضة مكون

```powershell
Update-OrcPulse -Component "GitSafeGuard" -Status "ACTIVE" -Result "PASS" -RepoRoot $RepoRoot
Update-OrcPulse -Component "ScriptDiscovery" -Status "IDLE" -Result "SKIP" -ReasonIdle "Triggers only when discovering new scripts" -RepoRoot $RepoRoot
```

## Pulse View Output

عند تشغيل `orc`، سيظهر:

```
══════════════════════════════════════════════
 UNIVERSAL ORCHESTRATOR PULSE MONITOR  (orc)
══════════════════════════════════════════════
Time   : 2025-12-09T23:59:59+03:00
Session: ORCH-SESSION-20251209-235959-ab12cd34
Mode   : ANALYZE ONLY
Status : ♥ STABLE
══════════════════════════════════════════════

[CORE PULSE]
  ♥ OrchestratorCore          : ACTIVE
     Last Pulse   : 2025-12-09T23:59:40
     Age          : 19s ago

[GUARDS PULSE]
  ♥ TerminalGuard              : ACTIVE
     Last Run     : 2025-12-09T23:59:40
     Result       : PASS

  ◯ ScriptDiscovery            : IDLE
     Last Run     : 2025-12-09T22:10:05
     Result       : PASS
     Reason Idle? : This guard triggers only when discovering new scripts

[MODE & PROFILES PULSE]
  ♥ ModeSelector               : ACTIVE
  ♥ CHAOTIC_ANALYZE_ONLY       : ENFORCED
  ♥ HIIL                        : ACTIVE

[SELF-HEALING PULSE]
  ♥ SelfHealingWorkflow         : READY

[REPORTING PULSE]
  ♥ ActiveReportWriter          : ACTIVE
  ♥ ScriptPackGenerator         : ACTIVE

[HOOKS & AUDIT PULSE]
  ♥ AuditTrailWriter            : ACTIVE
  ◯ PreSessionHook              : IDLE
     Reason Idle? : Not configured

[SUMMARY]
  Orchestrator Status : ♥ HEALTHY
  Guards              : 3 ACTIVE, 2 IDLE, 0 ERROR
  Self-Healing        : READY
  Mode                : ANALYZE ONLY
  Human Risk          : NO auto-commit, NO auto-apply
══════════════════════════════════════════════
```

## الرموز

- `♥` = نشط الآن أو تم تشغيله في هذه الجلسة (ACTIVE)
- `◯` = حارس موجود لكنه خامل الآن (IDLE)
- `!` = خطأ (ERROR)
- `?` = لم يعمل بعد (NEVER_RUN)

## المكونات التي يتم تتبعها

### Core & Activation
- OrchestratorCore
- ImmutableLock
- Activation

### Guards
- GlobalGuards
- TerminalGuard
- GitSafeGuard
- OrchestratorPathGuard
- ScriptDiscovery
- TreeValidator

### Mode & Profiles
- ModeSelector
- CHAOTIC_ANALYZE_ONLY
- HIIL

### Self-Healing
- SelfHealingWorkflow
- LastDegradation

### Reporting
- ActiveReportWriter
- ScriptPackGenerator
- ExecutiveSummaryBuilder

### Hooks & Audit
- AuditTrailWriter
- PreSessionHook
- PostSessionHook

### Enforcement
- ContinuousTaskEnforcement

## التكامل في الأوركسترا

تم دمج `Update-OrcPulse` في النقاط التالية:

1. **Phase 0.1**: OrchestratorCore, ImmutableLock
2. **Phase 0.2**: GlobalGuards
3. **Phase 0.3**: ModeSelector, CHAOTIC_ANALYZE_ONLY
4. **Phase 0.4**: SelfHealingWorkflow
5. **Phase 0.5**: HIIL
6. **Phase 0.6**: AuditTrailWriter, PreSessionHook, PostSessionHook
7. **Phase 1**: ContinuousTaskEnforcement
8. **Phase 1**: GitSafeGuard
9. **Phase 5**: ScriptPackGenerator, ActiveReportWriter

## المزايا

1. **لحظي**: صورة فورية بدون تحليل تاريخي
2. **خفيف**: ملف واحد فقط، بدون تراكم
3. **واضح**: رموز بسيطة (♥, ◯, !, ?)
4. **مفيد**: يوضح لماذا مكون خامل
5. **سهل**: أمر واحد (`orc`) لعرض كل شيء

## ملاحظات

- لا يتم الاحتفاظ بأي بيانات تاريخية
- لا توجد عدّادات تراكمية
- الملف يُحدّث عند كل تشغيل فعلي
- إذا مكوّن لم يحدث نفسه أبدًا → يظهر كـ `NEVER_RUN`

---

**تاريخ التطبيق**: 2025-12-08  
**الإصدار**: 1.0  
**الحالة**: ✅ مكتمل ومدمج
