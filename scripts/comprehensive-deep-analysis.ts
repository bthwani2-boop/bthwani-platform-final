#!/usr/bin/env tsx
/**
 * Comprehensive Deep Analysis - DSH + AMN Services
 * 
 * Performs 100% comprehensive analysis:
 * 1. Extract ALL OpenAPI operations (DSH + AMN)
 * 2. Extract ALL frontend routes (all surfaces)
 * 3. Extract ALL TRACE_TABLE rows
 * 4. Extract ALL TRACEABILITY.json endpoints
 * 5. Match and classify everything
 * 6. Generate complete mapping
 * 7. Identify all gaps and missing links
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
  service: 'DSH' | 'AMN' | 'OTHER';
  x_surface?: string;
  x_screen?: string;
  x_action?: string;
  x_rbac_role?: string;
}

interface FrontendRoute {
  file: string;
  line: number;
  method: string;
  path: string;
  service: 'DSH' | 'AMN' | 'OTHER';
  surface: string;
  context: string;
}

interface TraceTableRow {
  surface_id: string;
  screen_id: string;
  action_id: string;
  operation_id: string;
  method: string;
  path: string;
  service: 'DSH' | 'AMN' | 'OTHER';
  rbac_role: string;
  trace_link_ok: string;
}

interface TraceabilityEndpoint {
  entity_code: string;
  screen_id: string;
  endpoint: string;
  method: string;
  path: string;
  service: 'DSH' | 'AMN' | 'OTHER';
}

interface ComprehensiveAnalysis {
  openapi_operations: OpenAPIOperation[];
  frontend_routes: FrontendRoute[];
  trace_table_rows: TraceTableRow[];
  traceability_endpoints: TraceabilityEndpoint[];
  matching: {
    matched: Array<{
      canonical_key: string;
      method: string;
      path: string;
      service: 'DSH' | 'AMN';
      sources: {
        openapi: string[];
        frontend: string[];
        trace_table: string[];
        traceability: string[];
      };
    }>;
    backend_only: Array<{
      canonical_key: string;
      method: string;
      path: string;
      service: 'DSH' | 'AMN';
      operation_id: string;
      tags: string[];
      x_surface?: string;
      x_screen?: string;
      x_action?: string;
    }>;
    frontend_only: Array<{
      canonical_key: string;
      method: string;
      path: string;
      service: 'DSH' | 'AMN';
      surfaces: string[];
      files: string[];
      trace_table?: string[];
      traceability?: string[];
    }>;
  };
  gaps: {
    openapi_without_frontend: number;
    frontend_without_openapi: number;
    trace_table_without_openapi: number;
    traceability_without_openapi: number;
    openapi_without_trace_table: number;
    openapi_without_traceability: number;
  };
  statistics: {
    total_openapi: number;
    total_frontend: number;
    total_trace_table: number;
    total_traceability: number;
    matched_count: number;
    backend_only_count: number;
    frontend_only_count: number;
    coverage_percentage: number;
  };
}

// ========================================
// Helper Functions
// ========================================

function identifyService(pathStr: string): 'DSH' | 'AMN' | 'OTHER' {
  if (!pathStr) return 'OTHER';
  if (pathStr.includes('/dls/') || pathStr.includes('/admin/dls/')) return 'DSH';
  if (pathStr.includes('/amn/')) return 'AMN';
  return 'OTHER';
}

function normalizePath(pathStr: string): string {
  if (!pathStr) return '';
  let normalized = pathStr.replace(/^\/api\//, '/');
  if (!normalized.startsWith('/')) {
    normalized = '/' + normalized;
  }
  normalized = normalized.replace(/:(\w+)/g, '{$1}');
  normalized = normalized.replace(/\$\{(\w+)\}/g, '{$1}');
  normalized = normalized.replace(/\$\{([^}]+)\}/g, '{$1}');
  return normalized;
}

function getCanonicalKey(method: string, path: string): string {
  return `${method.toUpperCase()} ${normalizePath(path)}`;
}

// ========================================
// Extraction Functions
// ========================================

function extractAllOpenAPIOperations(): OpenAPIOperation[] {
  console.log('📂 Extracting ALL OpenAPI operations...');
  
  const openAPIPath = path.join(process.cwd(), 'oas', 'master', 'Master_OpenAPI.yaml');
  if (!fs.existsSync(openAPIPath)) {
    console.error(`❌ OpenAPI file not found: ${openAPIPath}`);
    return [];
  }
  
  const content = fs.readFileSync(openAPIPath, 'utf-8');
  const spec = parse(content);
  
  const operations: OpenAPIOperation[] = [];
  const paths = spec.paths || {};
  
  for (const [pathStr, pathObj] of Object.entries(paths)) {
    if (!pathObj || typeof pathObj !== 'object') continue;
    
    const service = identifyService(pathStr);
    if (service === 'OTHER') continue; // Skip non-DSH/AMN paths
    
    for (const [method, operation] of Object.entries(pathObj)) {
      if (!['get', 'post', 'put', 'patch', 'delete'].includes(method.toLowerCase())) continue;
      if (!operation || typeof operation !== 'object') continue;
      
      const op = operation as any;
      operations.push({
        method: method.toUpperCase(),
        path: pathStr,
        operationId: op.operationId || '',
        tags: op.tags || [],
        service,
        x_surface: op['x-surface'],
        x_screen: op['x-screen'],
        x_action: op['x-action'] || op['x-action-id'],
        x_rbac_role: op['x-rbac-role'],
      });
    }
  }
  
  console.log(`  ✓ Extracted ${operations.length} OpenAPI operations`);
  return operations;
}

function findFilesRecursive(dir: string, extensions: string[], fileList: string[] = []): string[] {
  const files = fs.readdirSync(dir);
  
  for (const file of files) {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    
    if (stat.isDirectory()) {
      // Skip node_modules, .git, dist, build, etc.
      if (['node_modules', '.git', 'dist', 'build', '.next', '.cache'].includes(file)) continue;
      findFilesRecursive(filePath, extensions, fileList);
    } else {
      const ext = path.extname(file);
      if (extensions.includes(ext)) {
        fileList.push(filePath);
      }
    }
  }
  
  return fileList;
}

function extractFrontendRoutes(): FrontendRoute[] {
  console.log('📂 Extracting ALL frontend routes...');
  
  const routes: FrontendRoute[] = [];
  const surfaces = [
    { dir: 'apps/app-user', code: 'APP-USER' },
    { dir: 'apps/app-partner', code: 'APP-PARTNER' },
    { dir: 'apps/app-captain', code: 'APP-CAPTAIN' },
    { dir: 'apps/app-field', code: 'APP-FIELD' },
    { dir: 'web/dashboards', code: 'WEB-DASHBOARDS' },
    { dir: 'web/webapp', code: 'WEB-WEBAPP' },
    { dir: 'web/website', code: 'WEB-WEBSITE' },
    { dir: 'web/partner-portal', code: 'WEB-PARTNER-PORTAL' },
  ];
  
  const patterns = [
    // API endpoint patterns
    /['"`](?:\/api)?\/(?:dls|amn)\/[^'"`\s]+['"`]/g,
    // Template literals
    /[`$]\{.*?\}(?:\/api)?\/(?:dls|amn)\/[^`\s]+/g,
    // Function calls
    /(?:apiClient|axios|fetch)\.(?:get|post|put|patch|delete)\(['"`](?:\/api)?\/(?:dls|amn)\/[^'"`\s]+['"`]/g,
  ];
  
  for (const surface of surfaces) {
    const surfaceDir = path.join(process.cwd(), surface.dir);
    if (!fs.existsSync(surfaceDir)) continue;
    
    const files = findFilesRecursive(surfaceDir, ['.ts', '.tsx', '.js', '.jsx']);
    
    for (const file of files) {
      try {
        const content = fs.readFileSync(file, 'utf-8');
        const lines = content.split('\n');
        
        for (let i = 0; i < lines.length; i++) {
          const line = lines[i];
          
          // Match API patterns
          for (const pattern of patterns) {
            const matches = line.matchAll(pattern);
            for (const match of matches) {
              let pathStr = match[0];
              
              // Clean up the path
              pathStr = pathStr.replace(/['"`]/g, '');
              pathStr = pathStr.replace(/^.*?\/api\//, '/api/');
              pathStr = pathStr.replace(/^.*?\/(dls|amn)\//, '/$1/');
              if (!pathStr.startsWith('/')) pathStr = '/' + pathStr;
              
              // Extract method from context
              let method = 'UNKNOWN';
              if (line.includes('.get(') || line.includes('GET ')) method = 'GET';
              else if (line.includes('.post(') || line.includes('POST ')) method = 'POST';
              else if (line.includes('.put(') || line.includes('PUT ')) method = 'PUT';
              else if (line.includes('.patch(') || line.includes('PATCH ')) method = 'PATCH';
              else if (line.includes('.delete(') || line.includes('DELETE ')) method = 'DELETE';
              
              const service = identifyService(pathStr);
              if (service === 'OTHER') continue;
              
              routes.push({
                file: path.relative(process.cwd(), file),
                line: i + 1,
                method,
                path: pathStr,
                service,
                surface: surface.code,
                context: line.trim().substring(0, 100),
              });
            }
          }
        }
      } catch (error) {
        // Skip files that can't be read
      }
    }
  }
  
  console.log(`  ✓ Extracted ${routes.length} frontend routes`);
  return routes;
}

function extractTraceTableRows(): TraceTableRow[] {
  console.log('📂 Extracting ALL TRACE_TABLE rows...');
  
  const traceTablePath = path.join(process.cwd(), 'traces', 'TRACE_TABLE.csv');
  if (!fs.existsSync(traceTablePath)) {
    console.warn(`⚠️  TRACE_TABLE.csv not found: ${traceTablePath}`);
    return [];
  }
  
  const content = fs.readFileSync(traceTablePath, 'utf-8');
  const lines = content.split('\n').filter(l => l.trim() && !l.startsWith('#'));
  
  if (lines.length === 0) return [];
  
  const headers = lines[0].split(',').map(h => h.trim());
  const rows: TraceTableRow[] = [];
  
  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(',').map(v => v.trim());
    if (values.length < headers.length) continue;
    
    const row: any = {};
    headers.forEach((h, idx) => {
      row[h] = values[idx] || '';
    });
    
    const pathStr = row.path || '';
    const service = identifyService(pathStr);
    if (service === 'OTHER') continue;
    
    rows.push({
      surface_id: row.surface_id || '',
      screen_id: row.screen_id || '',
      action_id: row.action_id || '',
      operation_id: row.operation_id || '',
      method: row.method || '',
      path: pathStr,
      service,
      rbac_role: row.rbac_role || '',
      trace_link_ok: row.trace_link_ok || '',
    });
  }
  
  console.log(`  ✓ Extracted ${rows.length} TRACE_TABLE rows`);
  return rows;
}

function extractTraceabilityEndpoints(): TraceabilityEndpoint[] {
  console.log('📂 Extracting ALL TRACEABILITY.json endpoints...');
  
  const endpoints: TraceabilityEndpoint[] = [];
  const traceabilityFiles = [
    'TRACEABILITY/apps/app-user-TRACEABILITY.json',
    'TRACEABILITY/apps/app-partner-TRACEABILITY.json',
    'TRACEABILITY/apps/app-captain-TRACEABILITY.json',
    'TRACEABILITY/apps/app-field-TRACEABILITY.json',
    'TRACEABILITY/web/dashboards-TRACEABILITY.json',
    'TRACEABILITY/web/webapp-TRACEABILITY.json',
    'TRACEABILITY/web/website-TRACEABILITY.json',
    'TRACEABILITY/web/partner-portal-TRACEABILITY.json',
  ];
  
  for (const filePath of traceabilityFiles) {
    const fullPath = path.join(process.cwd(), filePath);
    if (!fs.existsSync(fullPath)) continue;
    
    try {
      const content = fs.readFileSync(fullPath, 'utf-8');
      const data = JSON.parse(content);
      
      const entityCode = data.meta?.entity_code || path.basename(path.dirname(filePath)).toUpperCase();
      const traceabilityMap = data.traceability_map || [];
      
      for (const screen of traceabilityMap) {
        const screenId = screen.screen_id || '';
        const screenEndpoints = screen.endpoints || [];
        
        for (const endpoint of screenEndpoints) {
          // Parse endpoint: "METHOD /path" or "/path"
          const parts = endpoint.trim().split(/\s+/);
          let method = 'UNKNOWN';
          let pathStr = '';
          
          if (parts.length === 2) {
            method = parts[0].toUpperCase();
            pathStr = parts[1];
          } else if (parts.length === 1) {
            pathStr = parts[0];
          }
          
          const service = identifyService(pathStr);
          if (service === 'OTHER') continue;
          
          endpoints.push({
            entity_code: entityCode,
            screen_id: screenId,
            endpoint,
            method,
            path: pathStr,
            service,
          });
        }
      }
    } catch (error) {
      console.warn(`⚠️  Error reading ${filePath}:`, error);
    }
  }
  
  console.log(`  ✓ Extracted ${endpoints.length} TRACEABILITY endpoints`);
  return endpoints;
}

// ========================================
// Matching & Classification
// ========================================

function performComprehensiveMatching(
  openapiOps: OpenAPIOperation[],
  frontendRoutes: FrontendRoute[],
  traceTableRows: TraceTableRow[],
  traceabilityEndpoints: TraceabilityEndpoint[]
): ComprehensiveAnalysis['matching'] {
  console.log('🔍 Performing comprehensive matching...');
  
  const matched: ComprehensiveAnalysis['matching']['matched'] = [];
  const backendOnly: ComprehensiveAnalysis['matching']['backend_only'] = [];
  const frontendOnly: ComprehensiveAnalysis['matching']['frontend_only'] = [];
  
  // Create maps for quick lookup
  const openapiMap = new Map<string, OpenAPIOperation>();
  for (const op of openapiOps) {
    const key = getCanonicalKey(op.method, op.path);
    openapiMap.set(key, op);
  }
  
  const frontendMap = new Map<string, FrontendRoute[]>();
  for (const route of frontendRoutes) {
    const key = getCanonicalKey(route.method, route.path);
    if (!frontendMap.has(key)) {
      frontendMap.set(key, []);
    }
    frontendMap.get(key)!.push(route);
  }
  
  const traceTableMap = new Map<string, TraceTableRow[]>();
  for (const row of traceTableRows) {
    const key = getCanonicalKey(row.method, row.path);
    if (!traceTableMap.has(key)) {
      traceTableMap.set(key, []);
    }
    traceTableMap.get(key)!.push(row);
  }
  
  const traceabilityMap = new Map<string, TraceabilityEndpoint[]>();
  for (const endpoint of traceabilityEndpoints) {
    const key = getCanonicalKey(endpoint.method, endpoint.path);
    if (!traceabilityMap.has(key)) {
      traceabilityMap.set(key, []);
    }
    traceabilityMap.get(key)!.push(endpoint);
  }
  
  // Find matched routes
  for (const [key, op] of openapiMap.entries()) {
    const frontend = frontendMap.get(key) || [];
    const traceTable = traceTableMap.get(key) || [];
    const traceability = traceabilityMap.get(key) || [];
    
    if (frontend.length > 0 || traceTable.length > 0 || traceability.length > 0) {
      matched.push({
        canonical_key: key,
        method: op.method,
        path: op.path,
        service: op.service as 'DSH' | 'AMN',
        sources: {
          openapi: [op.operationId],
          frontend: frontend.map(r => r.surface),
          trace_table: traceTable.map(r => r.operation_id),
          traceability: traceability.map(e => e.entity_code),
        },
      });
    } else {
      backendOnly.push({
        canonical_key: key,
        method: op.method,
        path: op.path,
        service: op.service as 'DSH' | 'AMN',
        operation_id: op.operationId,
        tags: op.tags,
        x_surface: op.x_surface,
        x_screen: op.x_screen,
        x_action: op.x_action,
      });
    }
  }
  
  // Find frontend-only routes
  for (const [key, frontend] of frontendMap.entries()) {
    if (!openapiMap.has(key)) {
      const traceTable = traceTableMap.get(key) || [];
      const traceability = traceabilityMap.get(key) || [];
      
      frontendOnly.push({
        canonical_key: key,
        method: frontend[0].method,
        path: frontend[0].path,
        service: frontend[0].service as 'DSH' | 'AMN',
        surfaces: [...new Set(frontend.map(r => r.surface))],
        files: [...new Set(frontend.map(r => r.file))],
        trace_table: traceTable.map(r => r.operation_id),
        traceability: traceability.map(e => e.entity_code),
      });
    }
  }
  
  console.log(`  ✓ Matched: ${matched.length}`);
  console.log(`  ✓ Backend-only: ${backendOnly.length}`);
  console.log(`  ✓ Frontend-only: ${frontendOnly.length}`);
  
  return { matched, backend_only: backendOnly, frontend_only: frontendOnly };
}

// ========================================
// Main
// ========================================

function main() {
  console.log('🔍 Comprehensive Deep Analysis - DSH + AMN Services\n');
  console.log('='.repeat(80));
  console.log();
  
  // 1. Extract everything
  const openapiOps = extractAllOpenAPIOperations();
  console.log();
  
  const frontendRoutes = extractFrontendRoutes();
  console.log();
  
  const traceTableRows = extractTraceTableRows();
  console.log();
  
  const traceabilityEndpoints = extractTraceabilityEndpoints();
  console.log();
  
  // 2. Perform matching
  const matching = performComprehensiveMatching(
    openapiOps,
    frontendRoutes,
    traceTableRows,
    traceabilityEndpoints
  );
  console.log();
  
  // 3. Calculate gaps
  const gaps = {
    openapi_without_frontend: matching.backend_only.length,
    frontend_without_openapi: matching.frontend_only.length,
    trace_table_without_openapi: traceTableRows.filter(r => {
      const key = getCanonicalKey(r.method, r.path);
      return !openapiOps.some(op => getCanonicalKey(op.method, op.path) === key);
    }).length,
    traceability_without_openapi: traceabilityEndpoints.filter(e => {
      const key = getCanonicalKey(e.method, e.path);
      return !openapiOps.some(op => getCanonicalKey(op.method, op.path) === key);
    }).length,
    openapi_without_trace_table: openapiOps.filter(op => {
      const key = getCanonicalKey(op.method, op.path);
      return !traceTableRows.some(r => getCanonicalKey(r.method, r.path) === key);
    }).length,
    openapi_without_traceability: openapiOps.filter(op => {
      const key = getCanonicalKey(op.method, op.path);
      return !traceabilityEndpoints.some(e => getCanonicalKey(e.method, e.path) === key);
    }).length,
  };
  
  // 4. Calculate statistics
  const totalMatched = matching.matched.length;
  const totalRoutes = openapiOps.length + matching.frontend_only.length;
  const coveragePercentage = totalRoutes > 0 ? (totalMatched / totalRoutes) * 100 : 0;
  
  const statistics = {
    total_openapi: openapiOps.length,
    total_frontend: frontendRoutes.length,
    total_trace_table: traceTableRows.length,
    total_traceability: traceabilityEndpoints.length,
    matched_count: totalMatched,
    backend_only_count: matching.backend_only.length,
    frontend_only_count: matching.frontend_only.length,
    coverage_percentage: coveragePercentage,
  };
  
  // 5. Build comprehensive analysis
  const analysis: ComprehensiveAnalysis = {
    openapi_operations: openapiOps,
    frontend_routes: frontendRoutes,
    trace_table_rows: traceTableRows,
    traceability_endpoints: traceabilityEndpoints,
    matching,
    gaps,
    statistics,
  };
  
  // 6. Save results
  const reportsDir = path.join(process.cwd(), 'reports');
  if (!fs.existsSync(reportsDir)) {
    fs.mkdirSync(reportsDir, { recursive: true });
  }
  
  const outputPath = path.join(reportsDir, 'comprehensive_deep_analysis.json');
  fs.writeFileSync(outputPath, JSON.stringify(analysis, null, 2), 'utf-8');
  
  console.log('📊 Statistics:');
  console.log(`  - OpenAPI Operations: ${statistics.total_openapi}`);
  console.log(`  - Frontend Routes: ${statistics.total_frontend}`);
  console.log(`  - TRACE_TABLE Rows: ${statistics.total_trace_table}`);
  console.log(`  - TRACEABILITY Endpoints: ${statistics.total_traceability}`);
  console.log(`  - Matched: ${statistics.matched_count}`);
  console.log(`  - Backend-only: ${statistics.backend_only_count}`);
  console.log(`  - Frontend-only: ${statistics.frontend_only_count}`);
  console.log(`  - Coverage: ${coveragePercentage.toFixed(2)}%`);
  console.log();
  console.log('📁 Results saved to:', outputPath);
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

export { main };

