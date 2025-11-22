/**
 * HR API Client - Placeholder with Service Flags Support
 * 
 * This is a placeholder client that will be replaced by orval-generated client.
 * It includes service flags checking to allow enabling/disabling from admin dashboard.
 * 
 * DO NOT EDIT MANUALLY - will be replaced by orval generation.
 * 
 * Run `pnpm oas:all` to regenerate with real implementation.
 */

import { createPlaceholderClient, ServiceDisabledError, EndpointDisabledError } from './placeholder-client';

// HR Service Operations (extracted from Master_OpenAPI.yaml)
const HR_OPERATIONS = [
  'hr_approve_leave_request',
  'hr_approve_payroll',
  'hr_attendance_adjust',
  'hr_attendance_range_get',
  'hr_benefit_update',
  'hr_benefits_list',
  'hr_calculate_payroll',
  'hr_contract_create',
  'hr_contract_update',
  'hr_contracts_list',
  'hr_create_employee',
  'hr_create_leave_request',
  'hr_employee_create',
  'hr_employee_deactivate',
  'hr_employee_get',
  'hr_employee_update',
  'hr_employees_list',
  'hr_get_attendance_summary',
  'hr_get_employee',
  'hr_holiday_create',
  'hr_holidays_list',
  'hr_incentives_configure',
  'hr_leave_approve',
  'hr_leave_reject',
  'hr_leaves_list',
  'hr_list_employees',
  'hr_lock_payroll',
  'hr_metrics_get',
  'hr_payroll_approve',
  'hr_payroll_build',
  'hr_payroll_export',
  'hr_payroll_lock',
  'hr_payroll_payouts_queue',
  'hr_payroll_runs_list',
  'hr_payroll_status_webhook',
  'hr_record_attendance',
  'hr_shift_assign',
  'hr_shifts_list',
  'hr_timesheet_approve',
  'hr_timesheets_list'
];

/**
 * HR API Client
 * 
 * This client provides access to all HR service endpoints.
 * Service and endpoint flags can be controlled from the admin dashboard.
 * 
 * @example
 * ```typescript
 * import { hrClient } from '@bthwani/api-clients';
 * 
 * // This will check service flags before execution
 * const result = await hrClient.hr_approve_leave_request();
 * ```
 */
export const hrClient = createPlaceholderClient<typeof hrClient>(
  'hr',
  HR_OPERATIONS
);

// Export error types for error handling
export { ServiceDisabledError, EndpointDisabledError };
