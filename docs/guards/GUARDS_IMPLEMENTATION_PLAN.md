# خطة تنفيذ الحراس (Guards Implementation Plan)

**تاريخ الإنشاء:** 2025-01-XX  
**الحالة:** خطة تنفيذ تفصيلية  
**المدة المتوقعة:** 14 أسبوع

---

## 1. نظرة عامة

تم تحليل ملف `GUARDS.md` وتحديد **400+ حارس** مطلوبة للمشروع. تم تصنيفها حسب الأولوية والطبقة، وتم إعداد خطة تنفيذ تفصيلية على 14 أسبوع.

### الإحصائيات
- **الحراس الحرجة (Critical):** 85 حارس
- **الحراس عالية الأولوية (High):** 120 حارس
- **الحراس متوسطة الأولوية (Medium):** 140 حارس
- **الحراس منخفضة الأولوية (Low):** 55 حارس

---

## 2. المرحلة 1: الأساسيات (أسبوع 1-4)

### الأسبوع 1: Chat Governance - قبل التنفيذ

**الهدف:** تنفيذ حراس ما قبل التنفيذ الأساسية

#### المهام:
1. ✅ إنشاء هيكل المجلدات
   ```bash
   mkdir -p src/core/guards/chat
   mkdir -p src/core/guards/security
   mkdir -p src/core/guards/data
   ```

2. ✅ تنفيذ الحراس التالية:
   - `G-CHAT-MODE` - تثبيت وضع الجلسة
   - `G-CHAT-SCOPE` - تحديد نطاق الأمر
   - `G-CHAT-TARGET` - تحديد الهدف المادي
   - `G-CHAT-DEC-ID` - توليد DEC-ID
   - `G-CHAT-RBAC` - السماح حسب الدور
   - `G-CHAT-STEPUP` - مصادقة معززة
   - `G-CHAT-TZ/LANG/RTL` - فرض Asia/Aden + ar/en + RTL
   - `G-CHAT-ALLOWLIST-PATHS` - الكتابة داخل المسارات المصرح بها
   - `G-CHAT-NO-SECRETS` - حظر الأسرار
   - `G-CHAT-PLACEHOLDER-BLOCK` - منع PLACEHOLDER في الإنتاج

#### المخرجات المتوقعة:
- 10 ملفات حراس جديدة
- اختبارات وحدة لكل حارس
- توثيق لكل حارس

#### معايير النجاح:
- ✅ جميع الحراس تعمل بشكل صحيح
- ✅ جميع الاختبارات تمر
- ✅ التوثيق مكتمل

---

### الأسبوع 2: Chat Governance - أثناء وبعد التنفيذ

**الهدف:** تنفيذ حراس أثناء وبعد التنفيذ

#### المهام:
1. ✅ تنفيذ الحراس التالية:
   - `G-CHAT-PARSE` - تفكيك الأوامر
   - `G-CHAT-DRYRUN` - محاكاة إلزامية
   - `G-CHAT-TRACE-LIVE` - بناء روابط TRACE
   - `G-CHAT-PARITY-LIVE` - حساب PARITY
   - `G-CHAT-VALIDATE-FILES` - فحص الملفات
   - `G-CHAT-ROLLBACK-READY` - نقطة تراجع
   - `G-CHAT-SSOT-WRITE` - كتابة SSoT
   - `G-CHAT-APPROVALS-LOG` - تسجيل الإصدار
   - `G-CHAT-CHANGELOG` - تحديث CHANGELOG
   - `G-CHAT-EXPORT-GATE` - بوابة التصدير

#### المخرجات المتوقعة:
- 10 ملفات حراس جديدة
- تكامل مع SSoT
- تكامل مع نظام التقارير

---

### الأسبوع 3: Security and Data

**الهدف:** تنفيذ حراس الأمان والبيانات الأساسية

#### المهام:
1. ✅ تنفيذ حراس Security:
   - `G-MTLS-ENFORCED` - mTLS بين الخدمات
   - `G-KMS-ROTATION≤30D` - تدوير مفاتيح
   - `G-CSP-STRICT-NONCE` - nonce ديناميكي
   - `G-CSRF-STRICT` - CSRF للوحات
   - `G-RBAC-PRIV-ESCALATION-DETECT` - كشف التصعيد
   - `G-TENANT-ISOLATION` - عزل المستأجرين

