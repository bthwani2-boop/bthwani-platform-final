#!/usr/bin/env tsx
/**
 * Phase 3: Generate Fix Proposals - DSH + AMN Services
 * 
 * Generates fix proposals for:
 * - TRACE_EXCEPTIONS.yaml (admin-only, webhook, internal)
 * - ROUTES_MIGRATION_MAP.yaml (legacy routes → new routes)
 * - TRACEABILITY.json updates (all apps)
 * - TRACE_TABLE.csv updates (missing entries)
 * 
 * NOTE: This script only GENERATES proposals, does not apply them.
 * User must explicitly approve before applying changes.
 */

import * as fs from 'fs';
import * as path from 'path';
import { parse } from 'yaml';

// ========================================
// Types
// ========================================

interface ClassifiedRoute {
  canonical_key: string;
  method: string;
  path: string;
  service: 'DSH' | 'AMN';
  classification: 'matched' | 'backend-only' | 'frontend-only';
  backend_only_subtype?: 'admin-only' | 'webhook' | 'internal' | 'user-facing' | 'unknown';
  sources: {
    openapi?: string[];
    trace_table?: string[];
    traceability?: string[];
    frontend?: string[];
  };
  notes?: string;
}

interface ClassificationData {
  matched: ClassifiedRoute[];
  backend_only: ClassifiedRoute[];
  frontend_only: ClassifiedRoute[];
  statistics: {
    total: number;
    matched_count: number;
    backend_only_count: number;
    frontend_only_count: number;
  };
}

interface OpenAPIOperation {
  method: string;
  path: string;
  operationId: string;
  tags: string[];
  service: 'DSH' | 'AMN';
}

interface FixProposals {
  trace_exceptions: {
    admin: Array<{
      operation_id: string;
      method: string;
      path: string;
      category: string;
      reason: string;
      surface_tags?: string[];
    }>;
    webhook: Array<{
      operation_id: string;
      method: string;
      path: string;
      category: string;
      reason: string;
      surface_tags?: string[];
    }>;
    internal: Array<{
      operation_id: string;
      method: string;
      path: string;
      category: string;
      reason: string;
      surface_tags?: string[];
    }>;
    needs_review: Array<{
      operation_id: string;
      method: string;
      path: string;
      category: string;
      reason: string;
      surface_tags?: string[];
      notes?: string;
    }>;
  };
  routes_migration: {
    migrations: Array<{
      old_path: string;
      new_path: string;
      method: string;
      confidence: 'high' | 'medium' | 'low';
      status: 'pending' | 'needs_decision';
      surface_tags: string[];
      notes: string;
    }>;
    orphans: Array<{
      path: string;
      method: string;
      status: 'requires_product_decision' | 'requires_backend_decision' | 'deprecated';
      suggested_path?: string;
      surface_tags: string[];
      notes: string;
      discovered_date: string;
    }>;
  };
  traceability_updates: {
    'app-user': Array<{
      screen_id: string;
      endpoints: string[];
      source: 'trace_table' | 'frontend' | 'inferred';
    }>;
    'app-partner': Array<{
      screen_id: string;
      endpoints: string[];
      source: 'trace_table' | 'frontend' | 'inferred';
    }>;
    'app-captain': Array<{
      screen_id: string;
      action: 'update' | 'add';
      old_endpoints?: string[];
      new_endpoints: string[];
      notes?: string;
    }>;
    'app-field': Array<{
      screen_id: string;
      endpoints: string[];
      source: 'trace_table' | 'frontend' | 'inferred';
    }>;
  };
  trace_table_additions: Array<{
    surface_id: string;
    screen_id: string;
    action_id: string;
    operation_id: string;
    method: string;
    path: string;
    rbac_role: string;
    trace_link_ok: string;
    notes: string;
  }>;
}

// ========================================
// Helper Functions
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

function addApiPrefix(pathStr: string): string {
  if (pathStr.startsWith('/api/')) return pathStr;
  if (pathStr.startsWith('/')) return `/api${pathStr}`;
  return `/api/${pathStr}`;
}

// ========================================
// Proposal Generation Functions
// ========================================

