#!/usr/bin/env tsx
/**
 * Routes Parity Check Script
 * 
 * Checks parity between:
 * - Master_OpenAPI.yaml (backend contracts)
 * - TRACE_TABLE.csv (central traceability)
 * - TRACEABILITY.json files (frontend traceability)
 * - TRACE_EXCEPTIONS.yaml (exceptions)
 * 
 * Generated: 2025-01-XX
 * Scope: All services (currently focused on DSH + AMN)
 * 
 * TypeScript Strict Mode Compliance:
 * This script uses explicit guards (if (!x) ...) and default values (?? '') to satisfy
 * TypeScript's strictNullChecks and noUncheckedIndexedAccess settings. These guards ensure
 * type safety when accessing array elements (lines[i], endpointParts[0]) and optional values,
 * preventing runtime errors while maintaining strict type checking.
 */

import * as fs from 'fs';
import * as path from 'path';
import { parse } from 'yaml';

// ========================================
// Types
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
  TRACEABILITY_PATTERN: '**/TRACEABILITY*.json',
  REPORTS_DIR: 'reports',
};

// Domain patterns for frontend code extraction (reserved for future use)
// const DOMAIN_PATTERNS = [
//   '/dls/',      // Delivery & Shopping
//   '/amn/',      // Safe Taxi
//   '/wlt/',      // Wallet & Ledger
//   '/arb/',      // Escrow & Bookings
//   '/esf/',      // Blood Donation
//   '/mrf/',      // Lost & Found
//   '/knz/',      // Marketplace
//   '/kwd/',      // Jobs Platform
//   '/snd/',      // On-demand Services
//   '/identity/', // Identity Service
//   '/ops/',      // Operations
//   '/admin/',    // Admin endpoints
// ];

// ========================================
// Normalization Functions
// ========================================

/**
 * Normalize path - preserve exact variable names like {order_id}
 */
function normalizePath(pathStr: string): string {
  // Remove /api/ prefix if present (will be added by BASE_URL)
  let normalized = pathStr.replace(/^\/api\//, '/');
  
  // Normalize :id to {id} (for consistency)
  normalized = normalized.replace(/:(\w+)/g, '{$1}');
  
  // Keep exact variable names as-is
  return normalized;
}

/**
 * Extract path variables pattern
 */
function getPathPattern(pathStr: string): string {
  // Replace all variables with {*} for pattern matching
  return pathStr.replace(/\{[^}]+\}/g, '{*}').replace(/:\w+/g, '{*}');
}

/**
 * Match paths considering variables
 */
function pathsMatch(path1: string, path2: string): boolean {
  const p1 = normalizePath(path1);
  const p2 = normalizePath(path2);
  
  // Exact match
  if (p1 === p2) return true;
  
  // Pattern match (considering variables)
  const pattern1 = getPathPattern(p1);
  const pattern2 = getPathPattern(p2);
  
  return pattern1 === pattern2;
}

// ========================================
// Extraction Functions
// ========================================

/**
 * Extract all operations from Master_OpenAPI.yaml
 */
function extractOpenAPIOperations(): Map<string, OpenAPIOperation> {
  const operations = new Map<string, OpenAPIOperation>();
  const openAPIPath = path.join(process.cwd(), PATHS.OPENAPI_MASTER);
  
  if (!fs.existsSync(openAPIPath)) {
    console.warn(`⚠️  ${PATHS.OPENAPI_MASTER} not found`);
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
      
      const pathItemObj = pathItem as Record<string, unknown>;
      
      for (const method of methods) {
        const operation = pathItemObj[method];
        if (!operation || typeof operation !== 'object') continue;
        
        const operationObj = operation as Record<string, unknown>;
        const operationId = (operationObj.operationId as string | undefined) || `${method}_${pathStr.replace(/\//g, '_')}`;
        const tags = (operationObj.tags as string[] | undefined) || [];
        const key = `${method.toUpperCase()} ${pathStr}`;
        
        operations.set(key, {
          method: method.toUpperCase(),
          path: pathStr,
          operationId,
          tags,
          x_rbac_role: operationObj['x-rbac-role'] as string | undefined,
          x_action_id: operationObj['x-action-id'] as string | undefined,
        });
      }
    }
  } catch (error) {
    console.error(`❌ Error parsing ${PATHS.OPENAPI_MASTER}:`, error);
  }
  
  return operations;
}

/**
 * Extract all rows from TRACE_TABLE.csv
 */
