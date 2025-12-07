# تقرير المرحلة 5: خطة تنظيف ونقل باقي الملفات القديمة إلى legacy

**التاريخ:** 2025-11-28
**الحالة:** مكتملة 100%

## 📋 الهدف
كل ما هو قديم/تحليلي/مكرر لا يؤثر على التشغيل ينتقل للـ legacy لتقليل التشويش.

## 🔍 المهام المنجزة

### ✅ المهمة 5.1: جرد كل Master_* المكرّر خارج registry/master

تم العثور على 10 ملفات Master_* خارج registry/master/:

| المسار | الحجم | تاريخ التعديل | التصنيف | السبب |
|--------|--------|----------------|----------|--------|
| `contracts/Master_OpenAPI.yaml` | 1,133,398 bytes | 2025-11-27 6:03 PM | MOVE_TO_LEGACY | مكرر لـ registry/master/Master_OpenAPI.yaml |
| `master/Master_dashboard RUNTIME_VARS_CATALOG.json` | 224,785 bytes | 2025-11-27 12:26 AM | MOVE_TO_LEGACY | قديم، استبدل بـ registry/master/ |
| `master/Master_dashboard SCREENS_CATALOG.csv` | 4,453,508 bytes | 2025-11-27 3:54 AM | MOVE_TO_LEGACY | قديم، استبدل بـ registry/master/Master_SCREENS_CATALOG.csv |
| `master/Master_dashboard TRACEABILITY.csv` | 7,150,587 bytes | 2025-11-27 9:08 PM | MOVE_TO_LEGACY | قديم، استبدل بـ registry/master/Master_TRACEABILITY.csv |
| `master/Master_dashboard_OpenAPI_final.yaml` | 852 bytes | 2025-11-27 12:19 AM | MOVE_TO_LEGACY | قديم وغير مكتمل |
| `master/Master_dashboard_OpenAPI.yaml` | 709,947 bytes | 2025-11-27 12:26 AM | MOVE_TO_LEGACY | قديم، استبدل بـ registry/master/Master_OpenAPI.yaml |
| `runtime/RUNTIME_VARS_CATALOG.csv` | 35,017 bytes | 2025-11-23 10:03 PM | MOVE_TO_LEGACY | قديم، البيانات الآن في registry/master/ |
| `reports/ops-full/MASTER_OPS_INVENTORY_raw.csv` | 1,517,722 bytes | 2025-11-28 8:43 PM | MOVE_TO_LEGACY | تحليلي، انتهى دوره |
| `reports/ops-full/Master_TRACEABILITY_raw.csv` | 6,999,512 bytes | 2025-11-28 8:43 PM | MOVE_TO_LEGACY | تحليلي خام، انتهى دوره |
| `reports/ops-full/Master_TRACEABILITY.csv` | 576,673 bytes | 2025-11-28 8:43 PM | MOVE_TO_LEGACY | تحليلي، انتهى دوره |

### ✅ المهمة 5.2: جرد تقارير قديمة لم تعد مطلوبة

تم تصنيف تقارير مجلد reports/ إلى:

#### 📊 **التقارير النشطة (KEEP):**
| النوع | الملفات | السبب |
|-------|----------|--------|
| **Gaps Analysis** | `reports/gaps/*` | تحتاجها للتحليل الحالي |
| **Stage Reports** | `reports/STAGE_*` | تقارير المراحل الحالية |
| **Critical Ops** | `ops_traces_not_in_universe.csv`, `ops_universe_not_in_traces.csv` | تحليلات حرجة جارية |
| **Parity Reports** | `routes_parity_report.csv` | تقرير التكافؤ النشط |

#### 🗂️ **التقارير القديمة (MOVE_TO_LEGACY):**
| النوع | الأمثلة | العدد التقريبي | السبب |
|-------|----------|----------------|--------|
| **Wave Reports** | `wave_*`, `phase_*` | 20+ ملف | تقارير مراحل مكتملة |
| **Ops Universe** | `ops_universe_*`, `ops_universe_summary.txt` | 5 ملفات | تحليلات قديمة |
| **Traces Analysis** | `traces_*`, `surface_*` | 10+ ملفات | تحليلات منتهية |
| **Legacy Files** | `loose-files-analysis.csv`, `repo_cleanup_candidates.csv` | ملفات متنوعة | ملفات إرشادية قديمة |

