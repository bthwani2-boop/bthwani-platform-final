# HR Dashboard / لوحة الموارد البشرية

## Description / الوصف

Human Resources Management System (HRMS) providing comprehensive employee management, attendance tracking, leave management, payroll processing, and performance monitoring. Full integration with all platform services.

نظام إدارة الموارد البشرية (HRMS) يوفر إدارة شاملة للموظفين، تتبع الحضور، إدارة الإجازات، معالجة الرواتب، ومراقبة الأداء. تكامل كامل مع جميع خدمات المنصة.

## Files / الملفات

- `HUB_DASH_HR_OpenAPI.yaml` - API specifications (46 operations: 32 core + 5 goals + 4 KPIs + 5 performance, 100% parity)
- `HUB_DASH_HR_SCREENS_CATALOG.csv` - Screen definitions (46 screens: comprehensive coverage with goals and KPIs)
- `HUB_DASH_HR_TRACEABILITY.csv` - Traceability matrix (46 traces: complete linking)
- `HUB_DASH_HR_RUNTIME_VARS_CATALOG.json` - Runtime variables (29 variables)

## Services / الخدمات

**All Services / جميع الخدمات:**
- **HR** (Human Resources) - جميع عمليات الموارد البشرية
- Integration with **WLT** (Wallet & Ledger) for payroll payouts
- Integration with **FIN** (Finance) for financial reporting

## Tags / العلامات

DASH-HR

## Screen Coverage / تغطية الشاشات

### Directory & Grades / الدليل والدرجات (8 شاشات)
- **DASH_HR_DIRECTORY_EMPLOYEES** - دليل الموظفين
- **DASH_HR_DIRECTORY_EMPLOYEE_CREATE** - إنشاء موظف
- **DASH_HR_DIRECTORY_EMPLOYEE_DETAIL** - صفحة شاملة لكل موظف (تفاصيل + أداء + حضور + رواتب + تقييمات)
- **DASH_HR_DIRECTORY_CONTRACTS** - عقود التوظيف
- **DASH_HR_DIRECTORY_CONTRACT_CREATE** - إنشاء عقد
- **DASH_HR_DIRECTORY_CONTRACT_UPDATE** - تحديث عقد
- **DASH_HR_DIRECTORY_BENEFITS** - المزايا
- **DASH_HR_DIRECTORY_BENEFIT_UPDATE** - تحديث ميزة

### Attendance / الحضور (7 شاشات)
- **DASH_HR_ATTENDANCE_RECORD** - تسجيل حضور
- **DASH_HR_ATTENDANCE_ADJUST** - تعديل حضور
- **DASH_HR_ATTENDANCE_RANGE** - ملخص الحضور
- **DASH_HR_ATTENDANCE_SUMMARY** - ملخص حضور موظف
- **DASH_HR_ATTENDANCE_SHIFTS** - الورديات
- **DASH_HR_ATTENDANCE_SHIFT_ASSIGN** - تعيين وردية
- **DASH_HR_ATTENDANCE_TIMESHEETS** - سجلات الوقت
- **DASH_HR_ATTENDANCE_TIMESHEET_APPROVE** - اعتماد سجل وقت

### Leaves / الإجازات (6 شاشات)
- **DASH_HR_LEAVES_LIST** - طلبات الإجازة
- **DASH_HR_LEAVES_CREATE** - إنشاء طلب إجازة
- **DASH_HR_LEAVES_APPROVE** - اعتماد إجازة
- **DASH_HR_LEAVES_REJECT** - رفض إجازة
- **DASH_HR_LEAVES_HOLIDAYS** - العطل الرسمية
- **DASH_HR_LEAVES_HOLIDAY_CREATE** - إنشاء عطلة

### Payroll & Incentives / الرواتب والحوافز (9 شاشات)
- **DASH_HR_PAYROLL_BUILD** - بناء راتب
- **DASH_HR_PAYROLL_CALCULATE** - حساب راتب
- **DASH_HR_PAYROLL_RUNS** - عمليات الراتب
- **DASH_HR_PAYROLL_APPROVE** - اعتماد راتب
- **DASH_HR_PAYROLL_LOCK** - قفل راتب
- **DASH_HR_PAYROLL_EXPORT** - تصدير راتب
- **DASH_HR_PAYROLL_PAYOUTS** - دفعات الراتب
- **DASH_HR_PAYROLL_INCENTIVES** - الحوافز
- **DASH_HR_PAYROLL_WEBHOOK** - webhook حالة الراتب

### Goals Management / إدارة الأهداف (4 شاشات)
- **DASH_HR_GOALS_LIST** - أهداف الموظفين (قائمة الأهداف مع التقدم)
- **DASH_HR_GOALS_CREATE** - إنشاء هدف
- **DASH_HR_GOALS_DETAIL** - تفاصيل الهدف مع التقدم والتعليقات
- **DASH_HR_GOALS_UPDATE** - تحديث هدف

