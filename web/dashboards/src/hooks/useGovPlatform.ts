/**
 * Hook للوحة الحوكمة والمنصة - HUB_DASH_GOV_PLATFORM
 * يدمج: إدارة المنصة + SSoT + الصلاحيات + الأمان + التدقيق + إعدادات عامة
 */

import { useState, useEffect } from 'react';
import { useAuth } from './useAuth';

export interface GovOverview {
  total_requests_today: number;
  active_users: number;
  services_count: number;
  pending_decisions: number;
  alerts_count: number;
  parity_ratio: number;
}

export interface ServiceGovernance {
  code: string;
  name: string;
  version: string;
  health: 'healthy' | 'degraded' | 'down';
  last_deploy: string;
  enabled_surfaces: string[];
  parity_status: 'ok' | 'needs_sync' | 'conflict';
  guards_status: {
    ledger: boolean;
    webhook: boolean;
    trace: boolean;
  };
}

export interface GovUser {
  id: string;
  username: string;
  roles: string[];
  last_login: string;
  mfa_enabled: boolean;
  status: 'active' | 'suspended' | 'locked';
}

export interface Role {
  id: string;
  name: string;
  description: string;
  permissions: string[];
  assigned_users: number;
}

export interface SSOTDecision {
  id: string;
  title: string;
  description: string;
  type: 'service' | 'dashboard' | 'finance' | 'hr' | 'global';
  status: 'draft' | 'approved' | 'locked' | 'superseded' | 'purged';
  created_at: string;
  approved_at: string;
  files: Array<{
    type: 'openapi' | 'c4' | 'csv' | 'zip' | 'md';
    path: string;
  }>;
}

export interface RuntimeVar {
  key: string;
  value: string;
  default_value: string;
  scope: 'global' | 'region' | 'city' | 'service';
  type: 'string' | 'number' | 'boolean' | 'json';
  sensitive: boolean;
  last_modified: string;
  modified_by: string;
  audit_trail: Array<{
    timestamp: string;
    user: string;
    old_value: string;
    new_value: string;
  }>;
}

export interface SecurityIntegration {
  type: 'sms' | 'email' | 'push' | 'payment' | 'logging' | 'analytics';
  provider: string;
  status: 'active' | 'disabled' | 'test' | 'error';
  last_success: string;
  last_error: string;
  error_count: number;
  config_status: 'configured' | 'needs_setup';
}

export interface GovAuditLog {
  id: string;
  timestamp: string;
  user: string;
  action: string;
  resource: string;
  resource_id: string;
  details: any;
  ip_address: string;
}

export interface PlatformSetting {
  key: string;
  value: string;
  category: 'identity' | 'localization' | 'features' | 'maintenance';
  type: 'string' | 'boolean' | 'number';
  last_modified: string;
}

