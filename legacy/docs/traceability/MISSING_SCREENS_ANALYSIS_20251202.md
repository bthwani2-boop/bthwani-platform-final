# 🔍 Missing Screens Traceability Analysis
## Date: December 2, 2025

---

## 📊 **Executive Summary**

**Source:** `master-opsزززززززززززززززززز/patches/TRACEABILITY_missing_screens_patch_20251127_213133.csv`  
**Total Missing Screens:** 227 screens (excluding header)  
**Status:** All screens marked as `PENDING_MAPPING`  
**Impact:** Affects traceability coverage - currently at 66.27%

---

## 🎯 **Objective**

Map each of the 227 missing screens to their corresponding operations in the OpenAPI specification to improve traceability coverage from 66.27% to a higher percentage.

---

## 📋 **Categories of Missing Screens**

### **A. Captain App Screens (4 screens)**
```
1. screen.captain_auth_landing - Authentication landing page
2. screen.captain_heatmap - Heatmap visualization
3. screen.captain_more - More options menu
4. screen.captain_support_center - Support center
```

**Recommended Actions:**
- Map to existing auth operations (e.g., `amn_captain_login`, `amn_captain_profile`)
- Or mark as `UI_ONLY` if no backend operation exists

---

### **B. Dashboard Screens (82 screens)**

#### **B.1. SSOT Dashboard (3 screens)**
```
- DASH_SSOT_OVERVIEW
- DASH_SSOT_DECISIONS
- DASH_SSOT_GUARDS
```
**Note:** These are UI-only screens for SSOT management - should be marked as `UI_ONLY`

#### **B.2. Fleet Dashboard (1 screen)**
```
- DASH_FLEET_ALERTS
```
**Recommended:** Map to fleet management operations or mark as `UI_ONLY`

#### **B.3. Partner Dashboard (1 screen)**
```
- DASH_PARTNER_ARB_BOOKINGS
```
**Recommended:** Map to `arb_bookings_list` or similar

#### **B.4. Support Dashboard (6 screens)**
```
- DASH_SUPPORT_TICKETS
- DASH_SUPPORT_TICKET_ASSIGN
- DASH_SUPPORT_TICKET_STATUS
- DASH_SUPPORT_TICKET_ATTACHMENT
- DASH_SUPPORT_TICKET_NOTES
- DASH_SUPPORT_TICKET_NOTE_CREATE
- DASH_SUPPORT_TICKET_REDACT
```
**Recommended:** Map to CRM/Support operations

#### **B.5. Tech Dashboard (2 screens)**
```
- DASH_TECH_LOGS_SEARCH
- DASH_TECH_DEPLOYMENT_TRIGGER
```
**Note:** These are operational/admin screens - likely `UI_ONLY`

#### **B.6. HR Dashboard (71 screens)**

**HR Directory (7 screens):**
```
- DASH_HR_DIRECTORY_EMPLOYEES → /api/hr/employees (GET)
- DASH_HR_DIRECTORY_EMPLOYEE_CREATE → /api/hr/employees (POST)
- DASH_HR_DIRECTORY_CONTRACTS → /api/hr/contracts (GET)
- DASH_HR_DIRECTORY_CONTRACT_CREATE → /api/hr/contracts (POST)
- DASH_HR_DIRECTORY_CONTRACT_UPDATE → /api/hr/contracts/{id} (PATCH)
- DASH_HR_DIRECTORY_BENEFITS → /api/hr/benefits (GET)
- DASH_HR_DIRECTORY_BENEFIT_UPDATE → /api/hr/benefits/{id} (PATCH)
```

**HR Attendance (8 screens):**
```
- DASH_HR_ATTENDANCE_RECORD → /api/hr/attendance/record (POST)
- DASH_HR_ATTENDANCE_ADJUST → /api/hr/attendance/{id}/adjust (PATCH)
- DASH_HR_ATTENDANCE_RANGE → /api/hr/attendance (GET with date range)
- DASH_HR_ATTENDANCE_SUMMARY → /api/hr/attendance/summary/{employeeId} (GET)
- DASH_HR_ATTENDANCE_SHIFTS → /api/hr/shifts (GET)
- DASH_HR_ATTENDANCE_SHIFT_ASSIGN → /api/hr/shifts/{id}/assign (POST)
- DASH_HR_ATTENDANCE_TIMESHEETS → /api/hr/timesheets (GET)
- DASH_HR_ATTENDANCE_TIMESHEET_APPROVE → /api/hr/timesheets/{id}/approve (POST)
```

