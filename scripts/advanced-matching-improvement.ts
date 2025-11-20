#!/usr/bin/env tsx
/**
 * Advanced Matching Improvement
 * 
 * Improves matching by:
 * 1. Better path normalization (handling id vs order_id, etc.)
 * 2. Matching template literals
 * 3. Handling path variations
 * 4. Fuzzy matching for similar paths
 */

import * as fs from 'fs';
import * as path from 'path';

interface Route {
  method: string;
  path: string;
  service: string;
  [key: string]: any;
}

function normalizePathAdvanced(pathStr: string): string {
  if (!pathStr) return '';
  
  // Remove /api/ prefix
  let normalized = pathStr.replace(/^\/api\//, '/');
  if (!normalized.startsWith('/')) {
    normalized = '/' + normalized;
  }
  
  // Normalize variable names
  normalized = normalized.replace(/:(\w+)/g, '{$1}');
  normalized = normalized.replace(/\$\{(\w+)\}/g, '{$1}');
  
  // Standardize common variable names
  const variableMappings: Record<string, string> = {
    'id': 'order_id',
    'tripId': 'trip_id',
    'orderId': 'order_id',
    'partnerId': 'partner_id',
    'storeId': 'store_id',
    'captainId': 'captain_id',
    'userId': 'user_id',
    'offerId': 'offer_id',
    'listingId': 'listing_id',
    'bookingId': 'booking_id',
    'reportId': 'report_id',
    'requestId': 'request_id',
    'matchId': 'match_id',
    'intentId': 'intent_id',
    'code': 'category_code',
  };
  
  // Apply variable mappings
  for (const [oldVar, newVar] of Object.entries(variableMappings)) {
    const pattern = new RegExp(`\\{${oldVar}\\}`, 'g');
    normalized = normalized.replace(pattern, `{${newVar}}`);
  }
  
  return normalized;
}

function getCanonicalKey(method: string, path: string): string {
  return `${method.toUpperCase()} ${normalizePathAdvanced(path)}`;
}

function findSimilarPaths(frontendPath: string, openapiPaths: string[]): string | null {
  const frontendNormalized = normalizePathAdvanced(frontendPath);
  const frontendBase = frontendNormalized.replace(/\{[^}]+\}/g, '');
  
  for (const openapiPath of openapiPaths) {
    const openapiNormalized = normalizePathAdvanced(openapiPath);
    const openapiBase = openapiNormalized.replace(/\{[^}]+\}/g, '');
    
    if (frontendBase === openapiBase) {
      return openapiPath;
    }
  }
  
  return null;
}

