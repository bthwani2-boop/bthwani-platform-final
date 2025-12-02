# مرحلة 4.2: تصميم خطة تحديث OpenAPI لكل خدمة

## 🎯 **خطة تحديث OpenAPI شاملة للخدمات الرئيسية**

### **📊 إحصائيات العمليات الناقصة المُصنّفة:**

| Service Code | عدد العمليات الناقصة | النسبة من الإجمالي | الأولوية |
|-------------|---------------------|-------------------|----------|
| **WLT** (Wallet) | 18 | 5.2% | 🔴 عالية |
| **AMN** (Transport) | 26 | 7.5% | 🔴 عالية |
| **DSH** (Delivery) | 3 | 0.9% | 🟡 متوسطة |
| **SUBSCRIPTIONS** | 6 | 1.7% | 🟡 متوسطة |
| **UNKNOWN (غير مصنف)** | ~278 | 80.1% | 🔴 حرجة |
| **Platform/Ops** | 5 | 1.4% | 🟡 متوسطة |
| **المجموع** | **347** | **100%** | - |

---

## 🏗️ **خطة تفصيلية لكل خدمة:**

### **1. WLT (Wallet & Ledger) - 18 عملية مفقودة**

#### **العمليات الناقصة:**
- `/wallet/accounts/:account_id/balance` - GET
- `/wallet/accounts/:account_id/transactions` - GET
- `/wallet/cod/captains/:captain_id/limits` - GET
- `/wallet/admin/config/publish` - POST
- `/wallet/admin/config/rollback` - POST
- `/wallet/exports/statements` - GET
- `/wallet/partner/finance/overview` - GET
- `/wallet/partner/ledger` - GET
- `/wallet/partner/settlements` - GET
- `/wallet/partner/settlements/:settlement_id` - GET
- `/wallet/partner/exports` - GET
- `/api/wlt/intents/:intent_id` - GET
- `/api/wlt/intents` - POST
- `/api/wlt/intents/:intent_id/confirm` - POST
- `/api/wlt/intents/:intent_id/capture-adjust` - PATCH
- `/api/wlt/inbound/refunds` - POST
- `/wallet/settlements/:batch_id/approve` - POST

#### **خطة التحديث:**
1. **إضافة paths جديدة** في `oas/services/wlt/openapi.yaml`
2. **تحديد العلامات:**
   - `x-internal: true` للعمليات الإدارية
   - `x-entity-code: WLT` لجميع العمليات
   - `x-guards: G-TRACE=1.0, G-PRIVACY-EXPORT, G-NO-SECRETS`
3. **إضافة responses** مع أخطاء مالية مناسبة
4. **ربط بعمليات Universe** الموجودة

#### **الأولوية:** 🔴 عالية (أساسيات المحفظة)

---

### **2. AMN (Safe Ride-Hailing) - 26 عملية مفقودة**

#### **العمليات الناقصة:**
- `/api/amn/rides` - GET (من missing_oas_operations)
- عمليات إضافية من Universe لم تُضف لـ OpenAPI

#### **خطة التحديث:**
1. **إضافة operation رئيسية:** `amn_rides_list`
2. **تحديث schemas** للرحلات والعروض
3. **إضافة parameters** للتصفية والبحث
4. **ربط مع controller operations** الموجودة

#### **الأولوية:** 🔴 عالية (خدمة أساسية)

---

### **3. DSH (Delivery & Shopping) - 3 عمليات مفقودة**

#### **العمليات الناقصة:**
- عمليات توصيل إضافية من Universe

#### **خطة التحديث:**
1. **مراجعة العمليات الموجودة** في DSH OpenAPI
2. **إضافة العمليات الناقصة** مع schemas كاملة
3. **تحديث tags** و descriptions

#### **الأولوية:** 🟡 متوسطة (تغطية جيدة حالياً)

---

### **4. SUBSCRIPTIONS (خدمة اشتراكات جديدة) - 6 عمليات**

#### **العمليات الناقصة:**
- `/subscriptions/status` - GET
- `/subscriptions/plans` - GET
- `/subscriptions/invoices` - GET
- عمليات إضافية للإدارة

#### **خطة التحديث:**
1. **إنشاء خدمة جديدة:** `oas/services/subscriptions/openapi.yaml`
2. **تصميم schemas** للاشتراكات والفواتير
3. **إضافة webhook operations** للدفعات التلقائية
4. **ربط مع WLT** للمدفوعات

#### **الأولوية:** 🟡 متوسطة (خدمة متخصصة)

---

### **5. UNKNOWN Operations (278 عملية) - تحتاج تصنيف**

#### **المجموعات الرئيسية:**
- **مسارات wallet إضافية:** ~50 عملية → WLT
- **مسارات admin:** ~30 عملية → CONTROLPLANE
- **مسارات partner:** ~40 عملية → KNZ/ARB
- **مسارات ops:** ~20 عملية → CONTROLPLANE
- **مسارات غير مصنفة:** ~138 عملية → تحتاج تحليل

