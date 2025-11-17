# أدوار الحراس (Guards) وتفاصيل التنفيذ

**تاريخ الإنشاء:** 2025-01-XX  
**الحالة:** توثيق شامل لكل الحراس المضافة  
**النطاق:** جميع الحراس المطلوبة للمشروع

---

## 1. حراس Chat and Governance

### 1.1 قبل التنفيذ

#### G-CHAT-MODE
**الدور:** تثبيت وضع الجلسة {Review|Approve|Publish} ومنع الكتابة في Review
- **الهدف:** ضمان أن التغييرات تمر عبر سير عمل محدد
- **التنفيذ:** Guard يفحص وضع الجلسة قبل السماح بأي كتابة
- **الأثر:** يمنع التغييرات غير المصرح بها في وضع المراجعة
- **الملف:** `src/core/guards/chat/chat-mode.guard.ts`

#### G-CHAT-SCOPE
**الدور:** تحديد نطاق الأمر {service|surface|dashboard|file_set}
- **الهدف:** ضمان وضوح نطاق كل أمر
- **التنفيذ:** Guard يتحقق من وجود scope صالح في الطلب
- **الأثر:** يمنع الأوامر الغامضة أو غير المحددة
- **الملف:** `src/core/guards/chat/chat-scope.guard.ts`

#### G-CHAT-TARGET
**الدور:** تحديد الهدف المادي {screen_id|endpoint|var_key|path}
- **الهدف:** ضمان تحديد الهدف بدقة
- **التنفيذ:** Guard يتحقق من وجود target صالح ومحدد
- **الأثر:** يمنع التغييرات على أهداف غير محددة
- **الملف:** `src/core/guards/chat/chat-target.guard.ts`

#### G-CHAT-DEC-ID
**الدور:** توليد DEC-ID وربطه بالأدلة لكل أمر مؤثر
- **الهدف:** ضمان تتبع كل قرار برقم فريد
- **التنفيذ:** Guard يولد DEC-ID تلقائياً ويربطه بالأدلة
- **الأثر:** يضمن التتبع الكامل للقرارات
- **الملف:** `src/core/guards/chat/chat-dec-id.guard.ts`

#### G-CHAT-RBAC
**الدور:** السماح حسب الدور والسياق فقط
- **الهدف:** ضمان التحكم في الوصول
- **التنفيذ:** Guard يفحص الدور والسياق قبل السماح
- **الأثر:** يمنع الوصول غير المصرح به
- **الملف:** `src/core/guards/chat/chat-rbac.guard.ts`

#### G-CHAT-STEPUP
**الدور:** مصادقة معززة للعمليات الحساسة
- **الهدف:** حماية العمليات الحرجة
- **التنفيذ:** Guard يطلب مصادقة إضافية للعمليات الحساسة
- **الأثر:** يزيد الأمان للعمليات الحرجة
- **الملف:** `src/core/guards/chat/chat-stepup.guard.ts`

#### G-CHAT-TZ/LANG/RTL
**الدور:** فرض Asia/Aden + ar/en + RTL
- **الهدف:** ضمان التوحيد في اللغة والاتجاه
- **التنفيذ:** Guard يفرض Asia/Aden وar/en وRTL
- **الأثر:** يضمن تجربة مستخدم متسقة
- **الملف:** `src/core/guards/chat/chat-tz-lang-rtl.guard.ts`

#### G-CHAT-ALLOWLIST-PATHS
**الدور:** الكتابة داخل المسارات المصرح بها فقط
- **الهدف:** منع الكتابة في مسارات غير مصرح بها
- **التنفيذ:** Guard يفحص المسار ضد قائمة السماح
- **الأثر:** يمنع التغييرات في أماكن غير آمنة
- **الملف:** `src/core/guards/chat/chat-allowlist-paths.guard.ts`

#### G-CHAT-NO-SECRETS
**الدور:** حظر أي أسرار في الأوامر والملفات
- **الهدف:** منع تسريب الأسرار
- **التنفيذ:** Guard يفحص الأوامر والملفات للبحث عن أسرار
- **الأثر:** يحمي الأسرار من التسريب
- **الملف:** `src/core/guards/chat/chat-no-secrets.guard.ts`

#### G-CHAT-PLACEHOLDER-BLOCK
**الدور:** منع التنفيذ إذا اعتمد مسار إنتاج على VAR=PLACEHOLDER
- **الهدف:** منع استخدام قيم placeholder في الإنتاج
- **التنفيذ:** Guard يفحص المتغيرات للبحث عن PLACEHOLDER
- **الأثر:** يمنع الأخطاء في الإنتاج
- **الملف:** `src/core/guards/chat/chat-placeholder-block.guard.ts`

#### G-CHAT-ORDER
**الدور:** ترتيب الاستيراد SSOT_INDEX→VARS→RBAC→SCREENS→PARAM_SPEC→API_ALLOWLIST→TRACE→GAPS
- **الهدف:** ضمان ترتيب صحيح للاستيراد
- **التنفيذ:** Guard يتحقق من الترتيب الصحيح
- **الأثر:** يمنع مشاكل التبعيات
- **الملف:** `src/core/guards/chat/chat-order.guard.ts`

#### G-CHAT-EVIDENCE-REQUIRED
**الدور:** لا تنفيذ دون evidence_ptr صالح
- **الهدف:** ضمان وجود أدلة لكل قرار
- **التنفيذ:** Guard يتحقق من وجود evidence_ptr صالح
- **الأثر:** يضمن التتبع الكامل
- **الملف:** `src/core/guards/chat/chat-evidence-required.guard.ts`

#### G-CHAT-CONFLICT-CHECK
**الدور:** كشف تعارضات القرارات السابقة قبل الكتابة
- **الهدف:** منع التعارضات بين القرارات
- **التنفيذ:** Guard يفحص القرارات السابقة للبحث عن تعارضات
- **الأثر:** يمنع الأخطاء الناتجة عن التعارضات
- **الملف:** `src/core/guards/chat/chat-conflict-check.guard.ts`

