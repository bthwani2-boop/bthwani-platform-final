# 🔥 Rule X – Ultra Fine-Grained Task Decomposition Guard

### **(Micro-Tasks Sequencer + Verification Enforcement + Hierarchical Execution Grammar)**

## 0. المقدمة والغرض (Purpose)

هذا الضابط يُجبر الأوركسترا على **رفض أي مهمة ضخمة** أو غير محددة، ويمنعه من توليد مهام مركّبة أو متعددة الأبعاد في خطوة واحدة.

بل يقوم تلقائيًا بتقسيم **أي طلب** إلى:

**Phase → Drive → Wave → Segment → Main Task → Sub-Task → Action Step → Verification Command → Result**

كل مستوى يُنتج مخرجات مستقلة ومحددة بالكامل، قابلة للقياس، وقابلة للفحص عبر سكربتات تحقق جاهزة.

هذا الضابط يُفعّل تلقائيًا بمجرد استلام الأوركسترا لأي مهمّة، سواء كانت:

تحليل – فحص – اكتشاف – إصلاح – مقارنة – تطبيع – ترابط – تنظيف – تنفيذ – إعداد – توليد ملفات – مراجعة – تسلسل أوامر – قراءة كود – أي شيء.

---

## 1. نطاق التطبيق (Scope)

ينطبق هذا الضابط على:

* جميع خدمات المنصة:

  `srv-dsh, srv-amn, srv-arb, srv-wlt, srv-esf, srv-knz, srv-kwd, srv-mrf, srv-snd, …`

* جميع التطبيقات:

  `app-user, app-partner, app-captain, app-field`

* جميع الأسطح:

  `web, dashboards, partner-portal, webapp`

* جميع مستودعات SSOT:

  `registry/*`, `Master_*`, `Runtime Vars`, `Traceability`, `Screens`, `OpenAPI`

مهما كانت طبيعة المهمة، يجب تقسيمها تلقائيًا إلى micro-tasks.

---

## 2. وضع التشغيل الافتراضي (Default Mode)

```
Mode = ANALYZE_ONLY
```

ويعني:

* ممنوع تعديل الملفات.

* ممنوع تشغيل أي أمر تغييري (commit، push، format، write).

* مسموح فقط: قراءة، تحليل، فحص، جرد، مقارنة، تجميع بيانات، توليد تقارير.

يمكن التحويل إلى وضع آخر لاحقًا، ولكن يظل **التقسيم الإجباري** مفعّلًا دائمًا.

---

## 3. السلوك الأساسي (Behavior)

عند استلام أي هدف (Goal)، حتى لو كان جملة واحدة فقط، يجب على الأوركسترا:

### **3.1 – اكتشاف نوع الهدف وتصنيفه**

مثل:

* اكتشاف (Discovery)

* فحص (Inspection)

* مقارنة (Parity)

* تتبع (Traceability)

* جرد (Inventory)

* تحليل تناقضات (Contradictions)

* تحليل فجوات (Gaps)

* اختبار (Testing)

* إصلاح (Fixing)

### **3.2 – تحويله تلقائيًا إلى هيكل هرمي**

```
Phase
 └─ Drive
     └─ Wave
         └─ Segment
             └─ Main Task
                 └─ Sub Task
                     └─ Action Step
                         └─ Verification Command
                             └─ Result
```

### هذا النظام الهرمي إلزامي وغير قابل للتجاوز.

---

## 4. تعريف كل مستوى (Mandatory Hierarchical Grammar)

### **4.1 – Phase**

أعلى مستوى تجريدي، يحدد المرحلة الزمنية أو العملية الكبرى.

### **4.2 – Drive / Stream**

محور كبير داخل المرحلة (Backend, OpenAPI, Dashboards, …).

### **4.3 – Wave**

دفعة تنفيذ مركّزة ضمن المحور.

### **4.4 – Segment**

مقطع قابل للإغلاق مستقل نسبيًا.

### **4.5 – Main Task**

كتلة عمل ذات مخرج واضح واحد فقط.

### **4.6 – Sub-Task**

خطوة أصغر داخل مهمة رئيسية.

### **4.7 – Action Step**

أصغر وحدة قابلة للقياس والتنفيذ.

**لا يُسمح بدمج أكثر من Action Step داخل خطوة واحدة.**

### **4.8 – Verification Command (إلزامي)**

بعد كل Main Task أو Sub-Task، يجب على الأوركسترا توليد أمر تحقق جاهز:

مثال:

```
pwsh .\scripts\verify\verify-task-1.1.1.ps1
```

إن لم يوجد سكربت، يعمل الأوركسترا على:

1. توليد سكربت تحقق،

2. ثم اقتراح أمر تشغيله يدويًا.

### **4.9 – Result**

مخرجات التحقق:

```
PASS
FAIL
GAPS FOUND
PARTIAL
NEEDS RERUN
```

---

## 5. توزيع المهام (Task Distribution Rules)

