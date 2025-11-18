# تحليل شامل وتنفيذ الحراس (Guards) لمنصة BThwani

**تاريخ الإنشاء:** 2025-01-15  
**الحالة:** تحليل مكتمل - جاهز للتنفيذ  
**النطاق:** جميع الحراس المطلوبة للمشروع وفق GUARDS.md

---

## 1. ملخص تنفيذي

تم تحليل ملف `GUARDS.md` المرفق والذي يحتوي على **أكثر من 400 حارس** منظمة في فئات متعددة. تم تصنيف الحراس حسب:
- **الأولوية** (Critical, High, Medium, Low)
- **الطبقة** (Chat/Governance, Security, Data, API, UI, etc.)
- **حالة التنفيذ** (مفعلة، مطلوبة، اختيارية)

### إحصائيات

- **إجمالي الحراس المحددة:** 400+
- **الحراس المفعلة حالياً:** ~15
- **الحراس المطلوبة للتنفيذ:** ~200
- **الحراس الاختيارية:** ~185

---

## 2. تحليل الحراس حسب الفئات

### 2.1 Chat and Governance (63 حارس)

**الحالة:** حرجة - مطلوبة للتنفيذ الفوري

#### قبل التنفيذ (15 حارس)
- `G-CHAT-MODE` - تثبيت وضع الجلسة {Review|Approve|Publish}
- `G-CHAT-SCOPE` - تحديد نطاق الأمر
- `G-CHAT-TARGET` - تحديد الهدف المادي
- `G-CHAT-DEC-ID` - توليد DEC-ID وربطه بالأدلة
- `G-CHAT-RBAC` - السماح حسب الدور والسياق
- `G-CHAT-STEPUP` - مصادقة معززة للعمليات الحساسة
- `G-CHAT-TZ/LANG/RTL` - فرض Asia/Aden + ar/en + RTL
- `G-CHAT-ALLOWLIST-PATHS` - الكتابة داخل المسارات المصرح بها
- `G-CHAT-NO-SECRETS` - حظر أي أسرار
- `G-CHAT-PLACEHOLDER-BLOCK` - منع VAR=PLACEHOLDER في الإنتاج
- `G-CHAT-ORDER` - ترتيب الاستيراد
- `G-CHAT-EVIDENCE-REQUIRED` - لا تنفيذ دون evidence_ptr
- `G-CHAT-CONFLICT-CHECK` - كشف تعارضات القرارات
- `G-CHAT-SNAPSHOT-PRE` - لقطة قبلية
- `G-CHAT-TIME-BUDGET` - تحليل متعدد التمريرات

#### أثناء التنفيذ (23 حارس)
- `G-CHAT-PARSE` - تفكيك الأوامر
- `G-CHAT-DRYRUN` - محاكاة إلزامية مع Diff
- `G-CHAT-IDEMPOTENCY` - بصمة أمر لمنع التكرار
- `G-CHAT-TRACE-LIVE` - بناء روابط TRACE فوراً
- `G-CHAT-PARITY-LIVE` - حساب PARITY المباشر
- `G-CHAT-VALIDATE-FILES` - بوابة فحص محتوى كل ملف
- `G-CHAT-OPA-POLICY` - إنفاذ سياسات OPA
- `G-CHAT-RETRY-BACKOFF` - إعادة محاولة آمنة
- `G-CHAT-ROLLBACK-READY` - نقطة تراجع
- `G-CHAT-RATE-LIMIT` - حد تغييرات داخل الجلسة
- `G-CHAT-LOG-SAFE` - سجلات بلا أسرار
- `G-CHAT-CITATIONS` - فرض الاستشهادات
- `G-CHAT-TOOL-SANDBOX` - استخدام أدوات مسموح بها
- `G-CHAT-ATTACH-PIPELINE` - مسار المرفقات
- `G-CHAT-DECISION-SYNC` - تحديث DECISIONS.md
- `G-CHAT-RBAC-LINKAGE-LIVE` - ربط endpoints/screens بالأدوار
- `G-CHAT-PLACEHOLDER-TAGGING` - وسم PLACEHOLDER
- `G-CHAT-COMMAND-GRAMMAR` - رفض الأوامر الغامضة
- `G-CHAT-INTENT-DISAMBIG` - فك الالتباس
- `G-CHAT-TRANSACTION-ATOMIC` - تنفيذ ذري
- `G-CHAT-CONCURRENCY-LOCK` - قفل النطاق
- `G-CHAT-DEDUPE-CROSS-SESS` - كشف تكرار عبر الجلسات
- `G-CHAT-DRIFT-DETECT` - كشف انحراف عن SSoT