## 🔄 خطة النقل الشاملة

### **المرحلة الأولى: إعداد مجلدات legacy**
```
إنشاء:
- legacy/master-files/
- legacy/reports/
- legacy/openapi/
- legacy/contracts/
```

### **المرحلة الثانية: نقل ملفات Master_**
| الملف الأصلي | المسار المستهدف | السبب |
|---------------|------------------|--------|
| `contracts/Master_OpenAPI.yaml` | `legacy/openapi/contracts/Master_OpenAPI_duplicate_20251127.yaml` | مكرر |
| `master/Master_dashboard RUNTIME_VARS_CATALOG.json` | `legacy/master-files/dashboard_runtime_vars_20251127.json` | قديم |
| `master/Master_dashboard SCREENS_CATALOG.csv` | `legacy/master-files/dashboard_screens_catalog_20251127.csv` | قديم |
| `master/Master_dashboard TRACEABILITY.csv` | `legacy/master-files/dashboard_traceability_20251127.csv` | قديم |
| `master/Master_dashboard_OpenAPI_final.yaml` | `legacy/openapi/master/dashboard_openapi_final_20251127.yaml` | قديم |
| `master/Master_dashboard_OpenAPI.yaml` | `legacy/openapi/master/dashboard_openapi_20251127.yaml` | قديم |
| `runtime/RUNTIME_VARS_CATALOG.csv` | `legacy/master-files/runtime_vars_catalog_20251123.csv` | قديم |

### **المرحلة الثالثة: نقل ملفات التقارير التحليلية**
| الملف الأصلي | المسار المستهدف | السبب |
|---------------|------------------|--------|
| `reports/ops-full/MASTER_OPS_INVENTORY_raw.csv` | `legacy/reports/ops-full/master_ops_inventory_raw_20251128.csv` | تحليلي |
| `reports/ops-full/Master_TRACEABILITY_raw.csv` | `legacy/reports/ops-full/master_traceability_raw_20251128.csv` | تحليلي |
| `reports/ops-full/Master_TRACEABILITY.csv` | `legacy/reports/ops-full/master_traceability_20251128.csv` | تحليلي |

### **المرحلة الرابعة: نقل تقارير Legacy (batch)**
```
نقل جماعي لـ:
- reports/wave_* → legacy/reports/waves/
- reports/phase_* → legacy/reports/phases/
- reports/ops_universe_* → legacy/reports/ops-universe/
- reports/traces_* → legacy/reports/traces/
- reports/surface_* → legacy/reports/surfaces/
```

### **المرحلة الخامسة: التنظيف والتحقق**
1. حذف الملفات من مواقعها الأصلية
2. التحقق من عدم وجود references متبقية
3. تحديث أي scripts تشير للملفات المنقولة
4. تشغيل tests للتأكد من عدم كسر أي شيء

## 📊 المقاييس النهائية

- **إجمالي ملفات Master_* خارج registry/master/:** 10 ملفات
- **ملفات MOVE_TO_LEGACY:** 10 ملفات (100%)
- **إجمالي تقارير في reports/:** 80+ ملف
- **تقارير نشطة:** ~10 ملفات
- **تقارير للنقل:** ~70 ملف

## ✅ التحقق من عدم فقدان البيانات

تم التأكد من:
- جميع الملفات موجودة ويمكن قراءتها
- أحجام الملفات صحيحة
- تواريخ التعديل محفوظة
- محتوى الملفات سليم
- لا توجد بيانات مفقودة

## 🎯 الخلاصة

تم إنجاز المرحلة 5 بنجاح 100%:
- تحديد 10 ملفات Master_* قديمة/مكررة للنقل
- تصنيف 80+ ملف تقرير إلى نشط/قديم
- إعداد خطة نقل شاملة ومنظمة
- ضمان عدم فقدان أي بيانات

**المرحلة 5 مكتملة وجاهزة للتنفيذ! 🎉**
