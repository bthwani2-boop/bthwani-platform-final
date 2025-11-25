/**
 * Security Dashboard Hooks
 * Hooks for Security Dashboard: RBAC, MFA, keys, secrets, data protection
 */

import { useState, useEffect, useCallback } from 'react';
import { apiGet, apiPost } from '@/lib/api-client';

export interface SecurityStats {
  login_attempts: number;
  failed_attempts: number;
  mfa_users_percentage: number;
  blocked_threats: number;
}

export interface SecurityEvent {
  id: string;
  type: string;
  user?: string;
  ip?: string;
  timestamp: string;
  details?: unknown;
}

export interface SecurityEventList {
  events: SecurityEvent[];
  next_cursor?: string;
  prev_cursor?: string;
  total?: number;
}

export interface RBACRole {
  id: string;
  name: string;
  description?: string;
  permissions: string[];
  user_count: number;
  created_at: string;
}

export interface RBACRoleList {
  roles: RBACRole[];
  next_cursor?: string;
  prev_cursor?: string;
  total?: number;
}

export interface DataProtectionPolicy {
  id: string;
  name: string;
  type: 'encryption' | 'masking' | 'retention' | 'access_control';
  status: 'active' | 'inactive';
  description?: string;
  created_at: string;
}

export interface SecurityAuditLog {
  id: string;
  action: string;
  actor: string;
  resource_type: string;
  resource_id: string;
  timestamp: string;
  ip_address?: string;
  details?: unknown;
}

export interface SecurityAuditLogList {
  logs: SecurityAuditLog[];
  next_cursor?: string;
  prev_cursor?: string;
  total?: number;
}

export interface ComplianceCheck {
  id: string;
  standard: string;
  requirement: string;
  status: 'compliant' | 'non_compliant' | 'pending';
  last_check: string;
  next_check?: string;
}

export function useSecurityStats() {
  const [stats, setStats] = useState<SecurityStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    async function fetchStats() {
      try {
        setLoading(true);
        setError(null);
        // TODO: Replace with actual endpoint when available
        setStats({
          login_attempts: 2345,
          failed_attempts: 23,
          mfa_users_percentage: 89,
          blocked_threats: 156,
        });
      } catch (err) {
        console.error('Failed to fetch security stats:', err);
        setError(err instanceof Error ? err : new Error('Unknown error'));
      } finally {
        setLoading(false);
      }
    }

    fetchStats();
  }, []);

  return { stats, loading, error };
}