#### G-CHAT-SNAPSHOT-PRE
**الدور:** لقطة قبلية لأي تغيير قابل للنشر
- **الهدف:** حفظ حالة قبل التغيير
- **التنفيذ:** Guard يأخذ snapshot قبل التغيير
- **الأثر:** يسمح بالرجوع عند الحاجة
- **الملف:** `src/core/guards/chat/chat-snapshot-pre.guard.ts`

#### G-CHAT-TIME-BUDGET
**الدور:** تحليل متعدد التمريرات لتقليل النواقص
- **الهدف:** ضمان تحليل شامل
- **التنفيذ:** Guard يتحقق من الوقت المخصص للتحليل
- **الأثر:** يضمن جودة التحليل
- **الملف:** `src/core/guards/chat/chat-time-budget.guard.ts`

### 1.2 أثناء التنفيذ

#### G-CHAT-PARSE
**الدور:** تفكيك الأوامر إلى create|update|link|lock|publish
- **الهدف:** ضمان فهم صحيح للأوامر
- **التنفيذ:** Guard يفكك الأوامر إلى أفعال ذرية
- **الأثر:** يمنع الأخطاء في التنفيذ
- **الملف:** `src/core/guards/chat/chat-parse.guard.ts`

#### G-CHAT-DRYRUN
**الدور:** محاكاة إلزامية مع Diff قبل التطبيق
- **الهدف:** ضمان فهم التغييرات قبل التطبيق
- **التنفيذ:** Guard ينفذ dry-run ويولد diff
- **الأثر:** يمنع الأخطاء غير المتوقعة
- **الملف:** `src/core/guards/chat/chat-dryrun.guard.ts`

#### G-CHAT-IDEMPOTENCY
**الدور:** بصمة أمر لمنع التكرار
- **الهدف:** منع التنفيذ المكرر
- **التنفيذ:** Guard يفحص بصمة الأمر
- **الأثر:** يمنع التنفيذ المكرر
- **الملف:** `src/core/guards/chat/chat-idempotency.guard.ts`

#### G-CHAT-TRACE-LIVE
**الدور:** بناء روابط TRACE FE↔BE↔OAS↔VARs فوراً
- **الهدف:** ضمان التتبع الكامل
- **التنفيذ:** Guard يبني روابط TRACE فوراً
- **الأثر:** يضمن التتبع الكامل
- **الملف:** `src/core/guards/chat/chat-trace-live.guard.ts`

#### G-CHAT-PARITY-LIVE
**الدور:** حساب PARITY وتحديد الفجوات قبل الكتابة
- **الهدف:** ضمان التكافؤ بين FE وBE
- **التنفيذ:** Guard يحسب PARITY ويحدد الفجوات
- **الأثر:** يمنع الفجوات في التغطية
- **الملف:** `src/core/guards/chat/chat-parity-live.guard.ts`

#### G-CHAT-VALIDATE-FILES
**الدور:** بوابة "فحص محتوى كل ملف"
- **الهدف:** ضمان صحة الملفات
- **التنفيذ:** Guard يفحص محتوى كل ملف
- **الأثر:** يمنع الأخطاء في الملفات
- **الملف:** `src/core/guards/chat/chat-validate-files.guard.ts`

#### G-CHAT-OPA-POLICY
**الدور:** إنفاذ سياسات OPA على التغييرات
- **الهدف:** ضمان الامتثال للسياسات
- **التنفيذ:** Guard ينفذ سياسات OPA
- **الأثر:** يضمن الامتثال
- **الملف:** `src/core/guards/chat/chat-opa-policy.guard.ts`

#### G-CHAT-RETRY-BACKOFF
**الدور:** إعادة محاولة آمنة للأخطاء المؤقتة
- **الهدف:** التعامل مع الأخطاء المؤقتة
- **التنفيذ:** Guard ينفذ retry مع backoff
- **الأثر:** يحسن الموثوقية
- **الملف:** `src/core/guards/chat/chat-retry-backoff.guard.ts`

#### G-CHAT-ROLLBACK-READY
**الدور:** نقطة تراجع لكل دفعة
- **الهدف:** ضمان إمكانية الرجوع
- **التنفيذ:** Guard يجهز نقطة تراجع
- **الأثر:** يسمح بالرجوع عند الحاجة
- **الملف:** `src/core/guards/chat/chat-rollback-ready.guard.ts`

#### G-CHAT-RATE-LIMIT
**الدور:** حد تغييرات داخل الجلسة
- **الهدف:** منع الإفراط في التغييرات
- **التنفيذ:** Guard يحد من عدد التغييرات
- **الأثر:** يمنع الإفراط في التغييرات
- **الملف:** `src/core/guards/chat/chat-rate-limit.guard.ts`

#### G-CHAT-LOG-SAFE
**الدور:** سجلات بلا أسرار ومعرفات تتبع
- **الهدف:** حماية السجلات
- **التنفيذ:** Guard يزيل الأسرار من السجلات
- **الأثر:** يحمي السجلات من التسريب
- **الملف:** `src/core/guards/chat/chat-log-safe.guard.ts`

#### G-CHAT-CITATIONS
**الدور:** فرض الاستشهادات عند التصفح
- **الهدف:** ضمان التتبع الكامل
- **التنفيذ:** Guard يفرض الاستشهادات
- **الأثر:** يضمن التتبع الكامل
- **الملف:** `src/core/guards/chat/chat-citations.guard.ts`

#### G-CHAT-TOOL-SANDBOX
**الدور:** استخدام أدوات مسموح بها فقط
- **الهدف:** منع استخدام أدوات غير آمنة
- **التنفيذ:** Guard يفحص الأدوات المستخدمة
- **الأثر:** يمنع استخدام أدوات غير آمنة
- **الملف:** `src/core/guards/chat/chat-tool-sandbox.guard.ts`

