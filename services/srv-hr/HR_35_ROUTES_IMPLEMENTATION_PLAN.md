# HR Service - 35 Routes Implementation Plan

**Date:** 2025-01-XX  
**Goal:** Achieve 100% Parity with 35 OK Routes  
**Current Status:** 10 OK Routes, 25 Documented-Only Routes

---

## 📋 Current Status

### ✅ Implemented (10 Routes)
1. POST `/api/hr/employees` - `hr_create_employee`
2. GET `/api/hr/employees` - `hr_list_employees`
3. GET `/api/hr/employees/{id}` - `hr_get_employee`
4. POST `/api/hr/attendance/record` - `hr_record_attendance`
5. GET `/api/hr/attendance/summary/{employeeId}` - `hr_get_attendance_summary`
6. POST `/api/hr/leaves/request` - `hr_create_leave_request`
7. POST `/api/hr/leaves/request/{id}/approve` - `hr_approve_leave_request`
8. POST `/api/hr/payroll/calculate` - `hr_calculate_payroll`
9. POST `/api/hr/payroll/{id}/approve` - `hr_approve_payroll`
10. POST `/api/hr/payroll/{id}/lock` - `hr_lock_payroll`

### 📝 To Implement (25 Routes)

#### Attendance (2 routes)
- POST `/api/hr/attendance/{employee_id}/adjust` - `hr_attendance_adjust`
- GET `/api/hr/attendance` - `hr_attendance_range_get`

#### Benefits (2 routes)
- GET `/api/hr/benefits` - `hr_benefits_list`
- PATCH `/api/hr/benefits/{benefit_id}` - `hr_benefit_update`

#### Contracts (3 routes)
- GET `/api/hr/contracts` - `hr_contracts_list`
- POST `/api/hr/contracts` - `hr_contract_create`
- PATCH `/api/hr/contracts/{contract_id}` - `hr_contract_update`

#### Holidays (2 routes)
- GET `/api/hr/holidays` - `hr_holidays_list`
- POST `/api/hr/holidays` - `hr_holiday_create`

#### Leaves (2 routes)
- GET `/api/hr/leaves` - `hr_leaves_list`
- POST `/api/hr/leaves/{leave_id}/reject` - `hr_leave_reject`

#### Payroll (5 routes)
- POST `/api/hr/payroll/build` - `hr_payroll_build`
- GET `/api/hr/payroll/runs` - `hr_payroll_runs_list`
- POST `/api/hr/payroll/runs/{run_id}/export` - `hr_payroll_export`
- POST `/api/hr/payroll/runs/{run_id}/payouts/queue` - `hr_payroll_payouts_queue`
- POST `/api/hr/inbound/payroll-status` - `hr_payroll_status_webhook` (webhook)

#### Shifts (2 routes)
- GET `/api/hr/shifts` - `hr_shifts_list`
- POST `/api/hr/shifts/{shift_id}/assign` - `hr_shift_assign`

#### Timesheets (2 routes)
- GET `/api/hr/timesheets` - `hr_timesheets_list`
- POST `/api/hr/timesheets/{timesheet_id}/approve` - `hr_timesheet_approve`

#### Other (5 routes)
- GET `/api/hr/metrics` - `hr_metrics_get`
- POST `/api/hr/incentives/configure` - `hr_incentives_configure`

---

## 🎯 Implementation Strategy

### Phase 1: Update OpenAPI Spec
1. Add all 25 missing endpoints to `oas/services/hr/openapi.yaml`
2. Add all required schemas (DTOs, responses)
3. Ensure all operationIds match Master OpenAPI

### Phase 2: Create Entities & Repositories
1. Create missing entities (if needed):
   - BenefitEntity
   - HolidayEntity
   - ShiftEntity
   - TimesheetEntity
   - MetricsEntity (or calculate on-the-fly)
2. Create repositories for new entities

### Phase 3: Create DTOs
1. Create DTOs for all new endpoints
2. Ensure validation matches OpenAPI schemas

### Phase 4: Create Services
1. Create/update services for:
   - AttendanceService (add adjust, range_get)
   - BenefitsService
   - ContractsService
   - HolidaysService
   - LeavesService (add list, reject)
   - PayrollEngine (add build, runs_list, export, payouts_queue, webhook)
   - ShiftsService
   - TimesheetsService
   - MetricsService
   - IncentivesService

### Phase 5: Create Controllers
1. Update existing controllers
2. Create new controllers if needed:
   - HrBenefitsController
   - HrContractsController
   - HrHolidaysController
   - HrShiftsController
   - HrTimesheetsController
   - HrMetricsController
   - HrIncentivesController

### Phase 6: Testing & Verification
1. Verify all 35 routes match OpenAPI spec
2. Test all endpoints
3. Update parity report

---

## 📝 Notes

- All endpoints must use `/api/hr/...` prefix
- All endpoints must have correct operationIds
- All endpoints must have proper guards (RBAC, Idempotency, etc.)
- All endpoints must return proper response types
- All DTOs must match OpenAPI schemas exactly

---

**Status:** Planning Complete - Ready for Implementation

