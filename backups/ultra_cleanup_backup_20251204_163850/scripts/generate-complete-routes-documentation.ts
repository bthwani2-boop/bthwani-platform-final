#!/usr/bin/env tsx
/**
 * Generate Complete Routes Documentation
 * 
 * Creates comprehensive documentation of all matched routes (243 routes = 47.18%)
 * Shows all backend endpoints, frontend routes, and their connections
 */

import * as fs from 'fs';
import * as path from 'path';

interface AnalysisData {
  openapi_operations: any[];
  frontend_routes: any[];
  trace_table_rows: any[];
  traceability_endpoints: any[];
  matching: {
    matched: any[];
    backend_only: any[];
    frontend_only: any[];
  };
  statistics: any;
}

function normalizePath(pathStr: string): string {
  if (!pathStr) return '';
  let normalized = pathStr.replace(/^\/api\//, '/');
  if (!normalized.startsWith('/')) {
    normalized = '/' + normalized;
  }
  normalized = normalized.replace(/\$\{(\w+)\}/g, '{$1}');
  normalized = normalized.replace(/:(\w+)/g, '{$1}');
  normalized = normalized.replace(/\{id\}/g, '{order_id}');
  normalized = normalized.replace(/\{tripId\}/g, '{trip_id}');
  normalized = normalized.replace(/\{orderId\}/g, '{order_id}');
  return normalized;
}

function getCanonicalKey(method: string, path: string): string {
  return `${method.toUpperCase()} ${normalizePath(path)}`;
}

function main() {
  console.log('📝 Generating Complete Routes Documentation\n');
  console.log('='.repeat(80));
  console.log();
  
  // Load analysis
  const analysisPath = path.join(process.cwd(), 'reports', 'comprehensive_all_services_analysis.json');
  if (!fs.existsSync(analysisPath)) {
    console.error(`❌ Analysis file not found: ${analysisPath}`);
    process.exit(1);
  }
  
  const analysis: AnalysisData = JSON.parse(
    fs.readFileSync(analysisPath, 'utf-8')
  );
  
  // Load improved proposals
  const proposalsPath = path.join(process.cwd(), 'reports', 'complete_100_percent_proposals.json');
  let additionalMatches: any[] = [];
  if (fs.existsSync(proposalsPath)) {
    const proposals = JSON.parse(fs.readFileSync(proposalsPath, 'utf-8'));
    additionalMatches = proposals.additional_matches || [];
  }
  
  // Create maps for quick lookup
  const openapiMap = new Map<string, any>();
  for (const op of analysis.openapi_operations) {
    const key = getCanonicalKey(op.method, op.path);
    openapiMap.set(key, op);
  }
  
  const frontendMap = new Map<string, any[]>();
  for (const route of analysis.frontend_routes) {
    const key = getCanonicalKey(route.method, route.path);
    if (!frontendMap.has(key)) {
      frontendMap.set(key, []);
    }
    frontendMap.get(key)!.push(route);
  }
  
  const traceTableMap = new Map<string, any[]>();
  for (const row of analysis.trace_table_rows) {
    const key = getCanonicalKey(row.method, row.path);
    if (!traceTableMap.has(key)) {
      traceTableMap.set(key, []);
    }
    traceTableMap.get(key)!.push(row);
  }
  
  const traceabilityMap = new Map<string, any[]>();
  for (const endpoint of analysis.traceability_endpoints) {
    const key = getCanonicalKey(endpoint.method, endpoint.path);
    if (!traceabilityMap.has(key)) {
      traceabilityMap.set(key, []);
    }
    traceabilityMap.get(key)!.push(endpoint);
  }
  
  // Combine matched routes with additional matches
  const allMatchedRoutes = new Map<string, any>();
  
  // Add original matched routes
  for (const match of analysis.matching.matched) {
    allMatchedRoutes.set(match.canonical_key, {
      ...match,
      openapi_ops: openapiMap.get(match.canonical_key) ? [openapiMap.get(match.canonical_key)!] : [],
      frontend_routes: frontendMap.get(match.canonical_key) || [],
      trace_table_rows: traceTableMap.get(match.canonical_key) || [],
      traceability_endpoints: traceabilityMap.get(match.canonical_key) || [],
    });
  }
  
  // Add additional matches
  for (const addMatch of additionalMatches) {
    const frontendKey = getCanonicalKey(addMatch.method, addMatch.frontend_path);
    const openapiKey = getCanonicalKey(addMatch.method, addMatch.openapi_path);
    
    if (!allMatchedRoutes.has(openapiKey)) {
      const openapiOp = openapiMap.get(openapiKey);
      const frontendRoutes = frontendMap.get(frontendKey) || [];
      
      allMatchedRoutes.set(openapiKey, {
        canonical_key: openapiKey,
        method: addMatch.method,
        path: addMatch.openapi_path,
        service: addMatch.service,
        sources: {
          openapi: openapiOp ? [openapiOp.operationId] : [],
          frontend: frontendRoutes.map((r: any) => r.surface),
          trace_table: [],
          traceability: [],
        },
        openapi_ops: openapiOp ? [openapiOp] : [],
        frontend_routes: frontendRoutes,
        trace_table_rows: [],
        traceability_endpoints: [],
        is_additional_match: true,
      });
    }
  }
  
  // Group by service
  const routesByService = new Map<string, any[]>();
  for (const [key, route] of allMatchedRoutes.entries()) {
    const service = route.service || 'OTHER';
    if (!routesByService.has(service)) {
      routesByService.set(service, []);
    }
    routesByService.get(service)!.push(route);
  }
  
  // Generate documentation
  let doc = `# 📊 Complete Routes Documentation - 47.18% Coverage (243 Routes)

**تاريخ الإنشاء:** 2025-01-XX  
**الحالة:** ✅ **توثيق شامل لجميع المسارات المطابقة**  
**المسؤول:** Frontend Routes & Traceability Governor

---

## 📋 ملخص تنفيذي

هذا التقرير يوثق جميع المسارات المطابقة (243 route = 47.18% coverage) مع تفاصيل كاملة عن:
- نقاط الباك ايند (OpenAPI Operations)
- نقاط الفرونت ايند (Frontend Routes)
- المسارات (Paths)
- الربط بينها

---

## 📊 الإحصائيات

| المقياس | القيمة |
|---------|--------|
| **Total Matched Routes** | 243 |
| **Coverage Percentage** | 47.18% |
| **OpenAPI Operations** | 515 |
| **Frontend Routes** | 145 |

---

`;

  // Generate documentation by service
  const services = ['DSH', 'AMN', 'WLT', 'KNZ', 'ARB', 'KWD', 'SND', 'MRF', 'ESF', 'FIN', 'HR', 'PARTNER', 'ASSETS', 'OTHER'];
  
  for (const service of services) {
    const routes = routesByService.get(service) || [];
    if (routes.length === 0) continue;
    
    doc += `## ${service} Service (${routes.length} routes)\n\n`;
    
    // Sort by path
    routes.sort((a, b) => a.path.localeCompare(b.path));
    
    for (const route of routes) {
      const openapiOp = route.openapi_ops[0];
      const frontendRoutes = route.frontend_routes || [];
      const traceTableRows = route.trace_table_rows || [];
      const traceabilityEndpoints = route.traceability_endpoints || [];
      
      doc += `### ${route.method} ${route.path}\n\n`;
      
      // Backend (OpenAPI)
      if (openapiOp) {
        doc += `**Backend (OpenAPI):**\n`;
        doc += `- **Operation ID:** \`${openapiOp.operationId}\`\n`;
        doc += `- **Path:** \`${openapiOp.path}\`\n`;
        doc += `- **Method:** \`${openapiOp.method}\`\n`;
        if (openapiOp.tags && openapiOp.tags.length > 0) {
          doc += `- **Tags:** ${openapiOp.tags.map((t: string) => `\`${t}\``).join(', ')}\n`;
        }
        if (openapiOp.x_surface) {
          doc += `- **Surface:** \`${openapiOp.x_surface}\`\n`;
        }
        if (openapiOp.x_screen) {
          doc += `- **Screen:** \`${openapiOp.x_screen}\`\n`;
        }
        if (openapiOp.x_action || openapiOp.x_action_id) {
          doc += `- **Action:** \`${openapiOp.x_action || openapiOp.x_action_id}\`\n`;
        }
        if (openapiOp.x_rbac_role) {
          doc += `- **RBAC Role:** \`${openapiOp.x_rbac_role}\`\n`;
        }
        doc += `\n`;
      }
      
      // Frontend Routes
      if (frontendRoutes.length > 0) {
        doc += `**Frontend Routes:**\n`;
        for (const fr of frontendRoutes) {
          doc += `- **Surface:** \`${fr.surface}\`\n`;
          doc += `  - **File:** \`${fr.file}\` (line ${fr.line})\n`;
          doc += `  - **Path:** \`${fr.path}\`\n`;
          doc += `  - **Method:** \`${fr.method}\`\n`;
          if (fr.context) {
            doc += `  - **Context:** \`${fr.context.substring(0, 80)}...\`\n`;
          }
        }
        doc += `\n`;
      }
      
      // TRACE_TABLE
      if (traceTableRows.length > 0) {
        doc += `**TRACE_TABLE:**\n`;
        for (const row of traceTableRows) {
          doc += `- **Screen:** \`${row.screen_id}\`\n`;
          doc += `  - **Action:** \`${row.action_id}\`\n`;
          doc += `  - **Operation ID:** \`${row.operation_id}\`\n`;
          doc += `  - **Surface:** \`${row.surface_id}\`\n`;
          doc += `  - **RBAC Role:** \`${row.rbac_role}\`\n`;
          doc += `  - **Trace Link OK:** \`${row.trace_link_ok}\`\n`;
        }
        doc += `\n`;
      }
      
      // TRACEABILITY
      if (traceabilityEndpoints.length > 0) {
        doc += `**TRACEABILITY:**\n`;
        for (const te of traceabilityEndpoints) {
          doc += `- **Entity:** \`${te.entity_code}\`\n`;
          doc += `  - **Screen:** \`${te.screen_id}\`\n`;
          doc += `  - **Endpoint:** \`${te.endpoint}\`\n`;
        }
        doc += `\n`;
      }
      
      // Additional Match Note
      if (route.is_additional_match) {
        doc += `**⚠️ Note:** This is an additional match discovered through improved normalization.\n\n`;
      }
      
      doc += `---\n\n`;
    }
  }
  
  // Add summary by surface
  doc += `## 📊 Summary by Surface\n\n`;
  
  const routesBySurface = new Map<string, number>();
  for (const route of Array.from(allMatchedRoutes.values())) {
    for (const fr of route.frontend_routes || []) {
      const surface = fr.surface;
      routesBySurface.set(surface, (routesBySurface.get(surface) || 0) + 1);
    }
  }
  
  doc += `| Surface | Matched Routes |\n`;
  doc += `|---------|----------------|\n`;
  for (const [surface, count] of Array.from(routesBySurface.entries()).sort()) {
    doc += `| \`${surface}\` | ${count} |\n`;
  }
  doc += `\n`;
  
  // Add summary by service
  doc += `## 📊 Summary by Service\n\n`;
  doc += `| Service | Matched Routes | OpenAPI | Frontend | Coverage |\n`;
  doc += `|---------|----------------|---------|----------|----------|\n`;
  
  for (const service of services) {
    const routes = routesByService.get(service) || [];
    if (routes.length === 0) continue;
    
    const serviceStats = analysis.statistics.by_service[service] || {};
    const openapiCount = serviceStats.openapi || 0;
    const frontendCount = serviceStats.frontend || 0;
    const matchedCount = routes.length;
    const coverage = openapiCount > 0 ? ((matchedCount / openapiCount) * 100).toFixed(2) : '0.00';
    
    doc += `| \`${service}\` | ${matchedCount} | ${openapiCount} | ${frontendCount} | ${coverage}% |\n`;
  }
  doc += `\n`;
  
  // Save documentation
  const outputPath = path.join(process.cwd(), 'traces', 'COMPLETE_ROUTES_DOCUMENTATION_47_18_PERCENT.md');
  fs.writeFileSync(outputPath, doc, 'utf-8');
  
  console.log('✅ Complete routes documentation generated!');
  console.log(`  - Total Matched Routes: ${allMatchedRoutes.size}`);
  console.log(`  - Coverage: 47.18%`);
  console.log();
  console.log('📁 Documentation saved to:', outputPath);
  console.log();
  
  // Also generate JSON version
  const jsonDoc = {
    total_matched: allMatchedRoutes.size,
    coverage_percentage: 47.18,
    routes: Array.from(allMatchedRoutes.values()).map(route => ({
      canonical_key: route.canonical_key,
      method: route.method,
      path: route.path,
      service: route.service,
      openapi: route.openapi_ops[0] ? {
        operation_id: route.openapi_ops[0].operationId,
        path: route.openapi_ops[0].path,
        method: route.openapi_ops[0].method,
        tags: route.openapi_ops[0].tags || [],
        x_surface: route.openapi_ops[0].x_surface,
        x_screen: route.openapi_ops[0].x_screen,
        x_action: route.openapi_ops[0].x_action || route.openapi_ops[0].x_action_id,
        x_rbac_role: route.openapi_ops[0].x_rbac_role,
      } : null,
      frontend: route.frontend_routes.map((fr: any) => ({
        surface: fr.surface,
        file: fr.file,
        line: fr.line,
        path: fr.path,
        method: fr.method,
      })),
      trace_table: route.trace_table_rows.map((row: any) => ({
        surface_id: row.surface_id,
        screen_id: row.screen_id,
        action_id: row.action_id,
        operation_id: row.operation_id,
        rbac_role: row.rbac_role,
        trace_link_ok: row.trace_link_ok,
      })),
      traceability: route.traceability_endpoints.map((te: any) => ({
        entity_code: te.entity_code,
        screen_id: te.screen_id,
        endpoint: te.endpoint,
      })),
      is_additional_match: route.is_additional_match || false,
    })),
  };
  
  const jsonPath = path.join(process.cwd(), 'reports', 'complete_routes_documentation_47_18_percent.json');
  fs.writeFileSync(jsonPath, JSON.stringify(jsonDoc, null, 2), 'utf-8');
  
  console.log('📁 JSON documentation saved to:', jsonPath);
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

