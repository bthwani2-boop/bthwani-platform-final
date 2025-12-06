#!/usr/bin/env tsx
/**
 * G-INTEGRATION-COMPLETE
 *
 * حارس حاكم للتحقق من اكتمال التكامل بدقة 100%
 * يفحص: Service-to-service integration, External integrations, Integration tests
 */

import * as fs from 'fs';
import * as path from 'path';
import { GuardIssue, GuardResult, GuardSeverity } from '../TYPES/guard-issue.types';

/**
 * قراءة تكاملات الخدمات من الكود
 */
function checkServiceIntegrations(): GuardIssue[] {
  const issues: GuardIssue[] = [];
  const servicesDir = path.join(process.cwd(), 'services');

  if (!fs.existsSync(servicesDir)) {
    return issues;
  }

  // قائمة التكاملات المطلوبة
  const requiredIntegrations: Record<string, string[]> = {
    DSH: ['WLT', 'NOTIFICATIONS'],
    ARB: ['WLT', 'DSH'],
    KNZ: ['WLT', 'DSH', 'ARB'],
    SND: ['WLT', 'DSH'],
    MRF: ['DSH', 'WLT'],
  };

  const serviceDirs = fs
    .readdirSync(servicesDir)
    .filter(
      (dir) => dir.startsWith('srv-') && fs.statSync(path.join(servicesDir, dir)).isDirectory(),
    );

  for (const serviceDir of serviceDirs) {
    const serviceCode = serviceDir.replace('srv-', '').toUpperCase();
    const servicePath = path.join(servicesDir, serviceDir);
    const srcPath = path.join(servicePath, 'src');
    const adaptersPath = path.join(srcPath, 'application', 'adapters');

    const required = requiredIntegrations[serviceCode] || [];

    for (const requiredIntegration of required) {
      // البحث عن adapters أو services التي تشير إلى التكامل
      const hasAdapter =
        fs.existsSync(adaptersPath) &&
        fs
          .readdirSync(adaptersPath)
          .some((file) => file.toLowerCase().includes(requiredIntegration.toLowerCase()));

      // البحث في الكود عن استخدامات التكامل
      let hasIntegration = false;
      if (fs.existsSync(srcPath)) {
        hasIntegration = searchForIntegration(srcPath, requiredIntegration);
      }

      if (!hasAdapter && !hasIntegration) {
        issues.push({
          guard_id: 'G-INTEGRATION-COMPLETE',
          severity: 'error_manual_dec' as GuardSeverity,
          service_code: serviceCode,
          file: `services/${serviceDir}/src/application/adapters`,
          problem: `Service ${serviceCode} missing integration with ${requiredIntegration}`,
          explanation_ar: `الخدمة ${serviceCode} لا تحتوي على تكامل مع ${requiredIntegration}. يجب إضافة adapter أو service للتكامل.`,
          fix_hint_ar: `أنشئ adapter في services/${serviceDir}/src/application/adapters/ للتكامل مع ${requiredIntegration}.`,
        });
      }
    }
  }

  return issues;
}

/**
 * البحث عن التكامل في الكود
 */
function searchForIntegration(dirPath: string, integrationName: string): boolean {
  try {
    const files = fs.readdirSync(dirPath, { recursive: true });

    for (const file of files) {
      const fileStr = typeof file === 'string' ? file : file.toString();
      if (fileStr.endsWith('.ts') || fileStr.endsWith('.tsx')) {
        const filePath = path.join(dirPath, fileStr);
        try {
          const content = fs.readFileSync(filePath, 'utf-8');
          if (
            content.includes(integrationName) ||
            content.toLowerCase().includes(integrationName.toLowerCase())
          ) {
            return true;
          }
        } catch {
          // Ignore read errors
        }
      }
    }
  } catch {
    // Ignore directory read errors
  }

  return false;
}

/**
 * التحقق من وجود integration tests
 */