2. ✅ تنفيذ حراس Data:
   - `G-QUERY-N+1-DETECT` - كشف N+1
   - `G-INDEX-COVERAGE` - فهارس مناسبة
   - `G-PII-DATA-RESIDENCY` - تموضع بيانات
   - `G-ROW-LEVEL-SECURITY` - RLS مع ABAC
   - `G-PII-RETENTION-ENFORCE` - إنفاذ جداول احتفاظ
   - `G-LOG-PII-SCRUB-BLOCK` - منع تسجيل PII

#### المخرجات المتوقعة:
- 12 ملف حراس جديدة
- تكامل مع قاعدة البيانات
- تكامل مع نظام الأمان

---

### الأسبوع 4: Service-Specific

**الهدف:** تنفيذ حراس الخدمات الخاصة

#### المهام:
1. ✅ تنفيذ الحراس التالية:
   - `G-ESF-STRICT-MATCH` - ESF تطابق صارم
   - `G-DSH-SLA-PRICING` - DSH مهلات التسعير
   - `G-KNZ-FEES-POLICY` - KNZ رسوم
   - `G-KWD-LIFECYCLE` - KWD دورة حياة
   - `G-AMN-SAFETY` - AMN سلامة
   - `G-SND-CLOSE-PROOF` - SND إثبات إغلاق
   - `G-MRF-PRIVACY` - MRF خصوصية

#### المخرجات المتوقعة:
- 7 ملفات حراس جديدة
- تكامل مع كل خدمة
- اختبارات تكامل

---

## 3. المرحلة 2: التكامل (أسبوع 5-8)

### الأسبوع 5: CI/CD and Contracts

**الهدف:** تنفيذ حراس CI/CD والعقود

#### المهام:
1. ✅ تنفيذ حراس CI/CD:
   - `G-SUPPLY-CHAIN-SLSA` - SBOM وprovenance
   - `G-ARTIFACT-SIGNING` - توقيع الحزم
   - `G-BUILD-REPRODUCIBLE-STRICT` - بناء حتمي
   - `G-CONFIG-DRIFT-CI` - كشف انحراف الضبط
   - `G-CANARY-GATE` - طبقة Canary
   - `G-MIGRATION-DRYRUN` - محاكاة ترحيلات
   - `G-ROLLBACK-READINESS` - خطة رجوع

2. ✅ تنفيذ حراس Contracts:
   - `G-SCHEMA-REGISTRY-COMPAT` - توافق مخططات
   - `G-OAS-BREAKING-CHANGE` - كشف تغييرات كسارة
   - `G-OAS-EXAMPLES-VALID` - أمثلة قابلة للتنفيذ
   - `G-CONTRACT-TESTS` - اختبارات عقد

---

### الأسبوع 6: Data and Performance

**الهدف:** تنفيذ حراس البيانات والأداء

#### المهام:
1. ✅ تنفيذ حراس Data المتبقية:
   - `G-TTL-PARTITIONING` - TTL/تقسيم زمني
   - `G-BACKUP-DRILL` - تمارين استعادة
   - `G-DATA-CATALOG` - كتالوج بيانات
   - `G-INDEX-BLOAT-CHECK` - تضخم فهارس
   - `G-QUERY-PLAN-REGRESSION` - مقارنة خطط
   - `G-DB-SCHEMA-DIFF-GATE` - حجب اختلافات
   - `G-TTL-ARCHIVE` - أرشفة باردة

2. ✅ تنفيذ حراس Performance:
   - `G-ENDPOINT-SLO-BUDGET` - ميزانيات SLO
   - `G-QUEUE-BACKLOG-SHED` - تقليص أحمال
   - `G-OBS-SAMPLING-CONSISTENT` - سياسات عينات
   - `G-CLIENT-RATE-LIMITS` - حدود معدل عميل

---

### الأسبوع 7: UI and Web

**الهدف:** تنفيذ حراس UI والويب

