# مرحلة 5.1: معالجة missing_traceability لتطبيق المستخدم

## 📊 **تحليل missing_traceability لتطبيق المستخدم**

### **إحصائيات المشكلة:**
- **إجمالي الشاشات الناقصة التتبع:** 48 شاشة
- **نوع الشاشات:** APP-USER (تطبيق المستخدم)
- **البيانات الناقصة:** operation_id, method, path لجميع الشاشات

---

## 🔍 **تصنيف الشاشات الناقصة:**

### **الفئة 1: شاشات الملف الشخصي (5 شاشات)**
| Screen ID | التفسير | العمليات المحتملة في Universe |
|-----------|----------|------------------------------|
| `APP-USER:PROFILE/SETTINGS` | إعدادات الملف الشخصي | `USER:GET:/api/user/profile/settings` |
| `APP-USER:AUTH/PROFILE` | ملف المستخدم | `USER:GET:/api/user/profile` |
| `APP-USER:PROFILE/PROFILE` | صفحة الملف الشخصي | `USER:GET:/api/user/profile` |
| `APP-USER:CAPTAIN/PROFILE` | ملف الكابتن | `AMN:GET:/api/captain/profile` |
| `APP-USER:PROFILE/SUPPORT` | دعم الملف الشخصي | `USER:GET:/api/user/support` |

**الحالة:** ❌ **غير مرتبطة** - تحتاج إضافة operations جديدة أو ربط موجودة

### **الفئة 2: شاشات المحفظة والمالية (6 شاشات)**
| Screen ID | التفسير | العمليات المحتملة في Universe |
|-----------|----------|------------------------------|
| `APP-USER:WLT/PAYMENT_METHODS` | طرق الدفع | `WLT:GET:/api/wlt/payment-methods` |
| `APP-USER:WLT/EARNINGS` | الأرباح | `WLT:GET:/api/wlt/earnings` |
| `APP-USER:WLT/SETTLEMENTS` | التسويات | `WLT:GET:/api/wlt/settlements` |
| `APP-USER:WLT/WALLET` | المحفظة | `WLT:GET:/api/wlt/wallet` |
| `APP-USER:WLT/TRANSACTIONS` | المعاملات | `WLT:GET:/api/wlt/transactions` |
| `APP-USER:WLT/BALANCE` | الرصيد | `WLT:GET:/api/wlt/balance` |

**الحالة:** ❌ **غير مرتبطة** - معظم operations موجودة في Universe لكن بدون تتبع UI

### **الفئة 3: شاشات الشريك (8 شاشات)**
| Screen ID | التفسير | العمليات المحتملة في Universe |
|-----------|----------|------------------------------|
| `APP-USER:PARTNER/SETTINGS` | إعدادات الشريك | `KNZ:GET:/api/partner/settings` |
| `APP-USER:PARTNER/DOCUMENTS` | مستندات الشريك | `KNZ:GET:/api/partner/documents` |
| `APP-USER:PARTNER/BANK_ACCOUNTS` | الحسابات البنكية | `WLT:GET:/api/partner/bank-accounts` |
| `APP-USER:PARTNER/STATS` | إحصائيات الشريك | `KNZ:GET:/api/partner/stats` |
| `APP-USER:PARTNER/CREATE` | إنشاء شريك | `KNZ:POST:/api/partner/create` |
| `APP-USER:PARTNER/DASHBOARD` | لوحة الشريك | `KNZ:GET:/api/partner/dashboard` |
| `APP-USER:PARTNER/PROFILE` | ملف الشريك | `KNZ:GET:/api/partner/profile` |
| `APP-USER:PARTNER/INTAKE` | استيعاب الشريك | `KNZ:POST:/api/partner/intake` |

**الحالة:** ❌ **غير مرتبطة** - تحتاج إضافة operations جديدة للشراكة

### **الفئة 4: شاشات الكابتن (5 شاشات)**
| Screen ID | التفسير | العمليات المحتملة في Universe |
|-----------|----------|------------------------------|
| `APP-USER:CAPTAIN/VEHICLE` | مركبة الكابتن | `AMN:GET:/api/captain/vehicle` |
| `APP-USER:CAPTAIN/AVAILABILITY` | توفر الكابتن | `AMN:GET:/api/captain/availability` |
| `APP-USER:CAPTAIN/PROFILE` | ملف الكابتن | `AMN:GET:/api/captain/profile` |
| `APP-USER:CAPTAIN/STATS` | إحصائيات الكابتن | `AMN:GET:/api/captain/stats` |
| `APP-USER:CAPTAIN/DASHBOARD` | لوحة الكابتن | `AMN:GET:/api/captain/dashboard` |

**الحالة:** ❌ **غير مرتبطة** - operations موجودة في traces لكن ليست في Universe

### **الفئة 5: شاشات التوصيل والطلبات (4 شاشات)**
| Screen ID | التفسير | العمليات المحتملة في Universe |
|-----------|----------|------------------------------|
| `APP-USER:DSH/ORDERS` | طلبات التوصيل | `DSH:GET:/api/dsh/orders` |
| `APP-USER:DSH/QUOTES` | عروض التوصيل | `DSH:GET:/api/dsh/quotes` |
| `APP-USER:USER/HOME` | الصفحة الرئيسية | `USER:GET:/api/user/home` |
| `APP-USER:AMN/TRIPS` | رحلات النقل | `AMN:GET:/api/amn/trips` |

