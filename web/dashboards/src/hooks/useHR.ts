/**
 * HR Dashboard Hooks
 * Hooks for DASH-HR: employees, contracts, payroll, attendance, leaves, holidays
 */

import { useState, useEffect, useCallback } from 'react';
import { apiGet, apiPost, apiPatch } from '@/lib/api-client';

// ========================================
// Types & Interfaces
// ========================================

export interface HRMetrics {
  total_employees: number;
  active_employees: number;
  on_leave: number;
  attendance_rate: number;
  pending_leaves: number;
  pending_timesheets: number;
  payroll_pending: number;
}

export interface HRStats {
  totalEmployees: number;
  presentToday: number;
  onLeave: number;
  attendanceRate: number;
}

export interface IncentiveProgram {
  id: string;
  name: string;
  description: string;
  type: 'performance' | 'attendance' | 'sales' | 'other';
  status: 'active' | 'inactive' | 'draft';
  created_at: string;
}

export interface Employee {
  id: string;
  employee_id: string;
  name: string;
  email: string;
  phone?: string;
  department?: string;
  position?: string;
  grade?: string;
  status: 'active' | 'inactive' | 'on_leave' | 'terminated';
  hire_date: string;
  contract_id?: string;
  created_at: string;
  updated_at: string;
}

export interface EmployeeList {
  employees: Employee[];
  next_cursor?: string;
  prev_cursor?: string;
  total?: number;
}

export interface Contract {
  id: string;
  employee_id: string;
  employee_name?: string;
  type: 'full_time' | 'part_time' | 'contractor' | 'intern';
  start_date: string;
  end_date?: string;
  salary?: {
    amount: string;
    currency: string;
    period: 'monthly' | 'weekly' | 'daily' | 'hourly';
  };
  status: 'active' | 'expired' | 'terminated';
  created_at: string;
  updated_at: string;
}

export interface ContractList {
  contracts: Contract[];
  next_cursor?: string;
  prev_cursor?: string;
  total?: number;
}

export interface PayrollRun {
  id: string;
  run_id: string;
  period: string;
  status: 'draft' | 'locked' | 'approved' | 'paid';
  total_amount: {
    amount: string;
    currency: string;
  };
  employee_count: number;
  created_at: string;
  updated_at: string;
  approved_at?: string;
  locked_at?: string;
}

export interface PayrollRunList {
  runs: PayrollRun[];
  next_cursor?: string;
  prev_cursor?: string;
  total?: number;
}

export interface Timesheet {
  id: string;
  employee_id: string;
  employee_name?: string;
  period_start: string;
  period_end: string;
  total_hours: number;
  status: 'draft' | 'submitted' | 'approved' | 'rejected';
  entries: Array<{
    date: string;
    hours: number;
    type: 'regular' | 'overtime' | 'holiday' | 'sick' | 'vacation';
  }>;
  created_at: string;
  updated_at: string;
  approved_at?: string;
}

export interface TimesheetList {
  timesheets: Timesheet[];
  next_cursor?: string;
  prev_cursor?: string;
  total?: number;
}

export interface Leave {
  id: string;
  employee_id: string;
  employee_name?: string;
  type: 'vacation' | 'sick' | 'personal' | 'maternity' | 'paternity' | 'unpaid';
  start_date: string;
  end_date: string;
  days: number;
  status: 'pending' | 'approved' | 'rejected' | 'cancelled';
  reason?: string;
  created_at: string;
  updated_at: string;
  approved_at?: string;
  approved_by?: string;
}

export interface LeaveList {
  leaves: Leave[];
  next_cursor?: string;
  prev_cursor?: string;
  total?: number;
}

export interface Holiday {
  id: string;
  name: string;
  date: string;
  type: 'national' | 'religious' | 'company';
  recurring: boolean;
  created_at: string;
  updated_at: string;
}

export interface HolidayList {
  holidays: Holiday[];
  next_cursor?: string;
  prev_cursor?: string;
  total?: number;
}

export interface Attendance {
  id: string;
  employee_id: string;
  employee_name?: string;
  date: string;
  check_in?: string;
  check_out?: string;
  total_hours?: number;
  status: 'present' | 'absent' | 'late' | 'early_leave' | 'half_day';
  created_at: string;
  updated_at: string;
}

