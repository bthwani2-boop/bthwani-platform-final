import { Injectable } from '@nestjs/common';
import { ConfigService } from './config.service';
import { LoggerService } from '@core/services/logger.service';
import { safeLogger } from '../../../../../shared/src/logging/safeLogger';

interface PrivacyCatalogEntry {
  service_code: string;
  table_name: string;
  field_name: string;
  pii_level: 'none' | 'low' | 'medium' | 'high';
  contains_phone?: boolean;
  contains_location?: boolean;
  encryption_required?: string;
  masking_strategy?: string;
  retention_days?: number;
  export_policy?: string;
}

interface ExportRequest {
  fields: string[];
  export_type?: 'individual' | 'aggregate' | 'bulk';
  masking_applied?: boolean;
  high_pii_approved?: boolean;
  contains_location?: boolean;
  location_masking?: 'geohash' | 'removed';
  contains_financial?: boolean;
  financial_masking_applied?: boolean;
  dual_sign_approved?: boolean;
  contains_pii?: boolean;
}

interface BulkOperation {
  dry_run_performed?: boolean;
  dry_run_approved?: boolean;
  dry_run_timestamp?: number;
  actual_record_count?: number;
  emergency?: boolean;
  emergency_approved?: boolean;
  emergency_reason?: string;
  type?: string;
  record_count?: number;
  risk_level?: 'low' | 'medium' | 'high';
}

@Injectable()
export class OpaGuardService {
  private privacyCatalog: PrivacyCatalogEntry[] = [];

  constructor(
    private readonly configService: ConfigService,
    private readonly logger: LoggerService,
  ) {
    this.loadPrivacyCatalog();
  }

  private async loadPrivacyCatalog(): Promise<void> {
    try {
      // Load privacy catalog from CSV file
      // In production, this could be loaded from database or cached
      const fs = require('fs');
      const path = require('path');
      const csvPath = path.resolve(__dirname, '../../../../../security/PRIVACY_CATALOG.csv');

      if (fs.existsSync(csvPath)) {
        const csv = fs.readFileSync(csvPath, 'utf-8');
        const lines = csv.split('\n').filter(line => line.trim());

        // Skip header and parse CSV
        for (let i = 1; i < lines.length; i++) {
          const [service_code, table_name, field_name, pii_level, contains_phone, contains_location,
                 encryption_required, masking_strategy, retention_days, export_policy] = lines[i].split(',');

          this.privacyCatalog.push({
            service_code: service_code?.trim(),
            table_name: table_name?.trim(),
            field_name: field_name?.trim(),
            pii_level: pii_level?.trim() as 'none' | 'low' | 'medium' | 'high',
            contains_phone: contains_phone?.trim() === 'true',
            contains_location: contains_location?.trim() === 'true',
            encryption_required: encryption_required?.trim(),
            masking_strategy: masking_strategy?.trim(),
            retention_days: retention_days ? parseInt(retention_days.trim()) : undefined,
            export_policy: export_policy?.trim()
          });
        }

        safeLogger.info('Privacy catalog loaded successfully', {
          service: 'OPA_GUARD'
        }, {
          entries_count: this.privacyCatalog.length
        });
      }
    } catch (error) {
      safeLogger.error('Failed to load privacy catalog', error, {
        service: 'OPA_GUARD'
      });
    }
  }

