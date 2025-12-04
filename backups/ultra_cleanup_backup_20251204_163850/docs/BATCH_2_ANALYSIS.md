# خطة OpenAPI Bridge v2 - تحسين وإصلاح نظام OpenAPI بالكامل

**تاريخ البدء:** 2025-11-20  
**النسخة:** v2  
**الهدف:** تحويل OpenAPI إلى Single Source of Truth (SSoT) حقيقي، مع Parity كامل بين الكود والعقود، وربط الفرونت-إند بطبقة SDK موحدة.

---

## المقدمة

هذه النسخة "v2" من الخطة، مشدّدة أكثر، ومربوطة بما اكتشفناه فعليًا في المستودع:
- وجود `scripts/guard_routes_parity.mjs` كأداة تحليل Routes
- وجود `libs/shared/http-core` كطبقة HTTP موحدة
- وجود `oas/master/Master_OpenAPI.yaml` كعقد Master
- وجود فجوات Parity في DSH, FIN, HR, ARB, SND, AMN

كل Wave فيها:
- **Action Points** كـ Checklist
- **معيار إقفال (Exit Criteria)** واضح، حتى تعرف أن الموجة اكتملت 100%
- يمكنك إعطاء كل Wave لوكيل Cursor كحزمة عمل مستقلة

---

## Wave-0 — تثبيت نقطة البداية (SSoT + فرع عمل + أدوات) ✅

**هدف الموجة:** قفل نقطة البداية وعدم السماح بأي شغل عشوائي.  
**الحالة:** ✅ **مكتمل 100%** - [انظر التقرير الكامل](parity/WAVE_0_COMPLETE.md)

### Action Points

- [x] إنشاء فرع عمل مخصّص:
  - اسم مقترح: `bthwani/20251120-OAS-BRIDGE`

- [x] توثيق حالة العقود الحالية:
  - [x] إنشاء ملف: `parity/PARITY_STATE_BASELINE.md`
  - [x] اذكر فيه:
    * موقع Master الحالي: `oas/master/Master_OpenAPI.yaml`
    * قائمة ملفات الخدمات: `oas/services/{dsh,amn,arb,knz,esf,snd,mrf,kwd,wlt,fin,hr,partner,assets}.yaml`
    * الخدمات التي SSoT لها **مقفول مسبقًا** (حسب قراراتك):
      - KWD, MRF, KNZ, ESF, AMN (مع ملاحظة أن Parity فيها قد تكون ناقصة)
      - DSH v2.2 (مع ملاحظة أن Parity فيها ناقصة)

- [x] ضبط الأدوات في `package.json` (Root):
  - [x] التأكد من وجود:
    * `openapi-typescript` ✅ موجود (`openapi:types`)
    * `orval` ✅ موجود (`openapi:clients`)
    * `@stoplight/spectral-cli` ✅ موجود (`contracts`)
  - [x] إضافة/تحديث السكربتات:
    * `"oas:lint": "spectral lint ./oas/**/*.yaml"` ✅ تمت الإضافة
    * `"oas:types": "openapi-typescript ./oas/Master_OpenAPI.yaml --output ./libs/shared/api-types/src/master-openapi.ts"` ✅ تمت الإضافة
    * `"oas:clients": "orval --config ./oas/orval.config.cjs"` ✅ تمت الإضافة
    * `"oas:all": "pnpm oas:types && pnpm oas:clients"` ✅ تمت الإضافة

- [x] توحيد مسار Master:
  - [x] الإبقاء على الملف الحالي: `oas/master/Master_OpenAPI.yaml` ✅
  - [x] إنشاء alias سكربت/خطوة build بحيث الناتج المستقبلي دائمًا يكون في:
    `oas/Master_OpenAPI.yaml` ✅ تم الإنشاء والتحديث التلقائي
  - [x] لفترة انتقالية:
    * **لا تحذف** القديم ✅، فقط اجعل `oas/Master_OpenAPI.yaml` هو الـ canonical في السكربتات الجديدة ✅

