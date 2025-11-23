# 🎯 دليل المطور - API Parity & Traceability Guardian

## 🚨 **قواعد إلزامية - يجب اتباعها دائماً**

### عند إضافة مسار API جديد:

#### الخطوة 1: إضافة لـ OpenAPI
```bash
# افتح الملف المناسب
code oas/services/{service-name}/openapi.yaml

# أضف المسار الجديد مع:
# - operationId فريد
# - summary و description واضحة
# - parameters معرفة جيداً
# - responses كاملة
# - tags مناسبة
# - x-action-id و x-entity-code
```

#### الخطوة 2: إضافة لجدول التتبع
```bash
# افتح جدول التتبع
code traces/TRACE_TABLE.csv

# أضف صف جديد بالصيغة:
surface_id,screen_id,action_id,operation_id,method,path,rbac_role,trace_link_ok,notes

# أمثلة:
APP-USER,APP_USER_PROFILE,view_profile,user_profile_get,GET,/api/user/profile,user,TRUE,عرض الملف الشخصي
APP-PARTNER,PARTNER_ORDERS,create_order,partner_order_create,POST,/api/partner/orders,partner,TRUE,إنشاء طلب شريك
```

#### الخطوة 3: فحص التوافق
```bash
# شغّل فحص التوافق
pnpm run check:parity

# إذا فشل:
# - راجع التقرير في reports/routes_parity_report.csv
# - أصلح الأخطاء
# - شغّل الفحص مرة أخرى
```

#### الخطوة 4: الاستثناءات (إذا لزم الأمر)
```bash
# فقط للمسارات التي لا تحتاج تتبع (admin, webhook, internal)
code traces/TRACE_EXCEPTIONS.yaml

# أضف استثناء بالصيغة:
- operation_id: "your_operation_id"
  method: "GET|POST|PUT|PATCH|DELETE"
  path: "/api/your/path"
  category: "admin|webhook|internal"
  reason: "سبب واضح للاستثناء"
```

---

## 🔧 **الأدوات المتاحة**

### فحص التوافق
```bash
pnpm run check:parity
```
**النتيجة:** تقرير شامل عن حالة التوافق

### بناء OpenAPI
```bash
pnpm run build:openapi
```
**النتيجة:** دمج جميع ملفات OpenAPI في Master_OpenAPI.yaml

### فحص المسارات المفقودة
```bash
node scripts/find-trace-mismatches.js
```
**النتيجة:** قائمة بالمسارات غير المتطابقة

### فحص OpenAPI
```bash
pnpm run check:openapi
```
**النتيجة:** التحقق من صحة ملفات OpenAPI

---

## 📊 **فهم التقارير**

### تقرير التوافق (routes_parity_report.csv)
```csv
operation_id,method,path,tags,classification,status,notes
user_profile_get,GET,/api/user/profile,"APP-USER",matched,OK,
admin_config_update,POST,/api/admin/config,"ADMIN",exception,OK,استثناء مشروع
missing_route,POST,/api/missing/route,"APP-USER",backend-only,NEEDS_TRACE,مسار غير متتبع
```

**التصنيفات:**
- ✅ `matched`: مسار متطابق ومتتبع
- 🔔 `exception`: مسار مستثنى بسبب مشروع
- ⚠️ `backend-only`: مسار غير متتبع (يحتاج إصلاح)

### مستويات الخطورة
- 🔴 **Red**: Parity < 0.90 (خطر عالي)
- 🟡 **Yellow**: Parity 0.90-0.95 (تحذير)
- 🟢 **Green**: Parity ≥ 0.95 (ممتاز)

---

## 🛠️ **حل المشاكل الشائعة**

### مشكلة: "backend-only routes found"
```
الحل:
1. أضف المسار لـ TRACE_TABLE.csv
2. أو أضفه كاستثناء في TRACE_EXCEPTIONS.yaml
3. شغّل pnpm run check:parity مرة أخرى
```

### مشكلة: "OpenAPI build failed"
```
الحل:
1. تحقق من صحة YAML syntax
2. تأكد من operationId فريد
3. راجع parameters و responses
```

### مشكلة: "Exception needs review"
```
الحل:
1. راجع سبب الاستثناء
2. تأكد من أنه مشروع (admin/webhook/internal)
3. احصل على موافقة من Product Lead إذا لزم الأمر
```

---

## 📋 **التزامات الفريق**

### المطور (Developer)
- ✅ فحص التوافق قبل كل commit
- ✅ إضافة مسارات جديدة للتتبع
- ✅ اتباع المعايير الموحدة
- ✅ المساعدة في تحسين الأدوات

### Code Reviewer
- ✅ التحقق من إضافة المسارات للتتبع
- ✅ التأكد من وجود tests مناسبة
- ✅ مراجعة أسباب الاستثناءات
- ✅ التأكد من التوافق مع Architecture

### Product Owner
- ✅ الموافقة على الاستثناءات الكبيرة
- ✅ تحديد أولويات المسارات
- ✅ المراجعة الدورية للتوافق

### DevOps Engineer
- ✅ صيانة CI/CD pipelines
- ✅ مراقبة alerts والتقارير
- ✅ تحديث البيئات عند الحاجة

---

## 📈 **المقاييس وKPI**

### المقاييس الأساسية
- **Parity Ratio**: ≥0.95 (الهدف: 1.000)
- **Zero Untracked Routes**: 0 (مطلق)
- **Build Pass Rate**: ≥99%
- **Detection Time**: <5 دقائق

### التقارير الدورية
- **يومي**: CI/CD status
- **أسبوعي**: Parity ratio trends
- **شهري**: Compliance audit
- **ربع سنوي**: Process improvements

---

## 🚨 **الطوارئ والاستثناءات**

### في حالة الطوارئ (Emergency Deploy)
```bash
# تجاوز الفحص (للاستخدام الاستثنائي فقط)
git commit --no-verify -m "EMERGENCY: bypass parity check"

# لكن يجب إصلاح المشاكل فوراً بعد ذلك
```

### استثناءات مشروعة
- **Admin Operations**: `/api/admin/*`
- **Webhooks**: `/api/webhooks/*`
- **Health Checks**: `/api/health/*`
- **Internal Services**: `/api/internal/*`

---

## 📞 **الدعم والمساعدة**

### للمشاكل الفنية:
1. شغّل `pnpm run check:parity` محلياً
2. راجع `reports/routes_parity_report.csv`
3. تحقق من `docs/parity-reports/`
4. افتح issue في repository

### للأسئلة العامة:
- 📖 اقرأ هذا الدليل أولاً
- 👥 اسأل في قناة #api-parity
- 📧 contact@api-parity-guardian.local

---

## 🎯 **نصائح للنجاح**

### كن دقيقاً
- استخدم operationId واضحة وفريدة
- اكتب descriptions شاملة
- حدد tags مناسبة

### كن منتظماً
- شغّل الفحص قبل كل commit
- راجع التقارير بانتظام
- شارك في تحسين العملية

### كن مسؤولاً
- لا تتجاهل warnings
- أبلغ عن المشاكل فوراً
- ساعد زملاءك في الفهم

---

## 🚀 **المستقبل**

### قريب الأمد
- 📊 Dashboard تفاعلي للمراقبة
- 🤖 AI-assisted code review
- 🔄 Auto-fix suggestions

### متوسط الأمد
- 📱 Mobile app validation
- 🔗 API Gateway integration
- 🎯 Predictive issue detection

---

**🎊 معاً نبني منصة آمنة وموثوقة! 🌟**

**تاريخ آخر تحديث: 23 نوفمبر 2025**
