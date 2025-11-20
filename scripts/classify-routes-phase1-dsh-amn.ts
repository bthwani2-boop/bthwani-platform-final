#!/usr/bin/env tsx
/**
 * Phase 2: Classification & Analysis - DSH + AMN Services
 * 
 * Classifies all extracted routes into:
 * - Matched: exists in OpenAPI + Frontend
 * - Backend-only: exists in OpenAPI, missing in Frontend
 * - Frontend-only: exists in Frontend, missing in OpenAPI
 * 
 * Sub-classifies Backend-only operations:
 * - admin-only: Admin dashboard endpoints
 * - webhook: Webhooks
 * - internal: Internal service-to-service
 * - user-facing: Should be linked to UI flow
 */

import * as fs from 'fs';
import * as path from 'path';

// ========================================
// Types
// ========================================

interface OpenAPIOperation {
  method: string;
  path: string;
  operationId: string;
  tags: string[];
  service: 'DSH' | 'AMN';
}

interface TraceTableRow {
  method: string;
  path: string;
  operation_id: string;
  surface_id: string;
  service: 'DSH' | 'AMN';
}

interface TraceabilityEndpoint {
  entity_code: string;
  screen_id: string;
  endpoints: string[];
}

interface FrontendRoute {
  method: string;
  path: string;
  service: 'DSH' | 'AMN';
  surface: string;
}

interface ExtractionData {
  openapi_operations: OpenAPIOperation[];
  trace_table_rows: TraceTableRow[];
  traceability_endpoints: TraceabilityEndpoint[];
  frontend_routes: FrontendRoute[];
}

type Classification = 'matched' | 'backend-only' | 'frontend-only';
type BackendOnlySubType = 'admin-only' | 'webhook' | 'internal' | 'user-facing' | 'unknown';

interface ClassifiedRoute {
  canonical_key: string; // "METHOD /path"
  method: string;
  path: string;
  service: 'DSH' | 'AMN';
  classification: Classification;
  backend_only_subtype?: BackendOnlySubType;
  sources: {
    openapi?: string[];      // operationIds
    trace_table?: string[]; // operation_ids
    traceability?: string[]; // screen_ids
    frontend?: string[];    // surfaces
  };
  notes?: string;
}

interface ClassificationResult {
  matched: ClassifiedRoute[];
  backend_only: ClassifiedRoute[];
  frontend_only: ClassifiedRoute[];
  statistics: {
    total: number;
    matched_count: number;
    backend_only_count: number;
    frontend_only_count: number;
    backend_only_by_subtype: Record<BackendOnlySubType, number>;
  };
}

// ========================================
// Normalization Functions
// ========================================

function normalizePath(pathStr: string): string {
  if (!pathStr) return '';
  let normalized = pathStr.replace(/^\/api\//, '/');
  if (!normalized.startsWith('/')) {
    normalized = '/' + normalized;
  }
  normalized = normalized.replace(/:(\w+)/g, '{$1}');
  normalized = normalized.replace(/\$\{(\w+)\}/g, '{$1}');
  return normalized;
}

function normalizeMethod(method: string): string {
  if (!method || method === 'UNKNOWN') return 'UNKNOWN';
  return method.toUpperCase();
}

function createCanonicalKey(method: string, path: string): string {
  return `${normalizeMethod(method)} ${normalizePath(path)}`;
}

function pathsMatch(path1: string, path2: string): boolean {
  const p1 = normalizePath(path1);
  const p2 = normalizePath(path2);
  if (p1 === p2) return true;
  
  // Pattern match (considering variables)
  const pattern1 = p1.replace(/\{[^}]+\}/g, '{*}');
  const pattern2 = p2.replace(/\{[^}]+\}/g, '{*}');
  return pattern1 === pattern2;
}

// ========================================
// Classification Functions
// ========================================

function extractMethodFromEndpoint(endpoint: string): string {
  const parts = endpoint.trim().split(/\s+/);
  if (parts.length > 1) {
    return normalizeMethod(parts[0] || '');
  }
  return 'UNKNOWN';
}

function extractPathFromEndpoint(endpoint: string): string {
  const parts = endpoint.trim().split(/\s+/);
  if (parts.length > 1) {
    return normalizePath(parts[1] || '');
  }
  return normalizePath(parts[0] || '');
}