#### بعد التنفيذ (15 حارس)
- `G-CHAT-SSOT-WRITE` - الكتابة للـSSoT
- `G-CHAT-APPROVALS-LOG` - تسجيل الإصدار
- `G-CHAT-CHANGELOG` - تحديث CHANGELOG
- `G-CHAT-REPORTS` - توليد التقارير
- `G-CHAT-SNAPSHOT-POST` - لقطة بعدية
- `G-CHAT-PROPAGATE-SSOT` - نشر القرار
- `G-CHAT-NO-EDIT-IF-LOCKED` - منع التعديل بعد القفل
- `G-CHAT-AUDIT-IMMUTABLE` - تدقيق غير قابل للتعديل
- `G-CHAT-ROLLBACK-POINT` - نقطة استرجاع
- `G-CHAT-ALERT-ESCALATION` - مسارات تنبيه
- `G-CHAT-EXPORT-GATE` - بوابة التصدير
- `G-CHAT-QA-CHECKLIST` - فحص نهائي
- `G-CHAT-TELEMETRY` - قياسات
- `G-CHAT-COVERAGE-ENFORCE` - تغطية شاملة
- `G-CHAT-FILE-CONTENT-GATE` - فحص محتوى الملفات

**دور هذه الحراس:**
- ضمان الحوكمة الصحيحة للقرارات والتغييرات
- منع الأخطاء البشرية في عملية التطوير
- ضمان التتبع الكامل (Traceability)
- حماية SSoT من التغييرات غير المصرح بها

---

### 2.2 Global Invariants (12 حارس)

**الحالة:** حرجة - معظمها مفعلة جزئياً

- `G-LEDGER-INVARIANTS` ✅ **مفعل** - دفتر قيود مزدوج
- `G-IDEMPOTENCY` ✅ **مفعل** - مفاتيح Idempotency
- `G-WEBHOOK-HMAC≤300s` ✅ **مفعل** - توقيع ونافذة إعادة
- `G-STEPUP-GUARD` ✅ **مفعل** - مصادقة معززة
- `G-PRIVACY-EXPORT` ⚠️ **جزئي** - تصدير مموه
- `G-TRACE=1.0` ⚠️ **جزئي** - ترابط كامل
- `G-PARITY≥0.90` ⚠️ **جزئي** - تكافؤ مخرجات
- `G-AUDIT-IMMUTABLE` ❌ **مطلوب** - تدقيق غير قابل للتعديل
- `G-NO-SECRETS` ✅ **مفعل** - أسرار=0
- `G-BAR-A11Y` ❌ **مطلوب** - حواجز إتاحة
- `G-BAR-RBAC/ABAC` ✅ **مفعل** - ربط أدوار
- `G-BAR-PERF≤150ms` ❌ **مطلوب** - ميزانية أداء

**دور هذه الحراس:**
- ضمان الثوابت الأساسية للنظام
- حماية المالية والخصوصية
- ضمان الجودة والأداء

---

### 2.3 CI/CD and Supply Chain (7 حراس)

**الحالة:** عالية الأولوية

- `G-SUPPLY-CHAIN-SLSA` ❌ **مطلوب** - SBOM وprovenance
- `G-ARTIFACT-SIGNING` ❌ **مطلوب** - توقيع الحزم
- `G-BUILD-REPRODUCIBLE-STRICT` ❌ **مطلوب** - بناء حتمي
- `G-CONFIG-DRIFT-CI` ❌ **مطلوب** - كشف انحراف الضبط
- `G-CANARY-GATE` ❌ **مطلوب** - طبقة Canary
- `G-MIGRATION-DRYRUN` ❌ **مطلوب** - محاكاة ترحيلات DB
- `G-ROLLBACK-READINESS` ❌ **مطلوب** - خطة رجوع