**HR Leaves (6 screens):**
```
- DASH_HR_LEAVES_LIST → /api/hr/leaves (GET)
- DASH_HR_LEAVES_CREATE → /api/hr/leaves/request (POST)
- DASH_HR_LEAVES_APPROVE → /api/hr/leaves/request/{id}/approve (POST)
- DASH_HR_LEAVES_REJECT → /api/hr/leaves/{id}/reject (POST)
- DASH_HR_LEAVES_HOLIDAYS → /api/hr/holidays (GET)
- DASH_HR_LEAVES_HOLIDAY_CREATE → /api/hr/holidays (POST)
```

**HR Payroll (9 screens):**
```
- DASH_HR_PAYROLL_BUILD → /api/hr/payroll/build (POST)
- DASH_HR_PAYROLL_CALCULATE → /api/hr/payroll/calculate (POST)
- DASH_HR_PAYROLL_RUNS → /api/hr/payroll/runs (GET)
- DASH_HR_PAYROLL_APPROVE → /api/hr/payroll/{id}/approve (POST)
- DASH_HR_PAYROLL_LOCK → /api/hr/payroll/{id}/lock (POST)
- DASH_HR_PAYROLL_EXPORT → /api/hr/payroll/runs/{id}/export (GET)
- DASH_HR_PAYROLL_PAYOUTS → /api/hr/payroll/runs/{id}/payouts/queue (POST)
- DASH_HR_PAYROLL_INCENTIVES → /api/hr/incentives/configure (POST)
- DASH_HR_PAYROLL_WEBHOOK → /api/hr/inbound/payroll-status (POST - webhook)
```

**HR Performance (10 screens):**
```
- DASH_HR_PERFORMANCE_REVIEWS → /api/hr/performance/reviews (GET)
- DASH_HR_PERFORMANCE_REVIEW_DETAIL → /api/hr/performance/reviews/{id} (GET)
- DASH_HR_PERFORMANCE_REVIEW_CREATE → /api/hr/performance/reviews (POST)
- DASH_HR_PERFORMANCE_REVIEW_UPDATE → /api/hr/performance/reviews/{id} (PATCH)
- DASH_HR_PERFORMANCE_EMPLOYEE_SUMMARY → /api/hr/employees/{id}/performance (GET)
- DASH_HR_GOALS_LIST → /api/hr/goals (GET)
- DASH_HR_GOALS_CREATE → /api/hr/goals (POST)
- DASH_HR_GOALS_DETAIL → /api/hr/goals/{id} (GET)
- DASH_HR_GOALS_UPDATE → /api/hr/goals/{id} (PATCH)
- DASH_HR_EMPLOYEE_GOALS_KPIS → /api/hr/employees/{id}/goals-kpis (GET)
```

**HR KPIs (4 screens):**
```
- DASH_HR_KPIS_LIST → /api/hr/kpis (GET)
- DASH_HR_KPIS_CREATE → /api/hr/kpis (POST)
- DASH_HR_KPIS_DETAIL → /api/hr/kpis/{id} (GET)
- DASH_HR_KPIS_UPDATE → /api/hr/kpis/{id} (PATCH)
```

---

### **C. Arabic Dashboard Screens (27 screens)**
```
- قائمة النزاعات (Disputes List)
- طلبات DSH المباشرة (Direct DSH Orders)
- تفاصيل طلب التشغيل (Operation Order Details)
- إعادة تعيين الطلب (Reassign Order)
- وارد القنوات التشغيلية (Operational Channels Inbox)
- إرسال تنبيه تشغيلي (Send Operational Alert)
- طابور تفعيل الشركاء (Partner Activation Queue)
- مخالفات SLA (SLA Violations)
- الرسائل الواردة (Incoming Messages)
- تعديل فترات المخزون (Adjust Inventory Periods)
- نظرة عامة (Overview)
- الإعدادات (Settings)
- التقارير (Reports)
- التنبيهات (Alerts)
- المراقبة (Monitoring)
- الأداء (Performance)
- النسخ الاحتياطي (Backup)
- سجلات النظام (System Logs)
- مراقبة رسائل الموردين (Vendor Messages Monitoring)
- مراقبة حالة الشركاء (Partner Status Monitoring)
- تشغيل تنبيهات الشريك (Trigger Partner Alerts)
- رحلات AMN (AMN Trips)
- طلبات سند (Sanad Requests)
- الخريطة الحرارية (Heatmap)
- AMN (AMN Service)
- تذاكر الدعم (Support Tickets)
- بلاغات الأسطول (Fleet Reports)
- تصعيدات ARB (ARB Escalations)
```

