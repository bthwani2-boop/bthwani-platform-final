/**
 * HR Service Configuration
 *
 * Service-specific configuration constants and defaults.
 */

export const HR_CONFIG = {
  // Payroll configuration
  PAYROLL_CYCLE: process.env.VAR_PAYROLL_CYCLE || 'monthly', // monthly, semi_monthly
  PAYROLL_EXPORT_PRIVACY_LEVEL: process.env.VAR_PAYROLL_EXPORT_PRIVACY_LEVEL || 'masked', // masked, full
  INCENTIVE_POOL_PCT: parseFloat(process.env.VAR_INCENTIVE_POOL_PCT || '0.1'), // 10%

  // Attendance configuration
  ATTENDANCE_LATE_THRESHOLD_MINUTES: parseInt(
    process.env.VAR_HR_ATTENDANCE_LATE_THRESHOLD_MINUTES || '15',
    10,
  ),
  ATTENDANCE_WORK_HOURS_PER_DAY: parseInt(
    process.env.VAR_HR_WORK_HOURS_PER_DAY || '8',
    10,
  ),

  // Leave configuration
  ANNUAL_LEAVE_DAYS: parseInt(process.env.VAR_HR_ANNUAL_LEAVE_DAYS || '21', 10),
  SICK_LEAVE_DAYS: parseInt(process.env.VAR_HR_SICK_LEAVE_DAYS || '7', 10),

  // Default currency
  DEFAULT_CURRENCY: process.env.VAR_HR_DEFAULT_CURRENCY || 'YER',
} as const;

export type HrConfig = typeof HR_CONFIG;

