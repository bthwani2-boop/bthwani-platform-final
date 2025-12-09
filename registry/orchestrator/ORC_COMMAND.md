# ORC Command - Orchestrator Status Console

## نظرة عامة

الأوركسترا يوفر أمر واحد رئيسي للمراقبة والرصد:

- **`ORC`** = Universal Orchestrator Status & Pulse Monitor (Read-Only Console)

---

## 1. `ORC` — Orchestrator Status & Pulse Monitor

### الدور (ما هو `ORC`؟)

**أمر مراقبة ورصد (Read-Only Status Console)** للأوركسترا، يقرأ الحالة الفعلية الحالية لجميع الضوابط والقواعد والحُرّاس، **بدون إعادة تشغيل الأوركسترا** وبدون فحوصات ثقيلة إضافية.

> **ملاحظة مهمة**: 
> - الأوركسترا يُعتبر **دائمًا مفعّل (Always-On)** على مستوى الحوكمة والحُرّاس والقواعد.
> - `ORC` **لا يقوم بتفعيل الأوركسترا**، بل يقوم فقط بـ "قراءة" حالته كما هي الآن.
> - `ORC` هو **لوحة مراقبة (Status Console)** فقط، لا يقوم بأي تغييرات على الريبو.

### ما الذي يعرضه `ORC`

#### 1. الحالة العامة للأوركسترا

- `Status`         : ACTIVE / DEGRADED / ERROR / NO DATA
- `LastSession`    : آخر جلسة مكتملة
- `LastActivatedAt`: آخر وقت تم فيه تحديث حالة الأوركسترا / الـ heartbeat
- `Mode`           : الوضع الفعلي (مثلاً: ANALYZE ONLY – CHAOTIC_ANALYZE_ONLY)

#### 2. لوحة نبضات (Pulse View) لكل المكونات الأساسية

لكل ضابط / حارس / قاعدة / وحدة، يظهر سطر موحّد:

- `status`      : ACTIVE / IDLE / ENFORCED / ERROR / NEVER_RUN
- `lastRun`     : آخر مرة تم تشغيله فيها
- `lastResult`  : PASS / WARN / FAIL / SKIP
- `reasonIdle`  : سبب الخمول الحالي (إجباري إذا كان IDLE أو SKIP)

**أمثلة لأسباب الخمول:**

- `ReasonIdle: Runs only during full-root deep analysis`
- `ReasonIdle: Enabled only in APPLY mode`
- `ReasonIdle: Not configured for this repo yet`
- `ReasonIdle: Not executed yet`

#### 3. ملخص سريع لحالة الحُرّاس و self-healing

- عدد الحُرّاس النشطين / الخاملين / المتعطلين
- Self-Healing Workflow: ACTIVE / DEGRADED + سبب آخر Degradation
- Audit & Hooks: هل تكتب الأحداث الآن أم خاملة مع سبب واضح

### الاستخدام

#### الطريقة الأساسية (عرض الحالة فقط)

```powershell
ORC
```

#### مع اقتراح Full Analysis Task

```powershell
ORC -FullAnalysis
```

هذا يعرض Pulse View ثم يقترح أمر تشغيل `full-analysis` task.

#### مع إعادة التنشيط الكاملة (Orchestrator Reactivation Mode)

```powershell
ORC -Reactivate
```

هذا يقوم بـ:
- **تشغيل دورة كاملة** لكل طبقات ومكوّنات الأوركسترا في وضع ANALYZE ONLY
- **تفعيل كل الحُرّاس والقواعد والمهام** دون استثناء
- **الصدق الرقمي**: كل مكوّن يُعلن حالته الحقيقية:
  - إذا نفّذ عملاً فعليًا → **ACTIVE** مع نتائج واضحة
  - إذا لم يكن هناك احتياج الآن → **READY/IDLE** مع سبب صريح
  - إذا تعثر أو كان مكسورًا → **DEGRADED/ERROR** مع وصف دقيق
- **تحديث Heartbeat** ومؤشرات الصحة بناءً على نتائج حقيقية
- **منع أي تعديل على الكود** - التغييرات المسموحة فقط على ملفات الحالة والتقارير في `registry/orchestrator`

بعد الانتهاء، يعرض Pulse View محدثًا بالنتائج الحقيقية.

---

## 2. مفهوم Always-On Orchestrator

### ما هو Always-On؟

الأوركسترا يُعتبر **دائمًا مفعّل** على مستويين:

#### 1. مستوى الحوكمة والقواعد (Governance Layer)