#### G-CHAT-ATTACH-PIPELINE
**الدور:** INTAKE→REVIEW→APPROVED→LOCKED للمرفقات
- **الهدف:** ضمان سير عمل صحيح للمرفقات
- **التنفيذ:** Guard يفرض سير العمل
- **الأثر:** يضمن معالجة صحيحة للمرفقات
- **الملف:** `src/core/guards/chat/chat-attach-pipeline.guard.ts`

#### G-CHAT-DECISION-SYNC
**الدور:** تحديث DECISIONS.md وAPPROVALS_LOG آنيًا
- **الهدف:** ضمان تحديث السجلات
- **التنفيذ:** Guard يحدث السجلات فوراً
- **الأثر:** يضمن دقة السجلات
- **الملف:** `src/core/guards/chat/chat-decision-sync.guard.ts`

#### G-CHAT-RBAC-LINKAGE-LIVE
**الدور:** ربط endpoints/screens بأدوار واضحة
- **الهدف:** ضمان ربط صحيح بالأدوار
- **التنفيذ:** Guard يربط endpoints/screens بالأدوار
- **الأثر:** يضمن التحكم في الوصول
- **الملف:** `src/core/guards/chat/chat-rbac-linkage-live.guard.ts`

#### G-CHAT-PLACEHOLDER-TAGGING
**الدور:** وسم وتعطيل القيم PLACEHOLDER إنتاجيًا
- **الهدف:** منع استخدام placeholder في الإنتاج
- **التنفيذ:** Guard يسم و يعطل placeholder
- **الأثر:** يمنع الأخطاء في الإنتاج
- **الملف:** `src/core/guards/chat/chat-placeholder-tagging.guard.ts`

#### G-CHAT-COMMAND-GRAMMAR
**الدور:** رفض الأوامر الغامضة وتوحيدها
- **الهدف:** ضمان وضوح الأوامر
- **التنفيذ:** Guard يرفض الأوامر الغامضة
- **الأثر:** يمنع الأخطاء الناتجة عن الغموض
- **الملف:** `src/core/guards/chat/chat-command-grammar.guard.ts`

#### G-CHAT-INTENT-DISAMBIG
**الدور:** فك الالتباس بين أوامر متشابهة
- **الهدف:** ضمان فهم صحيح للأوامر
- **التنفيذ:** Guard يفك الالتباس
- **الأثر:** يمنع الأخطاء الناتجة عن الالتباس
- **الملف:** `src/core/guards/chat/chat-intent-disambig.guard.ts`

#### G-CHAT-TRANSACTION-ATOMIC
**الدور:** تنفيذ ذرّي مع rollback
- **الهدف:** ضمان التنفيذ الذري
- **التنفيذ:** Guard يضمن التنفيذ الذري
- **الأثر:** يمنع الحالات غير المتسقة
- **الملف:** `src/core/guards/chat/chat-transaction-atomic.guard.ts`

#### G-CHAT-CONCURRENCY-LOCK
**الدور:** قفل النطاق لمنع السباقات
- **الهدف:** منع race conditions
- **التنفيذ:** Guard يقفل النطاق
- **الأثر:** يمنع race conditions
- **الملف:** `src/core/guards/chat/chat-concurrency-lock.guard.ts`

#### G-CHAT-DEDUPE-CROSS-SESS
**الدور:** كشف تكرار عبر الجلسات
- **الهدف:** منع التنفيذ المكرر عبر الجلسات
- **التنفيذ:** Guard يكشف التكرار
- **الأثر:** يمنع التنفيذ المكرر
- **الملف:** `src/core/guards/chat/chat-dedupe-cross-sess.guard.ts`

#### G-CHAT-DRIFT-DETECT
**الدور:** كشف انحراف الحالة عن SSoT
- **الهدف:** ضمان تطابق الحالة مع SSoT
- **التنفيذ:** Guard يكشف الانحراف
- **الأثر:** يمنع الانحراف عن SSoT
- **الملف:** `src/core/guards/chat/chat-drift-detect.guard.ts`

#### G-CHAT-ROLLBACK-PLAN
**الدور:** إلزام خطة رجوع موثقة
- **الهدف:** ضمان وجود خطة رجوع
- **التنفيذ:** Guard يتحقق من وجود خطة رجوع
- **الأثر:** يسمح بالرجوع عند الحاجة
- **الملف:** `src/core/guards/chat/chat-rollback-plan.guard.ts`

#### G-CHAT-AUTO_UPDATE-GUARD
**الدور:** احترام AUTO_UPDATE
- **الهدف:** ضمان احترام إعدادات AUTO_UPDATE
- **التنفيذ:** Guard يفحص AUTO_UPDATE
- **الأثر:** يمنع التحديثات غير المصرح بها
- **الملف:** `src/core/guards/chat/chat-auto-update-guard.guard.ts`

#### G-CHAT-OUTPUT-BOUNDARY
**الدور:** حصر الكتابة ضمن allowlist
- **الهدف:** منع الكتابة خارج المسموح
- **التنفيذ:** Guard يفحص المسار ضد allowlist
- **الأثر:** يمنع الكتابة في أماكن غير آمنة
- **الملف:** `src/core/guards/chat/chat-output-boundary.guard.ts`

#### G-CHAT-AUTO-PROPAGATE
**الدور:** اعتماد/نشر تلقائي لأي جديد عبر الدردشات
- **الهدف:** ضمان نشر التغييرات
- **التنفيذ:** Guard ينشر التغييرات تلقائياً
- **الأثر:** يضمن نشر التغييرات
- **الملف:** `src/core/guards/chat/chat-auto-propagate.guard.ts`

#### G-CHAT-FAILURE-DRILLDOWN
**الدور:** تفصيل لحظي للأعطال يزيل الغموض
- **الهدف:** ضمان فهم الأخطاء
- **التنفيذ:** Guard يقدم تفصيل للأخطاء
- **الأثر:** يسهل حل المشاكل
- **الملف:** `src/core/guards/chat/chat-failure-drilldown.guard.ts`

