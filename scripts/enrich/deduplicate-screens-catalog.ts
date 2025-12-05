#!/usr/bin/env tsx
/**
 * De-duplicate Master_SCREENS_CATALOG.csv
 * 
 * Purpose: Remove massive duplications in SCREENS_CATALOG
 * Input: registry/master-ops/Master_SCREENS_CATALOG.csv (38K+ lines)
 * Output: registry/master-ops/Master_SCREENS_CATALOG_deduplicated.csv
 * 
 * Logic:
 * 1. Read all rows
 * 2. Group by ScreenId (the key)
 * 3. For each group, merge data (take most complete row)
 * 4. Output deduplicated CSV
 */

import { readFileSync, writeFileSync } from 'fs';
import { parse } from 'csv-parse/sync';
import { stringify } from 'csv-stringify/sync';

interface ScreenRow {
  SourceFile: string;
  SurfaceId: string;
  ScreenId: string;
  ScreenTitle: string;
  RelatedService: string;
  MainEndpoint: string;
  Role: string;
  Status: string;
}

async function main() {
  // Try new location first, fallback to legacy location
  const inputPath = 'contracts/ui/Master_SCREENS_CATALOG.csv';
  const legacyInputPath = 'registry/master/Master_SCREENS_CATALOG.csv';
  const actualInputPath = require('fs').existsSync(inputPath) ? inputPath : legacyInputPath;
  const outputPath = 'contracts/ui/Master_SCREENS_CATALOG_deduplicated.csv';

  console.log('📖 Reading input file...');
  const content = readFileSync(inputPath, 'utf-8');
  
  const rows = parse(content, {
    columns: true,
    skip_empty_lines: true,
    trim: true,
  }) as ScreenRow[];

  console.log(`✅ Parsed ${rows.length} rows`);

  // Group by ScreenId
  const grouped = new Map<string, ScreenRow[]>();
  
  for (const row of rows) {
    const key = row.ScreenId || `__EMPTY__${Math.random()}`;
    if (!grouped.has(key)) {
      grouped.set(key, []);
    }
    grouped.get(key)!.push(row);
  }

  console.log(`📊 Found ${grouped.size} unique ScreenIds`);

  // Merge each group
  const deduplicated: ScreenRow[] = [];
  
  for (const [screenId, group] of grouped.entries()) {
    // Take the row with most filled fields
    const best = group.reduce((a, b) => {
      const aFilled = Object.values(a).filter(v => v && v.trim()).length;
      const bFilled = Object.values(b).filter(v => v && v.trim()).length;
      return aFilled >= bFilled ? a : b;
    });
    
    deduplicated.push(best);
  }

  console.log(`✅ Deduplicated to ${deduplicated.length} rows`);
  console.log(`🗑️  Removed ${rows.length - deduplicated.length} duplicates`);

  // Write output
  const output = stringify(deduplicated, {
    header: true,
    columns: [
      'SourceFile',
      'SurfaceId', 
      'ScreenId',
      'ScreenTitle',
      'RelatedService',
      'MainEndpoint',
      'Role',
      'Status'
    ]
  });

  writeFileSync(outputPath, output, 'utf-8');
  console.log(`✅ Written to ${outputPath}`);
}

main().catch(console.error);





