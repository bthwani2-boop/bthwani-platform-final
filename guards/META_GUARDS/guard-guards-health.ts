#!/usr/bin/env tsx
/**
 * G-GUARDS-HEALTH
 *
 * حارس حاكم لمراقبة صحة الحراس وأدائها
 */

import * as fs from 'fs';
import * as path from 'path';
import { GuardIssue, GuardResult, GuardSeverity } from '../TYPES/guard-issue.types';

interface GuardHealthMetrics {
  guard_id: string;
  execution_count: number;
  success_count: number;
  failure_count: number;
  avg_execution_time_ms: number;
  last_execution: string;
  last_success: string;
  last_failure: string;
  issues_found: number;
  auto_fixed: number;
}

/**
 * قراءة تقرير صحة الحراس
 */
function readHealthReport(): Record<string, GuardHealthMetrics> {
  const reportPath = path.join(process.cwd(), 'guards', 'REPORTS', 'guards-health-report.json');

  if (!fs.existsSync(reportPath)) {
    return {};
  }

  try {
    const content = fs.readFileSync(reportPath, 'utf-8');
    const data = JSON.parse(content);
    return typeof data === 'object' && data !== null ? data : {};
  } catch (error) {
    console.error(`Error reading guards-health-report.json: ${error}`);
    return {};
  }
}

/**
 * قراءة GUARDS_INVENTORY.csv
 */
function readGuardsInventory(): string[] {
  const inventoryPath = path.join(process.cwd(), 'guards', 'GUARDS_INVENTORY.csv');

  if (!fs.existsSync(inventoryPath)) {
    return [];
  }

  try {
    const content = fs.readFileSync(inventoryPath, 'utf-8');
    const lines = content.split(/\r?\n/).filter((line) => line.trim() && !line.startsWith('#'));

    if (lines.length === 0) {
      return [];
    }

    return lines
      .slice(1)
      .map((line) => {
        const values = line.split(',');
        return values[0]?.trim() || '';
      })
      .filter((id) => id && id.length > 0);
  } catch (error) {
    console.error(`Error reading GUARDS_INVENTORY.csv: ${error}`);
    return [];
  }
}

/**
 * تشغيل حارس الصحة
 */
