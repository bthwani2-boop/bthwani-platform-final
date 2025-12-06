#!/usr/bin/env tsx
/**
 * G-GUARDS-REGISTRY
 *
 * حارس حاكم للتأكد من تطابق GUARDS_INVENTORY.csv مع GUARDS_REGISTRY.json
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

interface GuardRegistry {
  id: string;
  name: string;
  category?: string;
  priority?: string;
  status?: string;
  enabled?: boolean;
  autoActivate?: boolean;
  [key: string]: string | boolean | undefined;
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
    const lines = content.split(/\r?\n/).filter((line) => line.trim() && !line.startsWith('#'));
    const headers = lines[0]?.split(',').map((h) => h.trim()) || [];

    if (headers.length === 0) {
      return [];
    }

    const guards: GuardInventory[] = [];

    for (let i = 1; i < lines.length; i++) {
      const line = lines[i];
      if (!line) continue;

      const values = line.split(',');
      const guard: Partial<GuardInventory> = {};

      headers.forEach((header, index) => {
        const key = header as keyof GuardInventory;
        const value = values[index];
        guard[key] = (value?.trim() ?? '') as string;
      });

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
 * قراءة GUARDS_REGISTRY.json
 */
function readGuardsRegistry(): GuardRegistry[] {
  const registryPath = path.join(process.cwd(), 'registry', 'GUARDS_REGISTRY.json');

  if (!fs.existsSync(registryPath)) {
    return [];
  }

  try {
    const content = fs.readFileSync(registryPath, 'utf-8');
    const data = JSON.parse(content);

    return Array.isArray(data.guards) ? data.guards : [];
  } catch (error) {
    console.error(`Error reading GUARDS_REGISTRY.json: ${error}`);
    return [];
  }
}

/**
 * مقارنة القيم
 */
function compareValues(
  inventoryValue: string,
  registryValue: string | boolean | undefined,
): boolean {
  if (registryValue === undefined || registryValue === null) {
    return true; // Registry قد لا يحتوي على كل الحقول
  }

  const normalizedInventory = inventoryValue.toLowerCase().trim();
  const normalizedRegistry = String(registryValue).toLowerCase().trim();

  return normalizedInventory === normalizedRegistry;
}

/**
 * تشغيل حارس Registry
 */
