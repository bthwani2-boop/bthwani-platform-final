#!/usr/bin/env tsx
/**
 * Phase 1: Extract Routes for DSH + AMN Services
 * 
 * Extracts all operations from:
 * - Master_OpenAPI.yaml (DSH + AMN only)
 * - TRACE_TABLE.csv (DSH + AMN only)
 * - TRACEABILITY.json files (DSH + AMN only)
 * - Frontend code (DSH + AMN only)
 * 
 * Generated: 2025-01-XX
 * Scope: DSH (Delivery & Shopping) + AMN (Safe Taxi) services only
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
  service: 'DSH' | 'AMN';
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
  service: 'DSH' | 'AMN';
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

interface FrontendRoute {
  file: string;
  method: string;
  path: string;
  service: 'DSH' | 'AMN';
  surface: string;
}

interface ExtractionResult {
  openapi_operations: OpenAPIOperation[];
  trace_table_rows: TraceTableRow[];
  traceability_endpoints: Array<{
    entity_code: string;
    screen_id: string;
    endpoints: string[];
  }>;
  frontend_routes: FrontendRoute[];
  summary: {
    openapi_count: number;
    trace_table_count: number;
    traceability_count: number;
    frontend_count: number;
  };
}

// ========================================
// Configuration
// ========================================

const PATHS = {
  OPENAPI_MASTER: 'oas/master/Master_OpenAPI.yaml',
  TRACE_TABLE: 'traces/TRACE_TABLE.csv',
  TRACEABILITY_PATTERN: '**/TRACEABILITY.json',
  REPORTS_DIR: 'reports',
};

const SERVICE_PATTERNS = {
  DSH: ['/api/dls/', '/dls/'],
  AMN: ['/api/amn/', '/amn/'],
};

// ========================================
// Helper Functions
// ========================================

function identifyService(pathStr: string): 'DSH' | 'AMN' | null {
  // Handle both "/api/dls/..." and "METHOD /api/dls/..." formats
  const normalizedPath = pathStr.replace(/^(GET|POST|PUT|PATCH|DELETE|HEAD|OPTIONS)\s+/, '');
  
  if (SERVICE_PATTERNS.DSH.some(pattern => normalizedPath.includes(pattern))) {
    return 'DSH';
  }
  if (SERVICE_PATTERNS.AMN.some(pattern => normalizedPath.includes(pattern))) {
    return 'AMN';
  }
  return null;
}

function normalizePath(pathStr: string): string {
  // Remove /api/ prefix if present
  let normalized = pathStr.replace(/^\/api\//, '/');
  // Normalize :id to {id}
  normalized = normalized.replace(/:(\w+)/g, '{$1}');
  return normalized;
}

// ========================================
// Extraction Functions
// ========================================

/**
 * Extract DSH + AMN operations from Master_OpenAPI.yaml
 */
function extractOpenAPIOperations(): OpenAPIOperation[] {
  const operations: OpenAPIOperation[] = [];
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
      
      const service = identifyService(pathStr);
      if (!service) continue; // Skip if not DSH or AMN
      
      const pathItemObj = pathItem as Record<string, unknown>;
      
      for (const method of methods) {
        const operation = pathItemObj[method];
        if (!operation || typeof operation !== 'object') continue;
        
        const operationObj = operation as Record<string, unknown>;
        const operationId = (operationObj.operationId as string | undefined) || `${method}_${pathStr.replace(/\//g, '_')}`;
        const tags = (operationObj.tags as string[] | undefined) || [];
        
        operations.push({
          method: method.toUpperCase(),
          path: pathStr,
          operationId,
          tags,
          x_rbac_role: operationObj['x-rbac-role'] as string | undefined,
          x_action_id: operationObj['x-action-id'] as string | undefined,
          service,
        });
      }
    }
  } catch (error) {
    console.error(`❌ Error parsing ${PATHS.OPENAPI_MASTER}:`, error);
  }
  
  return operations;
}

/**
 * Extract DSH + AMN rows from TRACE_TABLE.csv
 */
