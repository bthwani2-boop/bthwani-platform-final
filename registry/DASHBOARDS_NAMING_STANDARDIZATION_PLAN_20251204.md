# 🎯 خطة توحيد أسماء لوحات التحكم - Naming Standardization Plan

**التاريخ:** 2025-12-04  
**الإصدار:** v1.0  
**الحالة:** 🔴 يتطلب تنفيذ فوري

---

## 🎯 **الهدف الرئيسي**

**صفر تضارب - Zero Conflicts**

توحيد جميع أسماء لوحات التحكم عبر المشروع بالكامل لتطابق **SSOT_INDEX.json** (المصدر الرسمي الوحيد).

---

## 📊 **التضاربات المكتشفة (12 تضارب)**

### 🔴 **تضارب 1: data vs bi**

| العنصر | الموقع | الاسم الحالي | الاسم المعتمد |
|--------|--------|--------------|---------------|
| SSOT | registry/SSOT_INDEX.json | `"bi"` | ✅ المعيار |
| IA_MAP | dashboards/DASHBOARDS_IA_MAP.json | `"data"` + `"bi"` | ❌ ازدواجية |
| IA_MAP | web/dashboards/src/IA_MAP.json | `HUB_DASH_DATA` | ❌ خطأ |
| مجلد كود | web/dashboards/src/components/dashboards/hubs/data/ | `data/` | ❌ خطأ |
| مكون | DataDashboard.tsx | `DataDashboard` | ❌ خطأ |
| hook | web/dashboards/src/hooks/useData.ts | `useData` | ❌ خطأ |
| hook | web/dashboards/src/hooks/useBI.ts | `useBI` | ✅ صحيح |
| artifacts | HUB_DASH_DATA_* | `DATA` | ❌ خطأ |
| artifacts | dash-bi/HUB_DASH_BI_* | `BI` | ✅ صحيح |

**القرار:** ✅ **اعتماد "bi" في كل مكان**

---

### 🔴 **تضارب 2: developer vs tech-xp**

| العنصر | الموقع | الاسم الحالي | الاسم المعتمد |
|--------|--------|--------------|---------------|
| SSOT | registry/SSOT_INDEX.json | `"tech-xp"` | ✅ المعيار |
| IA_MAP | dashboards/DASHBOARDS_IA_MAP.json | `"developer"` + `"tech-xp"` | ❌ ازدواجية |
| IA_MAP | web/dashboards/src/IA_MAP.json | `HUB_DASH_DEVELOPER` | ❌ خطأ |
| مجلد كود | web/dashboards/src/components/dashboards/hubs/developer/ | `developer/` | ❌ خطأ |
| مكون | DeveloperDashboard.tsx | `DeveloperDashboard` | ❌ خطأ |
| hook | web/dashboards/src/hooks/useDeveloper.ts | `useDeveloper` | ❌ خطأ |
| artifacts | HUB_DASH_TECH_XP_* | `TECH_XP` | ✅ صحيح |
| Master_SCREENS | DASH-TECH-XP | `TECH-XP` | ✅ صحيح |

**القرار:** ✅ **اعتماد "tech-xp" في كل مكان**

---

### 🟡 **تضارب 3: security vs sec**

| العنصر | الموقع | الاسم الحالي | الاسم المعتمد |
|--------|--------|--------------|---------------|
| SSOT | registry/SSOT_INDEX.json | `"security"` | ✅ المعيار |
| artifacts مجلد | dash-sec/ | `sec` | ❌ خطأ |
| كود | web/.../hubs/security/ | `security` | ✅ صحيح |

**القرار:** ✅ **اعتماد "security" (الاسم الكامل)**

---

### 🟡 **تضارب 4: support vs support-crm**

| العنصر | الموقع | الاسم الحالي | الاسم المعتمد |
|--------|--------|--------------|---------------|
| SSOT | registry/SSOT_INDEX.json | `"support"` | ✅ المعيار |
| artifacts مجلد | dash-support-crm/ | `support-crm` | ❌ خطأ |
| artifacts ملفات | HUB_DASH_SUPPORT_AND_CRM_* | `SUPPORT_AND_CRM` | ❌ خطأ |
| كود | web/.../hubs/support/ | `support` | ✅ صحيح |

**القرار:** ✅ **اعتماد "support" (بدون CRM)**

---

### 🟡 **تضارب 5: marketing vs mkt**