#### G-CHAT-FAILURE-LIVE-EXPLAIN
**الدور:** شرح آني للفشل دون طلب
- **الهدف:** ضمان فهم الأخطاء فوراً
- **التنفيذ:** Guard يشرح الأخطاء تلقائياً
- **الأثر:** يسهل حل المشاكل
- **الملف:** `src/core/guards/chat/chat-failure-live-explain.guard.ts`

#### G-CHAT-FAILURE-LIVE-NARRATE
**الدور:** شرح تلقائي لحظي لأي فشل أو تحذير دون طلب
- **الهدف:** ضمان فهم الأخطاء فوراً
- **التنفيذ:** Guard يروي الأخطاء تلقائياً
- **الأثر:** يسهل حل المشاكل
- **الملف:** `src/core/guards/chat/chat-failure-live-narrate.guard.ts`

#### G-CHAT-AUTO-PROPAGATE-ON-APPROVE
**الدور:** اعتماد→نشر→تحديث تلقائي لكل تغيير معتمد
- **الهدف:** ضمان نشر التغييرات المعتمدة
- **التنفيذ:** Guard ينشر التغييرات تلقائياً عند الاعتماد
- **الأثر:** يضمن نشر التغييرات
- **الملف:** `src/core/guards/chat/chat-auto-propagate-on-approve.guard.ts`

### 1.3 بعد التنفيذ

#### G-CHAT-SSOT-WRITE
**الدور:** كتابة SSoT في Approve/Publish فقط
- **الهدف:** حماية SSoT من التغييرات غير المصرح بها
- **التنفيذ:** Guard يسمح بالكتابة فقط في Approve/Publish
- **الأثر:** يحمي SSoT
- **الملف:** `src/core/guards/chat/chat-ssot-write.guard.ts`

#### G-CHAT-APPROVALS-LOG
**الدور:** تسجيل الإصدار مع checksums والأدلة
- **الهدف:** ضمان تتبع الإصدارات
- **التنفيذ:** Guard يسجل الإصدارات مع checksums
- **الأثر:** يضمن التتبع الكامل
- **الملف:** `src/core/guards/chat/chat-approvals-log.guard.ts`

#### G-CHAT-CHANGELOG
**الدور:** تحديث CHANGELOG لكل دفعة
- **الهدف:** ضمان تحديث CHANGELOG
- **التنفيذ:** Guard يحدث CHANGELOG تلقائياً
- **الأثر:** يضمن دقة CHANGELOG
- **الملف:** `src/core/guards/chat/chat-changelog.guard.ts`

#### G-CHAT-REPORTS
**الدور:** توليد GUARDS.report وDOWNLOAD_READINESS.report
- **الهدف:** ضمان توليد التقارير
- **التنفيذ:** Guard يولد التقارير تلقائياً
- **الأثر:** يضمن توفر التقارير
- **الملف:** `src/core/guards/chat/chat-reports.guard.ts`

#### G-CHAT-SNAPSHOT-POST
**الدور:** لقطة بعدية مطابقة للحالة المنشورة
- **الهدف:** ضمان تطابق الحالة
- **التنفيذ:** Guard يأخذ snapshot بعد النشر
- **الأثر:** يسمح بالتحقق من الحالة
- **الملف:** `src/core/guards/chat/chat-snapshot-post.guard.ts`

#### G-CHAT-PROPAGATE-SSOT
**الدور:** نشر القرار عبر السجلات المرتبطة
- **الهدف:** ضمان نشر القرارات
- **التنفيذ:** Guard ينشر القرارات عبر السجلات
- **الأثر:** يضمن نشر القرارات
- **الملف:** `src/core/guards/chat/chat-propagate-ssot.guard.ts`

#### G-CHAT-NO-EDIT-IF-LOCKED
**الدور:** منع أي تعديل بعد القفل
- **الهدف:** حماية المحتوى المقفل
- **التنفيذ:** Guard يمنع التعديل بعد القفل
- **الأثر:** يحمي المحتوى المقفل
- **الملف:** `src/core/guards/chat/chat-no-edit-if-locked.guard.ts`

#### G-CHAT-AUDIT-IMMUTABLE
**الدور:** تدقيق غير قابل للتعديل
- **الهدف:** ضمان دقة السجلات
- **التنفيذ:** Guard يجعل السجلات غير قابلة للتعديل
- **الأثر:** يضمن دقة السجلات
- **الملف:** `src/core/guards/chat/chat-audit-immutable.guard.ts`

#### G-CHAT-ROLLBACK-POINT
**الدور:** نقطة استرجاع موقعة لكل إصدار
- **الهدف:** ضمان إمكانية الرجوع
- **التنفيذ:** Guard ينشئ نقطة رجوع موقعة
- **الأثر:** يسمح بالرجوع عند الحاجة
- **الملف:** `src/core/guards/chat/chat-rollback-point.guard.ts`

#### G-CHAT-ALERT-ESCALATION
**الدور:** مسارات تنبيه وتصعيد
- **الهدف:** ضمان معالجة التنبيهات
- **التنفيذ:** Guard ينفذ مسارات التصعيد
- **الأثر:** يضمن معالجة التنبيهات
- **الملف:** `src/core/guards/chat/chat-alert-escalation.guard.ts`

#### G-CHAT-EXPORT-GATE
**الدور:** Parity≥0.90 وTrace=1.0 وGAPS=0 قبل التصدير
- **الهدف:** ضمان جودة التصدير
- **التنفيذ:** Guard يفحص الشروط قبل التصدير
- **الأثر:** يضمن جودة التصدير
- **الملف:** `src/core/guards/chat/chat-export-gate.guard.ts`

