# خطة تنفيذية لدمج Traces في الكون

## 🎯 **نظرة عامة:**
خطة مفصلة لمعالجة 1,729 trace غير موجود في الكون بناءً على قرارات التصنيف.

## 📊 **الأرقام الحالية:**
- مجموع المجموعات: 68 مجموعة
- ADD_TO_UNIVERSE: 62 مجموعة (1,665 عملية)
- NORMALIZE_PATH: 4 مجموعات (48 عملية)
- IGNORE: 1 مجموعة (342 عملية)
- LEGACY: 1 مجموعة (6 عملية)

---

## 🆕 **خطة إضافة ADD_TO_UNIVERSE:**

### **المرحلة 1: إعداد البيانات**
```
1.1 تحديد service_code لكل مجموعة
1.2 إنشاء op_uid فريد لكل عملية
1.3 تحديد surface_id و category
1.4 إعداد البيانات بالصيغة المطلوبة
```

### **المرحلة 2: إضافة العمليات حسب الخدمة**

#### **أولوية عالية - Core Services:**
```
2.1 KNZ Operations (208 عملية)
   ├── Web app listings operations
   ├── Marketplace operations
   └── User-facing KNZ operations

2.2 DSH Operations (34 عملية)
   ├── Delivery operations
   ├── Fleet operations
   └── Field operations

2.3 AMN Operations (11 عملية)
   ├── Captain app operations
   └── Transport operations
```

#### **أولوية متوسطة - Support Services:**
```
2.4 CONTROLPLANE Operations (509 عملية)
   ├── Admin operations
   ├── Website operations
   ├── Portal operations
   ├── BI operations
   └── Services operations

2.5 FIN Operations (31 عملية)
   ├── Finance dashboard operations
   └── Financial operations
```

#### **أولوية منخفضة - Specialized Services:**
```
2.6 WLT Operations (24 عملية)
2.7 ARB Operations (5 عملية)
2.8 SND Operations (3 عملية)
2.9 MRF Operations (9 عملية)
2.10 ESF Operations (10 عملية)
2.11 KWD Operations (8 عملية)
2.12 ASSETS Operations (4 عملية)
```

### **المرحلة 3: التحقق والدمج**
```
3.1 التحقق من عدم وجود تكرار
3.2 دمج مع Master_OPERATIONS_UNIVERSE_normalized.csv
3.3 تحديث traces_not_in_universe لتعكس التغييرات
3.4 تشغيل validation scripts
```

---

## 🔄 **خطة تطبيع NORMALIZE_PATH:**

### **المرحلة 1: تحليل الاختلافات**
```
1.1 مقارنة مسارات traces مع مسارات الكون
1.2 تحديد أنماط الاختلافات:
   ├── Parameter placeholders: {id} vs :id
   ├── Trailing slashes
   ├── Path segments order
   └── Case sensitivity
```

### **المرحلة 2: تطبيع حسب النوع**

#### **Partner Operations (48 عملية):**
```
2.1 تحليل اختلافات app-partner vs DASH-PARTNER
2.2 توحيد parameter format
2.3 دمج العمليات المشابهة
```

#### **Other NORMALIZE_PATH Operations:**
```
2.2 تحليل باقي المجموعات
2.3 تطبيق قواعد التطبيع
2.4 التحقق من الاتساق
```

### **المرحلة 3: التحقق والتحديث**
```
3.1 التحقق من عدم فقدان البيانات
3.2 تحديث traces_not_in_universe
3.3 تشغيل consistency checks
```

---

## 🚫 **خطة معالجة IGNORE Operations:**

### **Auto-generated Operations (342 عملية):**
```
1.1 تحديد filter patterns
1.2 إضافة لقائمة المستثنيات
1.3 تحديث traces processing scripts
1.4 استثناء من future analysis
```

---

## 📋 **خطوات التنفيذ التفصيلية:**

### **الأسبوع 1: ADD_TO_UNIVERSE (High Priority)**
```
اليوم 1-2: KNZ Operations (208 عملية)
اليوم 3-4: CONTROLPLANE Operations (509 عملية)
اليوم 5-6: DSH Operations (34 عملية)
اليوم 7: AMN Operations (11 عملية)
```

### **الأسبوع 2: ADD_TO_UNIVERSE (Medium + Low Priority)**
```
اليوم 8-10: باقي ADD_TO_UNIVERSE (903 عملية)
اليوم 11-12: NORMALIZE_PATH Operations (48 عملية)
اليوم 13-14: IGNORE Operations Setup (342 عملية)
```

### **الأسبوع 3: التحقق والاختبار**
```
اليوم 15-16: Validation و Consistency Checks
اليوم 17-18: Performance Testing
اليوم 19-20: Documentation Updates
```

---

## 🔍 **معايير الجودة:**

### **للعمليات المضافة:**
```
✅ op_uid فريد ومنظم
✅ service_code صحيح
✅ surface_id محدد
✅ path_or_route مُعيّر
✅ category مناسب
```

### **للعمليات المطبّعة:**
```
✅ path consistency
✅ parameter format موحد
✅ لا فقدان للبيانات
✅ references محدثة
```

### **للعمليات المستثناة:**
```
✅ filter rules محددة
✅ exclusion list محدثة
✅ documentation مكتملة
```

---

## 🎯 **المؤشرات والتقارير:**

### **يومي:**
```
📊 عدد العمليات المضافة
📊 معدل التقدم (%)
📊 أخطاء التحقق
```

### **أسبوعي:**
```
📊 تقرير شامل للأسبوع
📊 مشاكل تم حلها
📊 خطة الأسبوع التالي
```

### **نهائي:**
```
📊 تقرير الإنجاز الكامل
📊 معايير الجودة المحققة
📊 التحسينات المستقبلية
```

---

## ⚠️ **المخاطر والحلول:**

### **المخاطر:**
```
🔴 تكرار op_uid
🔴 تضارب في service_code
🔴 path normalization errors
🔴 data loss في التطبيع
```

### **الحلول:**
```
🛡️ validation scripts قبل الدمج
🛡️ backup شامل قبل التغييرات
🛡️ rollback plan لكل مرحلة
🛡️ manual review للعمليات المعقدة
```

---

*هذه الخطة قابلة للتنفيذ والتعديل حسب الحاجة*