**الحالة:** ❌ **غير مرتبطة** - تحتاج إضافة operations أساسية

### **الفئة 6: شاشات الخدمات المتخصصة (4 شاشات)**
| Screen ID | التفسير | العمليات المحتملة في Universe |
|-----------|----------|------------------------------|
| `APP-USER:ESF/MATCHES` | تطابقات التبرع | `ESF:GET:/api/esf/matches` |
| `APP-USER:ESF/REQUESTS` | طلبات التبرع | `ESF:GET:/api/esf/requests` |
| `APP-USER:SND/REQUESTS` | طلبات الخدمات | `SND:GET:/api/snd/requests` |
| `APP-USER:MRF/REPORTS` | بلاغات المفقودات | `MRF:GET:/api/mrf/reports` |

**الحالة:** ❌ **غير مرتبطة** - services متخصصة تحتاج operations

### **الفئة 7: شاشات المصادقة والإشعارات (4 شاشات)**
| Screen ID | التفسير | العمليات المحتملة في Universe |
|-----------|----------|------------------------------|
| `APP-USER:AUTH/LOGIN` | تسجيل الدخول | `CONTROLPLANE:POST:/api/auth/login` |
| `APP-USER:AUTH/REFRESH` | تحديث الرمز | `CONTROLPLANE:POST:/api/auth/refresh` |
| `APP-USER:AUTH/VERIFY` | التحقق | `CONTROLPLANE:POST:/api/auth/verify` |
| `APP-USER:NOTIFICATIONS/CENTER` | مركز الإشعارات | `USER:GET:/api/user/notifications` |

**الحالة:** ⚠️ **جزئياً مرتبط** - auth operations موجودة، notifications تحتاج إضافة

### **الفئة 8: شاشات أخرى (12 شاشة)**
| Screen ID | التفسير | الحالة |
|-----------|----------|--------|
| `APP-USER:AMN/QUOTES` | عروض النقل | ❌ غير مرتبط |
| `APP-USER:ARB/BOOKINGS` | الحجوزات | ❌ غير مرتبط |
| `APP-USER:ARB/OFFERS` | العروض | ❌ غير مرتبط |
| `APP-USER:KNZ/LISTINGS` | الإعلانات | ❌ غير مرتبط |
| `APP-USER:KWD/SEARCH` | البحث عن الوظائف | ❌ غير مرتبط |
| `APP-USER:FIELD/STATS` | إحصائيات الميداني | ❌ غير مرتبط |
| `APP-USER:FIELD/SETTINGS` | إعدادات الميداني | ❌ غير مرتبط |
| `APP-USER:FIELD/DASHBOARD` | لوحة الميداني | ❌ غير مرتبط |
| `APP-USER:FIELD/PROFILE` | ملف الميداني | ❌ غير مرتبط |
| `APP-USER:PROFILE/ADDRESSES` | العناوين | ❌ غير مرتبط |
| `APP-USER:WLT/INTENTS` | نية الدفع | ❌ غير مرتبط |

---

## 📋 **خطة التصحيح المقترحة:**

### **المرحلة 1: إضافة operations مفقودة للكون (2 أسابيع)**
1. **إضافة 48 operation جديدة** للكون مع service_code و surface_id مناسبة
2. **تحديد method و path** لكل operation بناءً على نمط الشاشة
3. **ربط بالخدمات الموجودة** (DSH, AMN, WLT, etc.)

### **المرحلة 2: تحديث ملفات التتبع (1 أسبوع)**
1. **تحديث missing_traceability.csv** بإضافة operation_id, method, path
2. **تحديث final_traces.json** بالمعلومات الجديدة
3. **التحقق من الاتساق** مع Universe

### **المرحلة 3: إضافة للOpenAPI (1 أسبوع)**
1. **إضافة العمليات الجديدة** لملفات OpenAPI المناسبة
2. **تحديث schemas** و descriptions
3. **إضافة security requirements**

---

## 🎯 **التأثير المتوقع:**

### **قبل التصحيح:**
- **Missing traceability:** 48 شاشة (100%)
- **UI/API coverage:** غير مكتمل
- **Traceability gap:** كبير

### **بعد التصحيح:**
- **Missing traceability:** 0 شاشة (0%)
- **UI/API coverage:** 100% لتطبيق المستخدم
- **Traceability completeness:** محسنة كثيراً

---

## ⚠️ **التحديات:**

1. **تحديد operations الدقيقة:** بعض الشاشات قد تحتاج operations متعددة
2. **Consistency مع المعماري:** التأكد من الاتساق مع service domains
3. **UI vs API mapping:** بعض الشاشات قد لا تكون مرتبطة بـ API calls مباشرة

---

## 📊 **الخلاصة:**

**المشكلة:** 48 شاشة في تطبيق المستخدم بدون تتبع API
**الحل:** إضافة operations جديدة للكون وربطها بالشاشات
**المدة:** 4 أسابيع للتصحيح الكامل
**الفائدة:** traceability كامل لتطبيق المستخدم

---

*تم إنشاء التقرير بتاريخ: 28 نوفمبر 2025*