#### G-CHAT-QA-CHECKLIST
**الدور:** فحص نهائي قبل الإغلاق
- **الهدف:** ضمان الجودة قبل الإغلاق
- **التنفيذ:** Guard ينفذ فحص نهائي
- **الأثر:** يضمن الجودة
- **الملف:** `src/core/guards/chat/chat-qa-checklist.guard.ts`

#### G-CHAT-TELEMETRY
**الدور:** قياس ui.guard_violations وtime_to_action_p75
- **الهدف:** ضمان المراقبة
- **التنفيذ:** Guard يقيس المقاييس
- **الأثر:** يسمح بالمراقبة
- **الملف:** `src/core/guards/chat/chat-telemetry.guard.ts`

#### G-CHAT-COVERAGE-ENFORCE
**الدور:** تغطية خدمات/تطبيقات/أسطح/شاشات/OAS/لوحات/ويب
- **الهدف:** ضمان التغطية الكاملة
- **التنفيذ:** Guard يتحقق من التغطية
- **الأثر:** يضمن التغطية الكاملة
- **الملف:** `src/core/guards/chat/chat-coverage-enforce.guard.ts`

#### G-CHAT-FILE-CONTENT-GATE
**الدور:** مخططات/رؤوس/أنواع/نطاقات/روابط/أسرار/PLACEHOLDER
- **الهدف:** ضمان صحة محتوى الملفات
- **التنفيذ:** Guard يفحص محتوى الملفات
- **الأثر:** يمنع الأخطاء في الملفات
- **الملف:** `src/core/guards/chat/chat-file-content-gate.guard.ts`

#### G-CHAT-ATTACH-NO_EDIT_IF_LOCKED
**الدور:** حماية المرفقات المقفلة
- **الهدف:** حماية المرفقات المقفلة
- **التنفيذ:** Guard يمنع تعديل المرفقات المقفلة
- **الأثر:** يحمي المرفقات المقفلة
- **الملف:** `src/core/guards/chat/chat-attach-no-edit-if-locked.guard.ts`

---

## 2. حراس Security

### 2.1 الأمان الأساسي

#### G-SIGNED-COMMIT-REQUIRED
**الدور:** رفض أي دمج بلا توقيع Git موثوق
- **الهدف:** ضمان مصداقية الكود
- **التنفيذ:** Git hook يفحص التوقيعات
- **الأثر:** يمنع التلاعب بالكود
- **الملف:** `.git/hooks/pre-receive` أو CI check

#### G-ADMIN-HARDWARE-KEY
**الدور:** اشتراط مفتاح عتادي لعمليات الأدمن الحساسة
- **الهدف:** زيادة الأمان للعمليات الحرجة
- **التنفيذ:** Guard يطلب مفتاح عتادي
- **الأثر:** يزيد الأمان
- **الملف:** `src/core/guards/security/admin-hardware-key.guard.ts`

#### G-MTLS-ENFORCED
**الدور:** mTLS بين الخدمات
- **الهدف:** ضمان الأمان بين الخدمات
- **التنفيذ:** Guard يفرض mTLS
- **الأثر:** يزيد الأمان
- **الملف:** `src/core/guards/security/mtls-enforced.guard.ts`

#### G-KMS-ROTATION≤30D
**الدور:** تدوير مفاتيح ≤30 يوم
- **الهدف:** ضمان أمان المفاتيح
- **التنفيذ:** Guard يتحقق من تدوير المفاتيح
- **الأثر:** يزيد الأمان
- **الملف:** `src/core/guards/security/kms-rotation.guard.ts`

#### G-CSP-STRICT-NONCE
**الدور:** nonce ديناميكي لكل HTML
- **الهدف:** حماية من XSS
- **التنفيذ:** Guard يولد nonce ديناميكي
- **الأثر:** يحمي من XSS
- **الملف:** `src/core/guards/security/csp-nonce.guard.ts`

#### G-CSRF-STRICT
**الدور:** تحقق CSRF للإدارات
- **الهدف:** حماية من CSRF
- **التنفيذ:** Guard يتحقق من CSRF tokens
- **الأثر:** يحمي من CSRF
- **الملف:** `src/core/guards/security/csrf-strict.guard.ts`

#### G-RBAC-PRIV-ESCALATION-DETECT
**الدور:** كشف تصعيد الصلاحيات والروابط اليتيمة
- **الهدف:** منع التصعيد غير المصرح به
- **التنفيذ:** Guard يكشف التصعيد
- **الأثر:** يمنع التصعيد غير المصرح به
- **الملف:** `src/core/guards/security/rbac-priv-escalation-detect.guard.ts`

#### G-TENANT-ISOLATION
**الدور:** فرض عزل صارم متعدد المستأجرين
- **الهدف:** ضمان عزل المستأجرين
- **التنفيذ:** Guard يفرض العزل
- **الأثر:** يضمن عزل المستأجرين
- **الملف:** `src/core/guards/security/tenant-isolation.guard.ts`

---

## 3. حراس Data and Privacy

### 3.1 حماية البيانات

#### G-PII-RETENTION-ENFORCE
**الدور:** إنفاذ جداول احتفاظ/حذف لحقول PII
- **الهدف:** ضمان الامتثال للقوانين
- **التنفيذ:** Guard ينفذ جداول الاحتفاظ
- **الأثر:** يضمن الامتثال
- **الملف:** `src/core/guards/data/pii-retention-enforce.guard.ts`

#### G-LOG-PII-SCRUB-BLOCK
**الدور:** منع تسجيل PII غير المموهة
- **الهدف:** حماية البيانات في السجلات
- **التنفيذ:** Guard يزيل PII من السجلات
- **الأثر:** يحمي البيانات
- **الملف:** `src/core/guards/data/log-pii-scrub-block.guard.ts`

#### G-PRIV-ACCESS-JOURNAL
**الدور:** سجل تدقيق إلزامي لكل وصول إلى PII
- **الهدف:** ضمان تتبع الوصول
- **التنفيذ:** Guard يسجل كل وصول
- **الأثر:** يضمن التتبع
- **الملف:** `src/core/guards/data/priv-access-journal.guard.ts`

