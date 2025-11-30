# 🚀 **دليل SSoT السريع - BThwani Platform**

## ⚡ **استخدام يومي للمطورين**

---

## 📋 **قبل البدء في أي مهمة:**

### **1. التحقق من SSoT** ✅
```bash
# تحقق من حالة SSoT
./scripts/check-ssot-status.ps1

# عرض آخر التحديثات
git log --oneline -5 registry/master/
```

### **2. قراءة المتطلبات** 📖
```bash
# للميزات الجديدة
cat reports/FINAL_100_PERCENT_COMPLETION_REPORT.md | grep -A 10 "العمليات"

# للخدمات المحددة
grep "DSH\|AMN\|WLT" registry/master/Master_OPERATIONS_UNIVERSE.csv | head -10
```

---

## 🔧 **أثناء التطوير:**

### **لإضافة API جديد:**

1. **تحقق من وجود العملية:**
```bash
# ابحث في Universe
grep "your_operation" registry/master/Master_OPERATIONS_UNIVERSE.csv

# تحقق من OpenAPI
grep "your_operation" registry/master/Master_OpenAPI.yaml
```

2. **إذا لم توجد العملية:**
```bash
# أضف للـ Universe أولاً
./scripts/add-to-universe.ps1 --operation "your_operation" --service "DSH"

# ثم حدث OpenAPI
./scripts/update-openapi.ps1 --operation "your_operation"
```

### **لتصميم واجهة مستخدم:**

1. **راجع IA_MAP:**
```bash
# عرض hubs المتاحة
jq '.structure.hubs[].name_en' IA_MAP.json

# تحقق من hub محدد
jq '.structure.hubs[] | select(.hub_id == "HUB_ORDERS")' IA_MAP.json
```

2. **تحقق من التتبع:**
```bash
# ابحث عن screens مشابهة
grep "screen_name" final_traces.json
```

---

## 🧪 **للاختبار:**

### **اختبار تغطية API:**
```bash
# قائمة operations لخدمة
grep "DSH" registry/master/Master_OPERATIONS_UNIVERSE.csv | wc -l

# قائمة operations المختبرة
grep "DSH" tests/api/ | wc -l
```

### **اختبار traceability:**
```bash
# تحقق من ربط الشاشات
./scripts/verify-traceability.ps1 --screen "APP-USER:PROFILE"
```

---

## 🚨 **عند اكتشاف مشكلة:**

### **إذا وجدت تناقض:**
```bash
# أبلغ فوراً
./scripts/report-ssot-issue.ps1 --type "inconsistency" --file "Master_OPERATIONS_UNIVERSE.csv" --description "تناقض في service_code"
```

### **إذا كانت تغطية منخفضة:**
```bash
# أنشئ تقرير طوارئ
./scripts/emergency-ssot-report.ps1
```

---

## 📊 **التقارير الدورية:**

### **يومي:**
```bash
# حالة SSoT
./scripts/daily-ssot-check.ps1
```

### **أسبوعي:**
```bash
# تقرير الجودة
./scripts/weekly-quality-report.ps1
```

### **شهري:**
```bash
# تقرير شامل
./scripts/monthly-ssot-report.ps1
```

---

## 🔧 **السكريبتات الأساسية:**

| السكريبت | الاستخدام | التكرار |
|-----------|-----------|----------|
| `check-ssot-status.ps1` | فحص حالة SSoT | يومي |
| `update-universe.ps1` | تحديث الكون | عند الحاجة |
| `update-openapi.ps1` | تحديث التوثيق | عند الحاجة |
| `verify-traceability.ps1` | فحص التتبع | أسبوعي |
| `generate-report.ps1` | تقارير الجودة | شهري |

---

## ⚠️ **قواعد ذهبية:**

### **لا تنتهك:**
- ❌ لا تعديل ملفات SSoT مباشرة
- ❌ لا استخدام بيانات قديمة
- ❌ لا تجاهل تناقضات SSoT

### **يجب فعل:**
- ✅ تحقق من SSoT قبل كل مهمة
- ✅ استخدم السكريبتات المعتمدة
- ✅ أبلغ عن المشاكل فوراً

---

## 📞 **دعم سريع:**

### **للمشاكل العاجلة:**
```bash
# اتصل بـ AI Assistant
# أو استخدم:
/scripts/emergency-support.ps1
```

### **للأسئلة العامة:**
- 📖 اقرأ `README_SSOT.md`
- 📊 راجع `SSOT_DECLARATION.md`
- 📈 تحقق من `reports/` للإحصائيات

---

## 🎯 **نصائح للإنتاجية:**

1. **استخدم aliases:**
```bash
alias ssot-check='./scripts/check-ssot-status.ps1'
alias ssot-update='./scripts/update-ssot-files.ps1'
```

2. **راقب تغطية SSoT:**
```bash
# أضف لـ .bashrc
ssot-watch() {
    while true; do
        ./scripts/check-ssot-status.ps1
        sleep 3600  # كل ساعة
    done
}
```

3. **استخدم git hooks:**
```bash
# في .git/hooks/pre-commit
./scripts/validate-ssot-changes.ps1
```

---

## 🏆 **مكافآت اتباع SSoT:**

- ✅ **تطوير أسرع** مع إرشادات واضحة
- ✅ **جودة أعلى** مع تغطية شاملة
- ✅ **أخطاء أقل** مع التحقق التلقائي
- ✅ **تعاون أفضل** مع معايير موحدة

---

**🚀 ابدأ استخدام SSoT اليوم واستمتع بتطوير أفضل!** 🎉
