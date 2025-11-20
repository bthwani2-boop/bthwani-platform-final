#!/usr/bin/env tsx
/**
 * Phase 1.7: Normalize and Unify Routes for DSH + AMN Services
 * 
 * Normalizes all extracted routes from:
 * - OpenAPI operations
 * - TRACE_TABLE rows
 * - TRACEABILITY endpoints
 * - Frontend routes
 * 
 * Creates a unified canonical format for comparison and analysis.
 */

import * as fs from 'fs';
import * as path from 'path';

// ========================================
// Types
// ========================================

interface NormalizedRoute {
  canonical_path: string;  // Normalized path (e.g., "/dls/orders/{order_id}")
  canonical_method: string; // Uppercase method
  service: 'DSH' | 'AMN';
  sources: {
    openapi?: string[];      // operationIds
    trace_table?: string[]; // operation_ids
    traceability?: string[]; // screen_ids
    frontend?: string[];     // file paths
  };
  variations: Array<{
    source: 'openapi' | 'trace_table' | 'traceability' | 'frontend';
    original_path: string;
    original_method?: string;
    metadata?: Record<string, unknown>;
  }>;
}

interface ExtractionData {
  openapi_operations: Array<{
    method: string;
    path: string;
    operationId: string;
    tags: string[];
    service: 'DSH' | 'AMN';
  }>;
  trace_table_rows: Array<{
    surface_id: string;
    screen_id: string;
    action_id: string;
    operation_id: string;
    method: string;
    path: string;
    service: 'DSH' | 'AMN';
  }>;
  traceability_endpoints: Array<{
    entity_code: string;
    screen_id: string;
    endpoints: string[];
  }>;
  frontend_routes: Array<{
    file: string;
    method: string;
    path: string;
    service: 'DSH' | 'AMN';
    surface: string;
  }>;
}

// ========================================
// Normalization Functions
// ========================================

/**
 * Normalize path to canonical form
 * - Remove /api/ prefix
 * - Convert :id to {id}
 * - Convert ${id} to {id}
 * - Preserve exact variable names (e.g., {order_id}, {trip_id})
 */
function normalizePath(pathStr: string): string {
  if (!pathStr) return '';
  
  // Remove /api/ prefix if present
  let normalized = pathStr.replace(/^\/api\//, '/');
  
  // Ensure leading slash
  if (!normalized.startsWith('/')) {
    normalized = '/' + normalized;
  }
  
  // Normalize :id to {id}
  normalized = normalized.replace(/:(\w+)/g, '{$1}');
  
  // Normalize ${id} to {id} (from template literals)
  normalized = normalized.replace(/\$\{(\w+)\}/g, '{$1}');
  
  // Normalize ${id} in middle of path (from template literals in code)
  normalized = normalized.replace(/\$\{([^}]+)\}/g, '{$1}');
  
  return normalized;
}

/**
 * Normalize method to uppercase
 */
function normalizeMethod(method: string): string {
  if (!method) return 'UNKNOWN';
  return method.toUpperCase();
}

/**
 * Extract method from TRACEABILITY endpoint string
 * Format: "METHOD /path" or "/path"
 */
function extractMethodFromEndpoint(endpoint: string): string {
  const parts = endpoint.trim().split(/\s+/);
  if (parts.length > 1) {
    return normalizeMethod(parts[0] || '');
  }
  return 'UNKNOWN';
}

/**
 * Extract path from TRACEABILITY endpoint string
 */
function extractPathFromEndpoint(endpoint: string): string {
  const parts = endpoint.trim().split(/\s+/);
  if (parts.length > 1) {
    return normalizePath(parts[1] || '');
  }
  return normalizePath(parts[0] || '');
}

/**
 * Create canonical key for route matching
 */
function createCanonicalKey(method: string, path: string): string {
  return `${normalizeMethod(method)} ${normalizePath(path)}`;
}

// ========================================
// Normalization Main Function
// ========================================

