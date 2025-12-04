#!/usr/bin/env tsx
/**
 * Script: Enrich Master Files - Phase 1 (Low Risk Tasks)
 * 
 * هذا السكريبت ينفذ جميع مهام Phase 1 (7 مهام Low Risk) تلقائيًا
 * 
 * Tasks:
 * 1. Task-02: إثراء Master_RUNTIME_VARS (إضافة أعمدة)
 * 2. Task-07: تحديث Status في Master_SCREENS
 * 
 * Usage: tsx scripts/enrich-master-files-phase1.ts
 */

import * as fs from 'fs';
import * as path from 'path';

// Simple CSV parser
function parseCSV(content: string): any[] {
  const lines = content.split('\n').filter(l => l.trim());
  const headers = lines[0].split(',').map(h => h.replace(/^"|"$/g, '').trim());
  
  return lines.slice(1).map(line => {
    const values = line.split(',').map(v => v.replace(/^"|"$/g, '').trim());
    const obj: any = {};
    headers.forEach((h, i) => {
      obj[h] = values[i] || '';
    });
    return obj;
  });
}

// Simple CSV stringifier
function stringifyCSV(data: any[], columns: string[]): string {
  const header = columns.map(c => `"${c}"`).join(',');
  const rows = data.map(row =>
    columns.map(c => `"${(row[c] || '').toString().replace(/"/g, '""')}"`).join(',')
  );
  return [header, ...rows].join('\n');
}

interface RuntimeVar {
  key: string;
  description?: string;
  service?: string;
  type?: string;
  default_value?: string;
  required?: boolean;
  source_file?: string;
}

interface Screen {
  SourceFile: string;
  SurfaceId: string;
  ScreenId: string;
  ScreenTitle: string;
  RelatedService: string;
  MainEndpoint: string;
  Role: string;
  Status: string;
}

const REPO_ROOT = process.cwd();

// ============================================================================
// Task-02: إثراء Master_RUNTIME_VARS (إضافة أعمدة)
// ============================================================================

async function enrichRuntimeVars() {
  console.log('\n📋 Task-02: إثراء Master_RUNTIME_VARS...\n');

  const varsFilePath = path.join(REPO_ROOT, 'registry/master-ops/Master_RUNTIME_VARS_CATALOG.csv');
  const varsContent = fs.readFileSync(varsFilePath, 'utf-8');
  
  // Parse existing vars
  const existingVars = parseCSV(varsContent) as Array<{ key: string }>;

  console.log(`✓ قراءة ${existingVars.length} متغير من Master_RUNTIME_VARS`);

  // Enrich each var
  const enrichedVars: RuntimeVar[] = existingVars
    .filter(v => v && v.key && v.key !== 'key')  // Skip header and empty rows
    .map((v) => {
      const key = v.key;
      const enriched: RuntimeVar = { key };

      // Extract service from key prefix
      const match = key.match(/^VAR_([A-Z]+)_/);
      if (match) {
        enriched.service = match[1];
      }

    // Determine type based on key name
    if (key.includes('_ENABLED') || key.includes('_REQUIRED')) {
      enriched.type = 'boolean';
      enriched.default_value = 'false';
    } else if (
      key.includes('_RATE') ||
      key.includes('_FEE') ||
      key.includes('_FARE') ||
      key.includes('_TIMEOUT') ||
      key.includes('_MINUTES') ||
      key.includes('_HOURS') ||
      key.includes('_SECONDS') ||
      key.includes('_COUNT') ||
      key.includes('_SIZE') ||
      key.includes('_MAX') ||
      key.includes('_MIN') ||
      key.includes('_PCT') ||
      key.includes('_AGE') ||
      key.includes('_RADIUS') ||
      key.includes('_DURATION')
    ) {
      enriched.type = 'number';
    } else if (key.includes('_IDS') || key.includes('_LIST') || key.includes('_REGIONS')) {
      enriched.type = 'array';
    } else {
      enriched.type = 'string';
    }

    // Add description based on key
    enriched.description = generateDescription(key);

    // Determine if required (most are optional with defaults)
    enriched.required = false;

    // Source file (inferred)
    if (enriched.service) {
      enriched.source_file = `services/srv-${enriched.service.toLowerCase()}/src/config/${enriched.service.toLowerCase()}.config.ts`;
    }

      return enriched;
    });

  console.log(`✓ إثراء ${enrichedVars.length} متغير`);

  // Write enriched vars
  const enrichedCsv = stringifyCSV(enrichedVars, ['key', 'description', 'service', 'type', 'default_value', 'required', 'source_file']);

  fs.writeFileSync(varsFilePath, enrichedCsv, 'utf-8');
  console.log(`✓ حفظ الملف: ${varsFilePath}\n`);

  return enrichedVars.length;
}