function extractTraceTableRows(): TraceTableRow[] {
  const rows: TraceTableRow[] = [];
  const csvPath = path.join(process.cwd(), PATHS.TRACE_TABLE);
  
  if (!fs.existsSync(csvPath)) {
    console.warn(`⚠️  ${PATHS.TRACE_TABLE} not found`);
    return rows;
  }
  
  try {
    const content = fs.readFileSync(csvPath, 'utf-8');
    const lines = content.split('\n').filter(line => line.trim());
    
    // Skip header
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i];
      // Guard: ensure line is defined
      if (!line) continue;
      
      const trimmed = line.trim();
      if (!trimmed) continue;
      
      const parts = trimmed.split(',');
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
    console.error(`❌ Error parsing ${PATHS.TRACE_TABLE}:`, error);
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
    } else if ((file.name === 'TRACEABILITY.json' || file.name.includes('TRACEABILITY')) && file.name.endsWith('.json')) {
      fileList.push(filePath);
    }
  }
  
  return fileList;
}

/**
 * Extract all TRACEABILITY.json files
 */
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
        console.warn(`⚠️  Error parsing ${file}:`, error);
      }
    }
  } catch (error) {
    console.error(`❌ Error finding TRACEABILITY.json files:`, error);
  }
  
  return traceabilityMaps;
}

/**
 * Extract exceptions from TRACE_EXCEPTIONS.yaml
 */
function extractExceptions(): Exceptions {
  const exceptionsPath = path.join(process.cwd(), PATHS.TRACE_EXCEPTIONS);
  
  if (!fs.existsSync(exceptionsPath)) {
    // File doesn't exist yet - return empty structure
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
    const exceptions = data.exceptions || {};
    
    // Collect all exceptions from all categories (including nested categories like knz_admin, kwd_admin, etc.)
    const collectedExceptions: Exceptions = {
      admin: [],
      webhook: [],
      internal: [],
      needs_review: [],
    };
    
    // Process known top-level categories
    if (exceptions.admin) {
      collectedExceptions.admin.push(...(Array.isArray(exceptions.admin) ? exceptions.admin : []));
    }
    if (exceptions.webhook) {
      collectedExceptions.webhook.push(...(Array.isArray(exceptions.webhook) ? exceptions.webhook : []));
    }
    if (exceptions.internal) {
      collectedExceptions.internal.push(...(Array.isArray(exceptions.internal) ? exceptions.internal : []));
    }
    if (exceptions.needs_review) {
      collectedExceptions.needs_review = Array.isArray(exceptions.needs_review) ? exceptions.needs_review : [];
    }
    
    // Process nested categories (knz_admin, kwd_admin, kwd_support, wlt_internal)
    // All nested categories should be merged into appropriate top-level categories
    for (const [categoryKey, categoryValue] of Object.entries(exceptions)) {
      if (categoryKey === 'admin' || categoryKey === 'webhook' || categoryKey === 'internal' || categoryKey === 'needs_review') {
        continue; // Already processed above
      }
      
      if (Array.isArray(categoryValue)) {
        // Check category name to determine where to place these exceptions
        if (categoryKey.includes('admin') || categoryKey.includes('support')) {
          // Admin/Support operations go to admin category
          collectedExceptions.admin.push(...categoryValue);
        } else if (categoryKey.includes('webhook')) {
          // Webhook operations go to webhook category
          collectedExceptions.webhook.push(...categoryValue);
        } else if (categoryKey.includes('internal') || categoryKey.includes('wlt')) {
          // Internal/WLT operations go to internal category (unless they're explicitly webhook/admin)
          // Check each exception's category field
          for (const exc of categoryValue) {
            if (exc.category === 'webhook') {
              collectedExceptions.webhook.push(exc);
            } else if (exc.category === 'admin-only' || exc.category === 'admin') {
              collectedExceptions.admin.push(exc);
            } else {
              collectedExceptions.internal.push(exc);
            }
          }
        } else {
          // Default to internal for unknown categories
          collectedExceptions.internal.push(...categoryValue);
        }
      }
    }
    
    return collectedExceptions;
  } catch (error) {
    console.warn(`⚠️  Error parsing ${PATHS.TRACE_EXCEPTIONS}:`, error);
    return {
      admin: [],
      webhook: [],
      internal: [],
      needs_review: [],
    };
  }
}

// ========================================
// Classification Functions
// ========================================

/**
 * Check if operation is in exceptions
 */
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

/**
 * Check if operation is in TRACE_TABLE.csv
 */