#### المهام:
1. ✅ تنفيذ حراس UI:
   - `G-DESIGN-TOKENS-GUARD` - التزام Design System
   - `G-ROUTES-CANONICAL` - توحيد route_key
   - `G-VISUAL-REGRESSION-BUDGET` - حدود انحدار بصري
   - `G-A11Y-FORMS` - aria وتسميات
   - `G-OFFLINE-SYNC` - تماثل مزامنة
   - `G-DEEPLINKS-CONTRACT` - deep links

2. ✅ تنفيذ حراس Web:
   - `G-ROBOTS/CANONICAL-STRICT` - فهرسة صارمة
   - `G-APP-NOINDEX-ENFORCE` - منع فهرسة web-app
   - `G-CDN-CACHE-CONTROL` - كاش وETag
   - `G-OPENSEARCH-BLOCKLIST` - حجب نقاط حساسة
   - `G-COOP/CORP/HSTS` - رؤوس أمان

---

### الأسبوع 8: Mobile and Attachments

**الهدف:** تنفيذ حراس الموبايل والمرفقات

#### المهام:
1. ✅ تنفيذ حراس Mobile:
   - `G-CERT-PINNING` - تثبيت شهادات
   - `G-RUNTIME-PERMISSIONS` - أذونات الموبايل
   - `G-STORE-POLICY-CHECK` - التزام متاجر
   - `G-RATE-LIMIT-CLIENT` - حدود معدل عميل

2. ✅ تنفيذ حراس Attachments:
   - `G-MIME-ALLOWLIST-STRICT` - أنواع مسموحة
   - `G-ANTIVIRUS-TTL≤24H` - تحديث تواقيع
   - `G-EXIF-STRIP-DEFAULT` - إزالة EXIF
   - `G-ORPHAN-ASSET-SWEEP` - كنس أصول يتيمة
   - `G-SIGNED-URL-TTL≤RBAC` - TTL ≤ صلاحية الدور

---

## 4. المرحلة 3: التخصص (أسبوع 9-12)

### الأسبوع 9: Notifications and Observability

**الهدف:** تنفيذ حراس الإشعارات والملاحظة

#### المهام:
1. ✅ تنفيذ حراس Notifications:
   - `G-QUIET-HOURS-STRICT` - ساعات هدوء
   - `G-NOTIF-DEDUP-WINDOW` - إزالة تكرار
   - `G-CHANNEL-PRIORITY-POLICY` - ترتيب قنوات
   - `G-TEMPLATE-LINT` - Lint للقوالب

2. ✅ تنفيذ حراس Observability:
   - `G-SLO/SLA-GUARDS-ENFORCED` - عتبات أصفر/أحمر
   - `G-TELEMETRY-SCRUBBING` - تعمية PII
   - `G-SYNTHETIC-MON` - مراقبة تركيبية
   - `G-RUM-PRIVACY` - قياسات مع إخفاء
   - `G-ALERT-ESCALATION-PATH` - مسارات إنذار

---

### الأسبوع 10: Fraud and Legal

**الهدف:** تنفيذ حراس الاحتيال والقانونية

#### المهام:
1. ✅ تنفيذ حراس Fraud:
   - `G-DEVICE-FP-VELOCITY` - بصمة وحدود سرعة
   - `G-GEOFENCE-AVAILABILITY` - حدود جغرافية
   - `G-DUPE-ORDER-PROB` - تشابه احتمالي
   - `G-DISPUTE-SLA` - مهلات نزاعات
   - `G-FRAUD-SCORING` - نقاط مخاطرة

2. ✅ تنفيذ حراس Legal:
   - `G-LICENSE-COMPLIANCE` - توافق رخص
   - `G-CONSENT-TRACKING` - موافقات المعالجة
   - `G-DSR-FLOW` - طلبات وصول/حذف
   - `G-LEGAL-HOLD` - إيقاف حذف قانوني

---

### الأسبوع 11: Performance and Testing

**الهدف:** تنفيذ حراس الأداء والاختبارات

#### المهام:
1. ✅ تنفيذ حراس Performance:
   - `G-CWV-P75-BUDGETS` - LCP≤2000ms, INP≤150ms, CLS≤0.10
   - `G-SERVER-QPS/Q-DEPTH` - حدود QPS والصفوف
   - `G-MEM/CPU-LIMITS` - حدود موارد
   - `G-TIMEOUTS-BOUNDS` - مهلات وحدود backoff

