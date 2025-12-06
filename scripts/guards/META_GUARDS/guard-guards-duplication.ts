#!/usr/bin/env tsx
/**
 * G-GUARDS-DUPLICATION
 *
 * حارس حاكم لكشف الحراس المكررة أو المتداخلة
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
        const key = header.trim() as keyof GuardInventory;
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
 * تحليل الوصف للكشف عن التداخل
 */
function analyzeDescriptionOverlap(desc1: string, desc2: string): number {
  const words1 = desc1.toLowerCase().split(/\s+/);
  const words2 = desc2.toLowerCase().split(/\s+/);

  const commonWords = words1.filter((word) => words2.includes(word));
  const totalWords = new Set([...words1, ...words2]).size;

  return commonWords.length / totalWords;
}

/**
 * تحليل النطاق للكشف عن التداخل
 */
function analyzeScopeOverlap(scope1: string, scope2: string): boolean {
  if (scope1 === 'all' || scope2 === 'all') {
    return true;
  }

  const scopes1 = scope1.split(',').map((s) => s.trim());
  const scopes2 = scope2.split(',').map((s) => s.trim());

  return scopes1.some((s) => scopes2.includes(s));
}

/**
 * تشغيل حارس التكرار
 */
export async function runGuardsDuplicationGuard(): Promise<GuardResult> {
  const startTime = Date.now();
  const issues: GuardIssue[] = [];

  const inventory = readGuardsInventory();
  const activeGuards = inventory.filter((g) => g.status === 'active');

  // 1. كشف الحراس بنفس الاسم أو وصف مشابه جداً
  for (let i = 0; i < activeGuards.length; i++) {
    for (let j = i + 1; j < activeGuards.length; j++) {
      const guard1 = activeGuards[i];
      const guard2 = activeGuards[j];

      // نفس الاسم
      if (
        guard1.name.toLowerCase() === guard2.name.toLowerCase() &&
        guard1.guard_id !== guard2.guard_id
      ) {
        issues.push({
          guard_id: 'G-GUARDS-DUPLICATION',
          severity: 'error_manual_dec' as GuardSeverity,
          file: 'guards/GUARDS_INVENTORY.csv',
          problem: `Duplicate guard names: ${guard1.guard_id} and ${guard2.guard_id} have same name`,
          explanation_ar: `الحارسان ${guard1.guard_id} و ${guard2.guard_id} لهما نفس الاسم. يجب دمجها أو إعادة تسمية أحدهما.`,
          fix_hint_ar: `إما دمج الحارسين في حارس واحد أو إعادة تسمية أحدهما ليعكس الفرق بينهما.`,
        });
      }

      // وصف مشابه جداً (>80% تداخل)
      const overlap = analyzeDescriptionOverlap(guard1.description, guard2.description);
      if (overlap > 0.8 && guard1.guard_id !== guard2.guard_id) {
        issues.push({
          guard_id: 'G-GUARDS-DUPLICATION',
          severity: 'warning' as GuardSeverity,
          file: 'guards/GUARDS_INVENTORY.csv',
          problem: `Similar guard descriptions: ${guard1.guard_id} and ${guard2.guard_id} have ${Math.round(overlap * 100)}% overlap`,
          explanation_ar: `الحارسان ${guard1.guard_id} و ${guard2.guard_id} لهما وصف متشابه جداً (${Math.round(overlap * 100)}% تداخل). قد يكونان مكررين.`,
          fix_hint_ar: `راجع الحارسين وتأكد من أنهما مختلفان. إذا كانا مكررين، دمجها في حارس واحد.`,
        });
      }

      // نفس النطاق والطبقة والفئة
      if (
        guard1.scope === guard2.scope &&
        guard1.layer === guard2.layer &&
        guard1.category === guard2.category &&
        guard1.guard_id !== guard2.guard_id
      ) {
        const scopeOverlap = analyzeScopeOverlap(guard1.scope, guard2.scope);
        if (scopeOverlap) {
          issues.push({
            guard_id: 'G-GUARDS-DUPLICATION',
            severity: 'warning' as GuardSeverity,
            file: 'guards/GUARDS_INVENTORY.csv',
            problem: `Overlapping guards: ${guard1.guard_id} and ${guard2.guard_id} have same scope, layer, and category`,
            explanation_ar: `الحارسان ${guard1.guard_id} و ${guard2.guard_id} لهما نفس النطاق والطبقة والفئة. قد يكونان مكررين.`,
            fix_hint_ar: `راجع الحارسين وتأكد من أنهما مختلفان. إذا كانا مكررين، دمجها في حارس واحد.`,
          });
        }
      }
    }
  }

  // 2. كشف الحراس المعطلة التي لها بديل نشط
  const disabledGuards = inventory.filter(
    (g) => g.status === 'disabled' || g.status === 'deprecated',
  );
  for (const disabledGuard of disabledGuards) {
    const similarActive = activeGuards.find((active) => {
      const overlap = analyzeDescriptionOverlap(disabledGuard.description, active.description);
      return overlap > 0.7 && analyzeScopeOverlap(disabledGuard.scope, active.scope);
    });

    if (similarActive) {
      issues.push({
        guard_id: 'G-GUARDS-DUPLICATION',
        severity: 'warning' as GuardSeverity,
        file: 'guards/GUARDS_INVENTORY.csv',
        problem: `Disabled guard ${disabledGuard.guard_id} has similar active guard ${similarActive.guard_id}`,
        explanation_ar: `الحارس المعطل ${disabledGuard.guard_id} له حارس نشط مشابه ${similarActive.guard_id}. يمكن حذف الحارس المعطل نهائياً.`,
        fix_hint_ar: `إذا كان الحارس المعطل ${disabledGuard.guard_id} لا يزال مطلوباً، فعّله. وإلا احذفه نهائياً من GUARDS_INVENTORY.csv.`,
        fix_recipe: {
          type: 'replace_in_file',
          file: 'guards/GUARDS_INVENTORY.csv',
          old_string: `${disabledGuard.guard_id},${disabledGuard.name},${disabledGuard.category},${disabledGuard.priority},${disabledGuard.status}`,
          new_string: `# ${disabledGuard.guard_id},${disabledGuard.name},${disabledGuard.category},${disabledGuard.priority},removed`,
        },
      });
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
    guard_id: 'G-GUARDS-DUPLICATION',
    guard_name: 'Guards Duplication',
    issues,
    summary,
    execution_time_ms: executionTime,
  };
}

if (require.main === module) {
  runGuardsDuplicationGuard()
    .then((result) => {
      console.log(JSON.stringify(result, null, 2));
      process.exit(result.summary.errors > 0 ? 1 : 0);
    })
    .catch((error) => {
      console.error('Error:', error);
      process.exit(1);
    });
}