| العنصر | الموقع | الاسم الحالي | الاسم المعتمد |
|--------|--------|--------------|---------------|
| SSOT | registry/SSOT_INDEX.json | `"marketing"` | ✅ المعيار |
| artifacts مجلد | dash-mkt/ | `mkt` | ❌ خطأ |
| IA_MAP | DASH-MKT في Master_SCREENS | `MKT` | ❌ خطأ |
| كود | web/.../hubs/marketing/ | `marketing` | ✅ صحيح |

**القرار:** ✅ **اعتماد "marketing" (الاسم الكامل)**

---

## 📋 **خطة التنفيذ التفصيلية**

### **Phase 1: إصلاح الـ Hooks (أولوية قصوى) 🔴**

#### **Task 1.1: دمج useData.ts في useBI.ts**

```bash
# الإجراء:
1. نسخ أي محتوى فريد من useData.ts إلى useBI.ts
2. تحديث import في DataDashboard.tsx
3. حذف useData.ts
```

**الملفات المتأثرة:**
- `web/dashboards/src/hooks/useData.ts` (حذف)
- `web/dashboards/src/hooks/useBI.ts` (تحديث)
- `web/dashboards/src/components/dashboards/hubs/data/DataDashboard.tsx` (تحديث import)

#### **Task 1.2: إعادة تسمية useDeveloper.ts**

```bash
# الإجراء:
1. إعادة تسمية: useDeveloper.ts → useTechXP.ts
2. تحديث جميع imports
```

**الملفات المتأثرة:**
- `web/dashboards/src/hooks/useDeveloper.ts` → `useTechXP.ts`
- `web/dashboards/src/components/dashboards/hubs/developer/DeveloperDashboard.tsx`
- `web/dashboards/src/components/dashboards/hubs/platform/PlatformDashboard.tsx`

---

### **Phase 2: إصلاح مجلدات المكونات 🔴**

#### **Task 2.1: إعادة تسمية data/ → bi/**

```bash
# الإجراء:
1. إعادة تسمية المجلد: data/ → bi/
2. إعادة تسمية الملف: DataDashboard.tsx → BIDashboard.tsx
3. تحديث interface: DataDashboardProps → BIDashboardProps
4. تحديث function: DataDashboard → BIDashboard
5. تحديث جميع imports
```

**الملفات المتأثرة:**
- `web/dashboards/src/components/dashboards/hubs/data/` → `bi/`
- `DataDashboard.tsx` → `BIDashboard.tsx`
- `web/dashboards/src/components/dashboards/hubs/index.ts`
- `web/dashboards/src/components/dashboards/pages/DashboardPage.tsx`

#### **Task 2.2: إعادة تسمية developer/ → tech-xp/**

```bash
# الإجراء:
1. إعادة تسمية المجلد: developer/ → tech-xp/
2. إعادة تسمية الملف: DeveloperDashboard.tsx → TechXPDashboard.tsx
3. تحديث interface: DeveloperDashboardProps → TechXPDashboardProps
4. تحديث function: DeveloperDashboard → TechXPDashboard
5. تحديث جميع imports
```

**الملفات المتأثرة:**
- `web/dashboards/src/components/dashboards/hubs/developer/` → `tech-xp/`
- `DeveloperDashboard.tsx` → `TechXPDashboard.tsx`
- `web/dashboards/src/components/dashboards/hubs/index.ts`
- `web/dashboards/src/components/dashboards/pages/DashboardPage.tsx`
- `web/dashboards/src/components/dashboards/hubs/platform/PlatformDashboard.tsx`
- `web/dashboards/src/components/dashboards/Sidebar.tsx`

---

### **Phase 3: إصلاح artifacts/derived/dashboards 🟡**

#### **Task 3.1: إعادة تسمية المجلدات**

```bash
# الإجراء:
mv artifacts/derived/dashboards/dash-sec/ → dash-security/
mv artifacts/derived/dashboards/dash-support-crm/ → dash-support/
mv artifacts/derived/dashboards/dash-mkt/ → dash-marketing/
```

**المجلدات المتأثرة:**
- `dash-sec/` → `dash-security/` (~10 ملفات)
- `dash-support-crm/` → `dash-support/` (~8 ملفات)
- `dash-mkt/` → `dash-marketing/` (~8 ملفات)

#### **Task 3.2: حذف أو إعادة تسمية HUB_DASH_DATA**

```bash
# الإجراء:
1. إعادة تسمية: HUB_DASH_DATA_* → HUB_DASH_BI_*
2. أو دمجها مع dash-bi/HUB_DASH_BI_*
```