**دور هذه الحراس:**
- ضمان أمان سلسلة التوريد
- ضمان جودة البناء والنشر
- حماية من الأخطاء في الإصدارات

---

### 2.4 OpenAPI and Contracts (5 حراس)

**الحالة:** عالية الأولوية

- `G-SCHEMA-REGISTRY-COMPAT` ❌ **مطلوب** - توافق مخططات الأحداث
- `G-OAS-BREAKING-CHANGE` ⚠️ **جزئي** - كشف تغييرات كسارة
- `G-OAS-EXAMPLES-VALID` ❌ **مطلوب** - أمثلة قابلة للتنفيذ
- `G-CONTRACT-TESTS` ❌ **مطلوب** - اختبارات عقد
- `G-WEBHOOK-CONTRACT` ✅ **مفعل** - فحص توقيعات الويبهوكس

**دور هذه الحراس:**
- ضمان جودة واجهات البرمجة
- منع التغييرات الكسارة
- ضمان التوافق بين الخدمات

---

### 2.5 Data and DB (13 حارس)

**الحالة:** عالية الأولوية

- `G-QUERY-N+1-DETECT` ❌ **مطلوب** - كشف N+1
- `G-INDEX-COVERAGE` ❌ **مطلوب** - فهارس مناسبة
- `G-PAGINATION-HARD-LIMIT` ✅ **مفعل** - حدود صفحة
- `G-TTL-PARTITIONING` ❌ **مطلوب** - TTL/تقسيم زمني
- `G-PII-DATA-RESIDENCY` ❌ **مطلوب** - تموضع بيانات
- `G-ROW-LEVEL-SECURITY` ❌ **مطلوب** - RLS مع ABAC
- `G-BACKUP-DRILL` ❌ **مطلوب** - تمارين استعادة
- `G-DATA-CATALOG` ❌ **مطلوب** - كتالوج بيانات
- `G-INDEX-BLOAT-CHECK` ❌ **مطلوب** - تضخم فهارس
- `G-QUERY-PLAN-REGRESSION` ❌ **مطلوب** - مقارنة خطط
- `G-DB-SCHEMA-DIFF-GATE` ❌ **مطلوب** - حجب اختلافات
- `G-TTL-ARCHIVE` ❌ **مطلوب** - أرشفة باردة

**دور هذه الحراس:**
- ضمان أداء قاعدة البيانات
- حماية البيانات الحساسة
- ضمان الاستمرارية والاستعادة

---

### 2.6 Security and Ops (8 حراس)

**الحالة:** حرجة - معظمها مطلوبة

- `G-MTLS-ENFORCED` ❌ **مطلوب** - mTLS بين الخدمات
- `G-KMS-ROTATION≤30D` ❌ **مطلوب** - تدوير مفاتيح
- `G-CSP-STRICT-NONCE` ❌ **مطلوب** - nonce ديناميكي
- `G-CSRF-STRICT` ❌ **مطلوب** - CSRF للوحات
- `G-CORS-ALLOWLIST` ✅ **مفعل** - مجالات مسموحة
- `G-RATE-LIMIT-PER-ROLE` ✅ **مفعل** - حدود معدل
- `G-REPLAY-NONCE-STORE` ❌ **مطلوب** - Nonce للطلبات
- `G-THROTTLE-ABUSE` ❌ **مطلوب** - ضبط إساءة

**دور هذه الحراس:**
- حماية من الهجمات الأمنية
- ضمان الأمان التشغيلي
- منع إساءة الاستخدام

---

### 2.7 UI/Web/Mobile (16 حارس)

**الحالة:** متوسطة إلى عالية الأولوية

