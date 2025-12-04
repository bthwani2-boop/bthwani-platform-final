# قائمة مهام: Mapping لـ228 شاشة TODO_SURFACE

**تاريخ الإنشاء**: 2025-12-02  
**المصدر**: `master-opsززز.../patches/workgroups/TRACEABILITY_patch_group_TODO_SURFACE_20251127_223601.csv`  
**الحالة**: ⚠️ **يحتاج عمل يدوي**

---

## الملخص

**العدد الإجمالي**: 228 شاشة  
**المطلوب**: تحديد `surfaceId` و `opId` حقيقي لكل شاشة  
**الحالة الحالية**: جميعها موسومة بـ`TODO_SURFACE` و `TODO_OP_FOR_*`

---

## أولوية عالية (20-30 شاشة) 🔴

### Captain App Screens (4 شاشات)

| # | screenId | surfaceId المقترح | opId المقترح | ملاحظات |
|---|----------|-------------------|--------------|---------|
| 1 | `screen.captain_auth_landing` | `APP-CAPTAIN` | `auth_landing` أو `UI_ONLY` | Landing page |
| 2 | `screen.captain_heatmap` | `APP-CAPTAIN` | `ops_heatmap_get` | Heatmap view |
| 3 | `screen.captain_more` | `APP-CAPTAIN` | `UI_ONLY` | Menu screen |
| 4 | `screen.captain_support_center` | `APP-CAPTAIN` | `support_ticket_list` | Support |

---

### Dashboard SSOT/Core (5 شاشات)

| # | screenId | surfaceId المقترح | opId المقترح | ملاحظات |
|---|----------|-------------------|--------------|---------|
| 5 | `DASH_SSOT_OVERVIEW` | `DASH-ADMIN` | `ssot_index_get` | SSOT overview |
| 6 | `DASH_SSOT_DECISIONS` | `DASH-ADMIN` | `ssot_decisions_list` | Decisions |
| 7 | `DASH_SSOT_GUARDS` | `DASH-ADMIN` | `ssot_guards_report_get` | Guards |
| 8 | `DASH_SUPPORT_TICKETS` | `DASH-CRM` | `support_ticket_list` | Tickets |
| 9 | `DASH_TECH_LOGS_SEARCH` | `DASH-TECH` | `ops_logs_search` أو مشابه | Logs |

---

### Dashboard Fleet (2 شاشات)

| # | screenId | surfaceId المقترح | opId المقترح | ملاحظات |
|---|----------|-------------------|--------------|---------|
| 10 | `DASH_FLEET_ALERTS` | `DASH-FLEET` | `fleet_alerts_list` أو `UI_ONLY` | Alerts |
| 11 | `DASH_PARTNER_ARB_BOOKINGS` | `DASH-PARTNER` | `arb_partner_bookings_list` | ARB bookings |

---

### شاشات تشغيلية عربية (5 شاشات)

| # | screenId | surfaceId المقترح | opId المقترح | ملاحظات |
|---|----------|-------------------|--------------|---------|
| 12 | `قائمة النزاعات` | `DASH-CRM` أو `DASH-ARB` | `arb_disputes_list` | Disputes |
| 13 | `طلبات DSH المباشرة` | `DASH-OPS` | `dls_orders_list` | DSH orders |
| 14 | `تفاصيل طلب التشغيل` | `DASH-OPS` | `dls_order_get` | Order details |
| 15 | `نظرة عامة` | `DASH-OPS` | `ops_overview_get` أو `UI_ONLY` | Overview |
| 16 | `الإعدادات` | `DASH-ADMIN` | `settings_get` أو `UI_ONLY` | Settings |

---

### Dashboard Tech/Deployment (2 شاشات)

| # | screenId | surfaceId المقترح | opId المقترح | ملاحظات |
|---|----------|-------------------|--------------|---------|
| 17 | `DASH_TECH_DEPLOYMENT_TRIGGER` | `DASH-TECH` | `ops_deployment_trigger` | Deployment |
| 18 | `النسخ الاحتياطي` | `DASH-TECH` | `ops_backup_create` | Backup |

---

## أولوية متوسطة (~50 شاشة) 🟡

### Dashboard HR (17 شاشات)

الشاشات العربية لـHR:
```
DASH_HR_DIRECTORY_EMPLOYEES
DASH_HR_DIRECTORY_CONTRACTS
DASH_HR_ATTENDANCE_RECORD
DASH_HR_LEAVES_LIST
DASH_HR_PAYROLL_RUNS
DASH_HR_PERFORMANCE_REVIEWS
DASH_HR_GOALS_LIST
... إلخ (17 شاشة)
```

**surfaceId**: `DASH-HR`  
**opId**: يجب تحديده بناءً على API paths في `/api/hr/*`

---

### Dashboard Support/CRM (10 شاشات)

