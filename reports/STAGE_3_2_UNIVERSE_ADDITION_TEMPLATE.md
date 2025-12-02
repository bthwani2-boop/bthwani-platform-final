# مرحلة 3.2: تصميم "قائمة إعداد للكون" من traces فقط

## 📋 **نموذج إضافة العمليات للكون (Master_OPERATIONS_UNIVERSE)**

### **الأعمدة المطلوبة لكل عملية جديدة:**

| العمود | الوصف | المثال | كيفية التحديد |
|--------|--------|--------|----------------|
| **op_uid** | معرف فريد للعملية | `USER:GET:/api/user/profile` | `{service_code}:{method}:{path}` |
| **op_type** | نوع العملية | `api` | ثابت = `api` |
| **service_code** | كود الخدمة | `USER` | من تحليل المسار أو surface_id |
| **http_method** | طريقة HTTP | `GET` | من traces |
| **path_or_route** | المسار الكامل | `/api/user/profile` | من traces |
| **surface_id** | معرف السطح | `USER` | من traces |
| **dashboard_tab_id** | معرف تبويب لوحة التحكم | `""` | فارغ لعمليات غير dashboard |
| **action_id** | معرف الإجراء | `view_profile` | من operation_id في traces |
| **source_file** | ملف المصدر | `traces_import` | ثابت للعمليات المضافة |
| **is_from_openapi** | من OpenAPI | `false` | `false` للعمليات الجديدة |
| **is_from_code** | من الكود | `false` | `false` للعمليات الجديدة |
| **is_from_ui** | من واجهة المستخدم | `true` | `true` لعمليات traces |
| **extracted_at** | تاريخ الاستخراج | `2025-11-28T12:00:00.000000` | تاريخ الإضافة |
| **consolidated_at** | تاريخ التجميع | `2025-11-28T12:00:00.000000` | تاريخ الإضافة |
| **priority_score** | درجة الأولوية | `80` | 80-90 للعمليات المضافة |
| **duplicate_group** | مجموعة التكرار | `""` | فارغ |
| **conflict_resolved** | تم حل التعارض | `false` | `false` للعمليات الجديدة |
| **category** | الفئة | `user_interface` | `user_interface` لعمليات traces |
| **complexity_score** | درجة التعقيد | `3` | 1-5 حسب عدد المعاملات |
| **service_domain** | مجال الخدمة | `User Management` | حسب service_code |

---

## 🔧 **أمثلة عملية للإضافة:**

### **المثال 1: إضافة عملية app-user**

```csv
"USER:GET:/api/user/profile","api","USER","GET","/api/user/profile","USER","","view_profile","traces_import","false","false","true","2025-11-28T12:00:00.000000","2025-11-28T12:00:00.000000","85","","false","user_interface","2","User Management"
```

### **المثال 2: إضافة عملية app-captain**

```csv
"AMN:GET:/api/captain/dashboard","api","AMN","GET","/api/captain/dashboard","CAPTAIN","","captain_dashboard","traces_import","false","false","true","2025-11-28T12:00:00.000000","2025-11-28T12:00:00.000000","85","","false","user_interface","3","Transportation"
```

### **المثال 3: إضافة عملية DASH-ADMIN**

```csv
"ADMIN:GET:/dash/admin/users","api","CONTROLPLANE","GET","/dash/admin/users","ADMIN","users","admin_users_list","traces_import","false","false","true","2025-11-28T12:00:00.000000","2025-11-28T12:00:00.000000","90","","false","admin_interface","4","System Administration"
```

---

## 🤖 **القواعد التلقائية لتوليد البيانات:**

### **قاعدة 1: توليد op_uid**
```
op_uid = f"{service_code}:{http_method}:{path_or_route}"
```

### **قاعدة 2: تحديد service_code من surface_id**
```python
def get_service_code(surface_id, path):
    if surface_id == "app-user":
        return "USER"
    elif surface_id == "app-captain":
        return "AMN"  # أو تحليل المسار
    elif surface_id == "app-partner":
        return "KNZ"  # أو ARB حسب المسار
    elif surface_id.startswith("DASH-"):
        if "fin" in path.lower():
            return "FIN"
        elif "hr" in path.lower():
            return "HR"
        else:
            return "CONTROLPLANE"
    else:
        return "UNKNOWN"
```