function generateTraceExceptionsProposals(
  backendOnlyRoutes: ClassifiedRoute[],
  openAPIOperations: OpenAPIOperation[]
): FixProposals['trace_exceptions'] {
  const proposals: FixProposals['trace_exceptions'] = {
    admin: [],
    webhook: [],
    internal: [],
    needs_review: [],
  };
  
  for (const route of backendOnlyRoutes) {
    const openAPIOp = openAPIOperations.find(op => 
      normalizePath(op.path) === route.path && op.method === route.method
    );
    
    if (!openAPIOp) continue;
    
    const operationId = openAPIOp.operationId;
    const fullPath = addApiPrefix(route.path);
    
    if (route.backend_only_subtype === 'admin-only') {
      proposals.admin.push({
        operation_id: operationId,
        method: route.method,
        path: fullPath,
        category: 'admin',
        reason: 'Admin-only dashboard endpoint - not accessible to end users',
        surface_tags: ['DASH-ADMIN'],
      });
    } else if (route.backend_only_subtype === 'webhook') {
      proposals.webhook.push({
        operation_id: operationId,
        method: route.method,
        path: fullPath,
        category: 'webhook',
        reason: 'Webhook endpoint from external platform',
        surface_tags: [],
      });
    } else if (route.backend_only_subtype === 'internal') {
      proposals.internal.push({
        operation_id: operationId,
        method: route.method,
        path: fullPath,
        category: 'internal',
        reason: 'Internal service-to-service operation',
        surface_tags: [],
      });
    } else {
      // Unknown - needs review
      proposals.needs_review.push({
        operation_id: operationId,
        method: route.method,
        path: fullPath,
        category: 'needs_review',
        reason: 'Backend-only operation - needs manual review to determine if user-facing or exception',
        surface_tags: openAPIOp.tags.filter(tag => tag.startsWith('APP-') || tag.startsWith('DASH-')),
        notes: 'Review required: Could be user-facing (needs traceability) or exception (admin/internal/webhook)',
      });
    }
  }
  
  return proposals;
}

function generateMigrationProposals(
  frontendOnlyRoutes: ClassifiedRoute[],
  openAPIOperations: OpenAPIOperation[]
): FixProposals['routes_migration'] {
  const migrations: FixProposals['routes_migration']['migrations'] = [];
  const orphans: FixProposals['routes_migration']['orphans'] = [];
  
  const today = new Date().toISOString().split('T')[0];
  
  for (const route of frontendOnlyRoutes) {
    const fullPath = addApiPrefix(route.path);
    const surfaces = route.sources.frontend || [];
    
    // Try to find a similar route in OpenAPI
    const similarRoute = openAPIOperations.find(op => {
      const opPath = normalizePath(op.path);
      const routePath = normalizePath(route.path);
      
      // Check if paths are similar (same base, different variable names)
      const opBase = opPath.replace(/\{[^}]+\}/g, '');
      const routeBase = routePath.replace(/\{[^}]+\}/g, '');
      
      if (opBase === routeBase && op.service === route.service) {
        return true;
      }
      
      return false;
    });
    
    if (similarRoute) {
      // Migration candidate
      migrations.push({
        old_path: fullPath,
        new_path: addApiPrefix(similarRoute.path),
        method: route.method === 'UNKNOWN' ? similarRoute.method : route.method,
        confidence: 'medium',
        status: 'needs_decision',
        surface_tags: surfaces,
        notes: `Frontend route ${fullPath} may map to OpenAPI route ${addApiPrefix(similarRoute.path)} - needs verification`,
      });
    } else {
      // Orphan - no clear replacement
      const hasTraceTable = !!route.sources.trace_table && route.sources.trace_table.length > 0;
      const hasTraceability = !!route.sources.traceability && route.sources.traceability.length > 0;
      
      let status: 'requires_product_decision' | 'requires_backend_decision' | 'deprecated' = 'requires_backend_decision';
      let suggestedPath: string | undefined;
      
      if (hasTraceTable || hasTraceability) {
        // Route is documented but not in OpenAPI - likely needs backend implementation
        status = 'requires_backend_decision';
        suggestedPath = fullPath; // Keep as-is, needs backend implementation
      } else {
        // Route is not documented - may be deprecated or needs product decision
        status = 'requires_product_decision';
      }
      
      orphans.push({
        path: fullPath,
        method: route.method,
        status,
        suggested_path: suggestedPath,
        surface_tags: surfaces,
        notes: route.notes || 'Frontend-only route - needs backend implementation or migration decision',
        discovered_date: today,
      });
    }
  }
  
  return { migrations, orphans };
}

