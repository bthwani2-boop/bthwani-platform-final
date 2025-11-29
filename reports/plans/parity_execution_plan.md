# خطة تنفيذية لمعالجة Universe-only Operations

## 🎯 **نظرة عامة:**
خطة مفصلة لمعالجة 462 عملية Universe-only (غير موجودة في Master_OpenAPI) بناءً على قرارات التصنيف.

## 📊 **الأرقام الحالية:**
- مجموع المجموعات: 19 مجموعة
- ADD_TO_OAS: 14 مجموعة (257 عملية)
- IGNORE: 5 مجموعات (205 عمليات)

---

## 🛠️ **خطة إضافة ADD_TO_OAS:**

### **المرحلة 1: إعداد البنية**
```
1.1 تحديد ملفات OpenAPI المستهدفة لكل خدمة
1.2 إنشاء نسخ احتياطية من جميع ملفات OpenAPI
1.3 تحديد معايير التوثيق الموحدة
```

### **المرحلة 2: إضافة العمليات حسب الأولوية**

#### **أولوية عالية (Core Services):**
```
2.1 DSH Operations (83 عملية)
   ├── إضافة إلى oas/services/dsh/openapi.yaml
   ├── التحقق من swagger decorators في الكود
   ├── اختبار endpoints بعد الإضافة

2.2 AMN Operations (17 عملية)
   ├── إضافة إلى oas/services/amn/openapi.yaml
   ├── التحقق من consistency مع master OpenAPI

2.3 WLT Operations (12 عملية)
   ├── إضافة إلى oas/services/wlt/openapi.yaml
   ├── التحقق من financial operations documentation
```

#### **أولوية متوسطة (Business Services):**
```
2.4 KNZ Operations (24 عملية)
2.5 ARB Operations (15 عملية)
2.6 SND Operations (16 عملية)
2.7 MRF Operations (14 عملية)
2.8 KWD Operations (6 عمليات)
2.9 ESF Operations (7 عمليات)
```

#### **أولوية منخفضة (Admin Services):**
```
2.10 HR Operations (13 عملية)
2.11 FIN Operations (5 عمليات)
2.12 ASSETS Operations (1 عملية)
```

### **المرحلة 3: التحقق والاختبار**
```
3.1 تشغيل openapi-generator لكل خدمة
3.2 اختبار API clients المولدة
3.3 التحقق من consistency مع master OpenAPI
3.4 تحديث documentation في wiki/docs
```

---

## 🚫 **خطة معالجة IGNORE Operations:**

### **المرحلة 1: تصنيف IGNORE Operations**
```
1.1 Frontend Navigation Routes (143 عملية)
   ├── وضع علامة [INTERNAL] في الكون
   ├── إضافة في metadata: "frontend_only": true
   ├── استثناء من OpenAPI requirements

1.2 Partner Navigation Routes (39 عملية)
   ├── تصنيف كـ partner_internal
   ├── استثناء من public API documentation

1.3 Field Navigation Routes (17 عملية)
   ├── تصنيف كـ field_internal
   ├── إضافة في metadata: "mobile_field_app": true

1.4 Captain Navigation Routes (13 عملية)
   ├── تصنيف كـ captain_internal
   ├── استثناء من web API documentation

1.5 Control Plane User Operations (17 عملية)
   ├── تصنيف كـ admin_internal
   ├── إضافة في metadata: "admin_only": true
```

### **المرحلة 2: تحديث الكون**
```
2.1 إضافة عمود is_internal: true/false
2.2 إضافة عمود internal_category: frontend/partner/field/captain/admin
2.3 إضافة عمود exclude_from_openapi: true
2.4 تحديث priority_score للعمليات الداخلية
```

### **المرحلة 3: توثيق الاستثناءات**
```
3.1 إنشاء ملف internal_operations_registry.md
3.2 توثيق أسباب الاستثناء لكل مجموعة
3.3 إضافة في SSoT documentation
```

---

## 📋 **خطوات التنفيذ التفصيلية:**

### **الأسبوع 1-2: ADD_TO_OAS (High Priority)**
```
اليوم 1-2: DSH Operations (45 عملية USER + 38 PARTNER)
اليوم 3-4: AMN Operations (17 عملية)
اليوم 5-6: WLT Operations (12 عملية)
اليوم 7-8: KNZ Operations (24 عملية)
اليوم 9-10: ARB Operations (15 عملية)
```

### **الأسبوع 3: ADD_TO_OAS (Medium Priority)**
```
اليوم 11-12: SND Operations (16 عملية)
اليوم 13-14: MRF Operations (14 عملية)
```

### **الأسبوع 4: ADD_TO_OAS (Low Priority) + IGNORE Setup**
```
اليوم 15-16: KWD, ESF, HR, FIN, ASSETS Operations
اليوم 17-18: إعداد IGNORE operations metadata
اليوم 19-20: اختبار شامل وتحقق
```

---

## 🔍 **معايير الجودة:**

### **للعمليات المضافة:**
```
✅ وجود swagger decorators في الكود
✅ consistency مع master OpenAPI
✅ توفر API client generation
✅ وجود tests للعمليات
```

### **للعمليات المستثناة:**
```
✅ وضع علامة is_internal: true
✅ تحديد internal_category بوضوح
✅ استثناء من OpenAPI requirements
✅ توثيق أسباب الاستثناء
```

---

## 🎯 **المخاطر والحلول:**

### **المخاطر:**
```
🔴 تضارب في API definitions
🔴 missing swagger decorators
🔴 inconsistency مع existing APIs
🔴 performance impact من التوثيق
```

### **الحلول:**
```
🛡️ مراجعة يدوية لكل عملية قبل الإضافة
🛡️ automated validation scripts
🛡️ gradual rollout مع testing
🛡️ rollback plan لكل خدمة
```

---

## 📈 **المؤشرات والتقارير:**

### **يومي:**
```
📊 عدد العمليات المضافة
📊 عدد العمليات المستثناة
📊 معدل التقدم (%)
```

### **أسبوعي:**
```
📊 تقرير شامل للأسبوع
📊 مشاكل تم حلها
📊 مخطط الأسبوع القادم
```

### **نهائي:**
```
📊 تقرير الإنجاز الكامل
📊 معايير الجودة المحققة
📊 خطة الصيانة المستقبلية
```

---

*هذه الخطة قابلة للتنفيذ والتعديل حسب الحاجة*
