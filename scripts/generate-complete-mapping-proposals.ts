#!/usr/bin/env tsx
/**
 * Generate Complete Mapping Proposals
 * 
 * Based on comprehensive deep analysis, generates:
 * 1. Complete TRACEABILITY.json updates for all apps
 * 2. Complete ROUTES_MIGRATION_MAP.yaml updates
 * 3. Complete TRACE_EXCEPTIONS.yaml updates
 * 4. Complete TRACE_TABLE.csv additions
 */

import * as fs from 'fs';
import * as path from 'path';

interface ComprehensiveAnalysis {
  openapi_operations: any[];
  frontend_routes: any[];
  trace_table_rows: any[];
  traceability_endpoints: any[];
  matching: {
    matched: any[];
    backend_only: any[];
    frontend_only: any[];
  };
  gaps: any;
  statistics: any;
}

function main() {
  console.log('🔧 Generating Complete Mapping Proposals\n');
  console.log('='.repeat(80));
  console.log();
  
  // Load comprehensive analysis
  const analysisPath = path.join(process.cwd(), 'reports', 'comprehensive_deep_analysis.json');
  if (!fs.existsSync(analysisPath)) {
    console.error(`❌ Analysis file not found: ${analysisPath}`);
    console.error('   Please run comprehensive-deep-analysis.ts first');
    process.exit(1);
  }
  
  const analysis: ComprehensiveAnalysis = JSON.parse(
    fs.readFileSync(analysisPath, 'utf-8')
  );
  
  console.log('📊 Analysis Summary:');
  console.log(`  - OpenAPI Operations: ${analysis.statistics.total_openapi}`);
  console.log(`  - Frontend Routes: ${analysis.statistics.total_frontend}`);
  console.log(`  - Matched: ${analysis.statistics.matched_count}`);
  console.log(`  - Backend-only: ${analysis.statistics.backend_only_count}`);
  console.log(`  - Frontend-only: ${analysis.statistics.frontend_only_count}`);
  console.log();
  
  // Group by surface
  const routesBySurface = new Map<string, any[]>();
  for (const route of analysis.frontend_routes) {
    if (!routesBySurface.has(route.surface)) {
      routesBySurface.set(route.surface, []);
    }
    routesBySurface.get(route.surface)!.push(route);
  }
  
  // Generate TRACEABILITY.json proposals
  console.log('📝 Generating TRACEABILITY.json proposals...');
  const traceabilityProposals: any = {};
  
  for (const [surface, routes] of routesBySurface.entries()) {
    const entityCode = surface;
    const screens = new Map<string, Set<string>>();
    
    // Group routes by screen (infer from file path or use trace_table)
    for (const route of routes) {
      // Try to find screen from trace_table
      const traceTableRow = analysis.trace_table_rows.find(
        r => r.surface_id === surface && 
        r.method === route.method && 
        normalizePath(r.path) === normalizePath(route.path)
      );
      
      let screenId = 'unknown';
      if (traceTableRow) {
        screenId = traceTableRow.screen_id;
      } else {
        // Infer from file path
        const fileParts = route.file.split('/');
        const fileName = fileParts[fileParts.length - 1];
        screenId = `screen.${fileName.replace(/\.(ts|tsx|js|jsx)$/, '')}`;
      }
      
      if (!screens.has(screenId)) {
        screens.set(screenId, new Set());
      }
      
      const endpoint = `${route.method} ${route.path}`;
      screens.get(screenId)!.add(endpoint);
    }
    
    traceabilityProposals[entityCode] = Array.from(screens.entries()).map(([screenId, endpoints]) => ({
      screen_id: screenId,
      endpoints: Array.from(endpoints),
    }));
  }
  
  // Generate ROUTES_MIGRATION_MAP proposals
  console.log('📝 Generating ROUTES_MIGRATION_MAP proposals...');
  const migrations: any[] = [];
  const orphans: any[] = [];
  
  for (const frontendOnly of analysis.matching.frontend_only) {
    // Try to find similar route in OpenAPI
    const similarRoute = analysis.openapi_operations.find(op => {
      const opPath = normalizePath(op.path);
      const frontendPath = normalizePath(frontendOnly.path);
      
      // Check if paths are similar (same base, different variable names)
      const opBase = opPath.replace(/\{[^}]+\}/g, '');
      const frontendBase = frontendPath.replace(/\{[^}]+\}/g, '');
      
      return opBase === frontendBase && op.service === frontendOnly.service;
    });
    
    if (similarRoute) {
      migrations.push({
        old_path: frontendOnly.path,
        new_path: similarRoute.path,
        method: frontendOnly.method,
        confidence: 'medium',
        status: 'needs_decision',
        surface_tags: frontendOnly.surfaces,
        notes: `Frontend route ${frontendOnly.path} may map to OpenAPI route ${similarRoute.path} - needs verification`,
      });
    } else {
      const hasTraceTable = frontendOnly.trace_table && frontendOnly.trace_table.length > 0;
      const hasTraceability = frontendOnly.traceability && frontendOnly.traceability.length > 0;
      
      let status = 'requires_backend_decision';
      if (!hasTraceTable && !hasTraceability) {
        status = 'requires_product_decision';
      }
      
      orphans.push({
        path: frontendOnly.path,
        method: frontendOnly.method,
        status,
        suggested_path: frontendOnly.path,
        surface_tags: frontendOnly.surfaces,
        notes: 'Frontend-only route - needs backend implementation or migration decision',
        discovered_date: new Date().toISOString().split('T')[0],
      });
    }
  }
  
  // Generate TRACE_EXCEPTIONS proposals
  console.log('📝 Generating TRACE_EXCEPTIONS proposals...');
  const exceptions = {
    admin: [] as any[],
    webhook: [] as any[],
    internal: [] as any[],
    needs_review: [] as any[],
  };
  
  for (const backendOnly of analysis.matching.backend_only) {
    const op = analysis.openapi_operations.find(
      o => o.operationId === backendOnly.operation_id
    );
    
    if (!op) continue;
    
    // Check tags and x_surface
    if (op.tags?.some((t: string) => t.includes('admin') || t.includes('ADMIN'))) {
      exceptions.admin.push({
        operation_id: backendOnly.operation_id,
        method: backendOnly.method,
        path: backendOnly.path,
        category: 'admin',
        reason: 'Admin-only endpoint',
        surface_tags: op.x_surface ? [op.x_surface] : [],
      });
    } else if (op.tags?.some((t: string) => t.includes('webhook') || t.includes('Webhook'))) {
      exceptions.webhook.push({
        operation_id: backendOnly.operation_id,
        method: backendOnly.method,
        path: backendOnly.path,
        category: 'webhook',
        reason: 'Webhook endpoint',
        surface_tags: [],
      });
    } else if (op.tags?.some((t: string) => t.includes('internal') || t.includes('SYSTEM'))) {
      exceptions.internal.push({
        operation_id: backendOnly.operation_id,
        method: backendOnly.method,
        path: backendOnly.path,
        category: 'internal',
        reason: 'Internal service-to-service operation',
        surface_tags: [],
      });
    } else {
      exceptions.needs_review.push({
        operation_id: backendOnly.operation_id,
        method: backendOnly.method,
        path: backendOnly.path,
        category: 'needs_review',
        reason: 'Backend-only operation - needs manual review',
        surface_tags: op.x_surface ? [op.x_surface] : [],
        notes: 'Review required: Could be user-facing (needs traceability) or exception',
      });
    }
  }
  
  // Save proposals
  const proposals = {
    traceability_updates: traceabilityProposals,
    routes_migration: {
      migrations,
      orphans,
    },
    trace_exceptions: exceptions,
    statistics: {
      traceability_screens: Object.values(traceabilityProposals).reduce((sum: number, screens: any) => sum + screens.length, 0),
      migrations_count: migrations.length,
      orphans_count: orphans.length,
      exceptions_count: exceptions.admin.length + exceptions.webhook.length + exceptions.internal.length + exceptions.needs_review.length,
    },
  };
  
  const reportsDir = path.join(process.cwd(), 'reports');
  if (!fs.existsSync(reportsDir)) {
    fs.mkdirSync(reportsDir, { recursive: true });
  }
  
  const outputPath = path.join(reportsDir, 'complete_mapping_proposals.json');
  fs.writeFileSync(outputPath, JSON.stringify(proposals, null, 2), 'utf-8');
  
  console.log('✅ Proposals generated!');
  console.log(`  - TRACEABILITY screens: ${proposals.statistics.traceability_screens}`);
  console.log(`  - Migrations: ${proposals.statistics.migrations_count}`);
  console.log(`  - Orphans: ${proposals.statistics.orphans_count}`);
  console.log(`  - Exceptions: ${proposals.statistics.exceptions_count}`);
  console.log();
  console.log('📁 Results saved to:', outputPath);
  console.log();
}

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

if (require.main === module) {
  try {
    main();
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