function generateTraceabilityProposals(
  classificationData: ClassificationData,
  traceTableRows: any[]
): FixProposals['traceability_updates'] {
  const proposals: FixProposals['traceability_updates'] = {
    'app-user': [],
    'app-partner': [],
    'app-captain': [],
    'app-field': [],
  };
  
  // Group matched routes by surface
  const routesBySurface = new Map<string, ClassifiedRoute[]>();
  
  for (const route of classificationData.matched) {
    const surfaces = route.sources.frontend || [];
    for (const surface of surfaces) {
      if (!routesBySurface.has(surface)) {
        routesBySurface.set(surface, []);
      }
      routesBySurface.get(surface)!.push(route);
    }
  }
  
  // Generate proposals for app-user
  const appUserRoutes = routesBySurface.get('APP-USER') || [];
  const appUserScreens = new Map<string, Set<string>>();
  
  for (const route of appUserRoutes) {
    // Try to infer screen from TRACE_TABLE
    const traceTableRow = traceTableRows.find(row => 
      row.surface_id === 'APP-USER' &&
      normalizePath(row.path) === route.path &&
      row.method === route.method
    );
    
    if (traceTableRow) {
      const screenId = traceTableRow.screen_id;
      if (!appUserScreens.has(screenId)) {
        appUserScreens.set(screenId, new Set());
      }
      const fullPath = addApiPrefix(route.path);
      appUserScreens.get(screenId)!.add(`${route.method} ${fullPath}`);
    }
  }
  
  for (const [screenId, endpoints] of appUserScreens.entries()) {
    proposals['app-user'].push({
      screen_id: screenId,
      endpoints: Array.from(endpoints),
      source: 'trace_table',
    });
  }
  
  // Similar for app-partner, app-field
  // (app-captain will be handled separately for updates)
  
  // Generate app-captain updates (fix legacy routes)
  const captainLegacyRoutes = [
    {
      screen_id: 'screen.earnings_home',
      old_endpoints: ['GET /wallet/me/balance', 'GET /wallet/me/earnings'],
      new_endpoints: ['GET /api/wlt/accounts/me/balance', 'GET /api/wlt/earnings'],
      notes: 'Migrate from legacy /wallet/ paths to /api/wlt/ paths',
    },
    {
      screen_id: 'screen.earnings_breakdown',
      old_endpoints: ['GET /wallet/me/earnings'],
      new_endpoints: ['GET /api/wlt/earnings'],
      notes: 'Migrate from legacy /wallet/ paths to /api/wlt/ paths',
    },
    {
      screen_id: 'screen.payout_request',
      old_endpoints: ['GET /wallet/me/balance', 'POST /wallet/payouts'],
      new_endpoints: ['GET /api/wlt/accounts/me/balance', 'POST /api/wlt/payouts'],
      notes: 'Migrate from legacy /wallet/ paths to /api/wlt/ paths',
    },
  ];
  
  for (const update of captainLegacyRoutes) {
    proposals['app-captain'].push({
      screen_id: update.screen_id,
      action: 'update',
      old_endpoints: update.old_endpoints,
      new_endpoints: update.new_endpoints,
      notes: update.notes,
    });
  }
  
  return proposals;
}

function generateTraceTableProposals(
  backendOnlyRoutes: ClassifiedRoute[],
  openAPIOperations: OpenAPIOperation[]
): FixProposals['trace_table_additions'] {
  const proposals: FixProposals['trace_table_additions'] = [];
  
  for (const route of backendOnlyRoutes) {
    // Only user-facing routes need traceability
    if (route.backend_only_subtype !== 'user-facing') continue;
    
    const openAPIOp = openAPIOperations.find(op => 
      normalizePath(op.path) === route.path && op.method === route.method
    );
    
    if (!openAPIOp) continue;
    
    // Try to infer surface from tags
    const tags = openAPIOp.tags || [];
    let surfaceId = 'UNKNOWN';
    
    if (tags.some(tag => tag === 'APP-USER')) {
      surfaceId = 'APP-USER';
    } else if (tags.some(tag => tag === 'APP-PARTNER')) {
      surfaceId = 'APP-PARTNER';
    } else if (tags.some(tag => tag === 'APP-CAPTAIN')) {
      surfaceId = 'APP-CAPTAIN';
    } else if (tags.some(tag => tag === 'APP-FIELD')) {
      surfaceId = 'APP-FIELD';
    }
    
    if (surfaceId === 'UNKNOWN') continue;
    
    const fullPath = addApiPrefix(route.path);
    const actionId = openAPIOp.operationId.replace(/_/g, '_');
    const screenId = `${surfaceId}_${actionId.toUpperCase()}`;
    
    proposals.push({
      surface_id: surfaceId,
      screen_id: screenId,
      action_id: actionId,
      operation_id: openAPIOp.operationId,
      method: route.method,
      path: fullPath,
      rbac_role: 'user', // Default, should be reviewed
      trace_link_ok: 'FALSE', // Needs verification
      notes: 'Backend-only user-facing route - needs traceability verification',
    });
  }
  
  return proposals;
}

