export enum ScopeLevel {
  GLOBAL = 'GLOBAL',
  REGION = 'REGION',
  CITY = 'CITY',
  ZONE = 'ZONE'
}

export enum SensitivityLevel {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL'
}

export enum OwnerRole {
  FINANCE = 'FINANCE',
  SECURITY = 'SECURITY',
  OPS = 'OPS',
  PRODUCT = 'PRODUCT',
  TECH = 'TECH'
}

export enum VariableStatus {
  DRAFT = 'DRAFT',
  ACTIVE = 'ACTIVE',
  DEPRECATED = 'DEPRECATED',
  ARCHIVED = 'ARCHIVED'
}

export enum ApprovalStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  REQUIRES_DUAL = 'REQUIRES_DUAL',
  REQUIRES_STEPUP = 'REQUIRES_STEPUP'
}

export enum ChangeType {
  CREATE = 'CREATE',
  UPDATE = 'UPDATE',
  DELETE = 'DELETE',
  TOGGLE = 'TOGGLE',
  ROLLOUT = 'ROLLOUT'
}

export interface RuntimeVariable {
  id: string;
  varKey: string;
  scope: ScopeLevel;
  defaultValue: string;
  currentValue: string;
  serviceRef: string;
  description: string;
  status: VariableStatus;
  sensitivity: SensitivityLevel;
  ownerRole: OwnerRole;
  effectiveAt?: Date;
  sunsetAt?: Date;
  ttlDays?: number;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  updatedBy: string;
}

export interface FeatureFlag {
  id: string;
  flagKey: string;
  name: string;
  description: string;
  serviceRef: string;
  enabled: boolean;
  rolloutPercentage: number;
  targetUsers?: string[];
  targetEnvironments?: string[];
  conditions?: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  updatedBy: string;
}

export interface ServiceToggle {
  id: string;
  serviceCode: string;
  serviceName: string;
  enabled: boolean;
  reason?: string;
  maintenanceMode: boolean;
  maintenanceMessage?: string;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  updatedBy: string;
}

export interface ProviderConfig {
  id: string;
  providerKey: string;
  providerName: string;
  providerType: string; // payment, sms, maps, cdn, monitoring
  config: Record<string, any>;
  enabled: boolean;
  healthCheckUrl?: string;
  fallbackProvider?: string;
  rateLimit?: number;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  updatedBy: string;
}

export interface SecurityHeader {
  id: string;
  domain: string;
  headerName: string;
  headerValue: string;
  enabled: boolean;
  environment: string;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  updatedBy: string;
}

export interface AuditLog {
  id: string;
  entityType: string; // runtime_var, feature_flag, provider, etc.
  entityId: string;
  changeType: ChangeType;
  oldValue?: Record<string, any>;
  newValue?: Record<string, any>;
  reason?: string;
  approvalStatus: ApprovalStatus;
  approvedBy?: string;
  approvedAt?: Date;
  stepupToken?: string;
  userId: string;
  userRole: string;
  ipAddress: string;
  userAgent: string;
  createdAt: Date;
}

export interface ApprovalWorkflow {
  id: string;
  entityType: string;
  entityId: string;
  changeType: ChangeType;
  proposedBy: string;
  proposedAt: Date;
  requiresDualApproval: boolean;
  requiresStepup: boolean;
  approvers: string[];
  status: ApprovalStatus;
  deadline?: Date;
  reason: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface StepupSession {
  id: string;
  userId: string;
  token: string;
  purpose: string;
  expiresAt: Date;
  used: boolean;
  createdAt: Date;
}

// Runtime Variable Scoping
export interface ScopeContext {
  zone?: string;
  city?: string;
  region?: string;
  global: boolean;
}

export interface VariableResolution {
  variable: RuntimeVariable;
  resolvedValue: string;
  scopeUsed: ScopeLevel;
  precedence: number;
}

// Feature Flag Context
export interface FeatureFlagContext {
  userId?: string;
  environment: string;
  serviceRef: string;
  attributes?: Record<string, any>;
}

// Provider Health Status
export enum ProviderHealthStatus {
  HEALTHY = 'HEALTHY',
  DEGRADED = 'DEGRADED',
  UNHEALTHY = 'UNHEALTHY',
  UNKNOWN = 'UNKNOWN'
}

export interface ProviderHealth {
  providerId: string;
  status: ProviderHealthStatus;
  lastChecked: Date;
  responseTime?: number;
  errorMessage?: string;
  consecutiveFailures: number;
}