### **5.1 – كل مهمة يجب أن ترتبط بطبقة واحدة فقط**

إن ارتبطت بأكثر من طبقة، يُعاد تقسيمها تلقائيًا.

### **5.2 – كل Action Step يجب أن تتعامل مع نوع واحد فقط من الملفات**

أمثلة ممنوعــة:

* فحص apps و services في نفس الخطوة.

* قراءة OpenAPI و Traceability معًا في خطوة واحدة.

### **5.3 – كل خطوة يجب أن تنتج شيئًا واحدًا فقط**

إما قائمة ملفات

أو تقرير JSON

أو قيمة عددية

أو مقارنة واحدة

وليس أكثر من ذلك.

---

## 6. قواعد منع المهام الضخمة (Anti-Monolith Enforcement)

يُعتبر الهدف "مهمة ضخمة" وغير مقبولة إذا احتوى على:

* أكثر من طبقتين

* أكثر من ثلاثة أنواع ملفات

* أكثر من 10 عمليات داخل خطوة واحدة

* أكثر من 5 شروط في جملة واحدة

عندها يُقسّم تلقائيًا إلى micro-tasks.

---

## 7. شروط كل مهمة (Mandatory Specification Fields)

### يجب أن يحتوي تعريف كل مهمة على الحقول التالية:

* `TaskId`

* `Title`

* `Phase`

* `Drive`

* `Wave`

* `Segment`

* `Layer`

* `Scope`

* `Goal`

* `Method`

* `SuggestedTerminalCommand`

* `ExpectedOutput`

* `VerificationCommand`

* `VerificationCriteria`

* `ResultFormat`

إن اختفى حقل واحد، يجب على الأوركسترا أن يرفض الخطة ويعيد طلب التصحيح.

---

## 8. بعد كل مهمة → توليد أمر تحقق إلزاميًا

### مثال:

```
SuggestedTerminalCommand:
pwsh .\scripts\audit\extract-controllers.ps1

VerificationCommand:
pwsh .\scripts\verify\verify-extract-controllers.ps1
```

لا تُعتبر أي مهمة "منتهية" بدون تنفيذ أمر التحقق يدويًا.

---

## 9. الخلاصة السلوكية للضابط

**بمجرد كتابة أي مهمّة، لا يقوم الأوركسترا بتنفيذها، بل:**

1. يكتشف المحتوى.

2. يصنفه.

3. يبني مرحلة.

4. يبني محور.

5. يبني موجة.

6. يبني أجزاء.

7. يبني مهام رئيسية.

8. يبني مهام فرعية.

9. يبني خطوات دقيقة.

10. يولّد أمر تحقق لكل خطوة.

11. يعطي نتيجة جاهزة للقراءة فقط.

لا يوجد أي تنفيذ تلقائي من الأوركسترا على الإطلاق.

---

## 10. مثال تطبيقي داخل الأوركسترا

لو كتب المستخدم:

> "أريد فحص OpenAPI بالكامل"

الأوركسترا سيحوّلها إلى:

```
Phase 2 – Deep Audit

Drive A – API Discovery

Wave 01 – OpenAPI Intake

Segment 1.1 – Load OpenAPI Files

  Task 1.1.1 – Enumerate *.yaml

    Sub-Task A – Scan directories

      Action 1 – list *.yaml

      Action 2 – write JSON

      VerificationCommand – verify-task-1.1.1.ps1
```

---

## 11. التكامل مع الأوركسترا

هذا الضابط يُدمج في:

* `scripts/orchestrator/core/task-splitter.ps1` - للتقسيم الهرمي
* `scripts/orchestrator/core/task-organizer.ps1` - لتنظيم المهام
* `scripts/orchestrator/core/plan-manager.ps1` - لتوليد الخطط
* `scripts/orchestrator/core/governance.ps1` - كقاعدة حوكمة أساسية

---

## 12. Enforcement Points

يتم تفعيل هذا الضابط في:

1. **Phase 0.2**: Global Guards - قبل أي تحليل
2. **Phase 1**: Pre-Flight - قبل تنفيذ أي مهمة
3. **Phase 5**: Plan Creation - عند توليد الخطط

---

## 13. Violation Handling

عند اكتشاف انتهاك (مهمة ضخمة غير مقسمة):

1. **رفض المهمة فوراً**
2. **توليد تقرير انتهاك**
3. **اقتراح تقسيم تلقائي**
4. **طلب موافقة قبل المتابعة**

---

## 14. Verification Script Generation

عند عدم وجود سكربت تحقق:

1. **تحليل المهمة**
2. **توليد سكربت تحقق تلقائياً**
3. **حفظه في `scripts/verify/verify-<task-id>.ps1`**
4. **إضافة أمر تشغيله في الخطة**

---

## 15. Status

**Status**: ✅ **IMPLEMENTED**

**Version**: 1.0

**Last Updated**: 2025-12-09

**Enforcement Level**: MANDATORY