function normalizeRoutes(data: ExtractionData): Map<string, NormalizedRoute> {
  const normalizedRoutes = new Map<string, NormalizedRoute>();
  
  // 1. Process OpenAPI operations
  for (const op of data.openapi_operations) {
    const canonicalPath = normalizePath(op.path);
    const canonicalMethod = normalizeMethod(op.method);
    const key = createCanonicalKey(canonicalMethod, canonicalPath);
    
    if (!normalizedRoutes.has(key)) {
      normalizedRoutes.set(key, {
        canonical_path: canonicalPath,
        canonical_method: canonicalMethod,
        service: op.service,
        sources: {},
        variations: [],
      });
    }
    
    const route = normalizedRoutes.get(key)!;
    if (!route.sources.openapi) {
      route.sources.openapi = [];
    }
    route.sources.openapi.push(op.operationId);
    
    route.variations.push({
      source: 'openapi',
      original_path: op.path,
      original_method: op.method,
      metadata: {
        tags: op.tags,
        operationId: op.operationId,
      },
    });
  }
  
  // 2. Process TRACE_TABLE rows
  for (const row of data.trace_table_rows) {
    const canonicalPath = normalizePath(row.path);
    const canonicalMethod = normalizeMethod(row.method);
    const key = createCanonicalKey(canonicalMethod, canonicalPath);
    
    if (!normalizedRoutes.has(key)) {
      normalizedRoutes.set(key, {
        canonical_path: canonicalPath,
        canonical_method: canonicalMethod,
        service: row.service,
        sources: {},
        variations: [],
      });
    }
    
    const route = normalizedRoutes.get(key)!;
    if (!route.sources.trace_table) {
      route.sources.trace_table = [];
    }
    route.sources.trace_table.push(row.operation_id);
    
    route.variations.push({
      source: 'trace_table',
      original_path: row.path,
      original_method: row.method,
      metadata: {
        surface_id: row.surface_id,
        screen_id: row.screen_id,
        action_id: row.action_id,
        operation_id: row.operation_id,
      },
    });
  }
  
  // 3. Process TRACEABILITY endpoints
  for (const entry of data.traceability_endpoints) {
    for (const endpoint of entry.endpoints) {
      const method = extractMethodFromEndpoint(endpoint);
      const pathStr = extractPathFromEndpoint(endpoint);
      const canonicalPath = normalizePath(pathStr);
      const canonicalMethod = normalizeMethod(method);
      const key = createCanonicalKey(canonicalMethod, canonicalPath);
      
      // Identify service from path
      let service: 'DSH' | 'AMN' | null = null;
      if (canonicalPath.includes('/dls/')) {
        service = 'DSH';
      } else if (canonicalPath.includes('/amn/')) {
        service = 'AMN';
      }
      
      if (!service) continue; // Skip if not DSH or AMN
      
      if (!normalizedRoutes.has(key)) {
        normalizedRoutes.set(key, {
          canonical_path: canonicalPath,
          canonical_method: canonicalMethod,
          service,
          sources: {},
          variations: [],
        });
      }
      
      const route = normalizedRoutes.get(key)!;
      if (!route.sources.traceability) {
        route.sources.traceability = [];
      }
      route.sources.traceability.push(entry.screen_id);
      
      route.variations.push({
        source: 'traceability',
        original_path: endpoint,
        original_method: method !== 'UNKNOWN' ? method : undefined,
        metadata: {
          entity_code: entry.entity_code,
          screen_id: entry.screen_id,
        },
      });
    }
  }
  
  // 4. Process Frontend routes
  for (const frontendRoute of data.frontend_routes) {
    const canonicalPath = normalizePath(frontendRoute.path);
    const canonicalMethod = normalizeMethod(frontendRoute.method);
    const key = createCanonicalKey(canonicalMethod, canonicalPath);
    
    if (!normalizedRoutes.has(key)) {
      normalizedRoutes.set(key, {
        canonical_path: canonicalPath,
        canonical_method: canonicalMethod,
        service: frontendRoute.service,
        sources: {},
        variations: [],
      });
    }
    
    const route = normalizedRoutes.get(key)!;
    if (!route.sources.frontend) {
      route.sources.frontend = [];
    }
    
    // Store relative file path
    const relativePath = path.relative(process.cwd(), frontendRoute.file);
    route.sources.frontend.push(relativePath);
    
    route.variations.push({
      source: 'frontend',
      original_path: frontendRoute.path,
      original_method: frontendRoute.method,
      metadata: {
        file: relativePath,
        surface: frontendRoute.surface,
      },
    });
  }
  
  return normalizedRoutes;
}