function classifyBackendOnlySubType(
  operation: OpenAPIOperation,
  traceTableRows: TraceTableRow[]
): BackendOnlySubType {
  // Check tags
  const tags = operation.tags || [];
  
  // Admin-only
  if (tags.some(tag => tag.includes('ADMIN') || tag.includes('DASH-'))) {
    return 'admin-only';
  }
  
  // Webhook
  if (operation.path.includes('/webhook') || 
      operation.path.includes('/inbound') ||
      operation.operationId.includes('webhook')) {
    return 'webhook';
  }
  
  // Internal
  if (operation.path.includes('/internal') ||
      operation.path.includes('/ops/') ||
      tags.some(tag => tag === 'SYSTEM' || tag.includes('INTERNAL'))) {
    return 'internal';
  }
  
  // Check if it's in TRACE_TABLE (user-facing)
  const inTraceTable = traceTableRows.some(row => 
    row.operation_id === operation.operationId ||
    (pathsMatch(row.path, operation.path) && row.method === operation.method)
  );
  
  if (inTraceTable) {
    return 'user-facing';
  }
  
  // Check tags for user-facing
  if (tags.some(tag => tag.includes('APP-USER') || tag.includes('APP-PARTNER') || tag.includes('APP-CAPTAIN'))) {
    return 'user-facing';
  }
  
  return 'unknown';
}

function classifyRoutes(data: ExtractionData): ClassificationResult {
  const classifiedRoutes = new Map<string, ClassifiedRoute>();
  
  // 1. Process OpenAPI operations
  for (const op of data.openapi_operations) {
    const canonicalPath = normalizePath(op.path);
    const canonicalMethod = normalizeMethod(op.method);
    const key = createCanonicalKey(canonicalMethod, canonicalPath);
    
    if (!classifiedRoutes.has(key)) {
      classifiedRoutes.set(key, {
        canonical_key: key,
        method: canonicalMethod,
        path: canonicalPath,
        service: op.service,
        classification: 'backend-only', // Default, will be updated
        sources: {},
      });
    }
    
    const route = classifiedRoutes.get(key)!;
    if (!route.sources.openapi) {
      route.sources.openapi = [];
    }
    route.sources.openapi.push(op.operationId);
  }
  
  // 2. Process TRACE_TABLE rows
  for (const row of data.trace_table_rows) {
    const canonicalPath = normalizePath(row.path);
    const canonicalMethod = normalizeMethod(row.method);
    const key = createCanonicalKey(canonicalMethod, canonicalPath);
    
    if (!classifiedRoutes.has(key)) {
      classifiedRoutes.set(key, {
        canonical_key: key,
        method: canonicalMethod,
        path: canonicalPath,
        service: row.service,
        classification: 'frontend-only', // Default, will be updated
        sources: {},
      });
    }
    
    const route = classifiedRoutes.get(key)!;
    if (!route.sources.trace_table) {
      route.sources.trace_table = [];
    }
    route.sources.trace_table.push(row.operation_id);
  }
  
  // 3. Process TRACEABILITY endpoints
  for (const entry of data.traceability_endpoints) {
    for (const endpoint of entry.endpoints) {
      const method = extractMethodFromEndpoint(endpoint);
      const pathStr = extractPathFromEndpoint(endpoint);
      const canonicalPath = normalizePath(pathStr);
      const canonicalMethod = normalizeMethod(method);
      const key = createCanonicalKey(canonicalMethod, canonicalPath);
      
      // Identify service
      let service: 'DSH' | 'AMN' | null = null;
      if (canonicalPath.includes('/dls/')) {
        service = 'DSH';
      } else if (canonicalPath.includes('/amn/')) {
        service = 'AMN';
      }
      
      if (!service) continue;
      
      if (!classifiedRoutes.has(key)) {
        classifiedRoutes.set(key, {
          canonical_key: key,
          method: canonicalMethod,
          path: canonicalPath,
          service,
          classification: 'frontend-only',
          sources: {},
        });
      }
      
      const route = classifiedRoutes.get(key)!;
      if (!route.sources.traceability) {
        route.sources.traceability = [];
      }
      route.sources.traceability.push(entry.screen_id);
    }
  }
  
  // 4. Process Frontend routes
  for (const frontendRoute of data.frontend_routes) {
    const canonicalPath = normalizePath(frontendRoute.path);
    const canonicalMethod = normalizeMethod(frontendRoute.method);
    const key = createCanonicalKey(canonicalMethod, canonicalPath);
    
    if (!classifiedRoutes.has(key)) {
      classifiedRoutes.set(key, {
        canonical_key: key,
        method: canonicalMethod,
        path: canonicalPath,
        service: frontendRoute.service,
        classification: 'frontend-only',
        sources: {},
      });
    }
    
    const route = classifiedRoutes.get(key)!;
    if (!route.sources.frontend) {
      route.sources.frontend = [];
    }
    if (!route.sources.frontend.includes(frontendRoute.surface)) {
      route.sources.frontend.push(frontendRoute.surface);
    }
  }
  
  // 5. Classify routes
  const matched: ClassifiedRoute[] = [];
  const backendOnly: ClassifiedRoute[] = [];
  const frontendOnly: ClassifiedRoute[] = [];
  
  for (const route of classifiedRoutes.values()) {
    const hasOpenAPI = !!route.sources.openapi && route.sources.openapi.length > 0;
    const hasFrontend = !!route.sources.frontend && route.sources.frontend.length > 0;
    const hasTraceTable = !!route.sources.trace_table && route.sources.trace_table.length > 0;
    const hasTraceability = !!route.sources.traceability && route.sources.traceability.length > 0;
    
    const hasAnyFrontend = hasFrontend || hasTraceTable || hasTraceability;
    
    if (hasOpenAPI && hasAnyFrontend) {
      route.classification = 'matched';
      matched.push(route);
    } else if (hasOpenAPI && !hasAnyFrontend) {
      route.classification = 'backend-only';
      
      // Find the OpenAPI operation to determine subtype
      const openAPIOp = data.openapi_operations.find(op => 
        pathsMatch(op.path, route.path) && normalizeMethod(op.method) === route.method
      );
      
      if (openAPIOp) {
        route.backend_only_subtype = classifyBackendOnlySubType(openAPIOp, data.trace_table_rows);
      } else {
        route.backend_only_subtype = 'unknown';
      }
      
      backendOnly.push(route);
    } else if (!hasOpenAPI && hasAnyFrontend) {
      route.classification = 'frontend-only';
      route.notes = 'Route exists in frontend but not in OpenAPI - needs backend implementation or migration';
      frontendOnly.push(route);
    }
  }
  
  // 6. Calculate statistics
  const backendOnlyBySubtype: Record<BackendOnlySubType, number> = {
    'admin-only': 0,
    'webhook': 0,
    'internal': 0,
    'user-facing': 0,
    'unknown': 0,
  };
  
  for (const route of backendOnly) {
    const subtype = route.backend_only_subtype || 'unknown';
    backendOnlyBySubtype[subtype]++;
  }
  
  return {
    matched,
    backend_only: backendOnly,
    frontend_only: frontendOnly,
    statistics: {
      total: classifiedRoutes.size,
      matched_count: matched.length,
      backend_only_count: backendOnly.length,
      frontend_only_count: frontendOnly.length,
      backend_only_by_subtype: backendOnlyBySubtype,
    },
  };
}

