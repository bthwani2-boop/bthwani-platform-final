#!/usr/bin/env tsx
/**
 * Deep Analysis Script for Backend-Only Operations
 * Analyzes all 88 backend-only operations to identify what should be:
 * - Added to TRACE_TABLE.csv (user-facing)
 * - Added to TRACE_EXCEPTIONS.yaml (admin/webhook/internal)
 */

import * as fs from 'fs';
import * as path from 'path';
import { parse } from 'yaml';

const PATHS = {
  PARITY_REPORT: path.join(process.cwd(), 'reports', 'routes_parity_report.csv'),
  TRACE_TABLE: path.join(process.cwd(), 'traces', 'TRACE_TABLE.csv'),
  TRACE_EXCEPTIONS: path.join(process.cwd(), 'traces', 'TRACE_EXCEPTIONS.yaml'),
};

interface Operation {
  operationId: string;
  method: string;
  path: string;
  tags: string;
  classification: string;
  status: string;
  notes: string;
}

function parseCSV(filePath: string): Operation[] {
  const content = fs.readFileSync(filePath, 'utf-8');
  const lines = content.split('\n').filter((line) => line.trim());
  const headers = lines[0].split(',');
  
  const operations: Operation[] = [];
  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(',');
    if (values.length >= headers.length) {
      const op: any = {};
      headers.forEach((header, idx) => {
        let value = values[idx] || '';
        // Remove quotes if present
        if (value.startsWith('"') && value.endsWith('"')) {
          value = value.slice(1, -1);
        }
        op[header.trim()] = value.trim();
      });
      operations.push(op as Operation);
    }
  }
  
  return operations;
}

function main() {
  console.log('🔍 Deep Analysis of Backend-Only Operations\n');
  console.log('='.repeat(80));
  console.log();
  
  const report = parseCSV(PATHS.PARITY_REPORT);
  const backendOnly = report.filter((op) => op.classification === 'backend-only');
  
  console.log(`📊 Total Backend-Only Operations: ${backendOnly.length}`);
  console.log();
  
  // Group by tags
  const byTags: Record<string, Operation[]> = {};
  backendOnly.forEach((op) => {
    const tags = op.tags || 'UNKNOWN';
    if (!byTags[tags]) {
      byTags[tags] = [];
    }
    byTags[tags].push(op);
  });
  
  console.log('📋 Operations by Tags:');
  console.log();
  
  const userFacingTags = [
    'KNZ Public Browse',
    'KNZ Public Listings',
    'KNZ Public Orders',
    'KNZ Public Chat',
    'KNZ Public Reporting',
    'KWD Public',
    'Subscriptions',
    'Accounts',
    'Transfers',
    'Holds',
  ];
  
  const adminTags = [
    'KNZ Categories Admin',
    'KNZ Fees Admin',
    'KNZ Abuse Moderation',
    'KNZ Reporting',
    'KNZ SSOT Bridge',
    'KNZ Export',
    'KWD Admin',
    'KWD Support',
    'PaymentIntents',
    'PaymentConfirmations',
    'Settlements',
    'WalletWebhooks',
    'Payments',
    'Exports',
    'PartnerFinance',
    'COD',
    'Config',
    'Support',
  ];
  
  let userFacingOps: Operation[] = [];
  let adminOps: Operation[] = [];
  let otherOps: Operation[] = [];
  
  Object.entries(byTags).forEach(([tag, ops]) => {
    const isUserFacing = userFacingTags.some((t) => tag.includes(t));
    const isAdmin = adminTags.some((t) => tag.includes(t));
    
    if (isUserFacing) {
      userFacingOps.push(...ops);
      console.log(`✅ USER-FACING (${ops.length}): ${tag}`);
      ops.forEach((op) => {
        console.log(`   - ${op.method} ${op.path} (${op.operationId})`);
      });
    } else if (isAdmin) {
      adminOps.push(...ops);
      console.log(`🔔 ADMIN/INTERNAL (${ops.length}): ${tag}`);
    } else {
      otherOps.push(...ops);
      console.log(`⚠️  OTHER (${ops.length}): ${tag}`);
      ops.slice(0, 3).forEach((op) => {
        console.log(`   - ${op.method} ${op.path} (${op.operationId})`);
      });
      if (ops.length > 3) {
        console.log(`   ... and ${ops.length - 3} more`);
      }
    }
    console.log();
  });
  
  console.log('='.repeat(80));
  console.log('📊 Summary:');
  console.log();
  console.log(`✅ User-Facing (should add to TRACE_TABLE.csv): ${userFacingOps.length}`);
  console.log(`🔔 Admin/Internal (should add to EXCEPTIONS.yaml): ${adminOps.length}`);
  console.log(`⚠️  Other (needs review): ${otherOps.length}`);
  console.log();
  
  // Generate recommendations
  console.log('💡 Recommendations:');
  console.log();
  
  if (userFacingOps.length > 0) {
    console.log(`1. Add ${userFacingOps.length} user-facing operations to TRACE_TABLE.csv:`);
    console.log();
    userFacingOps.forEach((op) => {
      const surface = op.tags.includes('KNZ') ? 'APP-USER' : op.tags.includes('KWD') ? 'APP-USER' : 'APP-USER';
      const screenId = op.operationId.toUpperCase().replace(/_/g, '_');
      console.log(`   ${surface},${screenId},action,${op.operationId},${op.method},${op.path},user,TRUE,`);
    });
    console.log();
  }
  
  if (adminOps.length > 0) {
    console.log(`2. Add ${adminOps.length} admin/internal operations to TRACE_EXCEPTIONS.yaml`);
    console.log();
  }
  
  if (otherOps.length > 0) {
    console.log(`3. Review ${otherOps.length} other operations manually`);
    console.log();
  }
}

main();