2. ✅ تنفيذ حراس Testing:
   - `G-E2E-PLAYWRIGHT` - E2E حرجة
   - `G-LOAD-SCENARIOS` - تحميل
   - `G-NEGATIVE-TESTS` - اختبارات سلبية
   - `G-CHAOS-SAFETY` - Chaos محكوم
   - `G-COVERAGE-THRESHOLDS` - حدود تغطية

---

### الأسبوع 12: Advanced Features

**الهدف:** تنفيذ الحراس المتقدمة

#### المهام:
1. ✅ تنفيذ حراس Experiments:
   - `G-AB-RANDOMNESS` - توزيع تجريبي صحيح
   - `G-AB-GUARDRAILS` - حواجز أثر
   - `G-AB-POWER/CALC` - قوة إحصائية
   - `G-AB-STOPPING-RULES` - قواعد توقف

2. ✅ تنفيذ حراس Providers:
   - `G-PROVIDER-FAILOVER` - بدائل مزوّد
   - `G-HEALTH-DEPS-BEFORE-ENABLE` - صحة تبعيات
   - `G-RATE-LIMIT-PROVIDER` - حدود مزوّد خارجي
   - `G-BILLING-RECON` - مصالحة فواتير مزوّدين

---

## 5. المرحلة 4: التحسين (أسبوع 13-14)

### الأسبوع 13: RBAC/ABAC المتقدم

**الهدف:** تنفيذ حراس RBAC/ABAC المتقدمة

#### المهام:
1. ✅ تنفيذ الحراس التالية:
   - `G-ROLE-TTL` - صلاحيات بمدة
   - `G-ACCESS-RECERT-QUARTERLY` - إعادة اعتماد دورية
   - `G-POLICY-AS-CODE` - وصول كرمز

---

### الأسبوع 14: المراجعة والتحسين

**الهدف:** مراجعة شاملة وتحسين

#### المهام:
1. ✅ مراجعة جميع الحراس
2. ✅ تحسين الأداء
3. ✅ تحديث التوثيق
4. ✅ إنشاء تقرير نهائي

---

## 6. معايير النجاح

### 6.1 التغطية
- ✅ **100%** من الحراس الحرجة مفعلة
- ✅ **≥90%** من الحراس عالية الأولوية مفعلة
- ✅ **≥70%** من الحراس متوسطة الأولوية مفعلة

### 6.2 الجودة
- ✅ جميع الحراس لديها اختبارات وحدة
- ✅ جميع الحراس موثقة
- ✅ جميع الحراس مرتبطة بـSSoT

### 6.3 الأداء
- ✅ تأثير الحراس على الأداء <5%
- ✅ جميع الحراس لديها قياسات
- ✅ جميع الحراس لديها تنبيهات

---

## 7. المخاطر والتحديات

### 7.1 المخاطر
1. **التعقيد:** عدد كبير من الحراس قد يزيد التعقيد
   - **الحل:** تنفيذ تدريجي ومراجعة مستمرة

2. **الأداء:** الحراس قد تؤثر على الأداء
   - **الحل:** قياسات مستمرة وتحسين

3. **الصيانة:** صيانة عدد كبير من الحراس
   - **الحل:** توثيق جيد وأتمتة

### 7.2 التحديات
1. **التكامل:** تكامل الحراس مع النظام الحالي
2. **الاختبار:** اختبار جميع الحراس
3. **التوثيق:** توثيق شامل لكل حارس

---

## 8. الخطوات التالية

1. ✅ **مراجعة وموافقة** على خطة التنفيذ
2. ✅ **إنشاء Issues** في GitHub لكل مرحلة
3. ✅ **بدء التنفيذ** حسب الأولوية
4. ✅ **مراقبة التقدم** أسبوعياً
5. ✅ **تحديث التوثيق** باستمرار

---

**آخر تحديث:** 2025-01-XX  
**المسؤول:** فريق الحوكمة والأمان  
**الحالة:** جاهز للتنفيذ