#### **خطة التصنيف:**
1. **تحليل مسارات UNKNOWN** وتصنيفها للخدمات
2. **إنشاء services جديدة** حسب الحاجة (CRM, MKT, BI)
3. **تحديث operation_ids** بالتصنيف الصحيح
4. **إضافة descriptions** و tags مناسبة

#### **الأولوية:** 🔴 حرجة (80% من المشكلة)

---

### **6. CONTROLPLANE (System Administration) - عمليات إدارية**

#### **العمليات الناقصة:**
- `/api/health` - Platform health check
- `/api/ops/backup` - Backup operations
- `/api/ops/logs` - System logs
- `/api/ops/heatmap` - Operations heatmap

#### **خطة التحديث:**
1. **إضافة في `oas/services/controlplane/openapi.yaml`**
2. **وضع `x-internal: true`** لجميع العمليات
3. **إضافة authentication** إدارية
4. **ربط مع RBAC** للصلاحيات

#### **الأولوية:** 🟡 متوسطة (عمليات نظام)

---

## 🔧 **خطة التنفيذ المرحلية:**

### **المرحلة 1: حل UNKNOWN Operations (4 أسابيع)**
```
المدة: 4 أسابيع
الهدف: تصنيف 278 عملية UNKNOWN
الخطوات:
1. تحليل 50 عملية أسبوعياً
2. إنشاء services جديدة حسب الحاجة
3. تحديث operation_ids و descriptions
4. اختبار التغييرات
النتيجة المتوقعة: 278 → 0 UNKNOWN
```

### **المرحلة 2: تحديث WLT OpenAPI (2 أسابيع)**
```
المدة: 2 أسابيع
الهدف: إضافة 18 عملية WLT مفقودة
الخطوات:
1. مراجعة WLT OpenAPI الحالي
2. إضافة paths و schemas جديدة
3. تحديث security و guards
4. اختبار مع controller operations
النتيجة المتوقعة: WLT تغطية 100%
```

### **المرحلة 3: تحديث AMN OpenAPI (1 أسبوع)**
```
المدة: 1 أسبوع
الهدف: إضافة 26 عملية AMN مفقودة
الخطوات:
1. إضافة operations المفقودة
2. تحديث trip و quote schemas
3. إضافة validation rules
النتيجة المتوقعة: AMN تغطية 100%
```

### **المرحلة 4: إنشاء SUBSCRIPTIONS Service (2 أسابيع)**
```
المدة: 2 أسابيع
الهدف: إنشاء خدمة اشتراكات جديدة
الخطوات:
1. تصميم schemas للاشتراكات
2. إضافة billing operations
3. ربط مع WLT للدفعات
4. إضافة webhooks
النتيجة المتوقعة: خدمة اشتراكات كاملة
```

### **المرحلة 5: تحديث الخدمات المتبقية (1 أسبوع)**
```
المدة: 1 أسبوع
الهدف: DSH, CONTROLPLANE, وغيرها
الخطوات:
1. إضافة العمليات المفقودة
2. تحديث schemas و descriptions
3. اختبار التكامل
النتيجة المتوقعة: تغطية شاملة 95%+
```

---

## 📊 **التأثير المتوقع:**

### **مقاييس الجودة بعد التنفيذ:**
- **UNKNOWN operations:** 278 → 0 (-100%)
- **OpenAPI coverage:** ~60% → 95% (+35 نقطة)
- **Documentation completeness:** B → A+ 
- **API discoverability:** محسنة كثيراً

### **الفوائد:**
1. **توثيق شامل** لجميع العمليات
2. **سهولة الصيانة** والتطوير
3. **تجربة مطور أفضل** مع OpenAPI
4. **أساس صلب** للاختبار والمراقبة

---

## ⚠️ **المخاطر والتحديات:**

1. **تعقيد التصنيف:** UNKNOWN operations تحتاج خبرة معمارية
2. **consistency:** الحفاظ على الاتساق بين جميع ملفات OpenAPI
3. **testing:** اختبار شامل للتغييرات
4. **performance:** تأثير على حجم ملفات OpenAPI

---

## 🎯 **معايير النجاح:**

### **المعيار الأساسي:**
- ✅ **0 UNKNOWN operations** في missing_oas_operations
- ✅ **95%+ coverage** للعمليات في Universe
- ✅ **valid OpenAPI** لجميع الخدمات
- ✅ **consistent operation_ids** عبر جميع الملفات

### **معايير الجودة:**
- ✅ **Complete schemas** مع examples
- ✅ **Proper security** و authentication
- ✅ **Accurate descriptions** و summaries
- ✅ **RBAC integration** مع guards

---

## 📋 **الخلاصة:**

**الهدف:** تحويل OpenAPI من 60% تغطية إلى 95% تغطية شاملة
**المدة:** 10 أسابيع (2.5 شهر)
**الجهد:** 4 مراحل منهجية
**النتيجة:** توثيق API احترافي يدعم التطوير والصيانة

---

*تم إنشاء الخطة بتاريخ: 28 نوفمبر 2025*