```
DASH_SUPPORT_TICKET_ASSIGN
DASH_SUPPORT_TICKET_STATUS
CRM_TICKET_ASSIGN
DASH_SUPPORT_DSH_INCIDENT_CREATE
DASH_SUPPORT_KNZ_ABUSE_DETAIL
... إلخ
```

**surfaceId**: `DASH-CRM` أو `DASH-SUPPORT`  
**opId**: من `/crm/*` أو `/support/*`

---

### Admin App-User Screens (~30 شاشة)

```
admin_app_user_addresses_manage
admin_app_user_amn_places_manage
admin_app_user_notifications_center_manage
... إلخ
```

**surfaceId**: `DASH-ADMIN`  
**opId**: يحتاج تحديد بناءً على السياق

---

## أولوية منخفضة (~150 شاشة) 🟢

### Field Partner Screens (13 شاشات)

API paths تحتاج operation IDs:
```
POST /field/partners/leads
POST /field/partners/{partner_id}/identity
POST /field/partners/{partner_id}/documents
... إلخ
```

**surfaceId**: `APP-FIELD`  
**opId**: يجب إنشاء operations في OpenAPI

---

### API Paths Generic (40+ شاشات)

```
TODO_OP_FOR_/api/hr/employees
TODO_OP_FOR_/api/hr/contracts
TODO_OP_FOR_/crm/support/tickets
TODO_OP_FOR_/knz/admin/abuse/reports
... إلخ
```

**الإجراء**: إنشاء operation IDs مناسبة في OpenAPI

---

### KNZ Generic Screens (20+ شاشات)

```
TODO_OP_FOR_APP-USER-KNZ-01
TODO_OP_FOR_APP-USER-KNZ-02
TODO_OP_FOR_DASH-ADMIN-KNZ-01
... إلخ
```

**الإجراء**: mapping بناءً on KNZ service operations

---

## البروتوكول الموصى به

### للشاشات ذات الأولوية العالية (18 شاشة)

```
1. مراجعة كل شاشة يدويًا
2. تحديد surfaceId الصحيح من:
   - APP-CAPTAIN, APP-USER, APP-PARTNER, APP-FIELD
   - DASH-ADMIN, DASH-OPS, DASH-FLEET, DASH-HR, DASH-CRM
   - PORTAL-PARTNER, WEB-APP, WEBSITE
3. تحديد opId:
   - إذا موجود في OpenAPI → استخدام operation_id الحقيقي
   - إذا UI-only → mark as "UI_ONLY"
   - إذا missing → إضافة في OpenAPI أولاً
4. تحديث Master_TRACEABILITY.csv مباشرة
```

### للشاشات المتبقية (210 شاشة)

```
1. تصنيف في مجموعات (HR, CRM, KNZ, Field, إلخ)
2. إسناد كل مجموعة لعضو فريق
3. توفير قالب Excel/CSV للـmapping
4. مراجعة جماعية بعد الانتهاء
5. دمج في Master_TRACEABILITY.csv دفعة واحدة
```

---

## الأدوات المساعدة

### Script مقترح للـBulk Mapping

```typescript
// pseudo-code
interface ScreenMapping {
  screenId: string;
  surfaceId: string; // REAL surface ID
  opId: string; // REAL operation ID or "UI_ONLY"
  flowType: string;
  status: string; // "MAPPED" | "CONFIRMED"
}

// 1. تحميل القائمة من CSV
const todoScreens = loadCSV('TODO_SURFACE_patch.csv');

// 2. للأولوية العالية: mapping يدوي
const highPriorityMappings: ScreenMapping[] = [
  {
    screenId: 'screen.captain_auth_landing',
    surfaceId: 'APP-CAPTAIN',
    opId: 'UI_ONLY',
    flowType: 'UI_FLOW',
    status: 'MAPPED'
  },
  // ... باقي الـ18
];

// 3. تحديث Master_TRACEABILITY.csv
updateTraceability(highPriorityMappings);
```

---

## الملخص والتوصيات

**الإجمالي**: 228 شاشة  
**الأولوية العالية**: 18 شاشة (captain + dashboard core)  
**الأولوية المتوسطة**: 50 شاشة (HR, CRM, Admin)  
**الأولوية المنخفضة**: 160 شاشة (Field, API paths, generic)

**التوصية**:
1. ابدأ بالـ18 شاشة عالية الأولوية (يدوي)
2. أنشئ template لباقي الفريق
3. وزّع المهام على الفريق حسب الخدمة
4. راجع وادمج بعد الانتهاء

**الوقت المقدر**:
- الأولوية العالية: 2-3 ساعات
- الأولوية المتوسطة: 4-6 ساعات
- الأولوية المنخفضة: 8-12 ساعات (موزعة على الفريق)
- **الإجمالي**: 14-21 ساعة عمل

---

*هذه قائمة مهام - يجب تنفيذها يدويًا أو عبر script بعد تحديد الmappings*

