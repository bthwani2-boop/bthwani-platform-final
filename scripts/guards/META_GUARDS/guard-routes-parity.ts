#!/usr/bin/env tsx
/**
 * G-ROUTES-PARITY
 *
 * حارس حاكم للتحقق من تطابق المسارات بين Backend (OpenAPI) و Frontend (Traceability)
 * يفحص: Master_OpenAPI.yaml, TRACE_TABLE.csv, TRACEABILITY.json, TRACE_EXCEPTIONS.yaml
 *
 * Generated: 2025-01-XX
 * Scope: All services (currently focused on DSH + AMN)
 */

import * as fs from 'fs';
import * as path from 'path';
import { parse } from 'yaml';
import {
  GuardIssue,
  GuardResult,
  GuardSeverity,
} from '../TYPES/guard-issue.types';

// ========================================
// Types (reuse from check-routes-parity.ts)
// ========================================

interface OpenAPIOperation {
  method: string;
  path: string;
  operationId: string;
  tags: string[];
  x_rbac_role?: string;
  x_action_id?: string;
}

interface TraceTableRow {
  surface_id: string;
  screen_id: string;
  action_id: string;
  operation_id: string;
  method: string;
  path: string;
  rbac_role: string;
  trace_link_ok: string;
  notes: string;
}

interface TraceabilityEndpoint {
  screen_id: string;
  endpoints: string[];
}

interface TraceabilityMap {
  meta: {
    entity_code: string;
    version: string;
    description: string;
  };
  traceability_map: TraceabilityEndpoint[];
}

interface ExceptionEntry {
  operation_id: string;
  method: string;
  path: string;
  category: string;
  reason: string;
  tags?: string[];
  rbac_role?: string;
}

interface Exceptions {
  admin: ExceptionEntry[];
  webhook: ExceptionEntry[];
  internal: ExceptionEntry[];
  needs_review?: ExceptionEntry[];
}

// ========================================
// Configuration
// ========================================

const PATHS = {
  OPENAPI_MASTER: 'contracts/master/Master_OpenAPI.yaml',
  TRACE_TABLE: 'traces/TRACE_TABLE.csv',
  TRACE_EXCEPTIONS: 'traces/TRACE_EXCEPTIONS.yaml',
  TRACEABILITY_PATTERN: '**/TRACEABILITY.json',
};

// ========================================
// Helper Functions
// ========================================

function normalizePath(pathStr: string): string {
  let normalized = pathStr.replace(/^\/api\//, '/');
  normalized = normalized.replace(/:(\w+)/g, '{$1}');
  return normalized;
}

function getPathPattern(pathStr: string): string {
  return pathStr.replace(/\{[^}]+\}/g, '{*}').replace(/:\w+/g, '{*}');
}

function pathsMatch(path1: string, path2: string): boolean {
  const p1 = normalizePath(path1);
  const p2 = normalizePath(path2);
  if (p1 === p2) return true;
  const pattern1 = getPathPattern(p1);
  const pattern2 = getPathPattern(p2);
  return pattern1 === pattern2;
}

// ========================================
// Extraction Functions
// ========================================

function extractOpenAPIOperations(): Map<string, OpenAPIOperation> {
  const operations = new Map<string, OpenAPIOperation>();
  const openAPIPath = path.join(process.cwd(), PATHS.OPENAPI_MASTER);

  if (!fs.existsSync(openAPIPath)) {
    return operations;
  }

  try {
    const content = fs.readFileSync(openAPIPath, 'utf-8');
    const spec = parse(content);

    if (!spec.paths) {
      return operations;
    }

    const methods = ['get', 'post', 'put', 'patch', 'delete', 'head', 'options'];

    for (const [pathStr, pathItem] of Object.entries(spec.paths)) {
      if (!pathItem || typeof pathItem !== 'object') continue;

      for (const method of methods) {
        const operation = (pathItem as any)[method];
        if (!operation) continue;

        const operationId = operation.operationId || `${method}_${pathStr.replace(/\//g, '_')}`;
        const tags = operation.tags || [];
        const key = `${method.toUpperCase()} ${pathStr}`;

        operations.set(key, {
          method: method.toUpperCase(),
          path: pathStr,
          operationId,
          tags,
          x_rbac_role: operation['x-rbac-role'],
          x_action_id: operation['x-action-id'],
        });
      }
    }
  } catch (error) {
    // Ignore parsing errors for now
  }

  return operations;
}

function extractTraceTableRows(): TraceTableRow[] {
  const rows: TraceTableRow[] = [];
  const csvPath = path.join(process.cwd(), PATHS.TRACE_TABLE);

  if (!fs.existsSync(csvPath)) {
    return rows;
  }

  try {
    const content = fs.readFileSync(csvPath, 'utf-8');
    const lines = content.split('\n').filter((line) => line.trim());

    for (let i = 1; i < lines.length; i++) {
      const line = lines[i];
      if (!line.trim()) continue;

      const parts = line.split(',');
      if (parts.length < 8) continue;

      rows.push({
        surface_id: parts[0]?.trim() || '',
        screen_id: parts[1]?.trim() || '',
        action_id: parts[2]?.trim() || '',
        operation_id: parts[3]?.trim() || '',
        method: parts[4]?.trim() || '',
        path: parts[5]?.trim() || '',
        rbac_role: parts[6]?.trim() || '',
        trace_link_ok: parts[7]?.trim() || '',
        notes: parts.slice(8).join(',').trim() || '',
      });
    }
  } catch (error) {
    // Ignore parsing errors
  }

  return rows;
}