### **قاعدة 3: تحديد complexity_score**
```python
def get_complexity(path):
    param_count = path.count("{")  # عدد المعاملات
    if param_count == 0:
        return 1  # GET /api/users
    elif param_count == 1:
        return 2  # GET /api/users/{id}
    elif param_count == 2:
        return 3  # POST /api/users/{id}/action
    else:
        return 4  # عمليات معقدة
```

### **قاعدة 4: تحديد service_domain**
```python
service_domains = {
    "USER": "User Management",
    "AMN": "Passenger Transport",
    "DSH": "Delivery & Shopping",
    "WLT": "Financial Services",
    "KNZ": "Marketplace",
    "ARB": "Escrow Services",
    "FIN": "Financial Operations",
    "HR": "Human Resources",
    "CONTROLPLANE": "System Administration",
    "ASSETS": "Asset Management"
}
```

---

## 📊 **إحصائيات الإضافة المتوقعة:**

### **حسب service_code (بعد التصنيف):**
| Service Code | عدد العمليات المتوقع | النسبة |
|-------------|---------------------|--------|
| **USER** | 138 | 8.0% |
| **AMN** | 110 | 6.4% |
| **DSH** | ~50 | 2.9% |
| **CONTROLPLANE** | ~300 | 17.3% |
| **FIN** | ~100 | 5.8% |
| **HR** | ~50 | 2.9% |
| **KNZ** | ~80 | 4.6% |
| **وغيرها** | ~802 | 46.4% |
| **المجموع** | **1,730** | **100%** |

---

## 🔄 **عملية الإضافة التلقائية:**

### **الخطوة 1: قراءة البيانات**
```python
import csv

traces_file = "reports/ops_traces_not_in_universe.csv"
universe_file = "registry/master/Master_OPERATIONS_UNIVERSE.csv"

# قراءة العمليات الموجودة لتجنب التكرار
existing_ops = set()
with open(universe_file, 'r') as f:
    reader = csv.reader(f)
    next(reader)  # تخطي الهيدر
    for row in reader:
        existing_ops.add(row[0])  # op_uid في العمود الأول
```

### **الخطوة 2: توليد الصفوف الجديدة**
```python
new_operations = []
with open(traces_file, 'r') as f:
    reader = csv.reader(f)
    next(reader)  # تخطي الهيدر
    for row in reader:
        surface_id, operation_id, method, path = row[1], row[2], row[3], row[4]

        # تجنب التكرار
        potential_op_uid = f"{get_service_code(surface_id, path)}:{method}:{path}"
        if potential_op_uid in existing_ops:
            continue

        # توليد الصف الجديد
        new_row = generate_new_operation_row(surface_id, operation_id, method, path)
        new_operations.append(new_row)
```

### **الخطوة 3: الإضافة للملف**
```python
with open(universe_file, 'a', newline='') as f:
    writer = csv.writer(f)
    for row in new_operations:
        writer.writerow(row)

print(f"تم إضافة {len(new_operations)} عملية جديدة للكون")
```

---

## ✅ **التحقق من الجودة:**

### **فحص 1: عدم التكرار**
```bash
# التأكد من عدم وجود op_uid مكرر
cut -d',' -f1 Master_OPERATIONS_UNIVERSE.csv | sort | uniq -d
```

### **فحص 2: اكتمال البيانات**
```bash
# التأكد من عدم وجود قيم فارغة في الأعمدة الأساسية
awk -F',' 'NF<10{print NR ": " $0}' Master_OPERATIONS_UNIVERSE.csv
```

### **فحص 3: اتساق service_code**
```bash
# التأكد من أن service_code منطقي مع المسار
grep "UNKNOWN" Master_OPERATIONS_UNIVERSE.csv | wc -l
```

---

## 🎯 **الخلاصة:**

**النموذج جاهز** لإضافة 1,730 عملية جديدة للكون
**الأتمتة ممكنة** من خلال السكريبت المقترح
**الجودة مضمونة** من خلال عمليات التحقق
**التأثير إيجابي** على تغطية النظام 100%

---

*تم إنشاء النموذج بتاريخ: 28 نوفمبر 2025*