function isInTraceTable(
  method: string,
  pathStr: string,
  traceTableRows: TraceTableRow[],
): boolean {
  const found = traceTableRows.some((row) => {
    if (!row.method || !row.path) return false;
    const match = row.method === method && pathsMatch(row.path, pathStr);
    if (match) {
      console.log(`Found TRACE_TABLE match: ${method} ${pathStr} -> ${row.operation_id}`);
    }
    return match;
  });
  if (!found && pathStr.includes('auth/verify')) {
    console.log(`No TRACE_TABLE match found for: ${method} ${pathStr}`);
    // Debug: show all rows with similar paths
    traceTableRows.filter(row => row.path && row.path.includes('auth')).forEach(row => {
      console.log(`  Available: ${row.method} ${row.path} (${row.operation_id})`);
    });
  }
  return found;
}

/**
 * Check if operation is in TRACEABILITY.json files
 */
function isInTraceability(
  method: string,
  pathStr: string,
  traceabilityMaps: Map<string, TraceabilityMap>,
): boolean {
  for (const traceabilityMap of traceabilityMaps.values()) {
    for (const entry of traceabilityMap.traceability_map) {
      for (const endpoint of entry.endpoints) {
        // Parse endpoint (format: "METHOD /path" or "/path")
        const rawEndpoint = (endpoint ?? '').trim();
        if (!rawEndpoint) {
          continue;
        }
        
        const endpointParts = rawEndpoint.split(/\s+/).filter(Boolean);
        if (endpointParts.length === 0) {
          continue;
        }
        
        const endpointMethod = endpointParts.length > 1 ? endpointParts[0]!.toUpperCase() : 'GET';
        const endpointPath = endpointParts.length > 1 ? endpointParts[1] : endpointParts[0];
        
        // Guard: ensure endpointPath is defined
        if (!endpointPath) {
          continue;
        }
        
        // Normalize path (add /api/ if missing)
        let normalizedPath: string = endpointPath;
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

/**
 * Classify operation
 */
function classifyOperation(
  operation: OpenAPIOperation,
  traceTableRows: TraceTableRow[],
  traceabilityMaps: Map<string, TraceabilityMap>,
  exceptions: Exceptions,
): 'matched' | 'backend-only' | 'frontend-only' | 'exception' {
  const { method, path: pathStr, operationId } = operation;
  
  // Check exceptions first
  if (isException(operationId, method, pathStr, exceptions)) {
    return 'exception';
  }

  // Check if in TRACE_TABLE or TRACEABILITY first
  const inTraceTable = isInTraceTable(method, pathStr, traceTableRows);
  const inTraceability = isInTraceability(method, pathStr, traceabilityMaps);

  if (inTraceTable || inTraceability) {
    return 'matched';
  }

  // Auto-classify admin/dashboard/system operations as exceptions only if not in TRACE_TABLE
  const isAdminOrDashboard = operation.tags.some((tag) =>
    tag.startsWith('DASH-') ||
    tag.startsWith('admin.') ||
    tag === 'SYSTEM'
  );

  if (isAdminOrDashboard) {
    return 'exception';
  }
  
  if (inTraceTable || inTraceability) {
    return 'matched';
  }
  
  // Check if user-facing (tags contain APP-* or Passenger for AMN)
  const isUserFacing = operation.tags.some((tag) => 
    tag.startsWith('APP-') || 
    tag === 'Passenger' ||
    tag === 'Captain'
  );
  
  // Check if partner-facing (tags contain Authentication, DSH Orders, ARB Bookings, Finance, Store, Subscriptions)
  const isPartnerFacing = operation.tags.some((tag) => 
    tag === 'Authentication' ||
    tag === 'DSH Orders' ||
    tag === 'ARB Bookings' ||
    tag === 'Finance' ||
    tag === 'Store' ||
    tag === 'Subscriptions' ||
    tag === 'PartnerFinance'
  );
  
  if (isUserFacing || isPartnerFacing) {
    return 'backend-only';
  }
  
  // Other backend-only operations (not admin, not user-facing, not traced)
  return 'backend-only';
}

// ========================================
// Main Function
// ========================================

function main() {
  console.log('🔍 Routes Parity Check\n');
  console.log('='.repeat(60));
  console.log();
  
  const startTime = Date.now();
  
  // Extract data
  console.log('📊 Extracting data...');
  const openAPIOperations = extractOpenAPIOperations();
  console.log(`  ✓ OpenAPI operations: ${openAPIOperations.size}`);
  
  const traceTableRows = extractTraceTableRows();
  console.log(`  ✓ TRACE_TABLE rows: ${traceTableRows.length}`);
  
  const traceabilityMaps = extractTraceabilityFiles();
  console.log(`  ✓ TRACEABILITY files: ${traceabilityMaps.size}`);
  
  const exceptions = extractExceptions();
  const totalExceptions = 
    exceptions.admin.length +
    exceptions.webhook.length +
    exceptions.internal.length +
    (exceptions.needs_review?.length || 0);
  console.log(`  ✓ Exceptions: ${totalExceptions}`);
  console.log();
  
  // Classify operations
  console.log('🔍 Classifying operations...');
  const classifications = {
    matched: [] as OpenAPIOperation[],
    'backend-only': [] as OpenAPIOperation[],
    'frontend-only': [] as OpenAPIOperation[],
    exception: [] as OpenAPIOperation[],
  };
  
  for (const operation of openAPIOperations.values()) {
    const classification = classifyOperation(
      operation,
      traceTableRows,
      traceabilityMaps,
      exceptions,
    );
    classifications[classification].push(operation);
  }
  
  // Generate report
  const total = openAPIOperations.size;
  const matched = classifications.matched.length;
  const backendOnly = classifications['backend-only'].length;
  const exceptionsCount = classifications.exception.length;
  
  console.log('='.repeat(60));
  console.log('📊 Results Summary');
  console.log('='.repeat(60));
  console.log();
  console.log(`Total Operations:      ${total}`);
  console.log(`✅ Matched:            ${matched} (${((matched / total) * 100).toFixed(1)}%)`);
  console.log(`⚠️  Backend-only:       ${backendOnly} (${((backendOnly / total) * 100).toFixed(1)}%)`);
  console.log(`🔔 Exceptions:         ${exceptionsCount} (${((exceptionsCount / total) * 100).toFixed(1)}%)`);
  console.log();
  
  // Generate detailed report
  if (!fs.existsSync(PATHS.REPORTS_DIR)) {
    fs.mkdirSync(PATHS.REPORTS_DIR, { recursive: true });
  }
  
  const reportPath = path.join(PATHS.REPORTS_DIR, 'routes_parity_report.csv');
  const reportLines: string[] = [
    'operation_id,method,path,tags,classification,status,notes',
  ];
  
  // Add matched operations
  for (const op of classifications.matched) {
    reportLines.push(
      `${op.operationId},${op.method},${op.path},"${op.tags.join(';')}",matched,OK,`,
    );
  }
  
  // Add backend-only operations
  for (const op of classifications['backend-only']) {
    const isUserFacing = op.tags.some((tag) => tag.startsWith('APP-'));
    const category = isUserFacing ? 'user-facing' : 'admin/webhook/internal';
    const status = isUserFacing ? 'NEEDS_TRACEABILITY' : 'NEEDS_EXCEPTION';
    
    reportLines.push(
      `${op.operationId},${op.method},${op.path},"${op.tags.join(';')}",backend-only,${status},${category}`,
    );
  }
  
  // Add exceptions
  for (const op of classifications.exception) {
    reportLines.push(
      `${op.operationId},${op.method},${op.path},"${op.tags.join(';')}",exception,OK,`,
    );
  }
  
  fs.writeFileSync(reportPath, reportLines.join('\n'), 'utf-8');
  console.log(`📄 Detailed report: ${reportPath}`);
  console.log();
  
  // Show warnings
  const userFacingBackendOnly = classifications['backend-only'].filter((op) =>
    op.tags.some((tag) => tag.startsWith('APP-')),
  );
  
  if (userFacingBackendOnly.length > 0) {
    console.log('⚠️  Warnings:');
    console.log(`  - ${userFacingBackendOnly.length} user-facing operations need traceability`);
    console.log();
  }
  
  const executionTime = Date.now() - startTime;
  console.log(`⏱️  Execution time: ${executionTime}ms`);
  console.log();
  
  // Check GUARDS_MODE
  const guardsMode = (process.env.GUARDS_MODE || 'warn').toLowerCase();
  const isWarnMode = guardsMode === 'warn';
  
  // Exit code
  const hasErrors = userFacingBackendOnly.length > 0;
  const exitCode = hasErrors && !isWarnMode ? 1 : 0;
  
  if (hasErrors) {
    if (isWarnMode) {
      console.log('⚠️  Parity check found issues (WARN mode - not failing build)');
      console.log('⚠️  Running in WARN mode - errors will not fail the build');
    } else {
      console.log('❌ Parity check failed - user-facing operations missing traceability');
    }
  } else {
    console.log('✅ Parity check passed');
  }
  
  process.exit(exitCode);
}

// Run
try {
  main();
} catch (error) {
  console.error('❌ Fatal error:', error);
  process.exit(1);
}

