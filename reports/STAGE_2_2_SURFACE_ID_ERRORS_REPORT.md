# مرحلة 2.2: قائمة أخطاء واضحة في surface_id يجب تصحيحها

## 🚨 **الأخطاء الواضحة المكتشفة في تصنيف surface_id**

### 📊 **إحصائيات الأخطاء الرئيسية:**

| نوع الخطأ | عدد العمليات | النسبة من USER | الأولوية |
|-----------|-------------|----------------|----------|
| **عمليات CAPTAIN مصنفة كـ USER** | 64 | 4.7% من إجمالي USER | 🔴 حرجة |
| **عمليات PARTNER مصنفة كـ USER** | 171 | 12.6% من إجمالي USER | 🔴 حرجة |
| **عمليات ADMIN/DASH مصنفة كـ USER** | 123 | 9.1% من إجمالي USER | 🔴 حرجة |
| **عمليات FIELD مصنفة كـ USER** | 4 | 0.3% من إجمالي USER | 🟡 متوسطة |
| **المجموع** | **362** | **26.7% من USER** | 🔴 حرجة |

---

## 🔧 **قائمة التصحيحات المطلوبة:**

### **الفئة 1: عمليات CAPTAIN المصنفة خطأ كـ USER (64 عملية)**

#### **قاعدة التصحيح:**
```
مسارات تحتوي على "captain" أو "driver" + surface_id = "USER"
→ يجب تغيير surface_id إلى "CAPTAIN"
```

**أمثلة للتصحيح:**
1. `"/api/amn/captain/offers"` - AMN - USER → **CAPTAIN**
2. `"/api/amn/captain/trips"` - AMN - USER → **CAPTAIN**
3. `"/api/amn/driver/trips/:id"` - AMN - USER → **CAPTAIN**
4. `"/api/amn/driver/trips/:id/accept"` - AMN - USER → **CAPTAIN**
5. `"/api/amn/captain/negotiations"` - AMN - USER → **CAPTAIN**

**السبب:** هذه العمليات تتعلق بتطبيق الكابتن/السائق وليست للمستخدم العام.

---

### **الفئة 2: عمليات PARTNER المصنفة خطأ كـ USER (171 عملية)**

#### **قاعدة التصحيح:**
```
مسارات تحتوي على "partner" + surface_id = "USER"
→ يجب تغيير surface_id إلى "PARTNER"
```

**أمثلة للتصحيح:**
1. `"/api/partner/stores/{store_id}"` - UNKNOWN - USER → **PARTNER**
2. `"/api/partner/stores/{store_id}/coupons"` - UNKNOWN - USER → **PARTNER**
3. `"/api/partner/stores/{store_id}/menus"` - UNKNOWN - USER → **PARTNER**
4. `"/api/partner/stores/{store_id}/promotions"` - UNKNOWN - USER → **PARTNER**
5. `"/api/partner/documents"` - UNKNOWN - USER → **PARTNER**

**السبب:** هذه العمليات تتعلق بإدارة المتاجر والشركاء وليست للمستخدم العام.

---

### **الفئة 3: عمليات ADMIN/DASHBOARD المصنفة خطأ كـ USER (123 عملية)**

#### **قاعدة التصحيح:**
```
مسارات تبدأ بـ "/dash/" أو تحتوي على "/admin" + surface_id = "USER"
→ يجب تغيير surface_id إلى "ADMIN"
```

**أمثلة للتصحيح:**
1. `"/dash/qa/policies"` - UNKNOWN - USER → **ADMIN**
2. `"/dash/qa/runs"` - UNKNOWN - USER → **ADMIN**
3. `"/dash/qa/runs/history"` - UNKNOWN - USER → **ADMIN**
4. `"/crm/support/tickets"` - UNKNOWN - USER → **ADMIN** (دعم إداري)
5. `"/crm/support/tickets/{ticket_id}"` - UNKNOWN - USER → **ADMIN**

**السبب:** هذه العمليات تتعلق بلوحات التحكم والإدارة وليست للمستخدم العام.