// ========================================
// Main
// ========================================

function main() {
  console.log('🔍 Phase 2: Classification & Analysis (DSH + AMN)\n');
  console.log('='.repeat(80));
  console.log();
  
  // 1. Load extraction data
  const extractionPath = path.join(process.cwd(), 'reports', 'routes_extraction_phase1_dsh_amn.json');
  
  if (!fs.existsSync(extractionPath)) {
    console.error(`❌ Extraction file not found: ${extractionPath}`);
    console.error('   Please run extract-routes-phase1-dsh-amn.ts first');
    process.exit(1);
  }
  
  console.log('📂 Loading extraction data...');
  const extractionData: ExtractionData = JSON.parse(
    fs.readFileSync(extractionPath, 'utf-8')
  );
  console.log(`  ✓ Loaded ${extractionData.openapi_operations.length} OpenAPI operations`);
  console.log(`  ✓ Loaded ${extractionData.trace_table_rows.length} TRACE_TABLE rows`);
  console.log(`  ✓ Loaded ${extractionData.traceability_endpoints.length} TRACEABILITY entries`);
  console.log(`  ✓ Loaded ${extractionData.frontend_routes.length} frontend routes`);
  console.log();
  
  // 2. Classify routes
  console.log('🔍 Classifying routes...');
  const result = classifyRoutes(extractionData);
  console.log(`  ✓ Classified ${result.statistics.total} unique routes`);
  console.log();
  
  // 3. Display statistics
  console.log('📊 Classification Statistics:');
  console.log(`  - Total unique routes: ${result.statistics.total}`);
  console.log(`  - ✅ Matched: ${result.statistics.matched_count}`);
  console.log(`  - ⚠️  Backend-only: ${result.statistics.backend_only_count}`);
  console.log(`    - Admin-only: ${result.statistics.backend_only_by_subtype['admin-only']}`);
  console.log(`    - Webhook: ${result.statistics.backend_only_by_subtype['webhook']}`);
  console.log(`    - Internal: ${result.statistics.backend_only_by_subtype['internal']}`);
  console.log(`    - User-facing: ${result.statistics.backend_only_by_subtype['user-facing']}`);
  console.log(`    - Unknown: ${result.statistics.backend_only_by_subtype['unknown']}`);
  console.log(`  - ❌ Frontend-only: ${result.statistics.frontend_only_count}`);
  console.log();
  
  // 4. Save classification result
  const reportsDir = path.join(process.cwd(), 'reports');
  if (!fs.existsSync(reportsDir)) {
    fs.mkdirSync(reportsDir, { recursive: true });
  }
  
  const outputPath = path.join(reportsDir, 'routes_classification_phase1_dsh_amn.json');
  fs.writeFileSync(outputPath, JSON.stringify(result, null, 2), 'utf-8');
  
  // 5. Generate CSV report
  const csvLines: string[] = [
    'canonical_key,method,path,service,classification,backend_only_subtype,has_openapi,has_trace_table,has_traceability,has_frontend,notes'
  ];
  
  for (const route of [...result.matched, ...result.backend_only, ...result.frontend_only]) {
    const hasOpenAPI = route.sources.openapi ? 'YES' : 'NO';
    const hasTraceTable = route.sources.trace_table ? 'YES' : 'NO';
    const hasTraceability = route.sources.traceability ? 'YES' : 'NO';
    const hasFrontend = route.sources.frontend ? 'YES' : 'NO';
    const subtype = route.backend_only_subtype || '';
    const notes = (route.notes || '').replace(/,/g, ';');
    
    csvLines.push(
      `"${route.canonical_key}","${route.method}","${route.path}","${route.service}","${route.classification}","${subtype}","${hasOpenAPI}","${hasTraceTable}","${hasTraceability}","${hasFrontend}","${notes}"`
    );
  }
  
  const csvPath = path.join(reportsDir, 'routes_classification_phase1_dsh_amn.csv');
  fs.writeFileSync(csvPath, csvLines.join('\n'), 'utf-8');
  
  // 6. Generate orphans report
  const orphansReport: string[] = [
    '# Routes Orphans Report - DSH + AMN Services',
    '',
    `**Generated:** ${new Date().toISOString()}`,
    `**Total Orphans:** ${result.statistics.frontend_only_count}`,
    '',
    '## Frontend-Only Routes (Need Backend Implementation or Migration)',
    '',
    'These routes exist in frontend code but are not found in OpenAPI:',
    '',
  ];
  
  for (const route of result.frontend_only) {
    orphansReport.push(`### ${route.canonical_key}`);
    orphansReport.push(`- **Service:** ${route.service}`);
    orphansReport.push(`- **Path:** ${route.path}`);
    orphansReport.push(`- **Method:** ${route.method}`);
    orphansReport.push(`- **Surfaces:** ${route.sources.frontend?.join(', ') || 'N/A'}`);
    if (route.sources.trace_table) {
      orphansReport.push(`- **TRACE_TABLE:** ${route.sources.trace_table.join(', ')}`);
    }
    if (route.sources.traceability) {
      orphansReport.push(`- **TRACEABILITY:** ${route.sources.traceability.join(', ')}`);
    }
    if (route.notes) {
      orphansReport.push(`- **Notes:** ${route.notes}`);
    }
    orphansReport.push('');
  }
  
  const orphansPath = path.join(reportsDir, 'routes_orphans_phase1_dsh_amn.md');
  fs.writeFileSync(orphansPath, orphansReport.join('\n'), 'utf-8');
  
  console.log('✅ Classification complete!');
  console.log(`📁 Results saved to:`);
  console.log(`   - ${outputPath}`);
  console.log(`   - ${csvPath}`);
  console.log(`   - ${orphansPath}`);
  console.log();
}

if (require.main === module) {
  try {
    main();
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

export { main, classifyRoutes, classifyBackendOnlySubType };

