# نموذج الأمان والخصوصية (Security & Privacy Model)

## الهدف

بناء طبقة أمان وخصوصية صحيحة من البداية، متوافقة مع الحُرّاس المعتمدة للمنصّة
(G-LEDGER-INVARIANTS, G-IDEMPOTENCY, G-WEBHOOK-HMAC, G-STEPUP-GUARD, G-PRIVACY-EXPORT, G-TRACE=1.0, G-NO-SECRETS).

## 1. الهوية والمصادقة وإدارة الجلسات (Auth & Sessions)

### JWT والرموز المميزة
اعتماد JWT (Access + Refresh) مع:

- **Access Token قصير العمر**: 10-30 دقيقة
- **Refresh Token طويل العمر**: أيام مع Rotation + Blacklist
- **تخزين Refresh**: HttpOnly Secure Cookie للويب

### Claims الرئيسية في JWT
```json
{
  "user_id": "uuid",
  "role": "admin|finance|hr|support|captain|partner_owner|partner_staff|user",
  "service_scopes": ["wlt:read", "dsh:write"],
  "surface_ids": ["web", "mobile", "api"],
  "region": "string",
  "partner_id": "uuid?",
  "store_id": "uuid?",
  "kyc_level": "none|basic|advanced",
  "iat": 1640995200,
  "exp": 1640998800
}
```

### Step-Up Authentication
عمليات حساسة تتطلب خطوة تحقق إضافية (OTP/TOTP/WebAuthn):

#### العمليات المالية
- تشغيل/اعتماد Batch تسويات Vendor
- تغيير حساب البنك لشريك
- رفع حدود الائتمان
- عمليات السحب الكبيرة

#### العمليات الإدارية
- تشغيل Payroll أو تصدير Payroll
- تغيير راتب موظف
- تصدير بيانات الموظفين

#### عمليات البيانات
- تصدير بيانات العملاء تحتوي PII
- تصدير بيانات الكباتن
- الوصول لبيانات الموقع الدقيقة

### الأدوار وصلاحيات RBAC/ABAC

#### الأدوار الأساسية (RBAC)
- `user`: عميل نهائي
- `captain`: كابتن توصيل
- `partner_owner`: صاحب شريك
- `partner_staff`: موظف شريك
- `support`: دعم فني
- `hr`: الموارد البشرية
- `finance`: الشؤون المالية
- `admin`: إدارة عامة
- `sec`: الأمان والامتثال

#### ABAC - الخصائص الإضافية
- `service_code`: wlt, dsh, amn, arb, esf, snd, mrf, knz, kwd
- `surface_id`: web, mobile, api, dashboard
- `region`: المنطقة الجغرافية
- `city`: المدينة
- `partner_id`: معرف الشريك
- `store_id`: معرف المتجر
- `risk_level`: low, medium, high
- `kyc_level`: none, basic, advanced
- `employment_type`: full_time, part_time, contractor

#### أمثلة على السياسات
```rego
# موظف support لا يرى إلا بيانات ضمن region محددة
allow {
  input.user.role == "support"
  input.user.region == input.resource.region
}

# موظف finance لا يستطيع تنفيذ Export إلا إذا risk_level منخفض
allow {
  input.user.role == "finance"
  input.operation.type == "export"
  input.context.risk_level == "low"
}
```

## 2. الخصوصية وتصنيف البيانات (Privacy & Data Classification)

### المسح (Masking) للبيانات الحساسة
- **أرقام الهواتف**: إظهار آخر 4 أرقام فقط
- **البريد الإلكتروني**: إخفاء الجزء المحلي
- **العناوين**: تحويل إلى Geohash
- **الأرقام المالية**: تقريب لأقرب 1000

### التشفير (Encryption)
استخدام AES-GCM-256 للحقول الحساسة:

#### المفاتيح والإدارة
- تخزين المفاتيح في Vault فقط (G-NO-SECRETS)
- دوران المفاتيح كل 30 يوم (VAR_KEY_ROTATION_DAYS=30)
- مفاتيح منفصلة لكل service

#### الحقول المشفرة
- رسائل الدردشة في DSH/SND/ESF
- ملاحظات الموظفين
- تفاصيل الطلبات الطبية في ESF
- بيانات الموقع الدقيقة

### كتالوج الخصوصية (Privacy Catalog)
انظر `security/PRIVACY_CATALOG.csv` للتفاصيل الكاملة.

#### الهيكل الأساسي
```csv
service_code,table_name,field_name,pii_level,encryption_required,masking_strategy,retention_days,export_policy
dsh,orders,user_id,medium,none,hash,2555,masked
esf,requests,blood_type,high,aes_gcm,redact,730,forbidden
```