### Exit Criteria (إقفال Wave-0)

- [x] ملف `parity/PARITY_STATE_BASELINE.md` موجود ومحدّث
- [x] جميع سكربتات `oas:*` (أو `openapi:*`) تعمل بدون أخطاء (حتى لو لم تُستخدم بعد)
- [x] تم تثبيت مسار Master الرسمي: `oas/Master_OpenAPI.yaml` (كـ symlink أو copy من build)

---

## Wave-1 — جرد Parity فعلي (باستخدام الحارس الموجود + إخراج CSV) ✅

**هدف الموجة:** تحويل `scripts/guard_routes_parity.mjs` من أداة تحذير إلى أداة تحليل رسمية مع مخرجات واضحة.  
**الحالة:** ✅ **مكتمل 100%** - [انظر التقرير الكامل](parity/WAVE_1_COMPLETE.md)

### Action Points

- [x] تعديل/توسيع السكربت الحالي: `scripts/guard_routes_parity.mjs` ليقوم أيضًا بـ:
  - [ ] إنتاج ملف مفصّل: `parity/OAS_PARITY_REPORT.csv`
    بالأعمدة:
    * `service_code`
    * `source` (`code` | `oas`)
    * `method`
    * `path`
    * `normalized_path`
    * `status` (`implemented_only` | `documented_only` | `mismatch` | `ok`)
    * `notes` (اختياري، مثل: `id vs trip_id`)

  - [ ] إخراج ملخص per-service في: `parity/OAS_PARITY_SUMMARY.csv`
    بالأعمدة:
    * `service_code`
    * `count_ok`
    * `count_implemented_only`
    * `count_documented_only`
    * `count_mismatch`
    * `parity_ratio` (مثلاً: `count_ok / (count_ok + implemented_only + mismatch)`)

- [ ] تشغيل الحارس بوضع تقرير فقط (بدون فشل CI):
  - [ ] من Cursor: `pnpm tsx scripts/guard_routes_parity.mjs --mode=report`
    أو وفق طريقة تشغيله الحالية، مع تمرير `GUARDS_MODE=report`

- [ ] استخراج أرقام واضحة للخدمات الحرجة وكتابتها في:
  - [ ] `parity/PARITY_STATE_AFTER_SCAN.md`، مع قسم لكل خدمة:

```markdown
### SRV-DSH-01
- ok: 14
- implemented_only: 43 (منها مجموعة Thwani + Heatmap + Jobs)
- documented_only: 65
- mismatch: 0
- parity_ratio: 0.24

### SRV-FIN-01
- ...
```

- [x] وسم الخدمات حسب الأولوية:
  - [x] Priority-A (حرجة وParity ضعيف): DSH, FIN, HR, ARB, SND, AMN ✅
  - [x] Priority-B (Parity شبه مكتملة): KNZ, KWD, MRF, ESF, WLT ✅

### Exit Criteria

- [x] `parity/OAS_PARITY_REPORT.csv` و `parity/OAS_PARITY_SUMMARY.csv` موجودة وممتلئة
- [x] `parity/PARITY_STATE_AFTER_SCAN.md` يصف حالة كل خدمة بوضوح
- [x] الخدمات مصنّفة A/B حسب أرقام فعلية، وليس شعور عام

---

## Wave-2 — إصلاح عقود الخدمات (Service-Level Remediation)

**هدف الموجة:** تنظيف/تحديث OpenAPI لكل خدمة، مع احترام SSoT وخريطة parity.

### ترتيب التنفيذ (مقترح حسب أولوية/سهولة)

1. KWD, MRF, KNZ, ESF, WLT (Priority-B: لإغلاقها 100% بسرعة)
2. ثم DSH, ARB, AMN, SND, FIN, HR (Priority-A: العمل الثقيل)

### لكل خدمة (Service)