### KPIs Management / إدارة مؤشرات الأداء (4 شاشات)
- **DASH_HR_KPIS_LIST** - مؤشرات الأداء الفردية (قائمة المؤشرات)
- **DASH_HR_KPIS_CREATE** - إنشاء مؤشر أداء
- **DASH_HR_KPIS_DETAIL** - تفاصيل مؤشر الأداء مع النتائج
- **DASH_HR_KPIS_UPDATE** - تحديث مؤشر أداء

### Performance & Discipline / الأداء والانضباط (8 شاشات)
- **DASH_HR_DIRECTORY_EMPLOYEE_DETAIL** - صفحة شاملة لكل موظف (تفاصيل + أداء + حضور + رواتب + تقييمات + أهداف + مؤشرات)
- **DASH_HR_PERFORMANCE_REVIEWS** - قائمة تقييمات الأداء
- **DASH_HR_PERFORMANCE_REVIEW_DETAIL** - تفاصيل تقييم أداء
- **DASH_HR_PERFORMANCE_REVIEW_CREATE** - إنشاء تقييم أداء
- **DASH_HR_PERFORMANCE_REVIEW_UPDATE** - تحديث تقييم أداء
- **DASH_HR_PERFORMANCE_EMPLOYEE_SUMMARY** - ملخص أداء موظف مع التقييمات
- **DASH_HR_EMPLOYEE_GOALS_KPIS** - ملخص شامل لأهداف ومؤشرات أداء الموظف

### Metrics / المؤشرات (1 شاشة)
- **DASH_HR_METRICS** - مؤشرات الأداء

## Operations / العمليات

### Employees (3 operations)
1. **hr_list_employees** - GET /api/hr/employees
2. **hr_create_employee** - POST /api/hr/employees
3. **hr_get_employee** - GET /api/hr/employees/{id}

### Attendance (4 operations)
4. **hr_record_attendance** - POST /api/hr/attendance/record
5. **hr_attendance_adjust** - POST /api/hr/attendance/{employee_id}/adjust
6. **hr_attendance_range_get** - GET /api/hr/attendance
7. **hr_get_attendance_summary** - GET /api/hr/attendance/summary/{employeeId}

### Leaves (4 operations)
8. **hr_leaves_list** - GET /api/hr/leaves
9. **hr_create_leave_request** - POST /api/hr/leaves/request
10. **hr_approve_leave_request** - POST /api/hr/leaves/request/{id}/approve
11. **hr_leave_reject** - POST /api/hr/leaves/{leave_id}/reject

### Payroll (8 operations)
12. **hr_payroll_build** - POST /api/hr/payroll/build
13. **hr_calculate_payroll** - POST /api/hr/payroll/calculate
14. **hr_payroll_runs_list** - GET /api/hr/payroll/runs
15. **hr_approve_payroll** - POST /api/hr/payroll/{id}/approve
16. **hr_lock_payroll** - POST /api/hr/payroll/{id}/lock
17. **hr_payroll_export** - POST /api/hr/payroll/runs/{run_id}/export
18. **hr_payroll_payouts_queue** - POST /api/hr/payroll/runs/{run_id}/payouts/queue
19. **hr_payroll_status_webhook** - POST /api/hr/inbound/payroll-status

### Benefits (2 operations)
20. **hr_benefits_list** - GET /api/hr/benefits
21. **hr_benefit_update** - PATCH /api/hr/benefits/{benefit_id}

### Contracts (3 operations)
22. **hr_contracts_list** - GET /api/hr/contracts
23. **hr_contract_create** - POST /api/hr/contracts
24. **hr_contract_update** - PATCH /api/hr/contracts/{contract_id}

### Holidays (2 operations)
25. **hr_holidays_list** - GET /api/hr/holidays
26. **hr_holiday_create** - POST /api/hr/holidays

### Shifts (2 operations)
27. **hr_shifts_list** - GET /api/hr/shifts
28. **hr_shift_assign** - POST /api/hr/shifts/{shift_id}/assign

### Timesheets (2 operations)
29. **hr_timesheets_list** - GET /api/hr/timesheets
30. **hr_timesheet_approve** - POST /api/hr/timesheets/{timesheet_id}/approve

### Other (2 operations)
31. **hr_metrics_get** - GET /api/hr/metrics
32. **hr_incentives_configure** - POST /api/hr/incentives/configure

### Goals Management (5 operations)
33. **hr_goals_list** - GET /api/hr/goals
34. **hr_goal_create** - POST /api/hr/goals
35. **hr_goal_get** - GET /api/hr/goals/{goal_id}
36. **hr_goal_update** - PATCH /api/hr/goals/{goal_id}
37. **hr_employee_goals_kpis_summary** - GET /api/hr/employees/{id}/goals-kpis

### KPIs Management (4 operations)
38. **hr_employee_kpis_list** - GET /api/hr/kpis
39. **hr_employee_kpi_create** - POST /api/hr/kpis
40. **hr_employee_kpi_get** - GET /api/hr/kpis/{kpi_id}
41. **hr_employee_kpi_update** - PATCH /api/hr/kpis/{kpi_id}

