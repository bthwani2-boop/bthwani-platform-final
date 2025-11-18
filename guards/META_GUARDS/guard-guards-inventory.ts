#!/usr/bin/env tsx
/**
 * G-GUARDS-INVENTORY
 * 
 * حارس حاكم للتأكد من تسجيل جميع الحراس في GUARDS_INVENTORY.csv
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

  const content = fs.readFileSync(inventoryPath, 'utf-8');
  const lines = content.split('\n').filter(line => line.trim() && !line.startsWith('#'));
  const headers = lines[0]?.split(',').map(h => h.trim()) || [];
  
  const guards: GuardInventory[] = [];
  
  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(',');
    const guard: any = {};
    
    headers.forEach((header, index) => {
      guard[header] = values[index]?.trim() || '';
    });
    
    if (guard.guard_id) {
      guards.push(guard as GuardInventory);
    }
  }
  
  return guards;
}

/**
 * البحث عن ملفات الحراس في scripts/guards/
 */
function findGuardFiles(): string[] {
  const guardsDir = path.join(process.cwd(), 'scripts', 'guards');
  
  if (!fs.existsSync(guardsDir)) {
    return [];
  }

  const files: string[] = [];
  
  function scanDir(dir: string) {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    
    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      
      if (entry.isDirectory()) {
        scanDir(fullPath);
      } else if (entry.name.endsWith('.ts') || entry.name.endsWith('.js') || entry.name.endsWith('.py')) {
        if (entry.name.includes('guard') || entry.name.includes('Guard')) {
          files.push(fullPath);
        }
      }
    }
  }
  
  scanDir(guardsDir);
  return files;
}

/**
 * استخراج guard_id من ملف
 */
function extractGuardIdFromFile(filePath: string): string | null {
  try {
    const content = fs.readFileSync(filePath, 'utf-8');
    
    // البحث عن guard_id في التعليقات أو الكود
    const guardIdMatch = content.match(/guard[_-]?id['":\s]*=?\s*['"](G-[A-Z0-9/≤≥=<>-]+)['"]/i);
    if (guardIdMatch) {
      return guardIdMatch[1];
    }
    
    // البحث عن guard_id في اسم الملف
    const fileName = path.basename(filePath, path.extname(filePath));
    const fileNameMatch = fileName.match(/guard[_-]?([A-Z0-9/≤≥=<>-]+)/i);
    if (fileNameMatch) {
      return `G-${fileNameMatch[1].toUpperCase().replace(/_/g, '-')}`;
    }
  } catch (error) {
    // تجاهل الأخطاء
  }
  
  return null;
}

/**
 * تشغيل حارس السجل
 */