/**
 * Recursively find all TRACEABILITY.json files
 */
function findTraceabilityFiles(dir: string, fileList: string[] = []): string[] {
  const files = fs.readdirSync(dir, { withFileTypes: true });
  
  for (const file of files) {
    const filePath = path.join(dir, file.name);
    
    // Skip node_modules
    if (file.name === 'node_modules') {
      continue;
    }
    
    if (file.isDirectory()) {
      findTraceabilityFiles(filePath, fileList);
    } else if (file.name === 'TRACEABILITY.json') {
      fileList.push(filePath);
    }
  }
  
  return fileList;
}

function extractTraceabilityFiles(): Map<string, TraceabilityMap> {
  const traceabilityMaps = new Map<string, TraceabilityMap>();

  try {
    const rootDir = process.cwd();
    const files = findTraceabilityFiles(rootDir);

    for (const file of files) {
      try {
        const content = fs.readFileSync(file, 'utf-8');
        const data = JSON.parse(content) as TraceabilityMap;
        traceabilityMaps.set(file, data);
      } catch (error) {
        // Ignore parsing errors
      }
    }
  } catch (error) {
    // Ignore errors
  }

  return traceabilityMaps;
}

function extractExceptions(): Exceptions {
  const exceptionsPath = path.join(process.cwd(), PATHS.TRACE_EXCEPTIONS);

  if (!fs.existsSync(exceptionsPath)) {
    return {
      admin: [],
      webhook: [],
      internal: [],
      needs_review: [],
    };
  }

  try {
    const content = fs.readFileSync(exceptionsPath, 'utf-8');
    const data = parse(content);
    return data.exceptions || {
      admin: [],
      webhook: [],
      internal: [],
      needs_review: [],
    };
  } catch (error) {
    return {
      admin: [],
      webhook: [],
      internal: [],
      needs_review: [],
    };
  }
}

// ========================================
// Validation Functions
// ========================================

function isException(
  operationId: string,
  method: string,
  pathStr: string,
  exceptions: Exceptions,
): boolean {
  const allExceptions = [
    ...exceptions.admin,
    ...exceptions.webhook,
    ...exceptions.internal,
    ...(exceptions.needs_review || []),
  ];

  return allExceptions.some((exc) => {
    return (
      exc.operation_id === operationId ||
      (exc.method === method && pathsMatch(exc.path, pathStr))
    );
  });
}

function isInTraceTable(
  method: string,
  pathStr: string,
  traceTableRows: TraceTableRow[],
): boolean {
  return traceTableRows.some((row) => {
    if (!row.method || !row.path) return false;
    return row.method === method && pathsMatch(row.path, pathStr);
  });
}

function isInTraceability(
  method: string,
  pathStr: string,
  traceabilityMaps: Map<string, TraceabilityMap>,
): boolean {
  for (const traceabilityMap of traceabilityMaps.values()) {
    for (const entry of traceabilityMap.traceability_map) {
      for (const endpoint of entry.endpoints) {
        const endpointParts = endpoint.trim().split(/\s+/);
        const endpointMethod = endpointParts.length > 1 ? endpointParts[0].toUpperCase() : 'GET';
        const endpointPath = endpointParts.length > 1 ? endpointParts[1] : endpointParts[0];

        let normalizedPath = endpointPath;
        if (!normalizedPath.startsWith('/api/') && !normalizedPath.startsWith('http')) {
          normalizedPath = `/api${normalizedPath.startsWith('/') ? '' : '/'}${normalizedPath}`;
        }

        if (endpointMethod === method && pathsMatch(normalizedPath, pathStr)) {
          return true;
        }
      }
    }
  }

  return false;
}

// ========================================
// Guard Function
// ========================================

/**
 * تشغيل حارس تطابق المسارات
 */