function extractTraceTableRows(): TraceTableRow[] {
  const rows: TraceTableRow[] = [];
  const traceTablePath = path.join(process.cwd(), PATHS.TRACE_TABLE);
  
  if (!fs.existsSync(traceTablePath)) {
    console.warn(`⚠️  ${PATHS.TRACE_TABLE} not found`);
    return rows;
  }
  
  try {
    const content = fs.readFileSync(traceTablePath, 'utf-8');
    const lines = content.split('\n').filter(line => line.trim());
    
    if (lines.length < 2) {
      return rows; // No data rows
    }
    
    const headers = lines[0].split(',').map(h => h.trim());
    const surfaceIdx = headers.indexOf('surface_id');
    const screenIdx = headers.indexOf('screen_id');
    const actionIdx = headers.indexOf('action_id');
    const operationIdx = headers.indexOf('operation_id');
    const methodIdx = headers.indexOf('method');
    const pathIdx = headers.indexOf('path');
    const rbacIdx = headers.indexOf('rbac_role');
    const traceLinkIdx = headers.indexOf('trace_link_ok');
    const notesIdx = headers.indexOf('notes');
    
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i];
      if (!line || !line.trim()) continue;
      
      // Parse CSV (simple split, may need improvement for quoted values)
      const values = line.split(',').map(v => v.trim());
      
      if (values.length < 9) continue;
      
      const pathStr = values[pathIdx] || '';
      const service = identifyService(pathStr);
      
      if (!service) continue; // Skip if not DSH or AMN
      
      rows.push({
        surface_id: values[surfaceIdx] || '',
        screen_id: values[screenIdx] || '',
        action_id: values[actionIdx] || '',
        operation_id: values[operationIdx] || '',
        method: values[methodIdx] || '',
        path: pathStr,
        rbac_role: values[rbacIdx] || '',
        trace_link_ok: values[traceLinkIdx] || '',
        notes: values[notesIdx] || '',
        service,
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
  const files = fs.readdirSync(dir);
  
  for (const file of files) {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    
    if (stat.isDirectory() && !filePath.includes('node_modules') && !filePath.includes('dist')) {
      findTraceabilityFiles(filePath, fileList);
    } else if (file === 'TRACEABILITY.json') {
      fileList.push(filePath);
    }
  }
  
  return fileList;
}

/**
 * Extract DSH + AMN endpoints from TRACEABILITY.json files
 */
function extractTraceabilityEndpoints(): Array<{
  entity_code: string;
  screen_id: string;
  endpoints: string[];
}> {
  const results: Array<{
    entity_code: string;
    screen_id: string;
    endpoints: string[];
  }> = [];
  
  try {
    const files = findTraceabilityFiles(process.cwd());
    
    for (const file of files) {
      try {
        const content = fs.readFileSync(file, 'utf-8');
        const data: TraceabilityMap = JSON.parse(content);
        
        const entityCode = data.meta?.entity_code || '';
        
        for (const entry of data.traceability_map || []) {
          const filteredEndpoints: string[] = [];
          
          for (const endpoint of entry.endpoints || []) {
            const service = identifyService(endpoint);
            if (service) {
              filteredEndpoints.push(endpoint);
            }
          }
          
          if (filteredEndpoints.length > 0) {
            results.push({
              entity_code: entityCode,
              screen_id: entry.screen_id,
              endpoints: filteredEndpoints,
            });
          }
        }
      } catch (error) {
        console.warn(`⚠️  Error parsing ${file}:`, error);
      }
    }
  } catch (error) {
    console.error(`❌ Error finding TRACEABILITY.json files:`, error);
  }
  
  return results;
}

/**
 * Recursively find files matching pattern
 */
function findFiles(dir: string, pattern: RegExp, fileList: string[] = []): string[] {
  if (!fs.existsSync(dir)) return fileList;
  
  const files = fs.readdirSync(dir);
  
  for (const file of files) {
    const filePath = path.join(dir, file);
    
    try {
      const stat = fs.statSync(filePath);
      
      if (stat.isDirectory() && !filePath.includes('node_modules') && !filePath.includes('dist')) {
        findFiles(filePath, pattern, fileList);
      } else if (pattern.test(filePath)) {
        fileList.push(filePath);
      }
    } catch (error) {
      // Skip files we can't access
    }
  }
  
  return fileList;
}

/**
 * Extract DSH + AMN routes from frontend code
 */
function extractFrontendRoutes(): FrontendRoute[] {
  const routes: FrontendRoute[] = [];
  
  const searchPaths = [
    { path: 'apps/app-user/src/constants/api.ts', isDir: false },
    { path: 'apps/app-partner/src/constants/api.ts', isDir: false },
    { path: 'apps/app-captain/src/constants/api.ts', isDir: false },
    { path: 'apps/app-field/src/constants/api.ts', isDir: false },
    { path: 'web/dashboards/src', isDir: true, pattern: /\.(ts|tsx)$/ },
    { path: 'web/webapp/src', isDir: true, pattern: /\.(ts|tsx)$/ },
    { path: 'web/website/src', isDir: true, pattern: /\.(ts|tsx)$/ },
  ];
  
  try {
    for (const searchPath of searchPaths) {
      const fullPath = path.join(process.cwd(), searchPath.path);
      
      if (!fs.existsSync(fullPath)) continue;
      
      const files: string[] = [];
      
      if (searchPath.isDir) {
        findFiles(fullPath, searchPath.pattern || /\.(ts|tsx)$/, files);
      } else {
        files.push(fullPath);
      }
      
      for (const file of files) {
        // file is already a full path from findFiles, or relative from searchPath
        const filePath = path.isAbsolute(file) ? file : path.join(process.cwd(), file);
        
        if (!fs.existsSync(filePath)) continue;
        
        try {
          const content = fs.readFileSync(filePath, 'utf-8');
          
          // Identify surface
          let surface = 'UNKNOWN';
          if (file.includes('app-user')) surface = 'APP-USER';
          else if (file.includes('app-partner')) surface = 'APP-PARTNER';
          else if (file.includes('app-captain')) surface = 'APP-CAPTAIN';
          else if (file.includes('app-field')) surface = 'APP-FIELD';
          else if (file.includes('dashboards')) surface = 'WEB-DASHBOARDS';
          else if (file.includes('webapp')) surface = 'WEB-WEBAPP';
          else if (file.includes('website')) surface = 'WEB-WEBSITE';
          
          // Extract paths using regex
          const dshPattern = /['"`]([/]?dls\/[^'"`]+)['"`]/gi;
          const amnPattern = /['"`]([/]?amn\/[^'"`]+)['"`]/gi;
          
          // DSH routes
          let match;
          while ((match = dshPattern.exec(content)) !== null) {
            const pathStr = match[1];
            if (pathStr) {
              routes.push({
                file,
                method: 'UNKNOWN', // Will be inferred from context
                path: pathStr.startsWith('/') ? pathStr : `/${pathStr}`,
                service: 'DSH',
                surface,
              });
            }
          }
          
          // AMN routes
          while ((match = amnPattern.exec(content)) !== null) {
            const pathStr = match[1];
            if (pathStr) {
              routes.push({
                file,
                method: 'UNKNOWN',
                path: pathStr.startsWith('/') ? pathStr : `/${pathStr}`,
                service: 'AMN',
                surface,
              });
            }
          }
        } catch (error) {
          console.warn(`⚠️  Error reading ${file}:`, error);
        }
      }
    }
  } catch (error) {
    console.error(`❌ Error finding frontend files:`, error);
  }
  
  return routes;
}

// ========================================
// Main
// ========================================

function main() {
  console.log('🔍 Phase 1: Extracting Routes for DSH + AMN Services\n');
  console.log('='.repeat(80));
  console.log();
  
  // 1. Extract OpenAPI operations
  console.log('📊 Extracting OpenAPI operations (DSH + AMN)...');
  const openapiOperations = extractOpenAPIOperations();
  console.log(`  ✓ Found ${openapiOperations.length} operations`);
  console.log(`    - DSH: ${openapiOperations.filter(op => op.service === 'DSH').length}`);
  console.log(`    - AMN: ${openapiOperations.filter(op => op.service === 'AMN').length}`);
  console.log();
  
  // 2. Extract TRACE_TABLE rows
  console.log('📊 Extracting TRACE_TABLE.csv rows (DSH + AMN)...');
  const traceTableRows = extractTraceTableRows();
  console.log(`  ✓ Found ${traceTableRows.length} rows`);
  console.log(`    - DSH: ${traceTableRows.filter(row => row.service === 'DSH').length}`);
  console.log(`    - AMN: ${traceTableRows.filter(row => row.service === 'AMN').length}`);
  console.log();
  
  // 3. Extract TRACEABILITY endpoints
  console.log('📊 Extracting TRACEABILITY.json endpoints (DSH + AMN)...');
  const traceabilityEndpoints = extractTraceabilityEndpoints();
  const totalEndpoints = traceabilityEndpoints.reduce((sum, entry) => sum + entry.endpoints.length, 0);
  console.log(`  ✓ Found ${traceabilityEndpoints.length} screens with ${totalEndpoints} endpoints`);
  console.log();
  
  // 4. Extract frontend routes
  console.log('📊 Extracting frontend routes (DSH + AMN)...');
  const frontendRoutes = extractFrontendRoutes();
  console.log(`  ✓ Found ${frontendRoutes.length} routes`);
  console.log(`    - DSH: ${frontendRoutes.filter(route => route.service === 'DSH').length}`);
  console.log(`    - AMN: ${frontendRoutes.filter(route => route.service === 'AMN').length}`);
  console.log();
  
  // 5. Create result
  const result: ExtractionResult = {
    openapi_operations: openapiOperations,
    trace_table_rows: traceTableRows,
    traceability_endpoints: traceabilityEndpoints,
    frontend_routes: frontendRoutes,
    summary: {
      openapi_count: openapiOperations.length,
      trace_table_count: traceTableRows.length,
      traceability_count: totalEndpoints,
      frontend_count: frontendRoutes.length,
    },
  };
  
  // 6. Save to file
  const reportsDir = path.join(process.cwd(), PATHS.REPORTS_DIR);
  if (!fs.existsSync(reportsDir)) {
    fs.mkdirSync(reportsDir, { recursive: true });
  }
  
  const outputPath = path.join(reportsDir, 'routes_extraction_phase1_dsh_amn.json');
  fs.writeFileSync(outputPath, JSON.stringify(result, null, 2), 'utf-8');
  
  console.log('✅ Extraction complete!');
  console.log(`📁 Results saved to: ${outputPath}`);
  console.log();
  console.log('📊 Summary:');
  console.log(`  - OpenAPI operations: ${result.summary.openapi_count}`);
  console.log(`  - TRACE_TABLE rows: ${result.summary.trace_table_count}`);
  console.log(`  - TRACEABILITY endpoints: ${result.summary.traceability_count}`);
  console.log(`  - Frontend routes: ${result.summary.frontend_count}`);
}

if (require.main === module) {
  try {
    main();
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

export { main, extractOpenAPIOperations, extractTraceTableRows, extractTraceabilityEndpoints, extractFrontendRoutes };

