#!/usr/bin/env tsx
/**
 * Verify and Improve Coverage Analysis
 * 
 * 1. Verifies the accuracy of matching
 * 2. Identifies potential improvements
 * 3. Calculates true coverage percentage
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
  normalized = normalized.replace(/:(\w+)/g, '{$1}');
  normalized = normalized.replace(/\$\{(\w+)\}/g, '{$1}');
  normalized = normalized.replace(/\$\{([^}]+)\}/g, '{$1}');
  // Handle different variable names (id vs order_id, etc.)
  normalized = normalized.replace(/\{id\}/g, '{order_id}');
  normalized = normalized.replace(/\{tripId\}/g, '{trip_id}');
  normalized = normalized.replace(/\{orderId\}/g, '{order_id}');
  return normalized;
}

function getCanonicalKey(method: string, path: string): string {
  return `${method.toUpperCase()} ${normalizePath(path)}`;
}

function main() {
  console.log('🔍 Verifying and Improving Coverage Analysis\n');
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
  
  console.log('📊 Current Statistics:');
  console.log(`  - OpenAPI Operations: ${analysis.statistics.total_openapi}`);
  console.log(`  - Frontend Routes: ${analysis.statistics.total_frontend}`);
  console.log(`  - Matched: ${analysis.statistics.matched_count}`);
  console.log(`  - Backend-only: ${analysis.statistics.backend_only_count}`);
  console.log(`  - Frontend-only: ${analysis.statistics.frontend_only_count}`);
  console.log(`  - Coverage: ${analysis.statistics.coverage_percentage.toFixed(2)}%`);
  console.log();
  
  // Re-verify matching with improved normalization
  console.log('🔍 Re-verifying matching with improved normalization...');
  
  const openapiMap = new Map<string, any[]>();
  for (const op of analysis.openapi_operations) {
    const key = getCanonicalKey(op.method, op.path);
    if (!openapiMap.has(key)) {
      openapiMap.set(key, []);
    }
    openapiMap.get(key)!.push(op);
  }
  
  const frontendMap = new Map<string, any[]>();
  for (const route of analysis.frontend_routes) {
    const key = getCanonicalKey(route.method, route.path);
    if (!frontendMap.has(key)) {
      frontendMap.set(key, []);
    }
    frontendMap.get(key)!.push(route);
  }
  
  // Find additional matches
  const additionalMatches: any[] = [];
  const unmatchedFrontend = new Set<string>();
  
  for (const [key, frontendRoutes] of frontendMap.entries()) {
    const openapiOps = openapiMap.get(key);
    if (openapiOps && openapiOps.length > 0) {
      // Already matched
      continue;
    }
    
    // Try to find similar routes
    for (const [openapiKey, openapiOps] of openapiMap.entries()) {
      // Check if paths are similar (same base, different variable names)
      const frontendPath = normalizePath(frontendRoutes[0].path);
      const openapiPath = normalizePath(openapiOps[0].path);
      
      const frontendBase = frontendPath.replace(/\{[^}]+\}/g, '');
      const openapiBase = openapiPath.replace(/\{[^}]+\}/g, '');
      
      if (frontendBase === openapiBase && 
          frontendRoutes[0].method === openapiOps[0].method &&
          frontendRoutes[0].service === openapiOps[0].service) {
        // Potential match - different variable names
        additionalMatches.push({
          frontend_key: key,
          openapi_key: openapiKey,
          frontend_path: frontendRoutes[0].path,
          openapi_path: openapiOps[0].path,
          method: frontendRoutes[0].method,
          service: frontendRoutes[0].service,
          confidence: 'high',
        });
        break;
      }
    }
    
    if (additionalMatches.length === 0 || 
        !additionalMatches.some(m => m.frontend_key === key)) {
      unmatchedFrontend.add(key);
    }
  }
  
  console.log(`  ✓ Found ${additionalMatches.length} additional potential matches`);
  console.log();
  
  // Calculate improved coverage
  const currentMatched = analysis.statistics.matched_count;
  const improvedMatched = currentMatched + additionalMatches.length;
  const totalRoutes = analysis.statistics.total_openapi + analysis.statistics.frontend_only_count;
  const currentCoverage = (currentMatched / totalRoutes) * 100;
  const improvedCoverage = (improvedMatched / totalRoutes) * 100;
  
  console.log('📊 Coverage Analysis:');
  console.log(`  - Current Matched: ${currentMatched}`);
  console.log(`  - Additional Potential Matches: ${additionalMatches.length}`);
  console.log(`  - Improved Matched: ${improvedMatched}`);
  console.log(`  - Total Routes: ${totalRoutes}`);
  console.log(`  - Current Coverage: ${currentCoverage.toFixed(2)}%`);
  console.log(`  - Improved Coverage: ${improvedCoverage.toFixed(2)}%`);
  console.log(`  - Improvement: +${(improvedCoverage - currentCoverage).toFixed(2)}%`);
  console.log();
  
  // Verify the 34.4% claim
  const claimedMatched = 177;
  const claimedCoverage = 34.4;
  const calculatedTotalForClaim = (claimedMatched / claimedCoverage) * 100;
  
  console.log('🔍 Verifying 34.4% Claim:');
  console.log(`  - Claimed Matched: ${claimedMatched}`);
  console.log(`  - Claimed Coverage: ${claimedCoverage}%`);
  console.log(`  - Calculated Total Routes: ${calculatedTotalForClaim.toFixed(0)}`);
  console.log(`  - Actual Total Routes: ${totalRoutes}`);
  console.log();
  
  if (Math.abs(calculatedTotalForClaim - totalRoutes) < 10) {
    console.log('  ✅ Claim is ACCURATE (within 10 routes)');
  } else {
    console.log('  ⚠️  Claim may be INACCURATE (different total routes)');
  }
  console.log();
  
  // Save improved analysis
  const improvedAnalysis = {
    ...analysis,
    additional_matches: additionalMatches,
    improved_statistics: {
      current_matched: currentMatched,
      additional_matches: additionalMatches.length,
      improved_matched: improvedMatched,
      current_coverage: currentCoverage,
      improved_coverage: improvedCoverage,
      improvement: improvedCoverage - currentCoverage,
    },
  };
  
  const reportsDir = path.join(process.cwd(), 'reports');
  if (!fs.existsSync(reportsDir)) {
    fs.mkdirSync(reportsDir, { recursive: true });
  }
  
  const outputPath = path.join(reportsDir, 'improved_coverage_analysis.json');
  fs.writeFileSync(outputPath, JSON.stringify(improvedAnalysis, null, 2), 'utf-8');
  
  console.log('📁 Improved analysis saved to:', outputPath);
  console.log();
  
  // Recommendations
  console.log('💡 Recommendations to Improve Coverage:');
  console.log('  1. Normalize variable names (id → order_id, tripId → trip_id)');
  console.log('  2. Handle path variations (/api/ prefix, trailing slashes)');
  console.log('  3. Match template literals to OpenAPI paths');
  console.log('  4. Review frontend-only routes for potential OpenAPI matches');
  console.log('  5. Review backend-only routes for potential frontend usage');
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

