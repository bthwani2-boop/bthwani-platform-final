#!/usr/bin/env tsx
/**
 * Apply Priority 1 Patches
 * 
 * Applies high-priority patches:
 * 1. TRACE_EXCEPTIONS.yaml - Add 2 admin-only exceptions
 * 2. TRACEABILITY.json (app-captain) - Update 3 screens (wallet paths)
 * 
 * NOTE: This script applies patches. Run only after review and approval.
 */

import * as fs from 'fs';
import * as path from 'path';
import { parse, stringify } from 'yaml';

// ========================================
// Types
// ========================================

interface TraceException {
  operation_id: string;
  method: string;
  path: string;
  category: string;
  reason: string;
  surface_tags?: string[];
  notes?: string;
}

interface TraceabilityScreen {
  screen_id: string;
  endpoints: string[];
}

interface TraceabilityFile {
  meta: {
    entity_code: string;
    version: string;
    description: string;
  };
  traceability_map: TraceabilityScreen[];
}

// ========================================
// Helper Functions
// ========================================

function applyTraceExceptionsPatch() {
  console.log('📝 Applying TRACE_EXCEPTIONS.yaml patch...');
  
  const filePath = path.join(process.cwd(), 'traces', 'TRACE_EXCEPTIONS.yaml');
  const content = fs.readFileSync(filePath, 'utf-8');
  
  // Parse YAML (handle comments)
  const lines = content.split('\n');
  const exceptions: TraceException[] = [
    {
      operation_id: 'dash_admin_orders_list',
      method: 'GET',
      path: '/api/admin/dls/orders',
      category: 'admin',
      reason: 'Admin-only dashboard endpoint - not accessible to end users',
      surface_tags: ['DASH-ADMIN'],
    },
    {
      operation_id: 'dash_admin_orders_get',
      method: 'GET',
      path: '/api/admin/dls/orders/{order_id}',
      category: 'admin',
      reason: 'Admin-only dashboard endpoint - not accessible to end users',
      surface_tags: ['DASH-ADMIN'],
    },
  ];
  
  // Build new YAML content
  let newContent = `# TRACE_EXCEPTIONS.yaml
# Operations excluded from Traceability requirements
# Single Source of Truth (SSoT) for exceptions per DEC-ROUTES-PARITY
#
# Updated: ${new Date().toISOString().split('T')[0]}
# Applied: Priority 1 patches (DSH + AMN Phase 1)

exceptions:
  # Admin-only operations (not accessible to end users)
  admin:
`;
  
  for (const exc of exceptions) {
    newContent += `    - operation_id: "${exc.operation_id}"\n`;
    newContent += `      method: "${exc.method}"\n`;
    newContent += `      path: "${exc.path}"\n`;
    newContent += `      category: "${exc.category}"\n`;
    newContent += `      reason: "${exc.reason}"\n`;
    if (exc.surface_tags && exc.surface_tags.length > 0) {
      newContent += `      surface_tags: [${exc.surface_tags.map(t => `"${t}"`).join(', ')}]\n`;
    }
    newContent += '\n';
  }
  
  newContent += `  # Webhooks (external platform integrations)
  webhook: []
  
  # Internal service-to-service operations
  internal: []
  
  # Operations requiring review
  needs_review: []

# Notes:
# - Categories:
#   - admin: Admin-only operations (DASH-ADMIN, DASH-OPS, etc.)
#   - webhook: Webhooks from external platforms
#   - internal: Service-to-service operations
#   - needs_review: Operations requiring product/backend decision
`;
  
  // Backup original
  const backupPath = filePath + '.backup';
  fs.writeFileSync(backupPath, content, 'utf-8');
  console.log(`  ✓ Backup created: ${backupPath}`);
  
  // Write new content
  fs.writeFileSync(filePath, newContent, 'utf-8');
  console.log(`  ✓ Applied patch to ${filePath}`);
}