export interface AttendanceList {
  attendance: Attendance[];
  next_cursor?: string;
  prev_cursor?: string;
  total?: number;
}

// ========================================
// Hooks
// ========================================

/**
 * Hook to get HR metrics
 */
export function useHRMetrics() {
  const [metrics, setMetrics] = useState<HRMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    async function fetchMetrics() {
      try {
        setLoading(true);
        setError(null);
        const response = await apiGet<HRMetrics>('/api/hr/metrics');
        setMetrics(response);
      } catch (err) {
        console.error('Failed to fetch HR metrics:', err);
        setError(err instanceof Error ? err : new Error('Unknown error'));
        setMetrics({
          total_employees: 0,
          active_employees: 0,
          on_leave: 0,
          attendance_rate: 0,
          pending_leaves: 0,
          pending_timesheets: 0,
          payroll_pending: 0,
        });
      } finally {
        setLoading(false);
      }
    }

    fetchMetrics();
  }, []);

  return { metrics, loading, error };
}

/**
 * Hook to manage employees
 */
export function useEmployees() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchEmployees = useCallback(async (filters?: {
    cursor?: string;
    limit?: number;
    status?: string;
    department?: string;
    search?: string;
  }) => {
    try {
      setLoading(true);
      setError(null);
      const params = new URLSearchParams();
      if (filters?.cursor) params.append('cursor', filters.cursor);
      if (filters?.limit) params.append('limit', filters.limit.toString());
      if (filters?.status) params.append('status', filters.status);
      if (filters?.department) params.append('department', filters.department);
      if (filters?.search) params.append('search', filters.search);
      
      const url = `/api/hr/employees${params.toString() ? `?${params.toString()}` : ''}`;
      const response = await apiGet<EmployeeList>(url);
      setEmployees(response.employees);
      return response;
    } catch (err) {
      console.error('Failed to fetch employees:', err);
      setError(err instanceof Error ? err : new Error('Unknown error'));
      setEmployees([]);
      return { employees: [] };
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEmployees();
  }, [fetchEmployees]);

  const getEmployee = useCallback(async (employeeId: string) => {
    try {
      setError(null);
      const response = await apiGet<Employee>(`/api/hr/employees/${employeeId}`);
      return response;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error');
      setError(error);
      throw error;
    }
  }, []);

  const createEmployee = useCallback(async (data: {
    employee_id: string;
    name: string;
    email: string;
    phone?: string;
    department?: string;
    position?: string;
    hire_date: string;
  }) => {
    try {
      setError(null);
      const response = await apiPost<Employee>('/api/hr/employees', data);
      setEmployees((prev) => [response, ...prev]);
      return response;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error');
      setError(error);
      throw error;
    }
  }, []);

  const updateEmployee = useCallback(async (employeeId: string, data: {
    name?: string;
    email?: string;
    phone?: string;
    department?: string;
    position?: string;
    status?: string;
  }) => {
    try {
      setError(null);
      const response = await apiPatch<Employee>(`/api/hr/employees/${employeeId}`, data);
      setEmployees((prev) => prev.map((e) => (e.id === employeeId ? response : e)));
      return response;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error');
      setError(error);
      throw error;
    }
  }, []);

  const deactivateEmployee = useCallback(async (employeeId: string) => {
    try {
      setError(null);
      const response = await apiPost<Employee>(`/api/hr/employees/${employeeId}/deactivate`, {});
      setEmployees((prev) => prev.map((e) => (e.id === employeeId ? response : e)));
      return response;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error');
      setError(error);
      throw error;
    }
  }, []);

  return {
    employees,
    loading,
    error,
    fetchEmployees,
    getEmployee,
    createEmployee,
    updateEmployee,
    deactivateEmployee,
  };
}

/**
 * Hook to manage contracts
 */