#### G-SEED-ANONYMIZATION-REQUIRED
**الدور:** إخفاء بيانات البذور في البيئات غير الإنتاجية
- **الهدف:** حماية البيانات في البيئات غير الإنتاجية
- **التنفيذ:** Guard يخفي البيانات
- **الأثر:** يحمي البيانات
- **الملف:** `src/core/guards/data/seed-anonymization-required.guard.ts`

#### G-BACKUP-ENCRYPTION-VERIFY
**الدور:** تحقق تشفير النسخ الاحتياطية واستعادتها
- **الهدف:** ضمان أمان النسخ الاحتياطية
- **التنفيذ:** Guard يتحقق من التشفير
- **الأثر:** يضمن الأمان
- **الملف:** `src/core/guards/data/backup-encryption-verify.guard.ts`

#### G-REGION-FENCE-ENFORCE
**الدور:** تسييج إقليمي للبيانات والخدمات حسب المدينة/الدولة
- **الهدف:** ضمان الامتثال الجغرافي
- **التنفيذ:** Guard يفرض التسييج الجغرافي
- **الأثر:** يضمن الامتثال
- **الملف:** `src/core/guards/data/region-fence-enforce.guard.ts`

---

## 4. حراس Performance

### 4.1 الأداء والموثوقية

#### G-ENDPOINT-SLO-BUDGET
**الدور:** ميزانيات SLO لكل Endpoint مع بوابة فشل
- **الهدف:** ضمان الأداء المطلوب
- **التنفيذ:** Guard يراقب SLO لكل endpoint
- **الأثر:** يضمن الأداء
- **الملف:** `src/core/guards/performance/endpoint-slo-budget.guard.ts`

#### G-QUEUE-BACKLOG-SHED
**الدور:** تقليص أحمال الطوابير عند تجاوز الحدود
- **الهدف:** منع تراكم الطلبات
- **التنفيذ:** Guard يقلص الأحمال
- **الأثر:** يحافظ على الاستجابة
- **الملف:** `src/core/guards/performance/queue-backlog-shed.guard.ts`

#### G-OBS-SAMPLING-CONSISTENT
**الدور:** سياسات أخذ عينات تتبّع ثابتة عبر الخدمات
- **الهدف:** ضمان اتساق العينات
- **التنفيذ:** Guard يفرض سياسات ثابتة
- **الأثر:** يضمن الاتساق
- **الملف:** `src/core/guards/performance/obs-sampling-consistent.guard.ts`

#### G-CLIENT-RATE-LIMITS
**الدور:** حدود معدل لكل عميل/تطبيق بمفاتيح هوية
- **الهدف:** منع إساءة الاستخدام
- **التنفيذ:** Guard يحد من المعدل
- **الأثر:** يمنع الإساءة
- **الملف:** `src/core/guards/performance/client-rate-limits.guard.ts`

---

## 5. حراس Service-Specific

### 5.1 ESF (تبرع دم)

#### G-ESF-STRICT-MATCH
**الدور:** ABO/Rh + MAX_RADIUS + COOLDOWN + Alias(308→410)
- **الهدف:** ضمان تطابق صارم للمتبرعين
- **التنفيذ:** Guard يتحقق من ABO/Rh والمسافة والوقت
- **الأثر:** يضمن السلامة
- **الملف:** `services/srv-esf/src/core/guards/esf-strict-match.guard.ts`

### 5.2 DSH (توصيل وتسوق)

#### G-DSH-SLA-PRICING
**الدور:** مهلات التسعير وضبط VAR_PRICING_TIMEOUT_MS
- **الهدف:** ضمان مهلات التسعير
- **التنفيذ:** Guard يراقب مهلات التسعير
- **الأثر:** يضمن الأداء
- **الملف:** `services/srv-dsh/src/core/guards/dsh-sla-pricing.guard.ts`

### 5.3 KNZ (سوق)

#### G-KNZ-FEES-POLICY
**الدور:** رسوم 3% افتراضي حسب النطاق
- **الهدف:** ضمان تطبيق الرسوم بشكل صحيح
- **التنفيذ:** Guard يتحقق من الرسوم
- **الأثر:** يضمن الدقة المالية
- **الملف:** `services/srv-knz/src/core/guards/knz-fees-policy.guard.ts`

### 5.4 KWD (كوادر)

#### G-KWD-LIFECYCLE
**الدور:** عمر إعلان 180 يومًا وإخفاء أرقام
- **الهدف:** ضمان دورة حياة صحيحة للإعلانات
- **التنفيذ:** Guard يتحقق من العمر والإخفاء
- **الأثر:** يضمن الخصوصية
- **الملف:** `services/srv-kwd/src/core/guards/kwd-lifecycle.guard.ts`

### 5.5 AMN (أماني)

#### G-AMN-SAFETY
**الدور:** SOS وقائدة فقط وخيارات الأسرة
- **الهدف:** ضمان السلامة
- **التنفيذ:** Guard يتحقق من SOS والقائدة
- **الأثر:** يضمن السلامة
- **الملف:** `services/srv-amn/src/core/guards/amn-safety.guard.ts`

### 5.6 SND (سند)

#### G-SND-CLOSE-PROOF
**الدور:** إغلاق برمز تسليم واسم مستلم
- **الهدف:** ضمان إثبات الإغلاق
- **التنفيذ:** Guard يتحقق من الرمز والاسم
- **الأثر:** يضمن الإثبات
- **الملف:** `services/srv-snd/src/core/guards/snd-close-proof.guard.ts`

### 5.7 MRF (مفقودات)