export async function runRoutesParityGuard(): Promise<GuardResult> {
  const startTime = Date.now();
  const issues: GuardIssue[] = [];

  // Extract data
  const openAPIOperations = extractOpenAPIOperations();
  const traceTableRows = extractTraceTableRows();
  const traceabilityMaps = extractTraceabilityFiles();
  const exceptions = extractExceptions();

  // Check if required files exist
  const openAPIPath = path.join(process.cwd(), PATHS.OPENAPI_MASTER);
  if (!fs.existsSync(openAPIPath)) {
    issues.push({
      guard_id: 'G-ROUTES-PARITY',
      severity: 'error_manual_dec' as GuardSeverity,
      file: PATHS.OPENAPI_MASTER,
      problem: 'Master_OpenAPI.yaml not found',
      explanation_ar: 'ملف Master_OpenAPI.yaml غير موجود. هذا الملف مطلوب للتحقق من تطابق المسارات.',
      fix_hint_ar: `تأكد من وجود ${PATHS.OPENAPI_MASTER} في المشروع.`,
    });
  }

  const traceTablePath = path.join(process.cwd(), PATHS.TRACE_TABLE);
  if (!fs.existsSync(traceTablePath)) {
    issues.push({
      guard_id: 'G-ROUTES-PARITY',
      severity: 'error_manual_dec' as GuardSeverity,
      file: PATHS.TRACE_TABLE,
      problem: 'TRACE_TABLE.csv not found',
      explanation_ar: 'ملف TRACE_TABLE.csv غير موجود. هذا الملف مطلوب للتحقق من تطابق المسارات.',
      fix_hint_ar: `تأكد من وجود ${PATHS.TRACE_TABLE} في المشروع.`,
    });
  }

  // Validate user-facing operations have traceability
  for (const operation of openAPIOperations.values()) {
    const { method, path: pathStr, operationId, tags } = operation;

    // Skip if exception
    if (isException(operationId, method, pathStr, exceptions)) {
      continue;
    }

    // Check if user-facing (tags contain APP-*)
    const isUserFacing = tags.some((tag) => tag.startsWith('APP-'));

    if (isUserFacing) {
      const inTraceTable = isInTraceTable(method, pathStr, traceTableRows);
      const inTraceability = isInTraceability(method, pathStr, traceabilityMaps);

      if (!inTraceTable && !inTraceability) {
        const surfaceTag = tags.find((tag) => tag.startsWith('APP-')) || 'UNKNOWN';

        issues.push({
          guard_id: 'G-ROUTES-PARITY',
          severity: 'error_manual_dec' as GuardSeverity,
          file: PATHS.OPENAPI_MASTER,
          problem: `User-facing operation missing traceability: ${operationId}`,
          explanation_ar: `العملية ${operationId} (${method} ${pathStr}) مخصصة للمستخدم (${surfaceTag}) لكنها غير موثقة في TRACE_TABLE.csv أو TRACEABILITY.json. يجب إضافة traceability لهذه العملية.`,
          fix_hint_ar: `أضف صف في TRACE_TABLE.csv أو endpoint في TRACEABILITY.json للعملية ${operationId}. إذا كانت العملية admin/webhook/internal، أضفها إلى TRACE_EXCEPTIONS.yaml بدلاً من ذلك.`,
          surface_type: surfaceTag,
          endpoint_id: operationId,
          decision_ref: 'DEC-ROUTES-2025-11-19-A1',
        });
      }
    }
  }

  // Check TRACE_TABLE rows have matching OpenAPI operations
  for (const row of traceTableRows) {
    if (!row.method || !row.path || !row.operation_id) {
      continue;
    }

    const matchingOperation = Array.from(openAPIOperations.values()).find((op) => {
      return op.method === row.method && pathsMatch(op.path, row.path);
    });

    if (!matchingOperation) {
      // Check if it's an old route (should be in migration map)
      issues.push({
        guard_id: 'G-ROUTES-PARITY',
        severity: 'warning' as GuardSeverity,
        file: PATHS.TRACE_TABLE,
        problem: `TRACE_TABLE entry without OpenAPI operation: ${row.operation_id}`,
        explanation_ar: `الصف ${row.screen_id} في TRACE_TABLE.csv يشير إلى عملية ${row.operation_id} (${row.method} ${row.path}) غير موجودة في Master_OpenAPI.yaml. قد تكون مسار قديم يحتاج تحديث.`,
        fix_hint_ar: `تحقق من أن المسار ${row.path} موجود في OpenAPI. إذا كان مسار قديم، أضفه إلى ROUTES_MIGRATION_MAP.yaml.`,
        surface_type: row.surface_id,
        screen_id: row.screen_id,
      });
    }
  }

  // Calculate summary
  const errors = issues.filter((i) => i.severity === 'error_auto_fixable' || i.severity === 'error_manual_dec').length;
  const warnings = issues.filter((i) => i.severity === 'warning').length;
  const autoFixable = issues.filter((i) => i.severity === 'error_auto_fixable').length;
  const manualDec = issues.filter((i) => i.severity === 'error_manual_dec').length;

  const executionTime = Date.now() - startTime;

  return {
    guard_id: 'G-ROUTES-PARITY',
    guard_name: 'Routes Parity & Traceability Guard',
    issues,
    summary: {
      total: issues.length,
      errors,
      warnings,
      auto_fixable: autoFixable,
      manual_dec: manualDec,
    },
    execution_time_ms: executionTime,
  };
}

// CLI entry point
if (require.main === module) {
  runRoutesParityGuard()
    .then((result) => {
      console.log(JSON.stringify(result, null, 2));
      
      if (result.summary.errors > 0) {
        process.exit(1);
      } else {
        process.exit(0);
      }
    })
    .catch((error) => {
      console.error('Fatal error:', error);
      process.exit(1);
    });
}