  // Export Control - Check if user can export data with proper masking
  async canExportData(userId: string, userRole: string, exportRequest: ExportRequest): Promise<boolean> {
    const correlationId = require('crypto').randomUUID();

    safeLogger.logOperation('Evaluating export permission', {
      correlation_id: correlationId,
      service: 'OPA_GUARD',
      operation_type: 'export_evaluation'
    }, {
      userId,
      userRole,
      export_type: exportRequest.export_type,
      fields_count: exportRequest.fields.length
    });

    try {
      // Check user role permissions
      if (!this.isRoleAllowedForExport(userRole)) {
        safeLogger.warn('Export denied: insufficient role permissions', {
          correlation_id: correlationId,
          service: 'OPA_GUARD'
        }, {
          userId,
          userRole
        });
        return false;
      }

      // Check sensitive mode
      const sensitiveMode = await this.configService.getConfig({ key: 'VAR_SENSITIVE_MODE_ENABLED' });
      if (sensitiveMode?.value === 'true' && !['admin', 'sec'].includes(userRole)) {
        safeLogger.warn('Export denied: sensitive mode enabled', {
          correlation_id: correlationId,
          service: 'OPA_GUARD'
        });
        return false;
      }

      // Check admin/sec unlimited access
      if (['admin', 'sec'].includes(userRole)) {
        safeLogger.info('Export allowed: admin/sec role', {
          correlation_id: correlationId,
          service: 'OPA_GUARD'
        });
        return true;
      }

      // Validate each field against privacy catalog
      for (const field of exportRequest.fields) {
        if (!this.isFieldAllowedForExport(field, exportRequest, userRole)) {
          safeLogger.warn('Export denied: field not allowed', {
            correlation_id: correlationId,
            service: 'OPA_GUARD'
          }, {
            field,
            userRole
          });
          return false;
        }
      }

      // Special checks for different export types
      if (exportRequest.export_type === 'aggregate') {
        if (!exportRequest.no_individual_records) {
          safeLogger.warn('Export denied: aggregate export must not expose individual records', {
            correlation_id: correlationId,
            service: 'OPA_GUARD'
          });
          return false;
        }
      }

      // Location data checks
      if (exportRequest.contains_location) {
        if (!exportRequest.location_masking || !['geohash', 'removed'].includes(exportRequest.location_masking)) {
          safeLogger.warn('Export denied: location data must be masked', {
            correlation_id: correlationId,
            service: 'OPA_GUARD'
          });
          return false;
        }
      }

      // Financial data checks
      if (exportRequest.contains_financial) {
        if (userRole === 'finance' && !exportRequest.financial_masking_applied) {
          safeLogger.warn('Export denied: financial data must be masked for finance role', {
            correlation_id: correlationId,
            service: 'OPA_GUARD'
          });
          return false;
        }

        if (['admin', 'sec'].includes(userRole) && !exportRequest.dual_sign_approved) {
          safeLogger.warn('Export denied: financial data requires dual sign approval', {
            correlation_id: correlationId,
            service: 'OPA_GUARD'
          });
          return false;
        }
      }

      safeLogger.info('Export permission granted', {
        correlation_id: correlationId,
        service: 'OPA_GUARD'
      }, {
        userRole,
        fields_count: exportRequest.fields.length
      });

      return true;
    } catch (error) {
      safeLogger.error('Error evaluating export permission', error, {
        correlation_id: correlationId,
        service: 'OPA_GUARD'
      }, {
        userId,
        userRole
      });
      return false;
    }
  }

  // Legacy method for backward compatibility
  async canExportUnmasked(userId: string, userRole: string): Promise<boolean> {
    return this.canExportData(userId, userRole, {
      fields: ['*'],
      masking_applied: false,
      high_pii_approved: ['admin', 'sec'].includes(userRole)
    });
  }

  // Bulk Operations Control
  async canPerformBulkOperation(userId: string, userRole: string, operation: BulkOperation): Promise<boolean> {
    const correlationId = require('crypto').randomUUID();

    safeLogger.logOperation('Evaluating bulk operation permission', {
      correlation_id: correlationId,
      service: 'OPA_GUARD',
      operation_type: 'bulk_operation_evaluation'
    }, {
      userId,
      userRole,
      operation_type: operation.type,
      record_count: operation.record_count
    });

    try {
      // Check if operation is actually bulk
      const bulkThreshold = await this.getConfigValue('VAR_BULK_THRESHOLD', 100);
      if ((operation.actual_record_count || 0) < bulkThreshold) {
        safeLogger.info('Bulk operation allowed: below threshold', {
          correlation_id: correlationId,
          service: 'OPA_GUARD'
        }, {
          record_count: operation.actual_record_count,
          threshold: bulkThreshold
        });
        return true;
      }

      // Emergency operations for admin/sec
      if (operation.emergency && ['admin', 'sec'].includes(userRole) &&
          operation.emergency_approved && operation.emergency_reason) {
        safeLogger.warn('Emergency bulk operation allowed', {
          correlation_id: correlationId,
          service: 'OPA_GUARD'
        }, {
          userRole,
          emergency_reason: operation.emergency_reason
        });
        return true;
      }

      // Require dry run for normal operations
      if (!operation.dry_run_performed || !operation.dry_run_approved) {
        safeLogger.warn('Bulk operation denied: dry run required', {
          correlation_id: correlationId,
          service: 'OPA_GUARD'
        }, {
          dry_run_performed: operation.dry_run_performed,
          dry_run_approved: operation.dry_run_approved
        });
        return false;
      }

      // Check dry run recency (within last hour)
      const now = Date.now() * 1000000; // nanoseconds
      const dryRunAge = now - (operation.dry_run_timestamp || 0);
      const maxAge = 3600000000000; // 1 hour in nanoseconds

      if (dryRunAge > maxAge) {
        safeLogger.warn('Bulk operation denied: dry run too old', {
          correlation_id: correlationId,
          service: 'OPA_GUARD'
        }, {
          dry_run_age_hours: dryRunAge / 3600000000000
        });
        return false;
      }

      safeLogger.info('Bulk operation permission granted', {
        correlation_id: correlationId,
        service: 'OPA_GUARD'
      }, {
        operation_type: operation.type,
        record_count: operation.record_count
      });

      return true;
    } catch (error) {
      safeLogger.error('Error evaluating bulk operation permission', error, {
        correlation_id: correlationId,
        service: 'OPA_GUARD'
      }, {
        userId,
        userRole
      });
      return false;
    }
  }