export function useGovOverview() {
  const [overview, setOverview] = useState<GovOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();

  useEffect(() => {
    if (!user) return;

    const fetchOverview = async () => {
      try {
        setLoading(true);
        const response = await fetch('/api/gov/overview');
        if (!response.ok) throw new Error('Failed to fetch overview');
        const data = await response.json();
        setOverview(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    };

    fetchOverview();
  }, [user]);

  return { overview, loading, error };
}

export function useGovServices() {
  const [services, setServices] = useState<ServiceGovernance[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();

  useEffect(() => {
    if (!user) return;

    const fetchServices = async () => {
      try {
        setLoading(true);
        const response = await fetch('/api/gov/services');
        if (!response.ok) throw new Error('Failed to fetch services');
        const data = await response.json();
        setServices(data.services || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    };

    fetchServices();
  }, [user]);

  const updateService = async (serviceCode: string, updates: Partial<ServiceGovernance>) => {
    try {
      const response = await fetch(`/api/gov/services/${serviceCode}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      if (!response.ok) throw new Error('Failed to update service');
      const updatedService = await response.json();

      setServices(prev =>
        prev.map(s => s.code === serviceCode ? updatedService : s)
      );

      return updatedService;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
      throw err;
    }
  };

  return { services, loading, error, updateService };
}

export function useGovUsers() {
  const [users, setUsers] = useState<GovUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();

  useEffect(() => {
    if (!user) return;

    const fetchUsers = async () => {
      try {
        setLoading(true);
        const response = await fetch('/api/gov/users');
        if (!response.ok) throw new Error('Failed to fetch users');
        const data = await response.json();
        setUsers(data.users || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, [user]);

  const updateUser = async (userId: string, updates: Partial<GovUser>) => {
    try {
      const response = await fetch(`/api/gov/users/${userId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      if (!response.ok) throw new Error('Failed to update user');
      const updatedUser = await response.json();

      setUsers(prev =>
        prev.map(u => u.id === userId ? updatedUser : u)
      );

      return updatedUser;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
      throw err;
    }
  };

  return { users, loading, error, updateUser };
}

export function useGovRoles() {
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();

  useEffect(() => {
    if (!user) return;

    const fetchRoles = async () => {
      try {
        setLoading(true);
        const response = await fetch('/api/gov/access/roles');
        if (!response.ok) throw new Error('Failed to fetch roles');
        const data = await response.json();
        setRoles(data.roles || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    };

    fetchRoles();
  }, [user]);

  const updateRole = async (roleId: string, updates: Partial<Role>) => {
    try {
      const response = await fetch(`/api/gov/access/roles/${roleId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      if (!response.ok) throw new Error('Failed to update role');
      const updatedRole = await response.json();

      setRoles(prev =>
        prev.map(r => r.id === roleId ? updatedRole : r)
      );

      return updatedRole;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
      throw err;
    }
  };

  return { roles, loading, error, updateRole };
}

export function useGovSSOTDecisions() {
  const [decisions, setDecisions] = useState<SSOTDecision[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();

  useEffect(() => {
    if (!user) return;

    const fetchDecisions = async () => {
      try {
        setLoading(true);
        const response = await fetch('/api/gov/ssot/decisions');
        if (!response.ok) throw new Error('Failed to fetch decisions');
        const data = await response.json();
        setDecisions(data.decisions || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    };

    fetchDecisions();
  }, [user]);

  const createDecision = async (decision: {
    title: string;
    description: string;
    type: SSOTDecision['type'];
    files?: Array<{ type: string; content: string }>;
  }) => {
    try {
      const response = await fetch('/api/gov/ssot/decisions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(decision),
      });
      if (!response.ok) throw new Error('Failed to create decision');
      const newDecision = await response.json();

      setDecisions(prev => [newDecision, ...prev]);
      return newDecision;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
      throw err;
    }
  };

  const updateDecision = async (decisionId: string, updates: Partial<SSOTDecision>) => {
    try {
      const response = await fetch(`/api/gov/ssot/decisions/${decisionId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      if (!response.ok) throw new Error('Failed to update decision');
      const updatedDecision = await response.json();

      setDecisions(prev =>
        prev.map(d => d.id === decisionId ? updatedDecision : d)
      );

      return updatedDecision;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
      throw err;
    }
  };

  return { decisions, loading, error, createDecision, updateDecision };
}

export function useGovRuntimeVars() {
  const [vars, setVars] = useState<RuntimeVar[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();

  useEffect(() => {
    if (!user) return;

    const fetchVars = async () => {
      try {
        setLoading(true);
        const response = await fetch('/api/gov/runtime/vars');
        if (!response.ok) throw new Error('Failed to fetch runtime vars');
        const data = await response.json();
        setVars(data.vars || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    };

    fetchVars();
  }, [user]);

  const updateVar = async (varKey: string, value: string, reason?: string) => {
    try {
      const response = await fetch(`/api/gov/runtime/vars/${varKey}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ value, reason }),
      });
      if (!response.ok) throw new Error('Failed to update runtime var');
      const updatedVar = await response.json();

      setVars(prev =>
        prev.map(v => v.key === varKey ? updatedVar : v)
      );

      return updatedVar;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
      throw err;
    }
  };

  return { vars, loading, error, updateVar };
}

export function useGovSecurityIntegrations() {
  const [integrations, setIntegrations] = useState<SecurityIntegration[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();

  useEffect(() => {
    if (!user) return;

    const fetchIntegrations = async () => {
      try {
        setLoading(true);
        const response = await fetch('/api/gov/security/integrations');
        if (!response.ok) throw new Error('Failed to fetch integrations');
        const data = await response.json();
        setIntegrations(data.integrations || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    };

    fetchIntegrations();
  }, [user]);

  const updateIntegration = async (integrationType: string, updates: Partial<SecurityIntegration>) => {
    try {
      const response = await fetch(`/api/gov/security/integrations/${integrationType}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      if (!response.ok) throw new Error('Failed to update integration');
      const updatedIntegration = await response.json();

      setIntegrations(prev =>
        prev.map(i => i.type === integrationType ? updatedIntegration : i)
      );

      return updatedIntegration;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
      throw err;
    }
  };

  return { integrations, loading, error, updateIntegration };
}

export function useGovAuditLogs() {
  const [logs, setLogs] = useState<GovAuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();

  useEffect(() => {
    if (!user) return;

    const fetchLogs = async () => {
      try {
        setLoading(true);
        const response = await fetch('/api/gov/audit/logs');
        if (!response.ok) throw new Error('Failed to fetch audit logs');
        const data = await response.json();
        setLogs(data.logs || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    };

    fetchLogs();
  }, [user]);

  const searchLogs = async (searchParams: {
    user?: string;
    action?: string;
    resource?: string;
    start_date?: string;
    end_date?: string;
    limit?: number;
  }) => {
    try {
      const queryParams = new URLSearchParams();
      Object.entries(searchParams).forEach(([key, value]) => {
        if (value) queryParams.set(key, value.toString());
      });

      const response = await fetch(`/api/gov/audit/logs/search?${queryParams}`);
      if (!response.ok) throw new Error('Failed to search audit logs');
      const data = await response.json();
      return data.results || [];
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
      throw err;
    }
  };

  return { logs, loading, error, searchLogs };
}

export function useGovPlatformSettings() {
  const [settings, setSettings] = useState<PlatformSetting[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();

  useEffect(() => {
    if (!user) return;

    const fetchSettings = async () => {
      try {
        setLoading(true);
        const response = await fetch('/api/gov/platform/settings');
        if (!response.ok) throw new Error('Failed to fetch settings');
        const data = await response.json();
        setSettings(data.settings || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    };

    fetchSettings();
  }, [user]);

  const updateSetting = async (settingKey: string, value: string, reason?: string) => {
    try {
      const response = await fetch(`/api/gov/platform/settings/${settingKey}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ value, reason }),
      });
      if (!response.ok) throw new Error('Failed to update setting');
      const updatedSetting = await response.json();

      setSettings(prev =>
        prev.map(s => s.key === settingKey ? updatedSetting : s)
      );

      return updatedSetting;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
      throw err;
    }
  };

  return { settings, loading, error, updateSetting };
}
