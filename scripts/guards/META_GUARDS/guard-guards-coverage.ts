#!/usr/bin/env tsx
/**
 * G-GUARDS-COVERAGE
 *
 * حارس حاكم للتأكد من تغطية 100% لجميع الحراس المطلوبة
 */

import * as fs from 'fs';
import * as path from 'path';
import { GuardIssue, GuardResult, GuardSeverity } from '../TYPES/guard-issue.types';

interface GuardInventory {
  guard_id: string;
  name: string;
  category: string;
  priority: string;
  status: string;
  layer: string;
  scope: string;
  owner: string;
  decision_ref: string;
  auto_activate: string;
  critical: string;
  description: string;
}

/**
 * قراءة GUARDS_INVENTORY.csv
 */
function readGuardsInventory(): GuardInventory[] {
  const inventoryPath = path.join(process.cwd(), 'guards', 'GUARDS_INVENTORY.csv');

  if (!fs.existsSync(inventoryPath)) {
    return [];
  }

  try {
    const content = fs.readFileSync(inventoryPath, 'utf-8');

    // تقسيم السطور + حذف السطور الفارغة والتعليقات
    const rawLines = content.split(/\r?\n/);
    const lines = rawLines.map((l) => l.trim()).filter((l) => l.length > 0 && !l.startsWith('#'));

    // لو الملف فاضي
    if (lines.length === 0) {
      return [];
    }

    // السطر الأول = الهيدر
    const headerLine = lines[0];
    if (!headerLine) {
      return [];
    }

    const headers = headerLine.split(',').map((h) => h.trim());
    const guards: GuardInventory[] = [];

    for (let i = 1; i < lines.length; i++) {
      const line = lines[i];
      // لو لأي سبب كان هذا الـ index غير معرّف نتخطّاه
      if (!line) continue;

      const values = line.split(',');
      const guard: Partial<GuardInventory> = {};

      headers.forEach((header: string, index: number) => {
        const key = header as keyof GuardInventory;
        const value = values[index];
        guard[key] = (value?.trim() ?? '') as string;
      });

      // التحقق من وجود الحقول المطلوبة
      if (guard.guard_id && guard.guard_id.length > 0) {
        guards.push(guard as GuardInventory);
      }
    }

    return guards;
  } catch (error) {
    console.error(`Error reading GUARDS_INVENTORY.csv: ${error}`);
    return [];
  }
}

/**
 * قراءة CRITICAL_GUARDS.json
 */
function readCriticalGuards(): string[] {
  const criticalPath = path.join(process.cwd(), 'guards', 'CRITICAL_GUARDS.json');

  if (!fs.existsSync(criticalPath)) {
    return [];
  }

  try {
    const content = fs.readFileSync(criticalPath, 'utf-8');
    const data = JSON.parse(content);

    return Array.isArray(data.critical_guards) ? data.critical_guards : [];
  } catch (error) {
    console.error(`Error reading CRITICAL_GUARDS.json: ${error}`);
    return [];
  }
}

/**
 * قراءة GUARDS_REGISTRY.json
 */
function readGuardsRegistry(): { guards?: Array<{ id: string }> } | null {
  const registryPath = path.join(process.cwd(), 'registry', 'GUARDS_REGISTRY.json');

  if (!fs.existsSync(registryPath)) {
    return null;
  }

  try {
    const content = fs.readFileSync(registryPath, 'utf-8');
    const data = JSON.parse(content);
    return data;
  } catch (error) {
    console.error(`Error reading GUARDS_REGISTRY.json: ${error}`);
    return null;
  }
}

/**
 * تشغيل حارس التغطية
 */