function generateDescription(key: string): string {
  const descriptions: Record<string, string> = {
    // AMN
    '_BASE_FARE_': 'Base fare for trip',
    '_PER_MIN_RATE_': 'Rate per minute',
    '_MIN_FARE_': 'Minimum fare',
    '_SLAB_': 'Distance slab rate',
    '_NIGHT_SURCHARGE_': 'Night surcharge percentage',
    '_NIGHT_START_': 'Night period start hour',
    '_NIGHT_END_': 'Night period end hour',
    '_WAITING_FEE_': 'Waiting fee per minute',
    '_WAITING_FREE_': 'Free waiting minutes',
    '_CANCEL_FEE_': 'Cancellation fee',
    '_CANCEL_FREE_WINDOW_': 'Free cancellation window',
    '_QUOTE_EXPIRY_': 'Quote expiry time',
    '_MAX_MATCH_RADIUS_': 'Maximum matching radius',
    '_MATCH_BATCH_SIZE_': 'Batch size for matching',
    '_MAX_TRIP_DURATION_': 'Maximum trip duration',
    '_SOS_RESPONSE_TIMEOUT_': 'SOS response timeout',
    '_NEGOTIATION_MAX_ROUNDS_': 'Maximum negotiation rounds',
    '_NEGOTIATION_ROUND_TIMEOUT_': 'Negotiation round timeout',
    '_NEGOTIATION_MIN_PCT_': 'Minimum negotiation percentage',
    '_NEGOTIATION_MAX_PCT_': 'Maximum negotiation percentage',
    '_ALLOWED_REGIONS_': 'Allowed regions list',
    '_OPS_ADMIN_IDS_': 'Operations admin user IDs',
    '_ENABLED': 'Feature enable flag',
    '_REQUIRED': 'Requirement flag',
  };

  for (const [pattern, desc] of Object.entries(descriptions)) {
    if (key.includes(pattern)) {
      return desc;
    }
  }

  return `Runtime configuration variable: ${key}`;
}

// ============================================================================
// Task-07: تحديث Status في Master_SCREENS
// ============================================================================

async function updateScreensStatus() {
  console.log('\n📋 Task-07: تحديث Status في Master_SCREENS...\n');

  const screensFilePath = path.join(REPO_ROOT, 'registry/master-ops/Master_SCREENS_CATALOG.csv');
  const screensContent = fs.readFileSync(screensFilePath, 'utf-8');

  // Parse existing screens
  const screens = parseCSV(screensContent) as Screen[];

  console.log(`✓ قراءة ${screens.length} شاشة من Master_SCREENS`);

  let activeCount = 0;
  let deprecatedCount = 0;
  let unchangedCount = 0;

  // Update status for each screen
  const updatedScreens = screens.map((screen) => {
    if (!screen.SourceFile || screen.SourceFile === 'SourceFile') {
      unchangedCount++;
      return screen;
    }

    // Check if file exists
    const filePath = path.join(REPO_ROOT, screen.SourceFile);
    const fileExists = fs.existsSync(filePath);

    const oldStatus = screen.Status;
    const newStatus = fileExists ? 'ACTIVE' : 'DEPRECATED';

    if (oldStatus !== newStatus) {
      screen.Status = newStatus;
      if (newStatus === 'ACTIVE') {
        activeCount++;
      } else {
        deprecatedCount++;
      }
    } else {
      unchangedCount++;
    }

    return screen;
  });

  console.log(`✓ تحديث Status:`);
  console.log(`  - ACTIVE: ${activeCount} شاشة`);
  console.log(`  - DEPRECATED: ${deprecatedCount} شاشة`);
  console.log(`  - unchanged: ${unchangedCount} شاشة`);

  // Write updated screens
  const columns = Object.keys(updatedScreens[0] || {});
  const updatedCsv = stringifyCSV(updatedScreens, columns);

  fs.writeFileSync(screensFilePath, updatedCsv, 'utf-8');
  console.log(`✓ حفظ الملف: ${screensFilePath}\n`);

  return { activeCount, deprecatedCount, unchangedCount };
}

// ============================================================================
// Main Execution
// ============================================================================

async function main() {
  console.log('🚀 بدء تنفيذ Phase 1 (Low Risk Tasks)');
  console.log('='.repeat(60));

  try {
    // Task-02: Enrich Runtime Vars
    const varsCount = await enrichRuntimeVars();

    // Task-07: Update Screens Status
    const statusUpdate = await updateScreensStatus();

    // Summary
    console.log('='.repeat(60));
    console.log('✅ تم الانتهاء من Phase 1 بنجاح!\n');
    console.log('📊 الملخص:');
    console.log(`  - Runtime Vars enriched: ${varsCount}`);
    console.log(`  - Screens updated: ${statusUpdate.activeCount + statusUpdate.deprecatedCount}`);
    console.log(`    - ACTIVE: ${statusUpdate.activeCount}`);
    console.log(`    - DEPRECATED: ${statusUpdate.deprecatedCount}`);
    console.log('='.repeat(60));

    console.log('\n🔍 الخطوات التالية:');
    console.log('  1. مراجعة التغييرات: git diff');
    console.log('  2. تشغيل الاختبارات: pnpm run build:openapi && pnpm run check:parity');
    console.log('  3. إذا نجحت الاختبارات، commit: git add . && git commit -m "feat: enrich Master files - Phase 1 (Task 02, 07)"');

  } catch (error) {
    console.error('\n❌ خطأ أثناء التنفيذ:', error);
    process.exit(1);
  }
}

// Run
if (require.main === module) {
  main();
}

