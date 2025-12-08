# ORC Command - Orchestrator Pulse View Usage

## نظرة عامة

أمر `orc` يعرض **Orchestrator Pulse View** - شاشة لحظية تعرض حالة جميع مكونات الأوركسترا.

## طرق الاستخدام

### 1. عبر Orchestrator Control Command (موصى به)

```powershell
pwsh scripts/orchestrator/universal-agent-orchestrator.ps1 -Task "orc" -Mode "analyze"
```

### 2. مباشرة عبر orc-command.ps1

```powershell
pwsh scripts/orchestrator/orc-command.ps1
```

### 3. عبر PowerShell Profile (بعد Setup)

```powershell
# أولاً: إعداد ORC command في profile
pwsh scripts/orchestrator/setup-orc-command.ps1

# ثم: إعادة تحميل profile
. $PROFILE

# أخيراً: استخدام ORC
orc
```

## ما يعرضه ORC

### بدون بيانات Pulse (أول مرة)

```
══════════════════════════════════════════════
 UNIVERSAL ORCHESTRATOR PULSE MONITOR  (orc)
══════════════════════════════════════════════
Time   : 2025-12-09T23:59:59+03:00
Status : ? NO DATA YET
══════════════════════════════════════════════

[EXPECTED COMPONENTS - NEVER RUN]
The following components are expected but have not run yet:

  ? OrchestratorCore          : NEVER_RUN
     Description : Core orchestrator activation and state
     Reason Idle? : Run orchestrator at least once to generate pulse data

  ? GlobalGuards              : NEVER_RUN
     Description : Global guards validation (Rule G.1)
     Reason Idle? : Run orchestrator at least once to generate pulse data

  ... (جميع المكونات المتوقعة)
```

### مع بيانات Pulse (بعد تشغيل الأوركسترا)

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
  ♥ GlobalGuards              : ACTIVE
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
  Components          : 8 ACTIVE, 2 IDLE, 0 ERROR, 0 NEVER_RUN
  Self-Healing        : READY
  Mode                : ANALYZE ONLY
  Human Risk          : NO auto-commit, NO auto-apply
══════════════════════════════════════════════
```

## الرموز

- `♥` = ACTIVE (نشط الآن)
- `◯` = IDLE (خامل)
- `!` = ERROR (خطأ)
- `?` = NEVER_RUN (لم يعمل بعد)

## توليد بيانات Pulse

لتوليد بيانات Pulse، شغّل الأوركسترا مرة واحدة:

```powershell
pwsh scripts/orchestrator/universal-agent-orchestrator.ps1 -Task "full-analysis" -Mode "analyze"
```

بعد ذلك، عند تشغيل `orc` ستظهر النبضات الفعلية.

## الملفات

- **Pulse State**: `registry/orchestrator/orc-pulse.json`
- **Pulse Module**: `scripts/orchestrator/monitoring/orc-pulse.ps1`
- **ORC Command**: `scripts/orchestrator/orc-command.ps1`
- **Setup Script**: `scripts/orchestrator/setup-orc-command.ps1`

---

**تاريخ التطبيق**: 2025-12-08  
**الحالة**: ✅ جاهز للاستخدام