export async function runGuardsCoverageGuard(): Promise<GuardResult> {
  const startTime = Date.now();
  const issues: GuardIssue[] = [];

  // قراءة البيانات
  const inventory = readGuardsInventory();
  const criticalGuards = readCriticalGuards();
  const registry = readGuardsRegistry();

  // 1. التحقق من وجود جميع الحراس الحرجة في Inventory
  for (const criticalGuardId of criticalGuards) {
    const found = inventory.find((g) => g.guard_id === criticalGuardId);

    if (!found) {
      issues.push({
        guard_id: 'G-GUARDS-COVERAGE',
        severity: 'error_manual_dec' as GuardSeverity,
        file: 'guards/GUARDS_INVENTORY.csv',
        problem: `Critical guard ${criticalGuardId} missing from inventory`,
        explanation_ar: `الحارس الحرجة ${criticalGuardId} غير موجود في سجل الحراس. يجب إضافته فوراً.`,
        fix_hint_ar: `أضف الحارس ${criticalGuardId} إلى guards/GUARDS_INVENTORY.csv مع جميع الحقول المطلوبة.`,
        fix_recipe: {
          type: 'append_csv_row',
          csv_file: 'guards/GUARDS_INVENTORY.csv',
          csv_row: {
            guard_id: criticalGuardId,
            name: criticalGuardId.replace('G-', '').replace(/-/g, ' '),
            category: 'Security',
            priority: 'Critical',
            status: 'active',
            layer: 'runtime',
            scope: 'all',
            owner: 'security-team',
            decision_ref: 'DEC-GUARDS-PLACEHOLDER',
            auto_activate: 'true',
            critical: 'true',
            description: 'Critical guard - requires manual addition',
          },
        },
      });
    }
  }

  // 2. التحقق من تطابق Inventory مع Registry
  if (registry && registry.guards) {
    const registryGuardIds = registry.guards.map((g) => g.id);
    const inventoryGuardIds = inventory.map((g) => g.guard_id);

    // حراس في Registry غير موجودة في Inventory
    for (const registryGuardId of registryGuardIds) {
      if (!inventoryGuardIds.includes(registryGuardId)) {
        issues.push({
          guard_id: 'G-GUARDS-COVERAGE',
          severity: 'warning' as GuardSeverity,
          file: 'guards/GUARDS_INVENTORY.csv',
          problem: `Guard ${registryGuardId} in registry but not in inventory`,
          explanation_ar: `الحارس ${registryGuardId} موجود في GUARDS_REGISTRY.json لكن غير موجود في GUARDS_INVENTORY.csv. يجب إضافته للحفاظ على التزامن.`,
          fix_hint_ar: `أضف الحارس ${registryGuardId} إلى guards/GUARDS_INVENTORY.csv بناءً على بياناته في registry/GUARDS_REGISTRY.json.`,
        });
      }
    }
  }

  // 3. التحقق من الحراس المعطلة
  const disabledGuards = inventory.filter(
    (g) => g.status === 'disabled' || g.status === 'deprecated',
  );
  for (const disabledGuard of disabledGuards) {
    if (criticalGuards.includes(disabledGuard.guard_id)) {
      const lineNumber = inventory.findIndex((g) => g.guard_id === disabledGuard.guard_id) + 2; // +2 للرأس والترقيم من 1
      issues.push({
        guard_id: 'G-GUARDS-COVERAGE',
        severity: 'error_manual_dec' as GuardSeverity,
        file: 'guards/GUARDS_INVENTORY.csv',
        line: lineNumber > 1 ? lineNumber : undefined,
        problem: `Critical guard ${disabledGuard.guard_id} is disabled`,
        explanation_ar: `الحارس الحرجة ${disabledGuard.guard_id} معطل. لا يمكن تعطيل الحراس الحرجة بدون قرار SSoT.`,
        fix_hint_ar: `إما قم بتفعيل الحارس (status=active) أو احصل على قرار SSoT لتعطيله.`,
        fix_recipe: {
          type: 'replace_in_file',
          file: 'guards/GUARDS_INVENTORY.csv',
          old_string: `${disabledGuard.guard_id},${disabledGuard.name},${disabledGuard.category},${disabledGuard.priority},${disabledGuard.status}`,
          new_string: `${disabledGuard.guard_id},${disabledGuard.name},${disabledGuard.category},${disabledGuard.priority},active`,
        },
      });
    }
  }

  const endTime = Date.now();
  const executionTime = endTime - startTime;

  // حساب الملخص
  const summary = {
    total: issues.length,
    errors: issues.filter((i) => i.severity.startsWith('error')).length,
    warnings: issues.filter((i) => i.severity === 'warning').length,
    auto_fixable: issues.filter((i) => i.severity === 'error_auto_fixable').length,
    manual_dec: issues.filter((i) => i.severity === 'error_manual_dec').length,
  };

  return {
    guard_id: 'G-GUARDS-COVERAGE',
    guard_name: 'Guards Coverage',
    issues,
    summary,
    execution_time_ms: executionTime,
  };
}

// تشغيل الحارس إذا تم استدعاؤه مباشرة
if (require.main === module) {
  runGuardsCoverageGuard()
    .then((result) => {
      console.log(JSON.stringify(result, null, 2));

      if (result.summary.errors > 0) {
        process.exit(1);
      } else {
        process.exit(0);
      }
    })
    .catch((error) => {
      console.error('Error:', error);
      process.exit(1);
    });
}