  // Step-up Authentication Requirements
  async requiresStepUp(operation: string, userId: string, userRole: string, context?: any): Promise<boolean> {
    const correlationId = require('crypto').randomUUID();

    safeLogger.logOperation('Evaluating step-up requirement', {
      correlation_id: correlationId,
      service: 'OPA_GUARD',
      operation_type: 'stepup_evaluation'
    }, {
      operation,
      userRole,
      context_keys: context ? Object.keys(context) : []
    });

    try {
      // High sensitivity operations always require step-up
      if (['settlement_approve', 'config_update', 'export_unmasked'].includes(operation)) {
        safeLogger.info('Step-up required: high sensitivity operation', {
          correlation_id: correlationId,
          service: 'OPA_GUARD'
        }, { operation });
        return true;
      }

      // Financial operations
      if (context?.contains_financial || operation.includes('financial') || operation.includes('settlement')) {
        const amount = context?.amount || 0;
        const threshold = await this.getConfigValue('VAR_STEPUP_AMOUNT_THRESHOLD', 10000);

        if (amount > threshold) {
          safeLogger.info('Step-up required: high financial amount', {
            correlation_id: correlationId,
            service: 'OPA_GUARD'
          }, {
            amount_bucket: this.bucketAmount(amount),
            threshold_bucket: this.bucketAmount(threshold)
          });
          return true;
        }
      }

      // Bulk operations
      if (context?.record_count) {
        const threshold = await this.getConfigValue('VAR_STEPUP_BULK_THRESHOLD', 1000);
        if (context.record_count > threshold) {
          safeLogger.info('Step-up required: large bulk operation', {
            correlation_id: correlationId,
            service: 'OPA_GUARD'
          }, {
            record_count: context.record_count,
            threshold
          });
          return true;
        }
      }

      // PII operations
      if (context?.contains_pii || operation.includes('export') || operation.includes('user_update')) {
        safeLogger.info('Step-up required: PII operation', {
          correlation_id: correlationId,
          service: 'OPA_GUARD'
        }, { operation });
        return true;
      }

      safeLogger.info('Step-up not required', {
        correlation_id: correlationId,
        service: 'OPA_GUARD'
      }, { operation });

      return false;
    } catch (error) {
      safeLogger.error('Error evaluating step-up requirement', error, {
        correlation_id: correlationId,
        service: 'OPA_GUARD'
      }, {
        operation,
        userRole
      });
      return true; // Default to requiring step-up on error
    }
  }