export async function runGuardsInventoryGuard(): Promise<GuardResult> {
  const startTime = Date.now();
  const issues: GuardIssue[] = [];

  const inventory = readGuardsInventory();
  const inventoryGuardIds = new Set(inventory.map(g => g.guard_id));
  const guardFiles = findGuardFiles();

  // 1. التحقق من الحقول المطلوبة
  const requiredFields = ['guard_id', 'name', 'category', 'priority', 'status', 'layer', 'scope'];
  
  for (const guard of inventory) {
    for (const field of requiredFields) {
      if (!guard[field as keyof GuardInventory] || guard[field as keyof GuardInventory] === '') {
        issues.push({
          guard_id: 'G-GUARDS-INVENTORY',
          severity: 'error_auto_fixable' as GuardSeverity,
          file: 'guards/GUARDS_INVENTORY.csv',
          problem: `Guard ${guard.guard_id} missing required field: ${field}`,
          explanation_ar: `الحارس ${guard.guard_id} يفتقد الحقل المطلوب ${field}. يجب إكمال جميع الحقول المطلوبة.`,
          fix_hint_ar: `أضف قيمة للحقل ${field} في السطر الخاص بالحارس ${guard.guard_id} في GUARDS_INVENTORY.csv.`,
        });
      }
    }
  }

  // 2. التحقق من صحة القيم
  const validStatuses = ['active', 'deprecated', 'disabled', 'pending'];
  const validPriorities = ['Critical', 'High', 'Medium', 'Low'];
  const validLayers = ['local', 'openapi', 'ssot', 'ci', 'runtime'];
  
  for (const guard of inventory) {
    if (!validStatuses.includes(guard.status)) {
      issues.push({
        guard_id: 'G-GUARDS-INVENTORY',
        severity: 'error_auto_fixable' as GuardSeverity,
        file: 'guards/GUARDS_INVENTORY.csv',
        problem: `Guard ${guard.guard_id} has invalid status: ${guard.status}`,
        explanation_ar: `الحارس ${guard.guard_id} له حالة غير صحيحة: ${guard.status}. يجب أن تكون واحدة من: ${validStatuses.join(', ')}.`,
        fix_hint_ar: `غيّر حالة الحارس ${guard.guard_id} إلى واحدة من القيم الصحيحة: ${validStatuses.join(', ')}.`,
        fix_recipe: {
          type: 'replace_in_file',
          file: 'guards/GUARDS_INVENTORY.csv',
          old_string: `${guard.guard_id},${guard.name},${guard.category},${guard.priority},${guard.status}`,
          new_string: `${guard.guard_id},${guard.name},${guard.category},${guard.priority},active`
        }
      });
    }

    if (!validPriorities.includes(guard.priority)) {
      issues.push({
        guard_id: 'G-GUARDS-INVENTORY',
        severity: 'error_auto_fixable' as GuardSeverity,
        file: 'guards/GUARDS_INVENTORY.csv',
        problem: `Guard ${guard.guard_id} has invalid priority: ${guard.priority}`,
        explanation_ar: `الحارس ${guard.guard_id} له أولوية غير صحيحة: ${guard.priority}. يجب أن تكون واحدة من: ${validPriorities.join(', ')}.`,
        fix_hint_ar: `غيّر أولوية الحارس ${guard.guard_id} إلى واحدة من القيم الصحيحة: ${validPriorities.join(', ')}.`,
      });
    }

    if (!validLayers.includes(guard.layer)) {
      issues.push({
        guard_id: 'G-GUARDS-INVENTORY',
        severity: 'error_auto_fixable' as GuardSeverity,
        file: 'guards/GUARDS_INVENTORY.csv',
        problem: `Guard ${guard.guard_id} has invalid layer: ${guard.layer}`,
        explanation_ar: `الحارس ${guard.guard_id} له طبقة غير صحيحة: ${guard.layer}. يجب أن تكون واحدة من: ${validLayers.join(', ')}.`,
        fix_hint_ar: `غيّر طبقة الحارس ${guard.guard_id} إلى واحدة من القيم الصحيحة: ${validLayers.join(', ')}.`,
      });
    }
  }

  // 3. كشف الحراس المكررة في السجل
  const guardIdCounts = new Map<string, number>();
  for (const guard of inventory) {
    guardIdCounts.set(guard.guard_id, (guardIdCounts.get(guard.guard_id) || 0) + 1);
  }

  for (const [guardId, count] of guardIdCounts.entries()) {
    if (count > 1) {
      issues.push({
        guard_id: 'G-GUARDS-INVENTORY',
        severity: 'error_manual_dec' as GuardSeverity,
        file: 'guards/GUARDS_INVENTORY.csv',
        problem: `Guard ${guardId} appears ${count} times in inventory`,
        explanation_ar: `الحارس ${guardId} يظهر ${count} مرات في السجل. يجب أن يكون فريداً.`,
        fix_hint_ar: `احذف التكرارات الإضافية للحارس ${guardId} من GUARDS_INVENTORY.csv، واحتفظ بنسخة واحدة فقط.`,
      });
    }
  }

  // 4. البحث عن ملفات حراس غير مسجلة
  for (const filePath of guardFiles) {
    const guardId = extractGuardIdFromFile(filePath);
    if (guardId && !inventoryGuardIds.has(guardId)) {
      issues.push({
        guard_id: 'G-GUARDS-INVENTORY',
        severity: 'warning' as GuardSeverity,
        file: filePath,
        problem: `Guard file found but not in inventory: ${guardId}`,
        explanation_ar: `تم العثور على ملف حارس ${guardId} في ${filePath} لكنه غير مسجل في GUARDS_INVENTORY.csv.`,
        fix_hint_ar: `أضف الحارس ${guardId} إلى GUARDS_INVENTORY.csv مع جميع الحقول المطلوبة.`,
      });
    }
  }

  const endTime = Date.now();
  const executionTime = endTime - startTime;

  const summary = {
    total: issues.length,
    errors: issues.filter(i => i.severity.startsWith('error')).length,
    warnings: issues.filter(i => i.severity === 'warning').length,
    auto_fixable: issues.filter(i => i.severity === 'error_auto_fixable').length,
    manual_dec: issues.filter(i => i.severity === 'error_manual_dec').length,
  };

  return {
    guard_id: 'G-GUARDS-INVENTORY',
    guard_name: 'Guards Inventory',
    issues,
    summary,
    execution_time_ms: executionTime,
  };
}

if (require.main === module) {
  runGuardsInventoryGuard()
    .then(result => {
      console.log(JSON.stringify(result, null, 2));
      process.exit(result.summary.errors > 0 ? 1 : 0);
    })
    .catch(error => {
      console.error('Error:', error);
      process.exit(1);
    });
}