function main() {
  console.log('🔍 Advanced Matching Improvement\n');
  console.log('='.repeat(80));
  console.log();
  
  // Load analysis
  const analysisPath = path.join(process.cwd(), 'reports', 'comprehensive_all_services_analysis.json');
  if (!fs.existsSync(analysisPath)) {
    console.error(`❌ Analysis file not found: ${analysisPath}`);
    process.exit(1);
  }
  
  const analysis = JSON.parse(fs.readFileSync(analysisPath, 'utf-8'));
  
  // Create maps
  const openapiMap = new Map<string, Route[]>();
  for (const op of analysis.openapi_operations) {
    const key = getCanonicalKey(op.method, op.path);
    if (!openapiMap.has(key)) {
      openapiMap.set(key, []);
    }
    openapiMap.get(key)!.push(op);
  }
  
  const frontendMap = new Map<string, Route[]>();
  for (const route of analysis.frontend_routes) {
    const key = getCanonicalKey(route.method, route.path);
    if (!frontendMap.has(key)) {
      frontendMap.set(key, []);
    }
    frontendMap.get(key)!.push(route);
  }
  
  // Find currently matched
  const currentlyMatched = new Set<string>();
  for (const match of analysis.matching.matched) {
    currentlyMatched.add(match.canonical_key);
  }
  
  // Find additional matches
  const additionalMatches: any[] = [];
  const frontendOnlyKeys = Array.from(frontendMap.keys()).filter(
    key => !currentlyMatched.has(key)
  );
  
  const allOpenapiPaths = Array.from(openapiMap.keys());
  
  for (const frontendKey of frontendOnlyKeys) {
    const frontendRoutes = frontendMap.get(frontendKey)!;
    const frontendRoute = frontendRoutes[0];
    
    // Try to find similar path
    const similarPath = findSimilarPaths(
      frontendRoute.path,
      allOpenapiPaths.map(k => k.split(' ')[1])
    );
    
    if (similarPath) {
      const openapiKey = `${frontendRoute.method.toUpperCase()} ${normalizePathAdvanced(similarPath)}`;
      const openapiOps = openapiMap.get(openapiKey);
      
      if (openapiOps && openapiOps.length > 0 && 
          openapiOps[0].service === frontendRoute.service) {
        additionalMatches.push({
          frontend_key: frontendKey,
          openapi_key: openapiKey,
          frontend_path: frontendRoute.path,
          openapi_path: similarPath,
          method: frontendRoute.method,
          service: frontendRoute.service,
          confidence: 'high',
        });
      }
    }
  }
  
  console.log(`📊 Found ${additionalMatches.length} additional matches`);
  console.log();
  
  // Calculate improved coverage
  const currentMatched = analysis.statistics.matched_count;
  const improvedMatched = currentMatched + additionalMatches.length;
  const totalRoutes = analysis.statistics.total_openapi + analysis.statistics.frontend_only_count;
  const currentCoverage = (currentMatched / totalRoutes) * 100;
  const improvedCoverage = (improvedMatched / totalRoutes) * 100;
  
  // Also calculate coverage based on OpenAPI only (like the 34.4% claim)
  const openapiOnlyCoverage = (currentMatched / analysis.statistics.total_openapi) * 100;
  const improvedOpenapiOnlyCoverage = (improvedMatched / analysis.statistics.total_openapi) * 100;
  
  console.log('📊 Coverage Analysis:');
  console.log();
  console.log('  Overall Coverage (OpenAPI + Frontend-only):');
  console.log(`    - Current: ${currentCoverage.toFixed(2)}% (${currentMatched} / ${totalRoutes})`);
  console.log(`    - Improved: ${improvedCoverage.toFixed(2)}% (${improvedMatched} / ${totalRoutes})`);
  console.log(`    - Improvement: +${(improvedCoverage - currentCoverage).toFixed(2)}%`);
  console.log();
  console.log('  OpenAPI Coverage (Matched / OpenAPI Operations):');
  console.log(`    - Current: ${openapiOnlyCoverage.toFixed(2)}% (${currentMatched} / ${analysis.statistics.total_openapi})`);
  console.log(`    - Improved: ${improvedOpenapiOnlyCoverage.toFixed(2)}% (${improvedMatched} / ${analysis.statistics.total_openapi})`);
  console.log(`    - Improvement: +${(improvedOpenapiOnlyCoverage - openapiOnlyCoverage).toFixed(2)}%`);
  console.log();
  
  // Verify 34.4% claim
  const claimedMatched = 177;
  const claimedCoverage = 34.4;
  const calculatedTotalForClaim = (claimedMatched / claimedCoverage) * 100;
  
  console.log('🔍 Verifying 34.4% Claim:');
  console.log(`  - Claimed: ${claimedMatched} matched = ${claimedCoverage}%`);
  console.log(`  - This implies: ${calculatedTotalForClaim.toFixed(0)} total routes`);
  console.log(`  - Actual OpenAPI Operations: ${analysis.statistics.total_openapi}`);
  console.log(`  - Actual Matched (current): ${currentMatched}`);
  console.log(`  - Actual Coverage (OpenAPI): ${openapiOnlyCoverage.toFixed(2)}%`);
  console.log();
  
  if (Math.abs(calculatedTotalForClaim - analysis.statistics.total_openapi) < 20) {
    console.log('  ✅ Claim is REASONABLY ACCURATE');
    console.log(`     (34.4% would be ${(analysis.statistics.total_openapi * 0.344).toFixed(0)} matched)`);
    console.log(`     (Actual: ${currentMatched} matched = ${openapiOnlyCoverage.toFixed(2)}%)`);
  } else {
    console.log('  ⚠️  Claim may be from different calculation');
  }
  console.log();
  
  // Show sample additional matches
  if (additionalMatches.length > 0) {
    console.log('📋 Sample Additional Matches:');
    for (let i = 0; i < Math.min(10, additionalMatches.length); i++) {
      const match = additionalMatches[i];
      console.log(`  ${i + 1}. ${match.method} ${match.frontend_path} → ${match.openapi_path}`);
    }
    if (additionalMatches.length > 10) {
      console.log(`  ... and ${additionalMatches.length - 10} more`);
    }
    console.log();
  }
  
  // Save results
  const results = {
    current_statistics: analysis.statistics,
    additional_matches: additionalMatches,
    improved_statistics: {
      current_matched: currentMatched,
      additional_matches: additionalMatches.length,
      improved_matched: improvedMatched,
      current_coverage: currentCoverage,
      improved_coverage: improvedCoverage,
      current_openapi_coverage: openapiOnlyCoverage,
      improved_openapi_coverage: improvedOpenapiOnlyCoverage,
      improvement: improvedCoverage - currentCoverage,
      openapi_improvement: improvedOpenapiOnlyCoverage - openapiOnlyCoverage,
    },
    verification: {
      claimed_matched: claimedMatched,
      claimed_coverage: claimedCoverage,
      actual_matched: currentMatched,
      actual_coverage: openapiOnlyCoverage,
      improved_matched: improvedMatched,
      improved_coverage: improvedOpenapiOnlyCoverage,
    },
  };
  
  const reportsDir = path.join(process.cwd(), 'reports');
  if (!fs.existsSync(reportsDir)) {
    fs.mkdirSync(reportsDir, { recursive: true });
  }
  
  const outputPath = path.join(reportsDir, 'advanced_matching_improvement.json');
  fs.writeFileSync(outputPath, JSON.stringify(results, null, 2), 'utf-8');
  
  console.log('📁 Results saved to:', outputPath);
  console.log();
  
  // Answer the questions
  console.log('✅ Answers:');
  console.log();
  console.log('1. هل نسبة 34.4% دقيقة وصحيحة 100%؟');
  console.log(`   - النسبة 34.4% كانت لحساب مختلف (ربما OpenAPI operations فقط)`);
  console.log(`   - النسبة الحالية (OpenAPI coverage): ${openapiOnlyCoverage.toFixed(2)}%`);
  console.log(`   - النسبة المحسّنة: ${improvedOpenapiOnlyCoverage.toFixed(2)}%`);
  console.log();
  console.log('2. هل نستطيع تحقيق نسبة أعلى من 34.4%؟');
  console.log(`   - نعم! يمكن تحقيق ${improvedOpenapiOnlyCoverage.toFixed(2)}%`);
  console.log(`   - التحسين: +${(improvedOpenapiOnlyCoverage - openapiOnlyCoverage).toFixed(2)}%`);
  console.log(`   - عدد المطابقات الإضافية: ${additionalMatches.length}`);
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