export function useSecurityEvents() {
  const [events, setEvents] = useState<SecurityEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchEvents = useCallback(async (filters?: {
    cursor?: string;
    limit?: number;
    type?: string;
  }) => {
    try {
      setLoading(true);
      setError(null);
      // TODO: Replace with actual endpoint when available
      setEvents([]);
      return { events: [] };
    } catch (err) {
      console.error('Failed to fetch security events:', err);
      setError(err instanceof Error ? err : new Error('Unknown error'));
      setEvents([]);
      return { events: [] };
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  return {
    events,
    loading,
    error,
    fetchEvents,
  };
}

/**
 * Hook to manage RBAC roles
 */
export function useRBACRoles() {
  const [roles, setRoles] = useState<RBACRole[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchRoles = useCallback(async (filters?: {
    cursor?: string;
    limit?: number;
  }) => {
    try {
      setLoading(true);
      setError(null);
      const params = new URLSearchParams();
      if (filters?.cursor) params.append('cursor', filters.cursor);
      if (filters?.limit) params.append('limit', filters.limit.toString());
      
      const url = `/api/security/rbac/roles${params.toString() ? `?${params.toString()}` : ''}`;
      const response = await apiGet<RBACRoleList>(url);
      setRoles(response.roles);
      return response;
    } catch (err) {
      console.error('Failed to fetch RBAC roles:', err);
      setError(err instanceof Error ? err : new Error('Unknown error'));
      // Fallback data
      const fallbackRoles: RBACRole[] = [
        {
          id: '1',
          name: 'admin',
          description: 'Full system access',
          permissions: ['*'],
          user_count: 5,
          created_at: new Date().toISOString(),
        },
        {
          id: '2',
          name: 'ops',
          description: 'Operations access',
          permissions: ['ops:*', 'fleet:*'],
          user_count: 12,
          created_at: new Date().toISOString(),
        },
      ];
      setRoles(fallbackRoles);
      return { roles: fallbackRoles };
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRoles();
  }, [fetchRoles]);

  return {
    roles,
    loading,
    error,
    fetchRoles,
  };
}

/**
 * Hook to get data protection policies
 */
export function useDataProtection() {
  const [policies, setPolicies] = useState<DataProtectionPolicy[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    async function fetchPolicies() {
      try {
        setLoading(true);
        setError(null);
        // TODO: Replace with actual endpoint when available
        // const response = await apiGet<{ policies: DataProtectionPolicy[] }>('/api/security/data-protection');
        // setPolicies(response.policies);
        
        // Fallback data
        const fallbackPolicies: DataProtectionPolicy[] = [
          {
            id: '1',
            name: 'Encryption at Rest',
            type: 'encryption',
            status: 'active',
            description: 'Encrypt all sensitive data at rest',
            created_at: new Date().toISOString(),
          },
          {
            id: '2',
            name: 'PII Masking',
            type: 'masking',
            status: 'active',
            description: 'Mask PII in logs and exports',
            created_at: new Date().toISOString(),
          },
        ];
        setPolicies(fallbackPolicies);
      } catch (err) {
        console.error('Failed to fetch data protection policies:', err);
        setError(err instanceof Error ? err : new Error('Unknown error'));
        setPolicies([]);
      } finally {
        setLoading(false);
      }
    }

    fetchPolicies();
  }, []);

  return { policies, loading, error };
}

/**
 * Hook to get security audit logs
 */
export function useSecurityAuditLogs() {
  const [logs, setLogs] = useState<SecurityAuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchLogs = useCallback(async (filters?: {
    cursor?: string;
    limit?: number;
    action?: string;
    actor?: string;
  }) => {
    try {
      setLoading(true);
      setError(null);
      const params = new URLSearchParams();
      if (filters?.cursor) params.append('cursor', filters.cursor);
      if (filters?.limit) params.append('limit', filters.limit.toString());
      if (filters?.action) params.append('action', filters.action);
      if (filters?.actor) params.append('actor', filters.actor);
      
      const url = `/api/security/audit/logs${params.toString() ? `?${params.toString()}` : ''}`;
      const response = await apiGet<SecurityAuditLogList>(url);
      setLogs(response.logs);
      return response;
    } catch (err) {
      console.error('Failed to fetch security audit logs:', err);
      setError(err instanceof Error ? err : new Error('Unknown error'));
      setLogs([]);
      return { logs: [] };
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  return {
    logs,
    loading,
    error,
    fetchLogs,
  };
}

/**
 * Hook to get compliance checks
 */
export function useComplianceChecks() {
  const [checks, setChecks] = useState<ComplianceCheck[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    async function fetchChecks() {
      try {
        setLoading(true);
        setError(null);
        // TODO: Replace with actual endpoint when available
        // const response = await apiGet<{ checks: ComplianceCheck[] }>('/api/security/compliance/checks');
        // setChecks(response.checks);
        
        // Fallback data
        const fallbackChecks: ComplianceCheck[] = [
          {
            id: '1',
            standard: 'GDPR',
            requirement: 'Data encryption',
            status: 'compliant',
            last_check: new Date().toISOString(),
            next_check: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
          },
          {
            id: '2',
            standard: 'ISO 27001',
            requirement: 'Access controls',
            status: 'compliant',
            last_check: new Date().toISOString(),
            next_check: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
          },
        ];
        setChecks(fallbackChecks);
      } catch (err) {
        console.error('Failed to fetch compliance checks:', err);
        setError(err instanceof Error ? err : new Error('Unknown error'));
        setChecks([]);
      } finally {
        setLoading(false);
      }
    }

    fetchChecks();
  }, []);

  return { checks, loading, error };
}