---

### **الفئة 4: عمليات FIELD المصنفة خطأ كـ USER (4 عمليات)**

#### **قاعدة التصحيح:**
```
مسارات تحتوي على "field" + surface_id = "USER"
→ يجب تغيير surface_id إلى "FIELD"
```

**أمثلة للتصحيح:**
1. `"/api/field/auth/login"` - UNKNOWN - USER → **FIELD**
2. `"/api/field/dashboard"` - UNKNOWN - USER → **FIELD**

**السبب:** هذه العمليات تتعلق بتطبيق الوكيل الميداني وليست للمستخدم العام.

---

## 📋 **خطة التنفيذ المقترحة:**

### **المرحلة الأولى: التصحيحات التلقائية (362 عملية)**

#### **الخطوة 1: تصحيح عمليات CAPTAIN**
```sql
UPDATE Master_OPERATIONS_UNIVERSE_normalized
SET surface_id = 'CAPTAIN'
WHERE surface_id = 'USER'
AND (path_or_route LIKE '%captain%' OR path_or_route LIKE '%driver%')
```
**التأثير:** 64 عملية من USER → CAPTAIN

#### **الخطوة 2: تصحيح عمليات PARTNER**
```sql
UPDATE Master_OPERATIONS_UNIVERSE_normalized
SET surface_id = 'PARTNER'
WHERE surface_id = 'USER'
AND path_or_route LIKE '%partner%'
```
**التأثير:** 171 عملية من USER → PARTNER

#### **الخطوة 3: تصحيح عمليات ADMIN**
```sql
UPDATE Master_OPERATIONS_UNIVERSE_normalized
SET surface_id = 'ADMIN'
WHERE surface_id = 'USER'
AND (path_or_route LIKE '/dash/%' OR path_or_route LIKE '%/admin%')
```
**التأثير:** 123 عملية من USER → ADMIN

#### **الخطوة 4: تصحيح عمليات FIELD**
```sql
UPDATE Master_OPERATIONS_UNIVERSE_normalized
SET surface_id = 'FIELD'
WHERE surface_id = 'USER'
AND path_or_route LIKE '%field%'
```
**التأثير:** 4 عمليات من USER → FIELD

### **المرحلة الثانية: التحقق والتوثيق**

1. **التحقق من عدم وجود تداخل** مع العمليات الصحيحة
2. **إعادة حساب التوزيع** بعد التصحيح
3. **تحديث التقارير** المرتبطة

---

## 🎯 **التأثير المتوقع للتصحيحات:**

### **التوزيع الحالي:**
- **USER:** 1,370 عملية (81.0%)
- **PARTNER:** 105 عملية (6.2%)
- **ADMIN:** 82 عملية (4.8%)
- **CAPTAIN:** 74 عملية (4.4%)
- **FIELD:** 35 عملية (2.1%)

### **التوزيع بعد التصحيح:**
- **USER:** 1,008 عملية (59.6%) ⬇️ -362
- **PARTNER:** 276 عملية (16.3%) ⬆️ +171
- **ADMIN:** 205 عملية (12.1%) ⬆️ +123
- **CAPTAIN:** 138 عملية (8.2%) ⬆️ +64
- **FIELD:** 39 عملية (2.3%) ⬆️ +4

### **الفوائد:**
- ✅ **دقة أعلى** في تصنيف الأسطح
- ✅ **توزيع أكثر توازناً** بين الأسطح
- ✅ **أساس أفضل** للتحليلات الأمنية والصلاحيات
- ✅ **تتبع أفضل** لاستخدام النظام

---

## ⚠️ **تحذيرات مهمة:**

1. **التحقق من عدم وجود تداخل** مع العمليات الصحيحة المصنفة مسبقاً
2. **اختبار القواعد** على عينة صغيرة قبل التطبيق الكامل
3. **نسخ احتياطي** من الملف قبل التعديل
4. **إعادة تشغيل التحليلات** بعد التصحيح

---

*تم إنشاء التقرير بتاريخ: 28 نوفمبر 2025*
