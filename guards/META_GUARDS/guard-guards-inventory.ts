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

  try {
    const content = fs.readFileSync(inventoryPath, 'utf-8');
    const lines = content.split(/\r?\n/).filter(line => line.trim() && !line.startsWith('#'));
    const headers = lines[0]?.split(',').map(h => h.trim()) || [];
    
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
    const fileName = path.basename(filePath, path.extname(filePath));
    const lowerFileName = fileName.toLowerCase();
    
    // قائمة الملفات المساعدة/الأدوات التي يجب تجاهلها
    const ignoredFilePatterns = [
      'guard_file',      // guard_file_mapping_schema.py
      'guards',          // parse_guards_md.py, run_all_guards.ts
      'guard_s',         // أي ملف يحتوي على guard_s
      'guard-',          // أي ملف يبدأ بـ guard-
      'guard_',          // أي ملف يبدأ بـ guard_
      'sync-inventory',  // sync-inventory-from-registry.ts
      'run_meta',        // run_meta_guards.ts
    ];
    
    // التحقق من اسم الملف أولاً - إذا كان يحتوي على نمط مساعد، تجاهله تماماً
    if (ignoredFilePatterns.some(pattern => lowerFileName.includes(pattern))) {
      return null;
    }
    
    // البحث عن guard_id في محتوى الملف (pattern أكثر دقة)
    const content = fs.readFileSync(filePath, 'utf-8');
    
    // يبحث عن: guard_id = "G-XXX" أو guard_id: "G-XXX" أو 'guard_id': "G-XXX"
    const guardIdMatch = content.match(/(?:guard[_-]?id|guardId)\s*[:=]\s*['"](G-[A-Z0-9/≤≥=<>-]+)['"]/i);
    if (guardIdMatch && guardIdMatch[1]) {
      const guardId = guardIdMatch[1];
      // التحقق من أن guard_id يبدأ بـ G- ويحتوي على أكثر من حرفين
      if (guardId.startsWith('G-') && guardId.length > 2) {
        return guardId;
      }
    }
    
    // البحث عن guard_id في اسم الملف (pattern أكثر دقة)
    // يبحث عن guard-XXX أو guard_XXX حيث XXX يجب أن يكون أكثر من حرف واحد
    const fileNameMatch = fileName.match(/guard[-_]([A-Z0-9/≤≥=<>-]{2,})/i);
    if (fileNameMatch && fileNameMatch[1]) {
      const guardId = `G-${fileNameMatch[1].toUpperCase().replace(/_/g, '-')}`;
      // التحقق من أن guard_id صحيح (يبدأ بـ G- ويحتوي على أكثر من حرفين)
      if (guardId.startsWith('G-') && guardId.length > 2) {
        return guardId;
      }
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

  // 2. التحقق من صحة القيم (case-insensitive)
  const validStatuses = ['active', 'deprecated', 'disabled', 'pending'];
  const validPriorities = ['critical', 'high', 'medium', 'low'];
  const validLayers = ['local', 'openapi', 'ssot', 'ci', 'runtime'];
  
  // دالة لتطبيع القيم (تحويل إلى lowercase)
  const normalizeValue = (value: string): string => value.toLowerCase().trim();
  
  // دالة للتحقق من القيمة (case-insensitive)
  const isValidStatus = (status: string): boolean => {
    const normalized = normalizeValue(status);
    return validStatuses.includes(normalized) || normalized === 'enforced'; // enforced = active
  };
  
  const isValidPriority = (priority: string): boolean => {
    const normalized = normalizeValue(priority);
    return validPriorities.includes(normalized);
  };
  
  const isValidLayer = (layer: string): boolean => {
    const normalized = normalizeValue(layer);
    return validLayers.includes(normalized);
  };
  
  // دالة لتحويل القيمة إلى الصيغة الصحيحة
  const normalizeStatus = (status: string): string => {
    const normalized = normalizeValue(status);
    if (normalized === 'enforced') return 'active';
    return normalized;
  };
  
  const normalizePriority = (priority: string): string => {
    const normalized = normalizeValue(priority);
    // تحويل إلى Capitalize (أول حرف كبير)
    return normalized.charAt(0).toUpperCase() + normalized.slice(1);
  };
  
  for (const guard of inventory) {
    if (!isValidStatus(guard.status)) {
      const correctStatus = normalizeStatus(guard.status);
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
          new_string: `${guard.guard_id},${guard.name},${guard.category},${guard.priority},${correctStatus}`
        }
      });
    }

    if (!isValidPriority(guard.priority)) {
      const correctPriority = normalizePriority(guard.priority);
      issues.push({
        guard_id: 'G-GUARDS-INVENTORY',
        severity: 'error_auto_fixable' as GuardSeverity,
        file: 'guards/GUARDS_INVENTORY.csv',
        problem: `Guard ${guard.guard_id} has invalid priority: ${guard.priority}`,
        explanation_ar: `الحارس ${guard.guard_id} له أولوية غير صحيحة: ${guard.priority}. يجب أن تكون واحدة من: ${validPriorities.map(p => p.charAt(0).toUpperCase() + p.slice(1)).join(', ')}.`,
        fix_hint_ar: `غيّر أولوية الحارس ${guard.guard_id} إلى واحدة من القيم الصحيحة: ${validPriorities.map(p => p.charAt(0).toUpperCase() + p.slice(1)).join(', ')}.`,
      });
    }

    if (!isValidLayer(guard.layer)) {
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

