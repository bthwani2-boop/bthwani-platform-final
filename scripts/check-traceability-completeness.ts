#!/usr/bin/env tsx
/**
 * Check Traceability Completeness for Phase 3
 *
 * Ensures all user-facing operations have TRACE_TABLE entries
 */

import * as fs from 'fs';
import { parse } from 'yaml';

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
}

function extractTraceTableRows(): TraceTableRow[] {
  const content = fs.readFileSync('traces/TRACE_TABLE.csv', 'utf8');
  const lines = content.split('\n').filter(line => line.trim());

  const rows: TraceTableRow[] = [];
  for (let i = 1; i < lines.length; i++) {
    const parts = lines[i].split(',');
    if (parts.length >= 9) {
      rows.push({
        surface_id: parts[0]?.trim() || '',
        screen_id: parts[1]?.trim() || '',
        action_id: parts[2]?.trim() || '',
        operation_id: parts[3]?.trim() || '',
        method: parts[4]?.trim() || '',
        path: parts[5]?.trim() || '',
        rbac_role: parts[6]?.trim() || '',
        trace_link_ok: parts[7]?.trim() || '',
        notes: parts[8]?.trim() || '',
      });
    }
  }

  return rows;
}

function isUserFacing(tags: string[]): boolean {
  return tags.some(tag =>
    tag.startsWith('APP-') ||
    tag === 'Passenger' ||
    tag === 'Captain' ||
    tag === 'Authentication' ||
    tag === 'DSH Orders' ||
    tag === 'ARB Bookings' ||
    tag === 'Finance' ||
    tag === 'Store' ||
    tag === 'Subscriptions' ||
    tag === 'PartnerFinance'
  );
}

function main() {
  console.log('🔍 Checking Traceability Completeness (Phase 3)\n');

  // Load OpenAPI
  const openapiContent = fs.readFileSync('oas/Master_OpenAPI.yaml', 'utf8');
  const openapiDoc = parse(openapiContent);

  // Load TRACE_TABLE
  const traceTableRows = extractTraceTableRows();
const traceTableMap = new Map<string, TraceTableRow>();
for (const row of traceTableRows) {
  traceTableMap.set(row.operation_id, row);
}

console.log('Sample TRACE_TABLE entries:');
const samples = traceTableRows.slice(0, 3);
for (const sample of samples) {
  console.log('  ', sample.operation_id, sample.path);
}

console.log('Total TRACE_TABLE entries parsed:', traceTableRows.length);
console.log('Checking for dsh_partner_orders_list:', traceTableMap.has('dsh_partner_orders_list'));
if (traceTableMap.has('dsh_partner_orders_list')) {
  console.log('  Entry:', JSON.stringify(traceTableMap.get('dsh_partner_orders_list')));
}

// Check a few operation_ids that should exist
const checkIds = ['dls_partner_chat_send', 'dsh_partner_orders_list'];
for (const id of checkIds) {
  if (traceTableMap.has(id)) {
    console.log(`  ${id}: ${traceTableMap.get(id)?.path}`);
  } else {
    console.log(`  ${id}: NOT FOUND`);
  }
}

  console.log(`📊 Data loaded:`);
  console.log(`  - TRACE_TABLE entries: ${traceTableRows.length}`);

  // Find all user-facing operations
  const userFacingOperations: Array<{
    operationId: string;
    method: string;
    path: string;
    tags: string[];
    hasTrace: boolean;
  }> = [];

  for (const [path, methods] of Object.entries(openapiDoc.paths || {})) {
    for (const [method, operation] of Object.entries(methods)) {
      if (operation.tags && isUserFacing(operation.tags)) {
        const hasTrace = traceTableMap.has(operation.operationId);
        userFacingOperations.push({
          operationId: operation.operationId,
          method: method.toUpperCase(),
          path,
          tags: operation.tags,
          hasTrace,
        });
      }
    }
  }

  console.log(`  - User-facing operations: ${userFacingOperations.length}`);

  // Check completeness
  const missingTrace = userFacingOperations.filter(op => !op.hasTrace);
  const hasTrace = userFacingOperations.filter(op => op.hasTrace);

  console.log(`\n📊 Traceability Status:`);
  console.log(`  ✅ Traced: ${hasTrace.length}`);
  console.log(`  ❌ Missing: ${missingTrace.length}`);

  if (missingTrace.length > 0) {
    console.log(`\n❌ Missing TRACE_TABLE entries for:`);
    for (const op of missingTrace) {
      console.log(`  - ${op.method} ${op.path} (${op.operationId})`);
      console.log(`    Tags: ${op.tags.join(', ')}`);
    }

    console.log(`\n📝 To fix, add rows to traces/TRACE_TABLE.csv with:`);
    console.log(`  surface_id: APP-USER or APP-PARTNER`);
    console.log(`  screen_id: appropriate screen identifier`);
    console.log(`  action_id: appropriate action identifier`);
    console.log(`  operation_id: ${missingTrace[0].operationId}`);
    console.log(`  method: ${missingTrace[0].method}`);
    console.log(`  path: ${missingTrace[0].path}`);
    console.log(`  rbac_role: user or partner`);
    console.log(`  trace_link_ok: TRUE`);
    console.log(`  notes: description`);

    process.exit(1);
  } else {
    console.log(`\n✅ All user-facing operations have TRACE_TABLE entries!`);
    console.log(`🎉 Phase 3 Complete!`);
  }
}

main();