هذا المستوى **دائمًا ON**:

- لا يسمح بأي عملية خطرة خارج القواعد
- يمنع Apply غير مصرح به
- يفرض أن كل شيء يمر عبر الأوركسترا كـ Gateway
- هذا لا يحتاج أمرًا لتفعيله؛ هو مبدأ ثابت: "طالما أنت داخل هذا الريبو، فأنت تحت حوكمة الأوركسترا"

#### 2. مستوى الفحوصات الثقيلة (Full Deep Analysis, Multi-Layer Scan)

هذه لا تُشغّل تلقائيًا في الخلفية كل ثانية؛ لأن هذا غير عملي.

لكن:
- يمكن تشغيلها عند الحاجة عبر Tasks محددة (مثل `full-analysis`)
- نتائجها تُكتب في الـ Registry (`registry/orchestrator/...`)
- أمر `ORC` يقرأ ويعرض نتائج آخر دورة فحص كاملة، ويبيّن إن كانت:
  - حديثة، أو
  - قديمة/منتهية الصلاحية (STALE)، أو
  - غير موجودة

---

## 3. متى تستخدم `ORC`؟

### استخدامات `ORC`:

1. **فحص الحالة الحالية**: عندما تريد معرفة حالة الأوركسترا الآن
2. **التحقق من النبضات**: عندما تريد معرفة آخر مرة اشتغل فيها كل مكون
3. **اكتشاف الخمول**: عندما تريد معرفة أي مكونات خاملة ولماذا
4. **قبل تشغيل مهمة**: عندما تريد التأكد من أن الأوركسترا جاهز

### متى **لا** تستخدم `ORC`:

- ❌ **لا** تستخدمه لـ "تفعيل" الأوركسترا (الأوركسترا دائمًا مفعّل)
- ❌ **لا** تستخدمه لتطبيق تغييرات (استخدم `-Mode apply` مع Tasks)

### متى تستخدم `ORC -Reactivate`:

- ✅ عندما تريد **إعادة تنشيط كاملة** لجميع المكونات
- ✅ عندما تريد **تحديث Pulse** بنتائج حقيقية من تشغيل فعلي
- ✅ عندما تريد **الصدق الرقمي** - كل مكون يُعلن حالته الحقيقية
- ✅ عندما تريد **تحديث Heartbeat** بناءً على نتائج حقيقية

---

## 4. إعادة التنشيط الكاملة (Orchestrator Reactivation Mode)

### ما هو Reactivation Mode؟

**Orchestrator Reactivation Mode** هو وضع خاص لـ `ORC` يقوم بتشغيل دورة حقيقية وكاملة لكل طبقات ومكوّنات الأوركسترا في وضع **ANALYZE ONLY**، مع ضمان **الصدق الرقمي (Digital Honesty)** في الإبلاغ عن الحالات.

### المبادئ الأساسية:

1. **تفعيل كل الحُرّاس والقواعد والمهام** دون استثناء
2. **منع أي تعديل على الكود** - التغييرات المسموحة فقط على ملفات الحالة والتقارير في `registry/orchestrator`
3. **الصدق الرقمي**: كل مكوّن يلتزم بالإبلاغ الصادق:
   - إذا نفّذ عملاً فعليًا وله أثر → **ACTIVE** مع أرقام ونتائج واضحة
   - إذا لم يكن هناك احتياج فعلي الآن → **READY/IDLE** مع سبب صريح: *"منتظر حدث X / مرحلة Y / نوع مهمة Z"*
   - إذا تعثر أو كان مكسورًا → **DEGRADED/ERROR** مع وصف دقيق للمشكلة

### ما يتم تنفيذه أثناء Reactivation:

1. **Rule 0**: تقييم حالة الريبو وتحديد Mode الفعلي وكتابته في `orchestrator-state.json`
2. **Full-Root Deep Analysis**: مسح كامل للريبو لاكتشاف أي عثرات
3. **SSoT Validation**: التحقق من Single Source of Truth
4. **Reverse Analysis**: تحليل عكسي لاكتشاف مشاكل داخل منظومة الأوركسترا نفسها
5. **تحديث Heartbeat**: تحديث مؤشرات الصحة بناءً على نتائج حقيقية، وليس قيمًا صورية
6. **تحديث Pulse**: تحديث `orc-pulse.json` بنتائج حقيقية من تشغيل فعلي

### الاستخدام:

```powershell
ORC -Reactivate
```

سيطلب تأكيد قبل البدء، ثم يقوم بالتنشيط الكامل ويعرض Pulse View محدثًا بعد الانتهاء.