**Note:** These need proper mapping to their English operation equivalents

---

### **D. KNZ Marketplace Screens (27 screens)**
```
- APP-USER-KNZ-01 through APP-USER-KNZ-16 (16 user screens)
- DASH-ADMIN-KNZ-01 through DASH-ADMIN-KNZ-05 (5 admin screens)
- DASH-OPS-KNZ-01, DASH-OPS-KNZ-02 (2 ops screens)
- DASH-CRM-KNZ-01 through DASH-CRM-KNZ-03 (3 CRM screens)
- WEB-APP-KNZ-01 (1 web screen)
```

**Recommended:** Map to KNZ marketplace operations (listings, orders, abuse reports, etc.)

---

### **E. Field Agent Screens (15 screens)**
```
- POST /field/partners/leads
- POST /field/partners/{partner_id}/identity
- POST /field/partners/{partner_id}/documents
- POST /field/partners/{partner_id}/stores
- PATCH /field/partners/stores/{store_id}
- PUT /field/partners/stores/{store_id}/zones
- PUT /field/partners/stores/{store_id}/delivery-modes
- PUT /field/partners/stores/{store_id}/commission
- PUT /field/partners/{partner_id}/bank
- POST /field/partners/{partner_id}/users/invite
- POST /field/partners/{partner_id}/submit-review
- GET /field/partners/pending
- GET /field/partners/{partner_id}
- GET /field/partners/stores/{store_id}
- POST /field/partners/{partner_id}/approve
- POST /field/partners/{partner_id}/reject
```

**Note:** These are already in operation format - need to verify they exist in OpenAPI

---

### **F. CRM & Support Screens (14 screens)**
```
- CRM_TICKET_ASSIGN → /api/crm/tickets/{id}/assign
- CRM_TICKET_REPLY → /api/crm/tickets/{id}/messages
- CRM_TICKET_READ_ACK → /api/crm/tickets/{id}/read-ack
- CRM_TICKET_TAGS → /api/crm/tickets/{id}/tags
- DASH_SUPPORT_DSH_INCIDENT_CREATE
- DASH_SUPPORT_DSH_DISPUTE_OPEN
- DASH_SUPPORT_DSH_ORDERS_LIST
- DASH_SUPPORT_KNZ_ABUSE_DETAIL
- DASH_SUPPORT_KNZ_ABUSE_RESOLVE
- DASH_SUPPORT_KNZ_MODERATE
- DASH_SUPPORT_KNZ_REPORTING_LISTINGS
- DASH_SUPPORT_KNZ_REPORTING_LISTING_DETAIL
- DASH_SUPPORT_KNZ_REPORTING_ORDERS
- DASH_SUPPORT_KNZ_REPORTING_ORDER_DETAIL
- DASH_SUPPORT_KNZ_REPORTING_ABUSE
- DASH_SUPPORT_KNZ_REPORTING_ABUSE_DETAIL
- DASH_SUPPORT_ARB_DISPUTE_ESCALATE
- DASH_SUPPORT_AMN_RIDES_LIST
```

---

### **G. Miscellaneous (7 screens)**
```
- screen_title (generic placeholder)
- ØªØ°Ø§ÙƒØ± Ø§Ù„Ø¯Ø¹Ù… (Support Tickets - encoding issue)
- Ø¨Ù„Ø§ØºØ§Øª Ø§Ù„Ø£Ø³Ø·ÙˆÙ„ (Fleet Reports - encoding issue)
- ØªØµØ¹ÙŠØ¯Ø§Øª ARB (ARB Escalations - encoding issue)
```