- [ ] افتح: `oas/services/<service>/openapi.yaml`
- [ ] استخدم `OAS_PARITY_REPORT.csv` لتصفية الصفوف الخاصة بالخدمة
- [ ] معالجة `implemented_only`:
  - [ ] راجع كل صف:
    * إن كان Endpoint **مطلوب رسميًا** في SSoT:
      - [ ] أضفه إلى ملف الخدمة OpenAPI مع:
        * `tags` صحيحة
        * `operationId` بنمط: `<service>_<resource>_<action>`
        * `requestBody` و `responses` باستخدام `components.schemas`
    * إن كان Endpoint مؤقت/داخلي:
      - [ ] ضع عليه `x-internal: true` أو انقله إلى ملف OpenAPI داخلي (مثلاً: `openapi.internal.yaml`) مع توثيق واضح

- [ ] معالجة `documented_only`:
  - [ ] لكل صف:
    * إذا كان Endpoint مستقبلـي (مذكور في قرارات SSoT لكن لم يُنفّذ بعد):
      - [ ] ضع `x-status: planned` في OpenAPI وابقه
    * إذا كان Endpoint ملغَى في SSoT أو لا نية لتنفيذه:
      - [ ] انقله إلى قسم Deprecated أو احذفه تمامًا (مع توثيق السبب في تعليق)

- [ ] معالجة `mismatch`:
  - [ ] وحد أسماء الـ path params:
    * اختر الاسم المتوافق مع SSoT (غالبًا الشكل الوصفي: `trip_id`, `booking_id`, ...)
    * [ ] عدّل إمّا:
      * الكود (DTO / Controller)، أو
      * OpenAPI،
      * لكن **ليس كليهما بتعارض**؛ اجعل واحدًا هو المصدر، وثبّت القرار في SSoT إذا لزم

- [ ] تدقيق خاص للخدمات الحرجة:
  * **DSH**:
    - [ ] توثيق كامل لعائلة `/api/dls/thwani/*` وفق القرار الأخير (ثواني تحت DSH):
      * طلبات العميل
      * لوحة الكابتن
      * إغلاق الطلب برمز تسليم
      * رسائل الدردشة
    - [ ] مراجعة مسارات: multi-store, pricing, curbside, zones, heatmaps

  * **ARB**:
    - [ ] توثيق:
      * `/api/arb/bookings/*`
      * `/api/arb/bookings/{id}/amendments`
      * `/api/arb/bookings/{id}/chat/messages`
    - [ ] ربط هذه المسارات بسياسة Escrow وNo-Show من SSoT

  * **FIN/HR**:
    - [ ] مطابقة:
      * FIN: ledger, journal, parties, exports
      * HR: employees, attendance, payroll, leave
    - [ ] إدراج القيود المالية (Wallet=Ledger, Dual-Sign, Idempotency-Key) ضمن `securitySchemes` و `headers` حيث يلزم

- [ ] تشغيل:
  - [ ] `pnpm oas:lint` (أو `pnpm contracts`) على ملف الخدمة، والتأكد من عدم وجود Errors

- [ ] تحديث Metadata:
  - [ ] `info.version` داخل ملف الخدمة (مثلاً: `1.0.0`)
  - [ ] أي `x-service-code`, `x-built-from` إن وجدت

### Exit Criteria

- لكل خدمة:
  - [x] لا توجد صفوف `implemented_only` بدون قرار (إما أُضيفت أو وُسمت `x-internal`)
  - [x] لا توجد صفوف `documented_only` مبهمة (إما planned أو deprecated أو محذوفة)
  - [x] `pnpm oas:lint` يمر بدون Errors

- الخدمات Priority-B (KWD, MRF, KNZ, ESF, WLT) تصل إلى **parity_ratio ≥ 0.98**
- الخدمات Priority-A لها خطة واضحة ومكتملة في OpenAPI على الأقل للمسارات الموجودة في الكود اليوم

---

## Wave-3 — بناء Master_OpenAPI النهائي + قفل النسخة

**هدف الموجة:** إنتاج عقد واحد رسمي، نظيف، ومطابق للخدمات.