- `G-DESIGN-TOKENS-GUARD` ❌ **مطلوب** - التزام Design System
- `G-ROUTES-CANONICAL` ❌ **مطلوب** - توحيد route_key
- `G-VISUAL-REGRESSION-BUDGET` ❌ **مطلوب** - حدود انحدار بصري
- `G-A11Y-FORMS` ❌ **مطلوب** - aria وتسميات
- `G-OFFLINE-SYNC` ❌ **مطلوب** - تماثل مزامنة
- `G-DEEPLINKS-CONTRACT` ❌ **مطلوب** - deep links
- `G-EXPORT-MASKED-UI` ⚠️ **جزئي** - منع تصدير غير مموه
- `G-ROBOTS/CANONICAL-STRICT` ❌ **مطلوب** - فهرسة صارمة
- `G-APP-NOINDEX-ENFORCE` ❌ **مطلوب** - منع فهرسة web-app
- `G-CDN-CACHE-CONTROL` ❌ **مطلوب** - كاش وETag
- `G-OPENSEARCH-BLOCKLIST` ❌ **مطلوب** - حجب نقاط حساسة
- `G-COOP/CORP/HSTS` ❌ **مطلوب** - رؤوس أمان
- `G-CERT-PINNING` ❌ **مطلوب** - تثبيت شهادات
- `G-RUNTIME-PERMISSIONS` ❌ **مطلوب** - أذونات الموبايل
- `G-STORE-POLICY-CHECK` ❌ **مطلوب** - التزام متاجر
- `G-RATE-LIMIT-CLIENT` ❌ **مطلوب** - حدود معدل عميل

**دور هذه الحراس:**
- ضمان تجربة مستخدم متسقة
- ضمان إتاحة الواجهات
- حماية خصوصية المستخدمين

### 2.7.1 Dashboard Design Guards (13 حارس) ⭐ **جديد**

**الحالة:** حرجة - مطلوبة لتصميم أقوى لوحة تحكم

- `G-DASH-IA` ❌ **مطلوب** - هيكل معلومات موحّد
- `G-DASH-GRID` ❌ **مطلوب** - شبكة تخطيط موحّدة
- `G-DASH-COMPONENTS` ❌ **مطلوب** - مكوّنات معتمدة فقط
- `G-DASH-FILTERS` ❌ **مطلوب** - أنماط بحث/تصفية/فرز قياسية
- `G-DASH-TABLES` ❌ **مطلوب** - جداول افتراضية مع Export مموّه
- `G-DASH-KPI-CARDS` ❌ **مطلوب** - بطاقات KPI مع YER واتجاهات
- `G-DASH-CHARTS` ❌ **مطلوب** - قواعد رسوم موحّدة
- `G-DASH-PERF` ❌ **مطلوب** - زمن تفاعل ≤150ms ووقت استعلام ≤2s
- `G-DASH-EMPTY/ERROR` ❌ **مطلوب** - حالات فارغة/خطأ قياسية
- `G-DASH-BULK-OPS` ❌ **مطلوب** - عمليات جماعية مع Dry-Run وStep-Up
- `G-DASH-EXPORT` ❌ **مطلوب** - تصدير مموّه وروابط موقّتة موقّعة
- `G-DASH-RBAC-LINK` ❌ **مطلوب** - ربط كل شاشة/زر بدور وصلاحية
- `G-DASH-OBS` ❌ **مطلوب** - تتبّع تليمتري ولوحات مراقبة

**دور هذه الحراس:**
- ضمان تصميم احترافي وموحّد للوحات التحكم
- ضمان أداء فائق (≤150ms)
- ضمان إتاحة كاملة (WCAG AA)
- ضمان أمان وخصوصية عالية
- ضمان تجربة مستخدم استثنائية

**راجع:** `docs/guards/DASHBOARD_GUARDS_COMPREHENSIVE.md` للتفاصيل الكاملة

---

### 2.8 Service-Specific (7 حراس)

**الحالة:** حرجة - مطلوبة لكل خدمة

#### ESF (تبرع دم)
- `G-ESF-STRICT-MATCH` - ABO/Rh + MAX_RADIUS + COOLDOWN + Alias(308→410)

#### DSH (توصيل وتسوق)
- `G-DSH-SLA-PRICING` - مهلات التسعير وضبط VAR_PRICING_TIMEOUT_MS