// ========================================
// Main
// ========================================

function main() {
  console.log('🔄 Phase 1.7: Normalizing and Unifying Routes (DSH + AMN)\n');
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
  
  // 2. Normalize routes
  console.log('🔄 Normalizing routes...');
  const normalizedRoutes = normalizeRoutes(extractionData);
  console.log(`  ✓ Normalized ${normalizedRoutes.size} unique routes`);
  console.log();
  
  // 3. Calculate statistics
  const stats = {
    total_routes: normalizedRoutes.size,
    dsh_routes: 0,
    amn_routes: 0,
    routes_with_openapi: 0,
    routes_with_trace_table: 0,
    routes_with_traceability: 0,
    routes_with_frontend: 0,
    routes_all_sources: 0,
    routes_single_source: 0,
  };
  
  for (const route of normalizedRoutes.values()) {
    if (route.service === 'DSH') stats.dsh_routes++;
    if (route.service === 'AMN') stats.amn_routes++;
    
    const sourceCount = 
      (route.sources.openapi ? 1 : 0) +
      (route.sources.trace_table ? 1 : 0) +
      (route.sources.traceability ? 1 : 0) +
      (route.sources.frontend ? 1 : 0);
    
    if (sourceCount === 4) stats.routes_all_sources++;
    if (sourceCount === 1) stats.routes_single_source++;
    
    if (route.sources.openapi) stats.routes_with_openapi++;
    if (route.sources.trace_table) stats.routes_with_trace_table++;
    if (route.sources.traceability) stats.routes_with_traceability++;
    if (route.sources.frontend) stats.routes_with_frontend++;
  }
  
  console.log('📊 Statistics:');
  console.log(`  - Total unique routes: ${stats.total_routes}`);
  console.log(`    - DSH: ${stats.dsh_routes}`);
  console.log(`    - AMN: ${stats.amn_routes}`);
  console.log(`  - Routes with OpenAPI: ${stats.routes_with_openapi}`);
  console.log(`  - Routes with TRACE_TABLE: ${stats.routes_with_trace_table}`);
  console.log(`  - Routes with TRACEABILITY: ${stats.routes_with_traceability}`);
  console.log(`  - Routes with Frontend: ${stats.routes_with_frontend}`);
  console.log(`  - Routes in all sources: ${stats.routes_all_sources}`);
  console.log(`  - Routes in single source: ${stats.routes_single_source}`);
  console.log();
  
  // 4. Save normalized data
  const reportsDir = path.join(process.cwd(), 'reports');
  if (!fs.existsSync(reportsDir)) {
    fs.mkdirSync(reportsDir, { recursive: true });
  }
  
  const normalizedData = {
    meta: {
      generated_at: new Date().toISOString(),
      phase: '1.7',
      services: ['DSH', 'AMN'],
      normalization_rules: {
        remove_api_prefix: true,
        normalize_variables: true,
        preserve_variable_names: true,
      },
    },
    statistics: stats,
    normalized_routes: Array.from(normalizedRoutes.values()),
  };
  
  const outputPath = path.join(reportsDir, 'routes_normalized_phase1_dsh_amn.json');
  fs.writeFileSync(outputPath, JSON.stringify(normalizedData, null, 2), 'utf-8');
  
  console.log('✅ Normalization complete!');
  console.log(`📁 Results saved to: ${outputPath}`);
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

export { main, normalizeRoutes, normalizePath, normalizeMethod };