### Action Points

- [ ] إنشاء/تحديث سكربت التجميع: `scripts/build-master-openapi.ts` (أو `.js` الموجود) ليقوم بـ:
  - [ ] قراءة جميع `oas/services/*/openapi.yaml`
  - [ ] دمجها في: `oas/Master_OpenAPI.yaml`
  - [ ] توحيد:
    * `info.title` لـ BThwani Platform APIs
    * `info.version` إلى قيمة رسمية (مثلاً: `1.0.0` أو `2.0.0` حسب قرارك)
    * `tags` بحيث:
      * لا تتكرر نفس التسمية من خدمات مختلفة بدون قصد
      * كل tag رئيسي (DSH, AMN, KNZ, ESF, SND, MRF, KWD, WLT, FIN, HR, ADMIN, PARTNER, FIELD, OPS, ...) مذكور مرة واحدة في رأس الملف
    * `servers` (بيئة dev/stage/prod) و`securitySchemes` موحّدة (Bearer + Idempotency + HMAC header عند الحاجة)

- [ ] تشغيل:
  - [ ] `pnpm build:openapi` (أو `pnpm check:openapi`)
  - [ ] `pnpm oas:lint oas/Master_OpenAPI.yaml`

- [ ] إعادة تشغيل parity ولكن هذه المرة مقابل Master:
  - [ ] تحديث `scripts/guard_routes_parity.mjs` (إن لزم) ليدعم القراءة من Master أيضًا
  - [ ] توليد: `parity/OAS_PARITY_REPORT_MASTER.csv` و `parity/OAS_PARITY_SUMMARY_MASTER.csv`

- [ ] توثيق النتيجة في:
  - [ ] `parity/PARITY_STATE_MASTER.md`:
    * Summaries per-service بعد بناء Master
    * Parity ratios النهائية

### Exit Criteria

- [x] `oas/Master_OpenAPI.yaml` موجود، نظيف، ويمر lint بالكامل
- [x] `PARITY_SUMMARY_MASTER` يبيّن:
  * لكل خدمة SSoT-locked (KWD, MRF, KNZ, ESF, AMN…): parity_ratio ≥ 0.99
  * للخدمات الحرجة (DSH, FIN, HR, ARB, SND): parity_ratio لا يقل عن حد أدنى متفق عليه (مثلاً ≥ 0.95)، أو هناك قائمة واضحة بالـ GAPs المتبقية مع خطة بزمن

---

## Wave-4 — طبقة Shared حقيقية (api-types / api-clients / http-core)

**هدف الموجة:** تحويل العقد إلى Types و SDK حقيقية قابلة للاستخدام فورًا، بدون Placeholders.

### Action Points

- [ ] التأكد أن المكتبات موجودة:
  - [x] `libs/shared/api-types` (موجود)
  - [x] `libs/shared/api-clients` (موجود)
  - [x] `libs/shared/http-core` (موجود)

- [ ] في `libs/shared/http-core`:
  - [ ] مراجعة `httpClient.ts` والتأكد من:
    * [ ] `baseURL` قابلة للتهيئة حسب بيئة التشغيل (ENV)
    * [ ] تطبيق:
      * `Authorization: Bearer <token>`
      * `Idempotency-Key` للـ POST/PUT/PATCH الحرجة (استنادًا إلى policy)
      * `X-Trace-Id` عند وجوده
    * [ ] سياسة أخطاء موحدة:
      * 401 → clear session + redirect to login
      * 403 → return error مع code يمكن للـ UI التعامل معه
      * 5xx → message عامة + إرسال log لمنظومة المراقبة (بدون PII)

- [ ] إعداد/تحديث `oas/orval.config.cjs`:
  - [ ] تعريف config لكل Service code رئيسي:
    * `dsh`, `amn`, `knz`, `esf`, `snd`, `mrf`, `kwd`, `wlt`, `fin`, `hr`, `arb`, `partner`, إلخ
  - [ ] كل config يشير إلى:
    * `input: './oas/Master_OpenAPI.yaml'`
    * `output.target: './libs/shared/api-clients/src/<service>.client.ts'`
    * `override.mutator.path: '@bthwani/http-core'`, `name: 'httpClient'`