#### G-MRF-PRIVACY
**الدور:** دردشة داخلية مع إخفاء وتشفير واحتفاظ 180 يومًا
- **الهدف:** ضمان الخصوصية
- **التنفيذ:** Guard يتحقق من الإخفاء والتشفير
- **الأثر:** يضمن الخصوصية
- **الملف:** `services/srv-mrf/src/core/guards/mrf-privacy.guard.ts`

---

## 6. حراس لوحات التحكم ⭐ **جديد**

### 6.1 Dashboard Design Guards (13 حارس)

#### G-DASH-IA
**الدور:** هيكل معلومات موحّد: عناوين، تبويب، Breadcrumbs، وتسلسل قرارات واضح
- **الهدف:** ضمان هيكل معلومات واضح ومنطقي
- **التنفيذ:** Guard يتحقق من وجود عناوين واضحة، تبويب منطقي، Breadcrumbs صحيحة
- **الأثر:** تجربة مستخدم سلسة وواضحة
- **الملف:** `src/core/guards/dashboard/dash-ia.guard.ts`

#### G-DASH-GRID
**الدور:** شبكة تخطيط موحّدة ومسافات/هوامش وفق Design System
- **الهدف:** ضمان تصميم موحّد واحترافي
- **التنفيذ:** Guard يتحقق من استخدام Grid System موحّد
- **الأثر:** تصميم احترافي وموحّد
- **الملف:** `src/core/guards/dashboard/dash-grid.guard.ts`

#### G-DASH-COMPONENTS
**الدور:** استخدام مكوّنات معتمدة فقط مع إصدار مضبوط وProps مفحوصة
- **الهدف:** ضمان جودة المكوّنات
- **التنفيذ:** Guard يتحقق من استخدام مكوّنات من Design System فقط
- **الأثر:** جودة عالية واتساق
- **الملف:** `src/core/guards/dashboard/dash-components.guard.ts`

#### G-DASH-FILTERS
**الدور:** أنماط بحث/تصفية/فرز قياسية مع حفظ الحالة ورابط مشاركة
- **الهدف:** ضمان تجربة تصفية قوية
- **التنفيذ:** Guard يتحقق من أنماط تصفية قياسية وحفظ الحالة
- **الأثر:** تجربة مستخدم محسّنة
- **الملف:** `src/core/guards/dashboard/dash-filters.guard.ts`

#### G-DASH-TABLES
**الدور:** جداول افتراضية، أعمدة مُسماة، ترقيم صفحات حتمي، Export مُقنّع
- **الهدف:** ضمان جداول احترافية
- **التنفيذ:** Guard يتحقق من جداول موحّدة وExport مموّه
- **الأثر:** جداول احترافية وآمنة
- **الملف:** `src/core/guards/dashboard/dash-tables.guard.ts`

#### G-DASH-KPI-CARDS
**الدور:** مواصفات بطاقات KPI: صياغة YER، اتجاهات مقارنة، حدود تحذير
- **الهدف:** ضمان بطاقات KPI احترافية
- **التنفيذ:** Guard يتحقق من صياغة YER واتجاهات واضحة
- **الأثر:** معلومات واضحة وقابلة للفهم
- **الملف:** `src/core/guards/dashboard/dash-kpi-cards.guard.ts`

#### G-DASH-CHARTS
**الدور:** قواعد الرسوم: نوع/محاور/وحدات موحّدة؛ ألوان عبر Tokens فقط
- **الهدف:** ضمان رسوم احترافية وموحّدة
- **التنفيذ:** Guard يتحقق من أنواع رسوم موحّدة وألوان من Tokens
- **الأثر:** رسوم احترافية وموحّدة
- **الملف:** `src/core/guards/dashboard/dash-charts.guard.ts`

#### G-DASH-PERF
**الدور:** زمن تفاعل ≤150ms ووقت استعلام ≤2s مع قياسات ظاهرة
- **الهدف:** ضمان أداء فائق
- **التنفيذ:** Guard يتحقق من زمن تفاعل ≤150ms ووقت استعلام ≤2s
- **الأثر:** أداء فائق وتجربة سلسة
- **الملف:** `src/core/guards/dashboard/dash-perf.guard.ts`

#### G-DASH-EMPTY/ERROR
**الدور:** حالات فارغة/خطأ قياسية برسائل قابلة للإجراء
- **الهدف:** ضمان تجربة مستخدم جيدة حتى في حالات الخطأ
- **التنفيذ:** Guard يتحقق من حالات فارغة وخطأ واضحة
- **الأثر:** تجربة مستخدم محسّنة
- **الملف:** `src/core/guards/dashboard/dash-empty-error.guard.ts`

#### G-DASH-BULK-OPS
**الدور:** عمليات جماعية بـ Dry-Run إلزامي وStep-Up وسجل أثر
- **الهدف:** ضمان أمان العمليات الجماعية
- **التنفيذ:** Guard يتحقق من Dry-Run وStep-Up وسجل أثر
- **الأثر:** أمان عالي وشفافية
- **الملف:** `src/core/guards/dashboard/dash-bulk-ops.guard.ts`

#### G-DASH-EXPORT
**الدور:** تصدير مموّه في Sensitive Mode وروابط موقّتة موقّعة
- **الهدف:** ضمان أمان التصدير
- **التنفيذ:** Guard يتحقق من تصدير مموّه وروابط موقّتة
- **الأثر:** أمان عالي للبيانات
- **الملف:** `src/core/guards/dashboard/dash-export.guard.ts`

#### G-DASH-RBAC-LINK
**الدور:** ربط كل شاشة/زر بدور وصلاحية قابلة للتدقيق
- **الهدف:** ضمان التحكم في الوصول
- **التنفيذ:** Guard يتحقق من ربط كل عنصر بدور
- **الأثر:** أمان عالي وشفافية
- **الملف:** `src/core/guards/dashboard/dash-rbac-link.guard.ts`