#### مستويات PII
- `none`: لا توجد بيانات شخصية
- `low`: بيانات غير مباشرة
- `medium`: بيانات تعريفية
- `high`: بيانات حساسة جداً

### سياسات الاحتفاظ (Retention)
```json
{
  "chats": {"dsh": 30, "snd": 30, "esf": 90},
  "orders": {"dsh": 2555, "amn": 2555},
  "locations": {"dsh": 90, "esf": 730},
  "financial": {"wlt": 2555, "fin": 2555}
}
```

## 3. حُرّاس المنصّة (Platform Guards)

### Idempotency (G-IDEMPOTENCY)
- **Header**: `Idempotency-Key: <uuid>`
- **نطاق التطبيق**: جميع POST/PUT/PATCH المالية
- **TTL**: 24 ساعة (VAR_IDEMPOTENCY_TTL_HOURS=24)
- **التخزين**: بصمة الطلب (method + path + body_hash)

### Webhook HMAC (G-WEBHOOK-HMAC)
- **الخوارزمية**: HMAC-SHA256
- **البيانات**: `timestamp + body`
- **Headers**:
  - `X-Signature: <hmac>`
  - `X-Signature-Timestamp: <unix_timestamp>`
- **نافذة إعادة التشغيل**: 300 ثانية (VAR_WEBHOOK_REPLAY_WINDOW_SEC=300)

### Logging & Trace (G-TRACE=1.0, G-NO-SECRETS)
#### ممنوع التسجيل
- كلمات المرور والرموز المميزة
- المفاتيح والأسرار
- أرقام الهواتف الكاملة
- عناوين البريد الإلكتروني الخام
- تفاصيل البطاقات المصرفية

#### البدائل الآمنة
- استخدام IDs و Hashes
- correlation_id لكل عملية
- span IDs للتتبع الموزع

#### حارس CI
```typescript
// scripts/guard-logging-no-pii.ts
// يفحص عدم وجود console.log للبيانات الحساسة
```

## 4. سياسات OPA (Policy-as-Code)

### export_masked_only.rego
منع تصدير البيانات الحساسة إلا إذا:
- تم تطبيق المسح المناسب
- المستخدم لديه صلاحية التصدير
- تمت الموافقة على البيانات عالية الحساسية

### bulk_dry_run_required.rego
فرض dry-run للعمليات الجماعية:
- عرض التأثير المتوقع
- موافقة قبل التنفيذ الفعلي
- متطلبات إضافية للعمليات عالية المخاطر

### finance_dual_sign.rego
متطلبات التوقيع المزدوج:
- للعمليات المالية الكبيرة
- موافقة شخصين مختلفين
- سجل تدقيق كامل

### stepup_required.rego
تحديد متى تحتاج العملية لخطوة تحقق إضافية:
- حسب نوع العملية
- حسب مستوى الحساسية
- حسب المبلغ المالي

## 5. التكامل والأتمتة

### خط أنابيب CI/CD
```yaml
# .github/workflows/security-checks.yml
- name: Run Security Guards
  run: |
    pnpm exec tsx scripts/guard-logging-no-pii.ts
    pnpm exec tsx scripts/guard-idempotency.ts
    pnpm exec tsx scripts/guard-webhook-hmac.ts

- name: Test OPA Policies
  run: |
    opa test security/OPA/tests/
```

### مراقبة وتنبيهات
- فشل البناء عند انتهاكات الأمان
- تنبيهات للفريق الأمني
- تقارير أسبوعية للامتثال

## 6. معايير الخروج (Exit Criteria)

### الأمان والمصادقة ✅
- [ ] تطبيق JWT + Step-Up في جميع الخدمات
- [ ] تغطية RBAC/ABAC لجميع الأدوار والعمليات
- [ ] اختبار جميع الحراس الأمنية

### الخصوصية والبيانات ✅
- [ ] PRIVACY_CATALOG.csv مُحدث ومغطي
- [ ] تطبيق AES-GCM للحقول الحساسة
- [ ] عمل Jobs تلقائية للاحتفاظ بالبيانات

### الحراس والسياسات ✅
- [ ] Idempotency مفعل في جميع الخدمات المالية
- [ ] Webhook HMAC مُختبر على مسار واحد لكل خدمة
- [ ] Logging خالي من PII/Secrets

### OPA والأتمتة ✅
- [ ] جميع ملفات OPA موجودة مع اختبارات
- [ ] خط أنابيب CI يشمل فحوصات الأمان
- [ ] فشل البناء عند انتهاكات السياسات

## المراجع

- [Governance Guards](../governance/README.md)
- [Privacy Catalog](../security/PRIVACY_CATALOG.csv)
- [OPA Policies](../security/OPA/)
- [Platform Guards](../guards/README.md)