**الملفات المتأثرة:**
- `HUB_DASH_DATA_OpenAPI.yaml` → `HUB_DASH_BI_OpenAPI.yaml`
- `HUB_DASH_DATA_README.md` → `HUB_DASH_BI_README.md`
- `HUB_DASH_DATA_RUNTIME_VARS_CATALOG.json` → `HUB_DASH_BI_RUNTIME_VARS_CATALOG.json`
- `HUB_DASH_DATA_SCREENS_CATALOG.csv` → `HUB_DASH_BI_SCREENS_CATALOG.csv`

---

### **Phase 4: تحديث IA_MAP.json 🟡**

#### **Task 4.1: تحديث web/dashboards/src/IA_MAP.json**

```json
// تغيير:
"hub_id": "HUB_DASH_DATA" → "HUB_DASH_BI"
"hub_id": "HUB_DASH_DEVELOPER" → "HUB_DASH_TECH_XP"
```

#### **Task 4.2: تحديث dashboards/DASHBOARDS_IA_MAP.json**

```json
// حذف الازدواجية:
"code_name": "data" → حذف
"code_name_alt": "bi" → "code_name": "bi"

"code_name": "developer" → حذف
"code_name_official": "tech-xp" → "code_name": "tech-xp"
```

---

### **Phase 5: تحديث Master_SCREENS_CATALOG.csv 🟡**

```bash
# الإجراء:
sed -i 's/DASH-MKT/DASH-MARKETING/g' registry/master-ops/Master_SCREENS_CATALOG.csv
```

⚠️ **ملاحظة:** قد يتطلب مراجعة يدوية لبعض الحالات

---

## ✅ **معايير التسمية الموحدة**

### **القواعد الأساسية:**

```
1. المصدر الرسمي: SSOT_INDEX.json
2. الاسم يجب أن يكون: lowercase، كامل (ليس مختصر)
3. استخدام kebab-case للأسماء المركبة: tech-xp (وليس techxp)
4. لا ازدواجية: اسم واحد فقط لكل لوحة
5. الاتساق الكامل عبر:
   - SSOT_INDEX.json
   - Master_SCREENS_CATALOG.csv
   - مجلدات الكود
   - أسماء المكونات
   - أسماء الـ hooks
   - artifacts/derived/
```

### **جدول التطابق الكامل:**