#### G-DASH-OBS
**الدور:** تتبّع تليمتري للأحداث الحرِجة ولوحات مراقبة جاهزة
- **الهدف:** ضمان المراقبة الكاملة
- **التنفيذ:** Guard يتحقق من تتبّع الأحداث ولوحات مراقبة
- **الأثر:** مراقبة كاملة وشفافية
- **الملف:** `src/core/guards/dashboard/dash-obs.guard.ts`

### 6.2 UI Bar Guards (3 حراس)

#### G-BAR-A11Y
**الدور:** حواجز إتاحة إلزامية (WCAG AA)
- **الهدف:** ضمان إتاحة كاملة
- **التنفيذ:** Guard يتحقق من WCAG AA compliance
- **الأثر:** إتاحة كاملة للجميع
- **الملف:** `src/core/guards/ui/bar-a11y.guard.ts`

#### G-BAR-RBAC/ABAC
**الدور:** ربط أدوار وسياسات وصول
- **الهدف:** ضمان التحكم في الوصول
- **التنفيذ:** Guard يتحقق من RBAC/ABAC
- **الأثر:** أمان عالي
- **الملف:** `src/core/guards/ui/bar-rbac-abac.guard.ts` (✅ موجود)

#### G-BAR-PERF≤150ms
**الدور:** ميزانية أداء للواجهات (≤150ms)
- **الهدف:** ضمان أداء فائق
- **التنفيذ:** Guard يتحقق من زمن تفاعل ≤150ms
- **الأثر:** أداء فائق
- **الملف:** `src/core/guards/ui/bar-perf.guard.ts`

### 6.3 UI Design Guards (9 حراس)

#### G-UI-COLOR-TOKENS
**الدور:** منع الألوان الصريحة؛ استخدام THEME_TOKENS فقط
- **الهدف:** ضمان تصميم موحّد
- **التنفيذ:** Guard يرفض أي لون صريح
- **الأثر:** تصميم موحّد واحترافي
- **الملف:** `src/core/guards/ui/ui-color-tokens.guard.ts`

#### G-UI-CONTRAST-AA
**الدور:** تباين WCAG AA للنصوص/الأيقونات مع فحص تلقائي
- **الهدف:** ضمان إتاحة كاملة
- **التنفيذ:** Guard يفحص التباين تلقائياً
- **الأثر:** إتاحة كاملة
- **الملف:** `src/core/guards/ui/ui-contrast-aa.guard.ts`

#### G-UI-THEME-MODES
**الدور:** دعم Light/Dark موحّد بلا انحراف ألوان
- **الهدف:** ضمان دعم Themes
- **التنفيذ:** Guard يتحقق من دعم Light/Dark
- **الأثر:** تجربة مستخدم محسّنة
- **الملف:** `src/core/guards/ui/ui-theme-modes.guard.ts`

#### G-UI-RADIUS/SPACING
**الدور:** نصف القطر والمسافات وفق GOV-02 حصراً
- **الهدف:** ضمان تصميم موحّد
- **التنفيذ:** Guard يتحقق من الالتزام بـGOV-02
- **الأثر:** تصميم موحّد
- **الملف:** `src/core/guards/ui/ui-radius-spacing.guard.ts`

#### G-UI-TYPOGRAPHY
**الدور:** سلّم طباعي موحّد وأرقام YER محليّة
- **الهدف:** ضمان Typography موحّد
- **التنفيذ:** Guard يتحقق من Typography
- **الأثر:** تصميم موحّد
- **الملف:** `src/core/guards/ui/ui-typography.guard.ts`

#### G-UI-ICONOGRAPHY
**الدور:** مكتبة أيقونات معتمدة؛ حظر SVG غير موثّق
- **الهدف:** ضمان أيقونات موحّدة
- **التنفيذ:** Guard يتحقق من الأيقونات
- **الأثر:** تصميم موحّد
- **الملف:** `src/core/guards/ui/ui-iconography.guard.ts`

#### G-UI-MOTION
**الدور:** حدود حركة واحترام prefers-reduced-motion
- **الهدف:** ضمان حركة محسّنة
- **التنفيذ:** Guard يتحقق من الحركة
- **الأثر:** تجربة مستخدم محسّنة
- **الملف:** `src/core/guards/ui/ui-motion.guard.ts`

#### G-UI-BRANDING-CONSISTENCY
**الدور:** شعار وهوية بصرية متسقة عبر كل الأسطح
- **الهدف:** ضمان هوية بصرية موحّدة
- **التنفيذ:** Guard يتحقق من الهوية البصرية
- **الأثر:** هوية بصرية قوية
- **الملف:** `src/core/guards/ui/ui-branding-consistency.guard.ts`

#### G-UI-RTL-PASS
**الدور:** فحوص RTL افتراضية لكل شاشة ومسار
- **الهدف:** ضمان دعم RTL كامل
- **التنفيذ:** Guard يفحص RTL تلقائياً
- **الأثر:** دعم RTL كامل
- **الملف:** `src/core/guards/ui/ui-rtl-pass.guard.ts`

**راجع:** `docs/guards/DASHBOARD_GUARDS_COMPREHENSIVE.md` للتفاصيل الكاملة

---

## 7. خطة التنفيذ

### المرحلة 1: الأساسيات (أسبوع 1-4)
- تنفيذ حراس Chat and Governance الأساسية
- تنفيذ حراس Security الأساسية
- تنفيذ حراس Data الأساسية
- تنفيذ حراس Dashboard Design الأساسية ⭐ **جديد**

### المرحلة 2: التكامل (أسبوع 5-8)
- تنفيذ حراس CI/CD
- تنفيذ حراس OpenAPI
- تنفيذ حراس Performance
- تنفيذ حراس UI Design ⭐ **جديد**

### المرحلة 3: التخصص (أسبوع 9-12)
- تنفيذ حراس Service-Specific
- تنفيذ حراس UI
- تنفيذ حراس Web

---

**آخر تحديث:** 2025-01-XX  
**المسؤول:** فريق الحوكمة والأمان  
**الحالة:** جاهز للتنفيذ