- [ ] تشغيل التوليد:
  - [ ] `pnpm openapi:all`

- [ ] التأكد أن:
  - [ ] جميع الملفات `*.client.ts` تولّدت فعلاً داخل `libs/shared/api-clients/src/`
  - [ ] لم يعد هناك `Placeholder` أو `as any` في Clients

- [ ] تحديث `tsconfig.base.json` (أو `tsconfig.json`):
  - [x] `@bthwani/api-types` → `libs/shared/api-types/src/index.ts` (موجود)
  - [x] `@bthwani/api-clients` → `libs/shared/api-clients/src/index.ts` (موجود)
  - [x] `@bthwani/http-core` → `libs/shared/http-core/src/index.ts` (موجود)

- [ ] إضافة سكربت تحقق في CI:
  - [ ] Job يقوم بتشغيل:
    * `pnpm openapi:all`
    * ثم `git diff --exit-code libs/shared/api-types libs/shared/api-clients`
      (يضمن أن الناتج commit-ed ومحدّث مع Master)

### Exit Criteria

- [x] لا يوجد أي Placeholder في `libs/shared/api-clients`
- [x] `pnpm openapi:all` يمر محليًا وفي CI بدون Diff
- [x] كل خدمة رئيسية لديها Client مولَّد ومُصدَّر من `@bthwani/api-clients`

---

## Wave-5 — ربط الفرونت فعليًا (خدمة × سطح، مع Trace)

**هدف الموجة:** تحويل التطبيقات من HTTP محلي إلى SDK مشترك، مع تتبع التغطية.

### ترتيب الأسطح (مقترح)

1. [ ] DSH × APP-USER
2. [ ] DSH × APP-CAPTAIN
3. [ ] DSH × APP-PARTNER
4. [ ] DSH × Dashboards (Admin/Ops/Fin)
5. [ ] ثم AMN × APP-USER / APP-CAPTAIN
6. [ ] KNZ / MRF / KWD / ESF / WLT …

### لكل "خدمة × سطح"

- [ ] إنشاء ملف تتبع خاص: `apps/<surface>/TRACEABILITY_APIS_<service>.csv`
  يحتوي:
  * `screen_id`
  * `component_or_hook`
  * `old_http_call` (إن وجد)
  * `new_client_method` (مثال: `dshClient.getOrders`)
  * `operationId` من OpenAPI

- [ ] تحديد مجلد الـ feature داخل التطبيق:
  * مثال APP-USER مع DSH: `apps/app-user/src/features/dsh/*` أو ما يعادله

- [ ] البحث عن كل استدعاءات الـ HTTP للهذه الخدمة:
  - [ ] `axios.get('/api/dls/...')`
  - [ ] `axios.post('/api/dls/...')`
  - [ ] `fetch('/api/dls/...')`

- [ ] لكل استدعاء:
  - [ ] كتابة صف في `TRACEABILITY_APIS_<service>.csv` يذكر:
    * أين يُستخدم
    * أي Operation مقصود من OpenAPI
  - [ ] استبداله بدالة من `@bthwani/api-clients`:
    * مثال: `dshClient.getOrders({ params: {...} })`

- [ ] تحديث/إضافة اختبارات:
  - [ ] Unit/Integration لـ hooks/services التي تستخدم الـ Client الجديد
  - [ ] على الأقل سيناريو happy path لكل Flow رئيسي (مثال: طلب DSH كامل)

- [ ] التحقق يدويًا:
  - [ ] تشغيل التطبيق، تجربة السيناريوهات الأساسية للخدمة على هذا السطح

- [ ] تحديث `SCREENS_CATALOG.csv` (إن وجد) لتضمين:
  - [ ] العمود `api_operation_ids` لكل شاشة