// ========================================
// Main
// ========================================

function main() {
  console.log('🔧 Phase 3: Generating Fix Proposals (DSH + AMN)\n');
  console.log('='.repeat(80));
  console.log();
  
  // 1. Load classification data
  const classificationPath = path.join(process.cwd(), 'reports', 'routes_classification_phase1_dsh_amn.json');
  if (!fs.existsSync(classificationPath)) {
    console.error(`❌ Classification file not found: ${classificationPath}`);
    console.error('   Please run classify-routes-phase1-dsh-amn.ts first');
    process.exit(1);
  }
  
  console.log('📂 Loading classification data...');
  const classificationData: ClassificationData = JSON.parse(
    fs.readFileSync(classificationPath, 'utf-8')
  );
  console.log(`  ✓ Loaded ${classificationData.statistics.total} routes`);
  console.log();
  
  // 2. Load extraction data for OpenAPI operations
  const extractionPath = path.join(process.cwd(), 'reports', 'routes_extraction_phase1_dsh_amn.json');
  if (!fs.existsSync(extractionPath)) {
    console.error(`❌ Extraction file not found: ${extractionPath}`);
    process.exit(1);
  }
  
  const extractionData = JSON.parse(fs.readFileSync(extractionPath, 'utf-8'));
  const openAPIOperations: OpenAPIOperation[] = extractionData.openapi_operations || [];
  const traceTableRows = extractionData.trace_table_rows || [];
  
  console.log('📂 Loading extraction data...');
  console.log(`  ✓ Loaded ${openAPIOperations.length} OpenAPI operations`);
  console.log(`  ✓ Loaded ${traceTableRows.length} TRACE_TABLE rows`);
  console.log();
  
  // 3. Generate proposals
  console.log('🔧 Generating fix proposals...');
  
  const traceExceptionsProposals = generateTraceExceptionsProposals(
    classificationData.backend_only,
    openAPIOperations
  );
  
  const migrationProposals = generateMigrationProposals(
    classificationData.frontend_only,
    openAPIOperations
  );
  
  const traceabilityProposals = generateTraceabilityProposals(
    classificationData,
    traceTableRows
  );
  
  const traceTableProposals = generateTraceTableProposals(
    classificationData.backend_only,
    openAPIOperations
  );
  
  const proposals: FixProposals = {
    trace_exceptions: traceExceptionsProposals,
    routes_migration: migrationProposals,
    traceability_updates: traceabilityProposals,
    trace_table_additions: traceTableProposals,
  };
  
  // 4. Display statistics
  console.log('📊 Proposal Statistics:');
  console.log(`  - TRACE_EXCEPTIONS proposals: ${traceExceptionsProposals.admin.length + traceExceptionsProposals.webhook.length + traceExceptionsProposals.internal.length + traceExceptionsProposals.needs_review.length}`);
  console.log(`    - Admin: ${traceExceptionsProposals.admin.length}`);
  console.log(`    - Webhook: ${traceExceptionsProposals.webhook.length}`);
  console.log(`    - Internal: ${traceExceptionsProposals.internal.length}`);
  console.log(`    - Needs Review: ${traceExceptionsProposals.needs_review.length}`);
  console.log(`  - ROUTES_MIGRATION proposals: ${migrationProposals.migrations.length} migrations, ${migrationProposals.orphans.length} orphans`);
  console.log(`  - TRACEABILITY updates: ${traceabilityProposals['app-user'].length + traceabilityProposals['app-partner'].length + traceabilityProposals['app-captain'].length + traceabilityProposals['app-field'].length} screens`);
  console.log(`  - TRACE_TABLE additions: ${traceTableProposals.length} rows`);
  console.log();
  
  // 5. Save proposals
  const reportsDir = path.join(process.cwd(), 'reports');
  if (!fs.existsSync(reportsDir)) {
    fs.mkdirSync(reportsDir, { recursive: true });
  }
  
  const outputPath = path.join(reportsDir, 'fix_proposals_phase1_dsh_amn.json');
  fs.writeFileSync(outputPath, JSON.stringify(proposals, null, 2), 'utf-8');
  
  console.log('✅ Proposals generated!');
  console.log(`📁 Results saved to: ${outputPath}`);
  console.log();
  console.log('⚠️  NOTE: These are PROPOSALS only. Review before applying.');
  console.log('   To apply changes, explicitly request: "APPLY FRONTEND ROUTES PATCH NOW"');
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

export { main, generateTraceExceptionsProposals, generateMigrationProposals, generateTraceabilityProposals, generateTraceTableProposals };