export async function runGuardsHealthGuard(): Promise<GuardResult> {
  const startTime = Date.now();
  const issues: GuardIssue[] = [];

  const inventory = readGuardsInventory();
  const healthMetrics = readHealthReport();

  // 1. كشف الحراس التي لا توجد لها بيانات صحة
  for (const guardId of inventory) {
    if (!healthMetrics[guardId]) {
      issues.push({
        guard_id: 'G-GUARDS-HEALTH',
        severity: 'warning' as GuardSeverity,
        file: 'guards/REPORTS/guards-health-report.json',
        problem: `Guard ${guardId} has no health metrics`,
        explanation_ar: `الحارس ${guardId} لا توجد له بيانات صحة. قد يكون غير مستخدم أو معطلاً.`,
        fix_hint_ar: `تأكد من أن الحارس ${guardId} يعمل بشكل صحيح. إذا كان معطلاً، حدّث status في GUARDS_INVENTORY.csv.`,
      });
    }
  }

  // 2. كشف الحراس التي تفشل باستمرار (>50% فشل)
  for (const [guardId, metrics] of Object.entries(healthMetrics)) {
    if (metrics.execution_count > 10) {
      const failureRate = metrics.failure_count / metrics.execution_count;

      if (failureRate > 0.5) {
        issues.push({
          guard_id: 'G-GUARDS-HEALTH',
          severity: 'error_manual_dec' as GuardSeverity,
          file: 'guards/REPORTS/guards-health-report.json',
          problem: `Guard ${guardId} has high failure rate: ${Math.round(failureRate * 100)}%`,
          explanation_ar: `الحارس ${guardId} يفشل بنسبة ${Math.round(failureRate * 100)}% من المرات. يحتاج مراجعة فورية.`,
          fix_hint_ar: `راجع الحارس ${guardId} وأصلح المشاكل. إذا كان الحارس غير ضروري، عطّله في GUARDS_INVENTORY.csv.`,
        });
      }
    }
  }

  // 3. كشف الحراس البطيئة (>5 ثواني متوسط)
  for (const [guardId, metrics] of Object.entries(healthMetrics)) {
    if (metrics.avg_execution_time_ms > 5000) {
      issues.push({
        guard_id: 'G-GUARDS-HEALTH',
        severity: 'warning' as GuardSeverity,
        file: 'guards/REPORTS/guards-health-report.json',
        problem: `Guard ${guardId} is slow: ${Math.round(metrics.avg_execution_time_ms)}ms average`,
        explanation_ar: `الحارس ${guardId} بطيء (${Math.round(metrics.avg_execution_time_ms)}ms متوسط). قد يؤثر على أداء النظام.`,
        fix_hint_ar: `حسّن أداء الحارس ${guardId} أو فكّر في تحسينه أو تقسيمه إلى حراس أصغر.`,
      });
    }
  }

  // 4. كشف الحراس التي لا تنتج أي نتائج
  for (const [guardId, metrics] of Object.entries(healthMetrics)) {
    if (metrics.execution_count > 20 && metrics.issues_found === 0) {
      issues.push({
        guard_id: 'G-GUARDS-HEALTH',
        severity: 'warning' as GuardSeverity,
        file: 'guards/REPORTS/guards-health-report.json',
        problem: `Guard ${guardId} found no issues in ${metrics.execution_count} executions`,
        explanation_ar: `الحارس ${guardId} لم يجد أي مشاكل في ${metrics.execution_count} تشغيل. قد يكون غير ضروري أو معطلاً.`,
        fix_hint_ar: `راجع الحارس ${guardId}. إذا كان غير ضروري، عطّله في GUARDS_INVENTORY.csv.`,
      });
    }
  }

  // 5. كشف الحراس التي لم تُشغّل منذ فترة طويلة (>30 يوم)
  const thirtyDaysAgo = Date.now() - 30 * 24 * 60 * 60 * 1000;
  for (const [guardId, metrics] of Object.entries(healthMetrics)) {
    if (metrics.last_execution) {
      const lastExecution = new Date(metrics.last_execution).getTime();
      if (lastExecution < thirtyDaysAgo) {
        issues.push({
          guard_id: 'G-GUARDS-HEALTH',
          severity: 'warning' as GuardSeverity,
          file: 'guards/REPORTS/guards-health-report.json',
          problem: `Guard ${guardId} has not been executed in over 30 days`,
          explanation_ar: `الحارس ${guardId} لم يُشغّل منذ أكثر من 30 يوم. قد يكون غير مستخدم.`,
          fix_hint_ar: `تأكد من أن الحارس ${guardId} لا يزال مطلوباً. إذا لم يكن كذلك، عطّله في GUARDS_INVENTORY.csv.`,
        });
      }
    }
  }

  const endTime = Date.now();
  const executionTime = endTime - startTime;

  const summary = {
    total: issues.length,
    errors: issues.filter((i) => i.severity.startsWith('error')).length,
    warnings: issues.filter((i) => i.severity === 'warning').length,
    auto_fixable: issues.filter((i) => i.severity === 'error_auto_fixable').length,
    manual_dec: issues.filter((i) => i.severity === 'error_manual_dec').length,
  };

  return {
    guard_id: 'G-GUARDS-HEALTH',
    guard_name: 'Guards Health',
    issues,
    summary,
    execution_time_ms: executionTime,
  };
}

if (require.main === module) {
  runGuardsHealthGuard()
    .then((result) => {
      console.log(JSON.stringify(result, null, 2));
      process.exit(result.summary.errors > 0 ? 1 : 0);
    })
    .catch((error) => {
      console.error('Error:', error);
      process.exit(1);
    });
}