export function useContracts() {
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchContracts = useCallback(async (filters?: {
    cursor?: string;
    limit?: number;
    status?: string;
    employee_id?: string;
  }) => {
    try {
      setLoading(true);
      setError(null);
      const params = new URLSearchParams();
      if (filters?.cursor) params.append('cursor', filters.cursor);
      if (filters?.limit) params.append('limit', filters.limit.toString());
      if (filters?.status) params.append('status', filters.status);
      if (filters?.employee_id) params.append('employee_id', filters.employee_id);
      
      const url = `/api/hr/contracts${params.toString() ? `?${params.toString()}` : ''}`;
      const response = await apiGet<ContractList>(url);
      setContracts(response.contracts);
      return response;
    } catch (err) {
      console.error('Failed to fetch contracts:', err);
      setError(err instanceof Error ? err : new Error('Unknown error'));
      setContracts([]);
      return { contracts: [] };
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchContracts();
  }, [fetchContracts]);

  const getContract = useCallback(async (contractId: string) => {
    try {
      setError(null);
      const response = await apiGet<Contract>(`/api/hr/contracts/${contractId}`);
      return response;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error');
      setError(error);
      throw error;
    }
  }, []);

  const createContract = useCallback(async (data: {
    employee_id: string;
    type: string;
    start_date: string;
    end_date?: string;
    salary?: {
      amount: string;
      currency: string;
      period: string;
    };
  }) => {
    try {
      setError(null);
      const response = await apiPost<Contract>('/api/hr/contracts', data);
      setContracts((prev) => [response, ...prev]);
      return response;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error');
      setError(error);
      throw error;
    }
  }, []);

  const updateContract = useCallback(async (contractId: string, data: {
    end_date?: string;
    salary?: {
      amount: string;
      currency: string;
      period: string;
    };
    status?: string;
  }) => {
    try {
      setError(null);
      const response = await apiPatch<Contract>(`/api/hr/contracts/${contractId}`, data);
      setContracts((prev) => prev.map((c) => (c.id === contractId ? response : c)));
      return response;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error');
      setError(error);
      throw error;
    }
  }, []);

  return {
    contracts,
    loading,
    error,
    fetchContracts,
    getContract,
    createContract,
    updateContract,
  };
}

/**
 * Hook to manage payroll
 */
export function usePayroll() {
  const [runs, setRuns] = useState<PayrollRun[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchRuns = useCallback(async (filters?: {
    cursor?: string;
    limit?: number;
    status?: string;
    period?: string;
  }) => {
    try {
      setLoading(true);
      setError(null);
      const params = new URLSearchParams();
      if (filters?.cursor) params.append('cursor', filters.cursor);
      if (filters?.limit) params.append('limit', filters.limit.toString());
      if (filters?.status) params.append('status', filters.status);
      if (filters?.period) params.append('period', filters.period);
      
      const url = `/api/hr/payroll/runs${params.toString() ? `?${params.toString()}` : ''}`;
      const response = await apiGet<PayrollRunList>(url);
      setRuns(response.runs);
      return response;
    } catch (err) {
      console.error('Failed to fetch payroll runs:', err);
      setError(err instanceof Error ? err : new Error('Unknown error'));
      setRuns([]);
      return { runs: [] };
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRuns();
  }, [fetchRuns]);

  const buildPayroll = useCallback(async (data: {
    period: string;
    employee_ids?: string[];
  }) => {
    try {
      setError(null);
      const response = await apiPost<PayrollRun>('/api/hr/payroll/build', data);
      setRuns((prev) => [response, ...prev]);
      return response;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error');
      setError(error);
      throw error;
    }
  }, []);

  const approvePayroll = useCallback(async (runId: string) => {
    try {
      setError(null);
      const response = await apiPost<PayrollRun>(`/api/hr/payroll/runs/${runId}/approve`, {});
      setRuns((prev) => prev.map((r) => (r.id === runId ? response : r)));
      return response;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error');
      setError(error);
      throw error;
    }
  }, []);

  const lockPayroll = useCallback(async (runId: string) => {
    try {
      setError(null);
      const response = await apiPost<PayrollRun>(`/api/hr/payroll/runs/${runId}/lock`, {});
      setRuns((prev) => prev.map((r) => (r.id === runId ? response : r)));
      return response;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error');
      setError(error);
      throw error;
    }
  }, []);

  const queuePayouts = useCallback(async (runId: string) => {
    try {
      setError(null);
      const response = await apiPost<PayrollRun>(`/api/hr/payroll/runs/${runId}/payouts/queue`, {});
      setRuns((prev) => prev.map((r) => (r.id === runId ? response : r)));
      return response;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error');
      setError(error);
      throw error;
    }
  }, []);

  return {
    runs,
    loading,
    error,
    fetchRuns,
    buildPayroll,
    approvePayroll,
    lockPayroll,
    queuePayouts,
  };
}

/**
 * Hook to manage timesheets
 */
export function useTimesheets() {
  const [timesheets, setTimesheets] = useState<Timesheet[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchTimesheets = useCallback(async (filters?: {
    cursor?: string;
    limit?: number;
    status?: string;
    employee_id?: string;
    period_start?: string;
    period_end?: string;
  }) => {
    try {
      setLoading(true);
      setError(null);
      const params = new URLSearchParams();
      if (filters?.cursor) params.append('cursor', filters.cursor);
      if (filters?.limit) params.append('limit', filters.limit.toString());
      if (filters?.status) params.append('status', filters.status);
      if (filters?.employee_id) params.append('employee_id', filters.employee_id);
      if (filters?.period_start) params.append('period_start', filters.period_start);
      if (filters?.period_end) params.append('period_end', filters.period_end);
      
      const url = `/api/hr/timesheets${params.toString() ? `?${params.toString()}` : ''}`;
      const response = await apiGet<TimesheetList>(url);
      setTimesheets(response.timesheets);
      return response;
    } catch (err) {
      console.error('Failed to fetch timesheets:', err);
      setError(err instanceof Error ? err : new Error('Unknown error'));
      setTimesheets([]);
      return { timesheets: [] };
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTimesheets();
  }, [fetchTimesheets]);

  const approveTimesheet = useCallback(async (timesheetId: string) => {
    try {
      setError(null);
      const response = await apiPost<Timesheet>(`/api/hr/timesheets/${timesheetId}/approve`, {});
      setTimesheets((prev) => prev.map((t) => (t.id === timesheetId ? response : t)));
      return response;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error');
      setError(error);
      throw error;
    }
  }, []);

  return {
    timesheets,
    loading,
    error,
    fetchTimesheets,
    approveTimesheet,
  };
}

/**
 * Hook to manage leaves
 */
export function useLeaves() {
  const [leaves, setLeaves] = useState<Leave[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchLeaves = useCallback(async (filters?: {
    cursor?: string;
    limit?: number;
    status?: string;
    employee_id?: string;
    type?: string;
  }) => {
    try {
      setLoading(true);
      setError(null);
      const params = new URLSearchParams();
      if (filters?.cursor) params.append('cursor', filters.cursor);
      if (filters?.limit) params.append('limit', filters.limit.toString());
      if (filters?.status) params.append('status', filters.status);
      if (filters?.employee_id) params.append('employee_id', filters.employee_id);
      if (filters?.type) params.append('type', filters.type);
      
      const url = `/api/hr/leaves${params.toString() ? `?${params.toString()}` : ''}`;
      const response = await apiGet<LeaveList>(url);
      setLeaves(response.leaves);
      return response;
    } catch (err) {
      console.error('Failed to fetch leaves:', err);
      setError(err instanceof Error ? err : new Error('Unknown error'));
      setLeaves([]);
      return { leaves: [] };
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLeaves();
  }, [fetchLeaves]);

  const approveLeave = useCallback(async (leaveId: string) => {
    try {
      setError(null);
      const response = await apiPost<Leave>(`/api/hr/leaves/${leaveId}/approve`, {});
      setLeaves((prev) => prev.map((l) => (l.id === leaveId ? response : l)));
      return response;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error');
      setError(error);
      throw error;
    }
  }, []);

  const rejectLeave = useCallback(async (leaveId: string) => {
    try {
      setError(null);
      const response = await apiPost<Leave>(`/api/hr/leaves/${leaveId}/reject`, {});
      setLeaves((prev) => prev.map((l) => (l.id === leaveId ? response : l)));
      return response;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error');
      setError(error);
      throw error;
    }
  }, []);

  return {
    leaves,
    loading,
    error,
    fetchLeaves,
    approveLeave,
    rejectLeave,
  };
}

/**
 * Hook to manage holidays
 */
export function useHolidays() {
  const [holidays, setHolidays] = useState<Holiday[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchHolidays = useCallback(async (filters?: {
    cursor?: string;
    limit?: number;
    type?: string;
    year?: number;
  }) => {
    try {
      setLoading(true);
      setError(null);
      const params = new URLSearchParams();
      if (filters?.cursor) params.append('cursor', filters.cursor);
      if (filters?.limit) params.append('limit', filters.limit.toString());
      if (filters?.type) params.append('type', filters.type);
      if (filters?.year) params.append('year', filters.year.toString());
      
      const url = `/api/hr/holidays${params.toString() ? `?${params.toString()}` : ''}`;
      const response = await apiGet<HolidayList>(url);
      setHolidays(response.holidays);
      return response;
    } catch (err) {
      console.error('Failed to fetch holidays:', err);
      setError(err instanceof Error ? err : new Error('Unknown error'));
      setHolidays([]);
      return { holidays: [] };
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchHolidays();
  }, [fetchHolidays]);

  const createHoliday = useCallback(async (data: {
    name: string;
    date: string;
    type: string;
    recurring: boolean;
  }) => {
    try {
      setError(null);
      const response = await apiPost<Holiday>('/api/hr/holidays', data);
      setHolidays((prev) => [response, ...prev]);
      return response;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error');
      setError(error);
      throw error;
    }
  }, []);

  return {
    holidays,
    loading,
    error,
    fetchHolidays,
    createHoliday,
  };
}

/**
 * Hook to manage attendance
 */
export function useAttendance() {
  const [attendance, setAttendance] = useState<Attendance[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchAttendance = useCallback(async (filters?: {
    cursor?: string;
    limit?: number;
    employee_id?: string;
    date_from?: string;
    date_to?: string;
  }) => {
    try {
      setLoading(true);
      setError(null);
      const params = new URLSearchParams();
      if (filters?.cursor) params.append('cursor', filters.cursor);
      if (filters?.limit) params.append('limit', filters.limit.toString());
      if (filters?.employee_id) params.append('employee_id', filters.employee_id);
      if (filters?.date_from) params.append('date_from', filters.date_from);
      if (filters?.date_to) params.append('date_to', filters.date_to);
      
      const url = `/api/hr/attendance${params.toString() ? `?${params.toString()}` : ''}`;
      const response = await apiGet<AttendanceList>(url);
      setAttendance(response.attendance);
      return response;
    } catch (err) {
      console.error('Failed to fetch attendance:', err);
      setError(err instanceof Error ? err : new Error('Unknown error'));
      setAttendance([]);
      return { attendance: [] };
    } finally {
      setLoading(false);
    }
  }, []);

  const adjustAttendance = useCallback(async (employeeId: string, data: {
    date: string;
    check_in?: string;
    check_out?: string;
    status?: string;
  }) => {
    try {
      setError(null);
      const response = await apiPost<Attendance>(`/api/hr/attendance/${employeeId}/adjust`, data);
      setAttendance((prev) => {
        const index = prev.findIndex((a) => a.employee_id === employeeId && a.date === data.date);
        if (index >= 0) {
          return prev.map((a, i) => (i === index ? response : a));
        }
        return [response, ...prev];
      });
      return response;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error');
      setError(error);
      throw error;
    }
  }, []);

  return {
    attendance,
    loading,
    error,
    fetchAttendance,
    adjustAttendance,
  };
}

/**
 * Hook to get HR statistics
 */
export function useHRStats() {
  const [stats, setStats] = useState<HRStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    async function fetchStats() {
      try {
        setLoading(true);
        setError(null);
        // TODO: Replace with actual endpoint when available
        // const response = await apiGet<HRStats>('/api/hr/stats');
        // setStats(response);
        
        // Fallback data
        setStats({
          totalEmployees: 156,
          presentToday: 142,
          onLeave: 8,
          attendanceRate: 91.0,
        });
      } catch (err) {
        console.error('Failed to fetch HR stats:', err);
        setError(err instanceof Error ? err : new Error('Unknown error'));
        setStats({
          totalEmployees: 0,
          presentToday: 0,
          onLeave: 0,
          attendanceRate: 0,
        });
      } finally {
        setLoading(false);
      }
    }

    fetchStats();
  }, []);

  return { stats, loading, error };
}

/**
 * Hook to get payroll runs
 */
export function usePayrollRuns() {
  const [payrollRuns, setPayrollRuns] = useState<PayrollRun[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchPayrollRuns = useCallback(async (filters?: {
    cursor?: string;
    limit?: number;
    status?: string;
  }) => {
    try {
      setLoading(true);
      setError(null);
      const params = new URLSearchParams();
      if (filters?.cursor) params.append('cursor', filters.cursor);
      if (filters?.limit) params.append('limit', filters.limit.toString());
      if (filters?.status) params.append('status', filters.status);
      
      const url = `/api/hr/payroll/runs${params.toString() ? `?${params.toString()}` : ''}`;
      const response = await apiGet<PayrollRunList>(url);
      setPayrollRuns(response.runs);
      return response;
    } catch (err) {
      console.error('Failed to fetch payroll runs:', err);
      setError(err instanceof Error ? err : new Error('Unknown error'));
      // Fallback data
      const fallbackRuns: PayrollRun[] = [
        {
          id: '1',
          run_id: 'PR-2025-01',
          period: '2025-01',
          status: 'paid',
          total_amount: { amount: '450000', currency: 'ILS' },
          employee_count: 156,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          approved_at: new Date().toISOString(),
        },
      ];
      setPayrollRuns(fallbackRuns);
      return { runs: fallbackRuns };
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPayrollRuns();
  }, [fetchPayrollRuns]);

  return {
    payrollRuns,
    loading,
    error,
    fetchPayrollRuns,
  };
}

/**
 * Hook to get leave requests
 */
export function useLeaveRequests() {
  const [leaveRequests, setLeaveRequests] = useState<Leave[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchLeaveRequests = useCallback(async (filters?: {
    cursor?: string;
    limit?: number;
    status?: string;
  }) => {
    try {
      setLoading(true);
      setError(null);
      const params = new URLSearchParams();
      if (filters?.cursor) params.append('cursor', filters.cursor);
      if (filters?.limit) params.append('limit', filters.limit.toString());
      if (filters?.status) params.append('status', filters.status);
      
      const url = `/api/hr/leaves${params.toString() ? `?${params.toString()}` : ''}`;
      const response = await apiGet<LeaveList>(url);
      setLeaveRequests(response.leaves);
      return response;
    } catch (err) {
      console.error('Failed to fetch leave requests:', err);
      setError(err instanceof Error ? err : new Error('Unknown error'));
      setLeaveRequests([]);
      return { leaves: [] };
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLeaveRequests();
  }, [fetchLeaveRequests]);

  return {
    leaveRequests,
    loading,
    error,
    fetchLeaveRequests,
  };
}

/**
 * Hook to get incentive programs
 */
export function useIncentivePrograms() {
  const [incentivePrograms, setIncentivePrograms] = useState<IncentiveProgram[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    async function fetchPrograms() {
      try {
        setLoading(true);
        setError(null);
        // TODO: Replace with actual endpoint when available
        // const response = await apiGet<{ programs: IncentiveProgram[] }>('/api/hr/incentives');
        // setIncentivePrograms(response.programs);
        
        // Fallback data
        const fallbackPrograms: IncentiveProgram[] = [
          {
            id: '1',
            name: 'Performance Excellence',
            description: 'Rewards for outstanding employees',
            type: 'performance',
            status: 'active',
            created_at: new Date().toISOString(),
          },
          {
            id: '2',
            name: 'Attendance Program',
            description: 'Rewards for perfect attendance',
            type: 'attendance',
            status: 'active',
            created_at: new Date().toISOString(),
          },
        ];
        setIncentivePrograms(fallbackPrograms);
      } catch (err) {
        console.error('Failed to fetch incentive programs:', err);
        setError(err instanceof Error ? err : new Error('Unknown error'));
        setIncentivePrograms([]);
      } finally {
        setLoading(false);
      }
    }

    fetchPrograms();
  }, []);

  return { incentivePrograms, loading, error };
}