### Exit Criteria

- لـ "DSH × APP-USER" مثلاً:
  - [x] لا يوجد أي `axios` أو `fetch` يستدعي `/api/dls/*` داخل `apps/app-user`؛ كلها تمر عبر `@bthwani/api-clients`
  - [x] ملف `TRACEABILITY_APIS_DSH.csv` يغطي 100% من استدعاءات DSH في APP-USER
  - [x] اختبارات الـ flows الأساسية ناجحة

- عند الانتهاء من سطح، يُوسم في ملف مركزي (مثلاً: `parity/FRONT_BRIDGE_STATUS.md`) بأنه مكتمل

---

## Wave-6 — تفعيل الحُرّاس (من Warn إلى Enforce)

**هدف الموجة:** جعل النظام يمنع أي انحراف جديد تلقائيًا.

### Action Points

- [ ] قاعدة ESLint لمنع HTTP المباشر:
  - [ ] في config ESLint الرئيسي:
    * `no-restricted-imports` لمنع:
      * `axios` في `apps/*` و `dashboards/*`
    * `no-restricted-globals` أو rule مخصصة لمنع:
      * `fetch` مباشرة، مع السماح بـ wrapper معين إن احتجت
  - [ ] استثناءات مسموحة فقط في:
    * `libs/shared/http-core`
    * أي lib تقرر رسميًا أنها مسؤولة عن HTTP

- [ ] تفعيل حارس parity:
  - [ ] تحديث `scripts/guard_routes_parity.mjs` لدعم:
    * وضعين: `warn` و `fail`
  - [ ] في CI:
    * للخدمات SSoT-locked (KWD, MRF, KNZ, ESF, AMN):
      - [ ] تشغيل الحارس بوضع `fail` مباشرة
    * لباقي الخدمات:
      - [ ] تشغيل بوضع `warn` مبدئيًا، مع خطة زمنية لتفعيل `fail` بعد إغلاق GAPs

- [ ] إضافة Job لـ OpenAPI:
  - [ ] `pnpm oas:lint` (أو `pnpm contracts`)
  - [ ] `pnpm openapi:all` + التحقق من عدم وجود Diff في `libs/shared/api-*`

- [ ] إضافة Guard "HTTP-SHARED":
  - [ ] Job في CI يشغّل ESLint مع قواعد المنع
  - [ ] Fail إذا وُجد:
    * `axios` غير مصرح به
    * أو `fetch` في التطبيقات

### Exit Criteria

- في CI:
  - [x] فشل أي PR يضيف HTTP مباشر في `apps/*` أو `dashboards/*`
  - [x] فشل أي PR يُدخل Route جديد في الكود بدون إضافة/تحديث في OpenAPI للخدمات SSoT-locked
  - [x] تمرين دوري لـ `oas:lint` و`openapi:all` بدون أخطاء

---

## Wave-7 — قفل SSoT رسميًا وتحديث السجلات

**هدف الموجة:** تحويل كل ما سبق إلى قرار حوكمي نهائي يُستخدم في كل الجلسات القادمة.

### Action Points

- [ ] إنشاء قرار في `/decisions/` (أو `/governance/decisions/`):
  - [ ] اسم مقترح: `DEC-OAS-BRIDGE-2025-11-20.md`
  - [ ] يحتوي على:
    * [ ] أن `oas/Master_OpenAPI.yaml` هو SSoT الوحيد للعقد
    * [ ] أن أي Endpoint جديد **يجب**:
      1. يُضاف أو يُعدّل في Master قبل الكود
      2. تُشغّل `pnpm openapi:all`
      3. يُستهلك فقط عبر `@bthwani/api-clients` في الفرونت
    * [ ] أن HTTP مباشر في التطبيقات ممنوع ويُعتبر Violation لحارس `G-HTTP-SHARED`
    * [ ] أن الحارس `G-PARITY-OPENAPI` فعال بنسب معينة (مثلاً ≥0.98 للخدمات SSoT-locked)