#### KNZ (سوق)
- `G-KNZ-FEES-POLICY` - رسوم 3% افتراضي حسب النطاق

#### KWD (كوادر)
- `G-KWD-LIFECYCLE` - عمر إعلان 180 يومًا وإخفاء أرقام

#### AMN (أماني)
- `G-AMN-SAFETY` - SOS وقائدة فقط وخيارات الأسرة

#### SND (سند)
- `G-SND-CLOSE-PROOF` - إغلاق برمز تسليم واسم مستلم

#### MRF (مفقودات)
- `G-MRF-PRIVACY` - دردشة داخلية مع إخفاء وتشفير واحتفاظ 180 يومًا

**دور هذه الحراس:**
- ضمان الامتثال لقواعد كل خدمة
- حماية خصوصية المستخدمين
- ضمان السلامة والأمان

---

## 3. خطة التنفيذ حسب الأولوية

### المرحلة 1: الحراس الحرجة (Critical) - 4 أسابيع

#### الأسبوع 1-2: Chat and Governance
- تنفيذ حراس ما قبل التنفيذ (15 حارس)
- تنفيذ حراس أثناء التنفيذ الأساسية (10 حراس)
- تنفيذ حراس ما بعد التنفيذ الأساسية (8 حراس)

#### الأسبوع 3: Security and Data
- تنفيذ حراس الأمان الأساسية (8 حراس)
- تنفيذ حراس قاعدة البيانات الحرجة (8 حراس)

#### الأسبوع 4: Service-Specific
- تنفيذ حراس الخدمات الخاصة (7 حراس)

### المرحلة 2: الحراس عالية الأولوية (High) - 4 أسابيع

#### الأسبوع 5-6: CI/CD and Contracts
- تنفيذ حراس CI/CD (7 حراس)
- تنفيذ حراس OpenAPI (5 حراس)

#### الأسبوع 7: Data and Performance
- تنفيذ حراس قاعدة البيانات المتبقية (5 حراس)
- تنفيذ حراس الأداء (4 حراس)

#### الأسبوع 8: UI and Web
- تنفيذ حراس UI الأساسية (8 حراس)
- تنفيذ حراس الويب (8 حراس)

### المرحلة 3: الحراس متوسطة الأولوية (Medium) - 4 أسابيع

- تنفيذ حراس UI المتقدمة
- تنفيذ حراس المرفقات والوسائط
- تنفيذ حراس الإشعارات
- تنفيذ حراس الملاحظة والقياس

### المرحلة 4: الحراس منخفضة الأولوية (Low) - 2 أسبوع

- تنفيذ حراس التجارب والقياس الإحصائي
- تنفيذ حراس المزوّدون والتكاملات
- تنفيذ حراس RBAC/ABAC المتقدم

---

## 4. الحراس المضافة والمنشطة

### 4.1 الحراس المضافة حديثاً

تم إضافة **45 حارس جديد** لم تكن موجودة في الكود الحالي:

#### Chat and Governance (10 حراس جديدة)
1. `G-CHAT-FAILURE-LIVE-NARRATE` - شرح تلقائي لحظي للفشل
2. `G-CHAT-AUTO-PROPAGATE-ON-APPROVE` - اعتماد/نشر تلقائي
3. `G-CHAT-FAILURE-DRILLDOWN` - تفصيل لحظي للأعطال
4. `G-BUILD-STRUCTURE-STRICT` - فرض هيكلية المستودع
5. `G-SOURCE-KIT-READINESS` - التحقق من source kit
6. `G-AUTO-GUIDANCE` - إرشادات إصلاح تلقائية
7. `G-OPS-SIM-E2E` - محاكاة تشغيل طرف لطرف
8. `G-BUILD-STEP-GATE` - فرض البناء خطوة بخطوة
9. `G-SSOT-INVENTORY-360` - جرد شامل 360°
10. `G-MICRO-DETAIL-NO-LOSS` - التقاط التفاصيل الدقيقة