| # | الكود المعتمد | اسم المجلد | اسم المكون | اسم الـ Hook | Surface ID |
|---|---------------|------------|------------|-------------|-----------|
| 1 | admin | admin/ | AdminDashboard | useAdmin | DASH-ADMIN |
| 2 | ops | ops/ | OpsDashboard | useOps | DASH-OPS |
| 3 | finance | finance/ | FinanceDashboard | useFinance | DASH-FIN |
| 4 | support | support/ | SupportDashboard | useSupport | DASH-SUPPORT |
| 5 | marketing | marketing/ | MarketingDashboard | useMarketing | DASH-MARKETING |
| 6 | fleet | fleet/ | FleetDashboard | useFleet | DASH-FLEET |
| 7 | partner | partner/ | PartnerDashboard | usePartner | DASH-PARTNER |
| 8 | **bi** | **bi/** | **BIDashboard** | **useBI** | **DASH-BI** |
| 9 | ssot | ssot/ | SSOTDashboard | useSSOT | DASH-SSOT |
| 10 | security | security/ | SecurityDashboard | useSecurity | DASH-SECURITY |
| 11 | hr | hr/ | HRDashboard | useHR | DASH-HR |
| 12 | **tech-xp** | **tech-xp/** | **TechXPDashboard** | **useTechXP** | **DASH-TECH-XP** |
| 13 | platform | platform/ | PlatformDashboard | usePlatform | DASH-GOV-PLATFORM |
| 14 | observability | observability/ | ObservabilityDashboard | useObservability | DASH-OBSERVABILITY |
| 15 | services | services/ | ServicesDashboard | - | DASH-SERVICES |
| 16 | products | products/ | ProductsDashboard | useProducts | DASH-PRODUCTS |
| 17 | repository | repository/ | RepositoryDashboard | useRepository | DASH-REPOSITORY |

---

## 🔧 **الإصلاحات المطلوبة (Priority Order)**

### **🔴 Priority 1: Critical (يؤثر على العمل)**

1. ✅ **دمج useData.ts في useBI.ts** (حل الازدواجية)
2. ✅ **إعادة تسمية: data/ → bi/**
3. ✅ **إعادة تسمية: DataDashboard → BIDashboard**
4. ✅ **إعادة تسمية: developer/ → tech-xp/**
5. ✅ **إعادة تسمية: DeveloperDashboard → TechXPDashboard**
6. ✅ **إعادة تسمية: useDeveloper.ts → useTechXP.ts**

### **🟡 Priority 2: Important (يؤثر على الاتساق)**

7. ✅ **إعادة تسمية: dash-sec/ → dash-security/**
8. ✅ **إعادة تسمية: dash-support-crm/ → dash-support/**
9. ✅ **إعادة تسمية: dash-mkt/ → dash-marketing/**
10. ✅ **إعادة تسمية: HUB_DASH_DATA_* → HUB_DASH_BI_***

### **🟢 Priority 3: Nice to Have (توثيق)**

11. ✅ **تحديث IA_MAP.json في كلا الموقعين**
12. ✅ **تحديث جميع التعليقات والتوثيق**

---

## 📊 **تقدير الملفات المتأثرة**

| المرحلة | عدد الملفات | الوقت المقدر |
|---------|-------------|---------------|
| Phase 1 (Hooks) | ~5 ملفات | 15 دقيقة |
| Phase 2 (Components) | ~10 ملفات | 30 دقيقة |
| Phase 3 (Artifacts) | ~30 ملف | 20 دقيقة |
| Phase 4 (IA Maps) | 2 ملف | 10 دقائق |
| Phase 5 (Master_SCREENS) | 1 ملف كبير | 15 دقيقة |
| **الإجمالي** | **~48 ملف** | **1.5 ساعة** |

---

## ⚠️ **المخاطر والاحتياطات**

### **المخاطر:**

1. 🔴 **Breaking changes** في imports قد تكسر الـ build
2. 🟡 **Git conflicts** إذا كان هناك branches نشطة
3. 🟡 **Scripts** قد تحتاج تحديث إذا كانت تعتمد على أسماء المجلدات

### **الاحتياطات:**

1. ✅ إنشاء backup قبل كل تغيير
2. ✅ اختبار build بعد كل phase
3. ✅ التحقق من عدم كسر imports
4. ✅ تحديث .gitignore إذا لزم الأمر

---

## 🎯 **معايير النجاح**

### **✅ الأهداف:**

- [ ] صفر ازدواجية في أسماء الـ hooks
- [ ] صفر تضارب في أسماء المجلدات
- [ ] جميع الأسماء تطابق SSOT_INDEX.json
- [ ] جميع artifacts متطابقة في التسمية
- [ ] Build ناجح بدون أخطاء
- [ ] Zero warnings في TypeScript

---

## 📝 **Checklist التنفيذ**

### **Hooks:**
- [ ] دمج useData.ts → useBI.ts
- [ ] حذف useData.ts
- [ ] إعادة تسمية useDeveloper.ts → useTechXP.ts
- [ ] تحديث imports

### **Components:**
- [ ] إعادة تسمية data/ → bi/
- [ ] إعادة تسمية DataDashboard.tsx → BIDashboard.tsx
- [ ] إعادة تسمية developer/ → tech-xp/
- [ ] إعادة تسمية DeveloperDashboard.tsx → TechXPDashboard.tsx
- [ ] تحديث index.ts
- [ ] تحديث DashboardPage.tsx

### **Artifacts:**
- [ ] إعادة تسمية dash-sec/ → dash-security/
- [ ] إعادة تسمية dash-support-crm/ → dash-support/
- [ ] إعادة تسمية dash-mkt/ → dash-marketing/
- [ ] إعادة تسمية/حذف HUB_DASH_DATA_*

### **Configuration:**
- [ ] تحديث web/dashboards/src/IA_MAP.json
- [ ] تحديث dashboards/DASHBOARDS_IA_MAP.json
- [ ] تحديث Sidebar.tsx
- [ ] تحديث page.tsx

### **Testing:**
- [ ] npm run build
- [ ] npm run type-check
- [ ] npm run lint
- [ ] اختبار يدوي للوحات

---

## 🚀 **جاهز للتنفيذ**

**الحالة:** ✅ **خطة موافق عليها - جاهزة للتنفيذ**

**الوقت المقدر الإجمالي:** 1.5 ساعة  
**المخرجات المتوقعة:** صفر تضارب + توحيد كامل

---

**تم إنشاء الخطة بواسطة:** AI Assistant  
**التاريخ:** 2025-12-04  
**الإصدار:** v1.0  
**الحالة:** ⏳ في انتظار التنفيذ