### Performance Reviews (5 operations)
42. **hr_performance_reviews_list** - GET /api/hr/performance/reviews
43. **hr_performance_review_get** - GET /api/hr/performance/reviews/{review_id}
44. **hr_performance_review_create** - POST /api/hr/performance/reviews
45. **hr_performance_review_update** - PATCH /api/hr/performance/reviews/{review_id}
46. **hr_employee_performance_summary** - GET /api/hr/employees/{id}/performance

**Note:** Additional operations (14 total) are beyond the 32 core operations (100% parity). They provide comprehensive goals, KPIs, and performance management capabilities.

## Guards & Policies / الحراس والسياسات

- **G-PRIVACY-EXPORT**: Privacy masking required for all employee data exports
- **G-STEPUP-GUARD**: Step-Up authentication required for payroll approval and lock operations
- **G-WEBHOOK-HMAC≤300s**: HMAC verification and anti-replay window for payroll status webhooks
- **G-IDEMPOTENCY**: Idempotency keys required for all POST/PATCH operations
- **G-AUDIT-IMMUTABLE**: Immutable audit trail for all attendance adjustments and payroll operations
- **G-RBAC**: Role-based access control (admin, hr_manager, hr_payroll_manager)

## RBAC Roles / أدوار التحكم في الوصول

- **admin**: Full access to all HR operations
- **hr_manager**: Employee and attendance management
- **hr_payroll_manager**: Payroll approval and lock operations (requires Step-Up)
- **system**: System operations (webhooks)

## Runtime Variables / متغيرات Runtime

29 runtime variables covering:
- Attendance configuration (biometric, manual, adjustments)
- Leave management (auto-approve, max days)
- Payroll processing (auto-calculate, approval, lock, export masking)
- Contract and benefits management
- Shifts and timesheets
- **Goals management** (auto-assign, max active goals, reminders)
- **KPIs management** (auto-calculation, default period, performance thresholds)
- **Performance reviews** (review cycle, weights for goals/KPIs/reviews)
- Metrics refresh and data retention

See `HUB_DASH_HR_RUNTIME_VARS_CATALOG.json` for complete list.

## Integration Points / نقاط التكامل

- **WLT**: Payroll payouts integration
- **FIN**: Financial reporting and reconciliation
- **Assets**: Asset assignments to employees

## Performance & Discipline / الأداء والانضباط

### صفحة شاملة لكل موظف / Comprehensive Employee Profile
**DASH_HR_DIRECTORY_EMPLOYEE_DETAIL** - صفحة تفاصيل الموظف الشاملة تحتوي على:
- **تفاصيل الموظف الأساسية** (Employee Details)
- **الأداء والتقييمات** (Performance & Reviews) - جميع تقييمات المشرف
- **الأهداف الشخصية** (Personal Goals) - أهداف الموظف مع التقدم
- **مؤشرات الأداء** (KPIs) - مؤشرات الأداء الفردية والنتائج
- **الحضور** (Attendance) - ملخص الحضور والغياب
- **الرواتب** (Payroll) - تاريخ الرواتب
- **الجدول الزمني** (Timeline) - جميع الأحداث والأنشطة

### إدارة الأهداف / Goals Management
- **قائمة الأهداف** - عرض جميع أهداف الموظفين مع التقدم
- **إنشاء هدف** - إنشاء هدف جديد لموظف محدد
- **تفاصيل الهدف** - عرض التقدم والتعليقات والتحديثات
- **تحديث هدف** - تحديث التقدم وحالة الهدف

### إدارة مؤشرات الأداء / KPIs Management
- **قائمة المؤشرات** - عرض مؤشرات الأداء الفردية
- **إنشاء مؤشر** - إنشاء مؤشر أداء جديد
- **تفاصيل المؤشر** - عرض النتائج والرسوم البيانية
- **تحديث المؤشر** - تحديث القيم الفعلية والنتائج

### تقييمات المشرف / Manager Evaluations
- **قائمة التقييمات** - عرض جميع تقييمات الأداء
- **إنشاء تقييم** - تقييم أداء موظف من قبل المشرف
- **تحديث تقييم** - تحديث تقييم موجود
- **ملخص الأداء** - عرض ملخص شامل لأداء الموظف مع الاتجاهات

### ملخص الأهداف ومؤشرات الأداء / Goals & KPIs Summary
- **لوحة شاملة** - عرض شامل لجميع الأهداف والمؤشرات
- **النتيجة الإجمالية** - حساب الأداء المرجح من الأهداف والمؤشرات
- **التقارير والتحليلات** - رسوم بيانية وإحصائيات

## Parity Status / حالة التطابق

✅ **100% Parity** - All 32 core routes implemented and documented
- ✅ **OK Routes:** 32 (Core HR operations)
- ✅ **Implemented-Only:** 0
- ✅ **Documented-Only:** 0
- ✅ **Mismatch Routes:** 0
- ✅ **Parity Score:** 1.0000 (100%)

**Additional Operations:** 14 operations (Goals: 5, KPIs: 4, Performance: 5) for comprehensive performance management

## Status / الحالة

✅ **READY** - All HR operations fully implemented and tested
✅ **READY** - 100% API parity achieved
✅ **READY** - Complete traceability and screen coverage