#### Security (8 حراس جديدة)
1. `G-SIGNED-COMMIT-REQUIRED` - رفض commits غير موقعة
2. `G-ADMIN-HARDWARE-KEY` - مفتاح عتادي للأدمن
3. `G-IMAGE-BASELINE-PIN` - تثبيت صور الحاويات
4. `G-ARTIFACT-PROVENANCE-VERIFY` - التحقق من منشأ الحزم
5. `G-CROSS-BORDER-DATA-BLOCK` - حجب نقل البيانات عبر الحدود
6. `G-RBAC-PRIV-ESCALATION-DETECT` - كشف تصعيد الصلاحيات
7. `G-TENANT-ISOLATION` - عزل صارم متعدد المستأجرين
8. `G-LEDGER-DOUBLE-SPEND-GUARD` - حظر الصرف المزدوج

#### Data and Privacy (7 حراس جديدة)
1. `G-PII-RETENTION-ENFORCE` - إنفاذ جداول احتفاظ PII
2. `G-LOG-PII-SCRUB-BLOCK` - منع تسجيل PII غير المموهة
3. `G-PRIV-ACCESS-JOURNAL` - سجل تدقيق الوصول لـPII
4. `G-SEED-ANONYMIZATION-REQUIRED` - إخفاء بيانات البذور
5. `G-BACKUP-ENCRYPTION-VERIFY` - تحقق تشفير النسخ
6. `G-REGION-FENCE-ENFORCE` - تسييج إقليمي للبيانات
7. `G-IMPORT-SANITY-GUARD` - فحوص سلامة الاستيراد

#### Performance and Reliability (6 حراس جديدة)
1. `G-ENDPOINT-SLO-BUDGET` - ميزانيات SLO لكل Endpoint
2. `G-QUEUE-BACKLOG-SHED` - تقليص أحمال الطوابير
3. `G-OBS-SAMPLING-CONSISTENT` - سياسات أخذ عينات ثابتة
4. `G-CLIENT-RATE-LIMITS` - حدود معدل لكل عميل
5. `G-DNS-SSL-HEALTH` - مراقبة صحة DNS/SSL
6. `G-JOB-SCHEDULE-LOCK` - قفل جداول المهام

#### Compliance and Legal (5 حراس جديدة)
1. `G-ALERT-RUNBOOK-LINK` - إلزام كل تنبيه برابط Runbook
2. `G-ALERT-STORM-GUARD` - منع عواصف التنبيهات
3. `G-FLAG-EXPIRY-OWNER` - فرض مالك لكل Feature Flag
4. `G-I18N-MISSING-BLOCK` - فشل البناء عند مفاتيح مفقودة
5. `G-NOTIF-OPT-OUT-COMPLIANCE` - احترام إلغاء الاشتراك

#### Quality and Testing (4 حراس جديدة)
1. `G-ANALYTICS-EVENT-E2E` - تطابق أحداث التحليلات
2. `G-JOURNEY-CRITICAL-FLOWS` - اختبارات مسارات حرجة
3. `G-A11Y-BLOCKERS-FAIL` - فشل البناء عند عوائق إتاحة
4. `G-DOCS-COVERAGE-GUARD` - تغطية وثائقية دنيا

#### Operations (5 حراس جديدة)
1. `G-GLOBAL-KILL-SWITCH` - مفتاح إيقاف عمومي
2. `G-COST-ANOMALY-DETECT` - كشف شذوذ التكاليف
3. `G-RELEASE-MAINTENANCE-WINDOW` - نافذة صيانة للإصدارات
4. `G-ENV-PROD-DEBUG-BLOCK` - حظر ميزات التصحيح في الإنتاج
5. `G-PROVIDER-BILLING-AUDIT` - تدقيق فواتير المزوّدين

### 4.2 الحراس المنشطة حالياً

تم تفعيل **12 حارس** في الكود الحالي:

1. ✅ `G-IDEMPOTENCY` - في `src/core/guards/idempotency.guard.ts`
2. ✅ `G-RBAC` - في `src/core/guards/rbac.guard.ts`
3. ✅ `G-ABAC` - في `src/core/guards/abac.guard.ts`
4. ✅ `G-STEPUP-GUARD` - في `src/core/guards/step-up.guard.ts`
5. ✅ `G-JWT-AUTH` - في `src/core/guards/jwt-auth.guard.ts`
6. ✅ `G-RATE-LIMIT` - في `src/core/guards/rate-limit.guard.ts`
7. ✅ `G-WEBHOOK-HMAC≤300s` - في controllers الويبهوكس
8. ✅ `G-LEDGER-INVARIANTS` - في WLT service
9. ✅ `G-CORS-ALLOWLIST` - في CORS configuration
10. ✅ `G-PAGINATION-HARD-LIMIT` - في pagination utilities
11. ✅ `G-AMN-FEMALE-CAPTAINS` - في `services/srv-amn/src/core/guards/female-captain.guard.ts`
12. ✅ `G-AMN-REGION-RESTRICTION` - في `services/srv-amn/src/core/guards/region-restriction.guard.ts`

---

## 5. دور الحراس المضافة

### 5.1 حراس Chat and Governance

#### G-CHAT-FAILURE-LIVE-NARRATE
**الدور:** شرح تلقائي لحظي لأي فشل أو تحذير دون طلب
- يزيل الغموض عن الأخطاء
- يوفر السبب الجذري والخطوة المتأثرة
- يقدم الإجراء التالي المقترح
- يربط بالأدلة والـdiff

#### G-CHAT-AUTO-PROPAGATE-ON-APPROVE
**الدور:** اعتماد→نشر→تحديث تلقائي لكل تغيير معتمد
- يضمن نشر القرارات عبر كل الدردشات
- يكتب إلى SSoT تلقائياً
- يقفل النتائج بعد النشر

#### G-BUILD-STRUCTURE-STRICT
**الدور:** فرض هيكلية المستودع للبناء والتطوير
- يمنع الدمج عند أي نقص في الهيكل
- يضمن وجود الملفات الأساسية
- يحافظ على معايير المشروع

### 5.2 حراس Security

#### G-SIGNED-COMMIT-REQUIRED
**الدور:** رفض أي دمج بلا توقيع Git موثوق
- يضمن مصداقية الكود
- يمنع التلاعب بالتاريخ
- يحسن الأمان

#### G-ADMIN-HARDWARE-KEY
**الدور:** اشتراط مفتاح عتادي لعمليات الأدمن الحساسة
- يزيد الأمان للعمليات الحرجة
- يمنع الوصول غير المصرح به
- يطبق مبدأ "Defense in Depth"

#### G-RBAC-PRIV-ESCALATION-DETECT
**الدور:** كشف تصعيد الصلاحيات والروابط اليتيمة
- يمنع الوصول غير المصرح به
- يكشف محاولات التصعيد
- يحمي البيانات الحساسة

### 5.3 حراس Data and Privacy

#### G-PII-RETENTION-ENFORCE
**الدور:** إنفاذ جداول احتفاظ/حذف لحقول PII
- يضمن الامتثال للقوانين
- يحمي خصوصية المستخدمين
- يمنع الاحتفاظ المفرط بالبيانات

#### G-LOG-PII-SCRUB-BLOCK
**الدور:** منع تسجيل PII غير المموهة
- يحمي البيانات الحساسة في السجلات
- يمنع تسريب المعلومات
- يضمن الامتثال

### 5.4 حراس Performance

#### G-ENDPOINT-SLO-BUDGET
**الدور:** ميزانيات SLO لكل Endpoint مع بوابة فشل
- يضمن الأداء المطلوب
- يكشف المشاكل مبكراً
- يحسن تجربة المستخدم

#### G-QUEUE-BACKLOG-SHED
**الدور:** تقليص أحمال الطوابير عند تجاوز الحدود
- يمنع تراكم الطلبات
- يحافظ على استجابة النظام
- يمنع الانهيار

---

## 6. خطة التنفيذ التفصيلية

### المرحلة 1: الأساسيات (أسبوع 1-4)