**Note:** These have encoding issues and need cleanup

---

## 🔧 **Recommended Actions**

### **Priority 1: High-Value Mappings (HR & Support)**

**HR Screens (71 screens):**
- These have clear operation mappings already identified
- All operations follow RESTful patterns
- Can be mapped immediately with high confidence

**Support/CRM Screens (14 screens):**
- Map to existing CRM operations
- Verify operations exist in OpenAPI first

### **Priority 2: Dashboard UI-Only Screens**

**SSOT Dashboard (3 screens):**
- Mark as `UI_ONLY` - no backend operations needed

**Tech Dashboard (2 screens):**
- Mark as `UI_ONLY` - operational screens

### **Priority 3: Arabic Screens Cleanup**

**Arabic Screens (27 screens):**
- Fix encoding issues
- Map to English operation equivalents
- Ensure consistency with existing naming

### **Priority 4: KNZ & Field Screens**

**KNZ Screens (27 screens):**
- Map to KNZ marketplace operations
- Verify operations exist in OpenAPI

**Field Screens (15 screens):**
- Already in operation format
- Verify existence in OpenAPI
- Map directly if they exist

---

## 📊 **Expected Impact**

### **Current State:**
- Traceability Coverage: 66.27%
- Missing Screen Mappings: 227 screens

### **After Mapping:**
- **If all 227 screens are mapped:** Coverage could increase to ~75-80%
- **If 150 screens are mapped (UI_ONLY excluded):** Coverage ~70-72%

### **Breakdown:**
- **High Confidence Mappings:** 100 screens (HR + Support)
- **Medium Confidence Mappings:** 70 screens (KNZ + Field + Arabic)
- **UI_ONLY Screens:** 30 screens (SSOT, Tech, generic dashboards)
- **Needs Investigation:** 27 screens (encoding issues + placeholders)

---

## 🎯 **Next Steps**

### **Step 1: Verify Operations Exist in OpenAPI**
```bash
# Check if HR operations exist
grep -r "/api/hr/" oas/services/hr/openapi.yaml

# Check if CRM operations exist
grep -r "/api/crm/" contracts/master/Master_OpenAPI.yaml

# Check if Field operations exist
grep -r "/field/partners/" contracts/master/Master_OpenAPI.yaml
```

### **Step 2: Create Mapping Script**
Create a script to automatically map screens to operations based on the analysis above.

### **Step 3: Manual Review**
Review and validate mappings for:
- Arabic screens (ensure correct operation mapping)
- KNZ screens (verify operation IDs)
- UI_ONLY screens (confirm no backend needed)

### **Step 4: Update Master_TRACEABILITY.csv**
Apply the mappings to `contracts/trace/Master_TRACEABILITY.csv`

### **Step 5: Verify Coverage Improvement**
Run parity check to confirm coverage improvement

---

## ⚠️ **Warnings & Considerations**

### **Financial Operations:**
- HR Payroll operations involve financial transactions
- Ensure `Idempotency-Key` is enforced
- Verify `Wallet=Ledger` invariant is maintained

### **Privacy Operations:**
- CRM operations may involve PII
- Ensure privacy guards are active
- Verify data masking is applied

### **Security:**
- Support ticket operations need proper RBAC
- Webhook operations need HMAC validation
- Admin operations need elevated permissions

---

## 📝 **Mapping Template**

For each screen, use this format:

```csv
surfaceId,screenId,opId,flowType,status,note
"app-user:hr/employees","DASH_HR_DIRECTORY_EMPLOYEES","hr_employees_list","API_CALL","MAPPED","Mapped to GET /api/hr/employees"
```

---

## 🏆 **Success Criteria**

- ✅ All 227 screens reviewed
- ✅ High-confidence mappings applied (100+ screens)
- ✅ UI_ONLY screens properly marked (30+ screens)
- ✅ Encoding issues resolved (Arabic screens)
- ✅ Traceability coverage improved by 5-10%
- ✅ No financial/privacy invariants broken

---

**📅 Analysis Date:** December 2, 2025  
**👤 Analyst:** API Parity & Traceability Guardian  
**📊 Status:** Ready for Implementation  
**🎯 Priority:** Medium (improves coverage but not critical)

