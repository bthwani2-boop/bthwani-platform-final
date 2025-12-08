# ORC & ORCR Commands - Orchestrator Control Commands

## نظرة عامة

الأوركسترا يوفر أمرين رئيسيين للتحكم والمراقبة:

- **`ORC`** = Universal Orchestrator Control & Health Report (Pulse View)
- **`ORCR`** = Universal Orchestrator Full Re-Activation Run

---

## 1. `ORC` — Universal Orchestrator Control & Health Report

### الدور

أمر مراقبة وتشخيص لحظي للأوركسترا، يقرأ الحالة الفعلية الحالية لجميع الضوابط والقواعد والحُرّاس، **بدون إعادة تشغيل الأوركسترا** وبدون فحوصات ثقيلة إضافية.

> **ملاحظة مهمة**: الأوركسترا في الوضع الطبيعي يكون **فعّالًا طوال الوقت**، و`ORC` لا يقوم بتشغيله، بل يقوم فقط بـ "قراءة" حالته كما هي الآن.

### ما الذي يعرضه `ORC`

#### 1. الحالة العامة للأوركسترا

- `Status`         : ACTIVE / DEGRADED / ERROR
- `LastSession`    : آخر جلسة مكتملة (عادة من `ORCR` أو من آخر مهمة كبيرة)
- `LastActivatedAt`: آخر وقت تم فيه تحديث حالة الأوركسترا / الـ heartbeat
- `Mode`           : الوضع الفعلي (مثلاً: ANALYZE ONLY – CHAOTIC_ANALYZE_ONLY)

#### 2. لوحة نبضات (Pulse View) لكل المكونات الأساسية

لكل ضابط / حارس / قاعدة / وحدة، يظهر سطر موحّد:

- `status`      : ACTIVE / IDLE / ENFORCED / ERROR
- `lastRun`     : آخر مرة تم تشغيله فيها
- `lastResult`  : PASS / WARN / FAIL / SKIP
- `reasonIdle`  : سبب الخمول الحالي (إجباري إذا كان IDLE أو SKIP)

**أمثلة لأسباب الخمول:**

- `ReasonIdle: Runs only during full-root deep analysis (orcr)`
- `ReasonIdle: Enabled only in APPLY mode`
- `ReasonIdle: Not configured for this repo yet`

#### 3. ملخص سريع لحالة الحُرّاس و self-healing

- عدد الحُرّاس النشطين / الخاملين / المتعطلين
- Self-Healing Workflow: READY / DEGRADED + سبب آخر Degradation
- Audit & Hooks: هل تكتب الأحداث الآن أم خاملة مع سبب واضح

### الاستخدام

```powershell
# من Terminal مباشرة (بعد setup)
ORC

# أو عبر orchestrator
pwsh scripts/orchestrator/universal-agent-orchestrator.ps1 -Task "orc" -Mode "analyze"
```

---

## 2. `ORCR` — Universal Orchestrator Full Re-Activation Run

### الدور

أمر تشغيل/تنشيط كامل للأوركسترا يُستخدم **احتياطيًا** عندما تلاحظ من `ORC` أن هناك خمولًا غير مبرر، أو نبضات متأخرة، أو حالة **DEGRADED**، أو مؤشرات على أن بعض الضوابط لم تُنفَّذ منذ فترة.

> **ملاحظة مهمة**: في الوضع الطبيعي، الأوركسترا يعمل ذاتيًا مع كل مهمة، لكن `ORCR` هو زر "تنشيط كامل" إذا شعرت أن بعض الضوابط أو الطبقات أصبحت خاملة أو متأخرة عن الواقع.

### متى يُستخدم `ORCR`

إذا أظهر `ORC`:

- Heartbeat قديم / Stale
- Guards في حالة IDLE بدون سبب منطقي
- Self-Healing في حالة DEGRADED
- أو أي تناقض بين حالتك الذهنية وحالة الأوركسترا المعروضة

### ماذا يفعل `ORCR` عند تشغيله

#### 1. يمر كاملًا على جميع المراحل الحرجة

- Global Guards (Rule G.1)
- Mode Selection & CHAOTIC Profiles (Rule 0 / G.2)
- Self-Healing Pre-Check
- Full-Root Deep Analysis (مسح كامل للريبو)
- Layer-by-Layer Analysis (Backend / OpenAPI / Frontend / Dashboards / SSOT / Inventory / Traceability …)
- Script Pack + Active Report + Next Recommended Step
- Reliability / Anti-Skip / Executive Summary

#### 2. يقوم عمليًا بـ

- إعادة تنشيط جميع الضوابط والحُرّاس (تشغيلهم على الحالة الحالية للريبو)
- تحديث كل ملفات الحالة الحرجة:
  - `orchestrator-state.json` (session, heartbeat, mode)
  - `orc-pulse.json` (آخر نبضة لكل مكون)
  - تقارير التحليل، Script Pack، Progress، Next Step، …إلخ.

#### 3. لا يقوم بأي Git آلي

- لا إنشاء فروع
- لا `git commit`
- لا `git push`

  إلا إذا تم لاحقًا إطلاق خطة Apply مصرح بها يدويًا وفق القواعد الأصلية.

### الاستخدام

```powershell
# من Terminal مباشرة (بعد setup)
ORCR

# سيطلب تأكيد قبل البدء
# ثم يقوم بالتنشيط الكامل

# أو عبر orchestrator
pwsh scripts/orchestrator/universal-agent-orchestrator.ps1 -Task "orcr" -Mode "analyze"
```

---

## إعداد الأوامر في PowerShell Profile

### الطريقة 1: استخدام setup script (موصى به)

```powershell
pwsh scripts/orchestrator/setup-orc-command.ps1
. $PROFILE
```

### الطريقة 2: تحديث profile مباشرة

```powershell
pwsh scripts/orchestrator/update-orc-profile.ps1
. $PROFILE
```

### بعد الإعداد

```powershell
# إعادة تحميل profile
. $PROFILE

# استخدام الأوامر
ORC   # لعرض Pulse View
ORCR  # للتنشيط الكامل
```

---

## ملخص

- **الأوركسترا** = **دائمًا فعّال**، ويُفترض أن يعمل تلقائيًا مع كل مهمة منظمة.

- **`ORC`** = "شاشة مراقبة" لحظية ذكية، تقرأ وتعرض نبضات كل ضابط/قاعدة/حارس، وتشرح أسباب أي خمول.

- **`ORCR`** = "تنشيط كامل احتياطي" يعيد تشغيل دورة التحليل الكاملة ويحدّث كل الحالات والنبضات إذا لاحظت خمولًا أو Degradation أو تأخرًا في الواقع.

---

**تاريخ التطبيق**: 2025-12-08  
**الحالة**: ✅ جاهز للاستخدام