function applyTraceabilityPatch() {
  console.log('📝 Applying TRACEABILITY.json (app-captain) patch...');
  
  const filePath = path.join(process.cwd(), 'TRACEABILITY', 'apps', 'app-captain-TRACEABILITY.json');
  const content = fs.readFileSync(filePath, 'utf-8');
  const data: TraceabilityFile = JSON.parse(content);
  
  // Find and update screens
  // NOTE: Based on verification (see traces/WALLET_ENDPOINTS_VERIFICATION.md):
  // - Earnings: ✅ /api/dls/captain/earnings (confirmed in OpenAPI)
  // - Balance: ⚠️ Removed - /wallet/accounts/{account_id}/balance is for APP-USER only
  // - Payout: ❌ Removed - not in OpenAPI, needs backend implementation
  const screensToUpdate = [
    {
      screen_id: 'screen.earnings_home',
      new_endpoints: [
        'GET /api/dls/captain/earnings',
        // Balance removed - /wallet/accounts/{account_id}/balance is for APP-USER only
        // If captain needs balance, add to ROUTES_MIGRATION_MAP.yaml as orphan
      ],
    },
    {
      screen_id: 'screen.earnings_breakdown',
      new_endpoints: [
        'GET /api/dls/captain/earnings',
      ],
    },
    {
      screen_id: 'screen.payout_request',
      new_endpoints: [
        'GET /api/dls/captain/earnings',
        // Payout removed - not in OpenAPI, needs backend implementation
        // Add to ROUTES_MIGRATION_MAP.yaml as orphan
      ],
    },
  ];
  
  for (const update of screensToUpdate) {
    const screen = data.traceability_map.find(s => s.screen_id === update.screen_id);
    if (screen) {
      const oldEndpoints = [...screen.endpoints];
      screen.endpoints = update.new_endpoints;
      console.log(`  ✓ Updated ${update.screen_id}`);
      console.log(`    Old: ${oldEndpoints.join(', ')}`);
      console.log(`    New: ${screen.endpoints.join(', ')}`);
    } else {
      console.warn(`  ⚠️  Screen not found: ${update.screen_id}`);
    }
  }
  
  // Update version
  data.meta.version = `${new Date().toISOString().split('T')[0]}.priority1-patch`;
  
  // Backup original
  const backupPath = filePath + '.backup';
  fs.writeFileSync(backupPath, content, 'utf-8');
  console.log(`  ✓ Backup created: ${backupPath}`);
  
  // Write updated content
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2) + '\n', 'utf-8');
  console.log(`  ✓ Applied patch to ${filePath}`);
}

// ========================================
// Main
// ========================================

function main() {
  console.log('🔧 Applying Priority 1 Patches\n');
  console.log('='.repeat(80));
  console.log();
  
  // Check if user explicitly requested application
  const args = process.argv.slice(2);
  if (!args.includes('--apply')) {
    console.error('❌ This script applies patches directly.');
    console.error('   To apply, run with --apply flag:');
    console.error('   pnpm exec tsx scripts/apply-priority1-patches.ts --apply');
    console.error();
    console.error('   Or explicitly request: "APPLY FRONTEND ROUTES PATCH NOW"');
    process.exit(1);
  }
  
  try {
    // 1. Apply TRACE_EXCEPTIONS patch
    applyTraceExceptionsPatch();
    console.log();
    
    // 2. Apply TRACEABILITY patch
    applyTraceabilityPatch();
    console.log();
    
    console.log('✅ Priority 1 patches applied successfully!');
    console.log();
    console.log('⚠️  NOTE: TRACEABILITY patches updated based on verification.');
    console.log('   - Earnings: ✅ /api/dls/captain/earnings (confirmed)');
    console.log('   - Balance: ⚠️  Removed (not available for APP-CAPTAIN in OpenAPI)');
    console.log('   - Payout: ❌ Removed (not in OpenAPI, needs backend implementation)');
    console.log();
    console.log('   See traces/WALLET_ENDPOINTS_VERIFICATION.md for details.');
    console.log();
  } catch (error) {
    console.error('❌ Error applying patches:', error);
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}