  // Enhanced Role-Based Access Control
  async checkRoleScope(role: string, resource: string, action: string, context?: any): Promise<boolean> {
    const correlationId = require('crypto').randomUUID();

    safeLogger.logOperation('Evaluating role scope permission', {
      correlation_id: correlationId,
      service: 'OPA_GUARD',
      operation_type: 'rbac_evaluation'
    }, {
      role,
      resource,
      action,
      context_service: context?.service
    });

    try {
      // Admin and security have full access
      if (['admin', 'sec'].includes(role)) {
        safeLogger.info('RBAC allowed: admin/sec role', {
          correlation_id: correlationId,
          service: 'OPA_GUARD'
        }, { role });
        return true;
      }

      // Finance has full access to financial operations
      if (role === 'finance' && (resource.includes('wallet') || resource.includes('payment') || resource.includes('settlement'))) {
        safeLogger.info('RBAC allowed: finance role for financial resource', {
          correlation_id: correlationId,
          service: 'OPA_GUARD'
        }, { role, resource });
        return true;
      }

      // HR has access to export operations
      if (role === 'hr' && action === 'export') {
        safeLogger.info('RBAC allowed: HR role for export action', {
          correlation_id: correlationId,
          service: 'OPA_GUARD'
        }, { role, action });
        return true;
      }

      // Service-specific permissions
      const allowedPermissions = this.getRolePermissions(role, resource, context?.service);
      const requiredPermission = `${resource}:${action}`;

      if (allowedPermissions.includes(requiredPermission) || allowedPermissions.includes('*')) {
        safeLogger.info('RBAC allowed: permission granted', {
          correlation_id: correlationId,
          service: 'OPA_GUARD'
        }, {
          role,
          required_permission: requiredPermission
        });
        return true;
      }

      safeLogger.warn('RBAC denied: insufficient permissions', {
        correlation_id: correlationId,
        service: 'OPA_GUARD'
      }, {
        role,
        required_permission: requiredPermission,
        allowed_permissions: allowedPermissions
      });

      return false;
    } catch (error) {
      safeLogger.error('Error evaluating role scope', error, {
        correlation_id: correlationId,
        service: 'OPA_GUARD'
      }, {
        role,
        resource,
        action
      });
      return false; // Deny on error
    }
  }

  // Helper Methods

  private isRoleAllowedForExport(role: string): boolean {
    return ['admin', 'finance', 'hr', 'sec'].includes(role);
  }

  private isFieldAllowedForExport(field: string, exportRequest: ExportRequest, userRole: string): boolean {
    // Find field in privacy catalog
    const catalogEntry = this.privacyCatalog.find(
      entry => entry.field_name === field || field === '*'
    );

    if (!catalogEntry) {
      // Unknown fields are denied by default
      return false;
    }

    // None PII level is always allowed
    if (catalogEntry.pii_level === 'none') {
      return true;
    }

    // Admin/Sec can export high PII with approval
    if (catalogEntry.pii_level === 'high') {
      return ['admin', 'sec'].includes(userRole) && exportRequest.high_pii_approved;
    }

    // Low/Medium PII requires masking
    if (['low', 'medium'].includes(catalogEntry.pii_level)) {
      return exportRequest.masking_applied === true;
    }

    return false;
  }

  private bucketAmount(amount: number): string {
    if (amount < 1000) return '<1k';
    if (amount < 5000) return '1k-5k';
    if (amount < 10000) return '5k-10k';
    if (amount < 50000) return '10k-50k';
    if (amount < 100000) return '50k-100k';
    if (amount < 500000) return '100k-500k';
    if (amount < 1000000) return '500k-1M';
    return '>1M';
  }

  private async getConfigValue(key: string, defaultValue: any): Promise<any> {
    try {
      const config = await this.configService.getConfig({ key });
      return config?.value || defaultValue;
    } catch {
      return defaultValue;
    }
  }

  private getRolePermissions(role: string, resource: string, service?: string): string[] {
    const permissions: Record<string, string[]> = {
      user: ['account:read', 'transaction:read', 'profile:read'],
      partner: ['account:read', 'transaction:read', 'settlement:read', 'store:*'],
      captain: ['account:read', 'transaction:read', 'cod:*', 'location:update'],
      support: ['account:read', 'transaction:read', 'ticket:*', 'chat:read'],
      admin: ['*'],
      finance: ['wallet:*', 'payment:*', 'settlement:*', 'export:*'],
      hr: ['employee:*', 'payroll:read', 'export:*'],
      sec: ['*']
    };

    // Service-specific overrides
    if (service === 'DSH' && ['partner', 'captain'].includes(role)) {
      return [...(permissions[role] || []), 'order:*', 'delivery:*'];
    }

    if (service === 'ESF' && role === 'support') {
      return [...(permissions[role] || []), 'emergency:*', 'blood_request:*'];
    }

    return permissions[role] || [];
  }
}