function checkIntegrationTests(): GuardIssue[] {
  const issues: GuardIssue[] = [];
  const testDir = path.join(process.cwd(), 'test', 'integration');

  if (!fs.existsSync(testDir)) {
    issues.push({
      guard_id: 'G-INTEGRATION-COMPLETE',
      severity: 'warning' as GuardSeverity,
      file: 'test/integration',
      problem: 'Integration tests directory missing',
      explanation_ar:
        'مجلد integration tests غير موجود. يجب إضافة integration tests لضمان التكامل الصحيح.',
      fix_hint_ar: 'أنشئ مجلد test/integration/ وأضف integration tests لجميع التكاملات.',
    });
    return issues;
  }

  const testFiles = fs
    .readdirSync(testDir)
    .filter((file) => file.endsWith('.spec.ts') || file.endsWith('.test.ts'));

  if (testFiles.length === 0) {
    issues.push({
      guard_id: 'G-INTEGRATION-COMPLETE',
      severity: 'warning' as GuardSeverity,
      file: 'test/integration',
      problem: 'No integration tests found',
      explanation_ar: 'لا توجد integration tests. يجب إضافة integration tests لجميع التكاملات.',
      fix_hint_ar: 'أضف integration tests في test/integration/ لجميع التكاملات بين الخدمات.',
    });
  }

  return issues;
}

/**
 * التحقق من external integrations
 */
function checkExternalIntegrations(): GuardIssue[] {
  const issues: GuardIssue[] = [];
  const sharedDir = path.join(process.cwd(), 'src', 'shared');

  // قائمة التكاملات الخارجية المطلوبة
  const requiredExternalIntegrations = [
    'EMAIL', // Email providers
    'SMS', // SMS providers
    'PAYMENT', // Payment gateways
  ];

  if (!fs.existsSync(sharedDir)) {
    return issues;
  }

  const adaptersDir = path.join(sharedDir, 'adapters');
  if (!fs.existsSync(adaptersDir)) {
    issues.push({
      guard_id: 'G-INTEGRATION-COMPLETE',
      severity: 'warning' as GuardSeverity,
      file: 'src/shared/adapters',
      problem: 'Adapters directory missing',
      explanation_ar: 'مجلد adapters غير موجود. يجب إضافة adapters للتكاملات الخارجية.',
      fix_hint_ar: 'أنشئ مجلد src/shared/adapters/ وأضف adapters لجميع التكاملات الخارجية.',
    });
    return issues;
  }

  const adapters = fs.readdirSync(adaptersDir);

  for (const integration of requiredExternalIntegrations) {
    const hasAdapter = adapters.some((adapter) =>
      adapter.toLowerCase().includes(integration.toLowerCase()),
    );

    if (!hasAdapter) {
      issues.push({
        guard_id: 'G-INTEGRATION-COMPLETE',
        severity: 'warning' as GuardSeverity,
        file: `src/shared/adapters/${integration.toLowerCase()}`,
        problem: `External integration ${integration} missing adapter`,
        explanation_ar: `تكامل ${integration} الخارجي لا يحتوي على adapter. يجب إضافة adapter للتكامل.`,
        fix_hint_ar: `أنشئ adapter في src/shared/adapters/ للتكامل مع ${integration}.`,
      });
    }
  }

  return issues;
}

/**
 * تشغيل حارس اكتمال التكامل
 */
export async function runIntegrationCompleteGuard(): Promise<GuardResult> {
  const startTime = Date.now();
  const issues: GuardIssue[] = [];

  // جمع جميع الفحوصات
  issues.push(...checkServiceIntegrations());
  issues.push(...checkIntegrationTests());
  issues.push(...checkExternalIntegrations());

  // حساب الملخص
  const summary = {
    total: issues.length,
    errors: issues.filter(
      (i) => i.severity === 'error_auto_fixable' || i.severity === 'error_manual_dec',
    ).length,
    warnings: issues.filter((i) => i.severity === 'warning').length,
    auto_fixable: issues.filter((i) => i.severity === 'error_auto_fixable').length,
    manual_dec: issues.filter((i) => i.severity === 'error_manual_dec').length,
  };

  const endTime = Date.now();
  const executionTime = endTime - startTime;

  return {
    guard_id: 'G-INTEGRATION-COMPLETE',
    guard_name: 'Integration Complete Guard',
    issues,
    summary,
    execution_time_ms: executionTime,
  };
}

// تشغيل الحارس إذا تم استدعاؤه مباشرة
if (require.main === module) {
  runIntegrationCompleteGuard()
    .then((result) => {
      console.log(JSON.stringify(result, null, 2));
      process.exit(result.summary.errors > 0 ? 1 : 0);
    })
    .catch((error) => {
      console.error('Error running guard:', error);
      process.exit(1);
    });
}