- [ ] تحديث:
  - [ ] `/registry/SSOT_INDEX.json` (أو ما يعادله) لإضافة:
    * سجل لـ Master_OpenAPI كعقد موحد
    * ربطه بخدمات: DSH, AMN, KNZ, ESF, SND, MRF, KWD, WLT, FIN, HR, ARB
  - [ ] `registry/CHAT_REGISTRY_PATCH.csv` (إن وجد) لربط هذا القرار بهذه الدردشة/الباقة من الجلسات

- [ ] تحديث `RUNTIME_VARS_CATALOG.csv` (إن وجد):
  - [ ] ربط أي Vars تخص:
    * API versions
    * base URLs
    * feature flags التي تغيّر سلوك العقود

- [ ] كتابة SOP مختصر للمنفذين (Cursor Agent) في ملف مثلاً:
  - [ ] `docs/SOP_ADDING_NEW_ENDPOINT.md` يشرح:
    1. عدّل Master_OpenAPI
    2. شغّل `pnpm openapi:all`
    3. نفّذ الكود في NestJS
    4. استخدم `@bthwani/api-clients` في الفرونت
    5. شغّل الحُرّاس والاختبارات

### Exit Criteria

- [x] القرار `DEC-OAS-BRIDGE-2025-11-20.md` موجود ومعتمد
- [x] `SSOT_INDEX.json` (أو ما يعادله) محدث ويربط Master بكل الخدمات
- [x] الحُرّاس (parity + http-shared + oas-lint) فعّالة في CI
- [x] يوجد SOP واضح لأي تعديل/إضافة مستقبلية على العقد

---

## ملخص التنفيذ

### الخدمات المصنفة

**Priority-A (حرجة وParity ضعيف):**
- DSH, FIN, HR, ARB, SND, AMN

**Priority-B (Parity شبه مكتملة):**
- KNZ, KWD, MRF, ESF, WLT

### الملفات المنتظرة

1. `parity/PARITY_STATE_BASELINE.md` - حالة أولية
2. `parity/OAS_PARITY_REPORT.csv` - تقرير مفصل
3. `parity/OAS_PARITY_SUMMARY.csv` - ملخص per-service
4. `parity/PARITY_STATE_AFTER_SCAN.md` - حالة بعد المسح
5. `parity/OAS_PARITY_REPORT_MASTER.csv` - تقرير Master
6. `parity/OAS_PARITY_SUMMARY_MASTER.csv` - ملخص Master
7. `parity/PARITY_STATE_MASTER.md` - حالة Master النهائية
8. `parity/FRONT_BRIDGE_STATUS.md` - حالة الربط الفرونت
9. `governance/decisions/DEC-OAS-BRIDGE-2025-11-20.md` - قرار حوكمي
10. `docs/SOP_ADDING_NEW_ENDPOINT.md` - دليل إجرائي

### المعايير النهائية

- جميع الخدمات Priority-B: **parity_ratio ≥ 0.98**
- جميع الخدمات Priority-A: **parity_ratio ≥ 0.95** (أو خطة واضحة للفجوات)
- جميع الخدمات SSoT-locked: **parity_ratio ≥ 0.99**
- جميع التطبيقات تستخدم `@bthwani/api-clients` فقط (لا HTTP مباشر)
- CI يفشل على أي انتهاك للقواعد

---

## ملاحظات التنفيذ

- كل Wave يمكن تنفيذها بشكل مستقل بواسطة وكيل Cursor
- يجب التحقق من Exit Criteria قبل الانتقال للموجة التالية
- جميع الملفات المنتظرة يجب أن تُكتب بالكامل مع أمثلة واضحة
- عند وجود تعارض بين الكود والـ OpenAPI، يجب الرجوع إلى SSoT واتخاذ قرار نهائي

---

**آخر تحديث:** 2025-11-20  
**الحالة:** مخطط v2 - جاهز للتنفيذ