export async function runGuardsRegistryGuard(): Promise<GuardResult> {
  const startTime = Date.now();
  const issues: GuardIssue[] = [];

  const inventory = readGuardsInventory();
  const registry = readGuardsRegistry();

  const inventoryMap = new Map(inventory.map((g) => [g.guard_id, g]));
  const registryMap = new Map(registry.map((g) => [g.id, g]));

  // 1. حراس في Inventory غير موجودة في Registry
  for (const guard of inventory) {
    if (!registryMap.has(guard.guard_id)) {
      issues.push({
        guard_id: 'G-GUARDS-REGISTRY',
        severity: 'warning' as GuardSeverity,
        file: 'registry/GUARDS_REGISTRY.json',
        problem: `Guard ${guard.guard_id} in inventory but not in registry`,
        explanation_ar: `الحارس ${guard.guard_id} موجود في GUARDS_INVENTORY.csv لكن غير موجود في GUARDS_REGISTRY.json.`,
        fix_hint_ar: `أضف الحارس ${guard.guard_id} إلى registry/GUARDS_REGISTRY.json للحفاظ على التزامن.`,
      });
    }
  }

  // 2. حراس في Registry غير موجودة في Inventory
  for (const guard of registry) {
    if (!inventoryMap.has(guard.id)) {
      issues.push({
        guard_id: 'G-GUARDS-REGISTRY',
        severity: 'warning' as GuardSeverity,
        file: 'guards/GUARDS_INVENTORY.csv',
        problem: `Guard ${guard.id} in registry but not in inventory`,
        explanation_ar: `الحارس ${guard.id} موجود في GUARDS_REGISTRY.json لكن غير موجود في GUARDS_INVENTORY.csv.`,
        fix_hint_ar: `أضف الحارس ${guard.id} إلى guards/GUARDS_INVENTORY.csv للحفاظ على التزامن.`,
      });
    }
  }

  // 3. مقارنة القيم المشتركة
  for (const guard of inventory) {
    const registryGuard = registryMap.get(guard.guard_id);

    if (registryGuard) {
      // مقارنة الاسم
      if (!compareValues(guard.name, registryGuard.name)) {
        issues.push({
          guard_id: 'G-GUARDS-REGISTRY',
          severity: 'warning' as GuardSeverity,
          file: 'guards/GUARDS_INVENTORY.csv',
          problem: `Guard ${guard.guard_id} name mismatch: inventory="${guard.name}", registry="${registryGuard.name}"`,
          explanation_ar: `الحارس ${guard.guard_id} له اسم مختلف بين Inventory و Registry.`,
          fix_hint_ar: `وحّد اسم الحارس ${guard.guard_id} في كلا الملفين.`,
        });
      }

      // مقارنة الأولوية
      if (registryGuard.priority && !compareValues(guard.priority, registryGuard.priority)) {
        issues.push({
          guard_id: 'G-GUARDS-REGISTRY',
          severity: 'warning' as GuardSeverity,
          file: 'guards/GUARDS_INVENTORY.csv',
          problem: `Guard ${guard.guard_id} priority mismatch: inventory="${guard.priority}", registry="${registryGuard.priority}"`,
          explanation_ar: `الحارس ${guard.guard_id} له أولوية مختلفة بين Inventory و Registry.`,
          fix_hint_ar: `وحّد أولوية الحارس ${guard.guard_id} في كلا الملفين.`,
        });
      }

      // مقارنة الحالة
      const registryStatus =
        registryGuard.status || (registryGuard.enabled ? 'active' : 'disabled');
      if (!compareValues(guard.status, registryStatus)) {
        issues.push({
          guard_id: 'G-GUARDS-REGISTRY',
          severity: 'error_auto_fixable' as GuardSeverity,
          file: 'guards/GUARDS_INVENTORY.csv',
          problem: `Guard ${guard.guard_id} status mismatch: inventory="${guard.status}", registry="${registryStatus}"`,
          explanation_ar: `الحارس ${guard.guard_id} له حالة مختلفة بين Inventory و Registry.`,
          fix_hint_ar: `وحّد حالة الحارس ${guard.guard_id} في كلا الملفين.`,
        });
      }

      // مقارنة auto_activate
      const registryAutoActivate =
        registryGuard.autoActivate !== undefined ? String(registryGuard.autoActivate) : '';
      if (registryAutoActivate && !compareValues(guard.auto_activate, registryAutoActivate)) {
        issues.push({
          guard_id: 'G-GUARDS-REGISTRY',
          severity: 'warning' as GuardSeverity,
          file: 'guards/GUARDS_INVENTORY.csv',
          problem: `Guard ${guard.guard_id} auto_activate mismatch: inventory="${guard.auto_activate}", registry="${registryAutoActivate}"`,
          explanation_ar: `الحارس ${guard.guard_id} له إعداد auto_activate مختلف بين Inventory و Registry.`,
          fix_hint_ar: `وحّد إعداد auto_activate للحارس ${guard.guard_id} في كلا الملفين.`,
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
    guard_id: 'G-GUARDS-REGISTRY',
    guard_name: 'Guards Registry',
    issues,
    summary,
    execution_time_ms: executionTime,
  };
}

if (require.main === module) {
  runGuardsRegistryGuard()
    .then((result) => {
      console.log(JSON.stringify(result, null, 2));
      process.exit(result.summary.errors > 0 ? 1 : 0);
    })
    .catch((error) => {
      console.error('Error:', error);
      process.exit(1);
    });
}