### بدائل أخرى:

#### استخدام Task مباشرة:

```powershell
pwsh scripts/orchestrator/universal-agent-orchestrator.ps1 -Task "full-analysis" -Mode "analyze"
```

#### استخدام `ORC -FullAnalysis` لرؤية الأمر المقترح:

```powershell
ORC -FullAnalysis
```

هذا يعرض Pulse View ثم يقترح الأمر أعلاه.

---

## 5. الإعداد (Setup)

### إعداد `ORC` في PowerShell Profile

```powershell
pwsh scripts/orchestrator/setup-orc-command.ps1
```

أو تحديث Profile الموجود:

```powershell
pwsh scripts/orchestrator/update-orc-profile.ps1
```

### بعد الإعداد

```powershell
# إعادة تحميل Profile
. $PROFILE

# استخدام ORC
ORC
```

---

## 6. ملاحظات مهمة

### حول Always-On:

- الأوركسترا **دائمًا مفعّل** على مستوى الحوكمة
- لا يوجد شيء اسمه "تشغيل/إيقاف الأوركسترا"
- `ORC` **لا يقوم بتفعيل** الأوركسترا

### حول ORCR (Deprecated):

- `ORCR` لم يعد أمرًا منفصلاً
- تم دمجه في `ORC -FullAnalysis` (لاقتراح الأمر فقط)
- للفحص العميق، استخدم `full-analysis` task مباشرة

### حول Pulse View:

- Pulse View يعرض **الحقيقة 100%** كما هي
- لا "يتظاهر" أن كل شيء تمام إذا لم يكن كذلك
- يظهر STALE إذا كانت البيانات قديمة
- يقترح إعادة تشغيل الفحوصات عند الحاجة

---

## 7. أمثلة الاستخدام

### مثال 1: فحص الحالة الأساسية

```powershell
ORC
```

**النتيجة**: عرض Pulse View كامل مع حالة جميع المكونات

### مثال 2: فحص الحالة مع اقتراح Full Analysis

```powershell
ORC -FullAnalysis
```

**النتيجة**: 
- عرض Pulse View
- عرض اقتراح أمر `full-analysis` task

### مثال 3: إعادة التنشيط الكاملة (Reactivation Mode)

```powershell
ORC -Reactivate
```

**النتيجة**: 
- طلب تأكيد
- تشغيل دورة كاملة لكل المكونات (ANALYZE ONLY)
- تحديث Pulse بنتائج حقيقية
- عرض Pulse View محدث بعد الانتهاء

### مثال 4: استخدام Full Analysis Task مباشرة

```powershell
pwsh scripts/orchestrator/universal-agent-orchestrator.ps1 -Task "full-analysis" -Mode "analyze"
```

**النتيجة**: تشغيل دورة فحص عميق كاملة

---

## 8. الخلاصة

- **`ORC`** = أمر مراقبة ورصد (Read-Only Status Console)
- **`ORC -Reactivate`** = إعادة تنشيط كاملة مع الصدق الرقمي (Digital Honesty)
- **الأوركسترا** = دائمًا مفعّل (Always-On Governance)
- **Full Analysis** = Task منفصل (`full-analysis`)، يمكن الوصول إليه عبر `ORC -Reactivate`
- **لا يوجد** "تفعيل" للأوركسترا؛ هو دائمًا مفعّل على مستوى الحوكمة

---

## 9. التغييرات من الإصدار السابق

### ما تم تغييره:

1. ✅ **إزالة `ORCR` كأمر منفصل**: لم يعد موجودًا كواجهة مستقلة
2. ✅ **إضافة `ORC -Reactivate`**: وضع إعادة التنشيط الكاملة مع الصدق الرقمي
3. ✅ **إضافة `ORC -FullAnalysis`**: لاقتراح أمر full-analysis task
4. ✅ **تأكيد Always-On**: الأوركسترا دائمًا مفعّل على مستوى الحوكمة
5. ✅ **`ORC` أصبح Read-Only**: لا يقوم بأي تغييرات أو تفعيل (إلا مع `-Reactivate`)
6. ✅ **الصدق الرقمي**: `-Reactivate` يضمن أن كل مكون يُعلن حالته الحقيقية

### ما بقي كما هو:

- Pulse View يعمل بنفس الطريقة
- جميع المكونات تُحدّث نبضاتها تلقائيًا
- Full Analysis Task متاح كما هو

---

**آخر تحديث**: 2025-12-09