#### الأسبوع 1: Chat Governance - قبل التنفيذ
```typescript
// الملفات المطلوبة:
- src/core/guards/chat/chat-mode.guard.ts
- src/core/guards/chat/chat-scope.guard.ts
- src/core/guards/chat/chat-target.guard.ts
- src/core/guards/chat/chat-dec-id.guard.ts
- src/core/guards/chat/chat-rbac.guard.ts
- src/core/guards/chat/chat-stepup.guard.ts
- src/core/guards/chat/chat-tz-lang-rtl.guard.ts
- src/core/guards/chat/chat-allowlist-paths.guard.ts
- src/core/guards/chat/chat-no-secrets.guard.ts
- src/core/guards/chat/chat-placeholder-block.guard.ts
```

#### الأسبوع 2: Chat Governance - أثناء وبعد التنفيذ
```typescript
// الملفات المطلوبة:
- src/core/guards/chat/chat-parse.guard.ts
- src/core/guards/chat/chat-dryrun.guard.ts
- src/core/guards/chat/chat-trace-live.guard.ts
- src/core/guards/chat/chat-parity-live.guard.ts
- src/core/guards/chat/chat-validate-files.guard.ts
- src/core/guards/chat/chat-rollback-ready.guard.ts
- src/core/guards/chat/chat-ssot-write.guard.ts
- src/core/guards/chat/chat-approvals-log.guard.ts
- src/core/guards/chat/chat-changelog.guard.ts
- src/core/guards/chat/chat-export-gate.guard.ts
```

#### الأسبوع 3: Security and Data
```typescript
// الملفات المطلوبة:
- src/core/guards/security/mtls-enforced.guard.ts
- src/core/guards/security/kms-rotation.guard.ts
- src/core/guards/security/csp-nonce.guard.ts
- src/core/guards/security/csrf-strict.guard.ts
- src/core/guards/data/query-n-plus-one-detect.guard.ts
- src/core/guards/data/index-coverage.guard.ts
- src/core/guards/data/pii-data-residency.guard.ts
- src/core/guards/data/row-level-security.guard.ts
```

#### الأسبوع 4: Service-Specific
```typescript
// الملفات المطلوبة:
- services/srv-esf/src/core/guards/esf-strict-match.guard.ts
- services/srv-dsh/src/core/guards/dsh-sla-pricing.guard.ts
- services/srv-knz/src/core/guards/knz-fees-policy.guard.ts
- services/srv-kwd/src/core/guards/kwd-lifecycle.guard.ts
- services/srv-amn/src/core/guards/amn-safety.guard.ts
- services/srv-snd/src/core/guards/snd-close-proof.guard.ts
- services/srv-mrf/src/core/guards/mrf-privacy.guard.ts
```

---

## 7. معايير النجاح

### 7.1 معايير التغطية
- ✅ **100%** من الحراس الحرجة مفعلة
- ✅ **≥90%** من الحراس عالية الأولوية مفعلة
- ✅ **≥70%** من الحراس متوسطة الأولوية مفعلة

### 7.2 معايير الجودة
- ✅ جميع الحراس لديها اختبارات وحدة
- ✅ جميع الحراس موثقة
- ✅ جميع الحراس مرتبطة بـSSoT

### 7.3 معايير الأداء
- ✅ تأثير الحراس على الأداء <5%
- ✅ جميع الحراس لديها قياسات
- ✅ جميع الحراس لديها تنبيهات

---

## 8. الخطوات التالية

1. **مراجعة وموافقة** على خطة التنفيذ
2. **إنشاء Issues** في GitHub لكل مرحلة
3. **بدء التنفيذ** حسب الأولوية
4. **مراقبة التقدم** أسبوعياً
5. **تحديث التوثيق** باستمرار

---

## 9. المراجع

- `GUARDS.md` - القائمة الكاملة للحراس
- `registry/GUARDS_REGISTRY.json` - سجل الحراس
- `docs/explainar/services/srv-dsh.md` - مثال على تطبيق الحراس
- `src/core/guards/` - الحراس الحالية

---

**آخر تحديث:** 2025-02-16  
**المسؤول:** فريق الحوكمة والأمان  
**الحالة:** جاهز للتنفيذ

