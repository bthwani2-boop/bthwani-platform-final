#!/usr/bin/env tsx
/**
 * Enrich RUNTIME_VARS_CATALOG.csv
 * 
 * Purpose: Replace DRAFT_VALUE and generic descriptions with real ones
 * Input: runtime/RUNTIME_VARS_CATALOG.csv (636 vars)
 * Output: runtime/RUNTIME_VARS_CATALOG_enriched.csv
 * 
 * Logic:
 * 1. Read RUNTIME_VARS_CATALOG
 * 2. For each var with DRAFT_VALUE:
 *    - Scan services/*/src/config/*.ts for process.env.VAR_NAME
 *    - Extract default value (process.env.VAR || defaultValue)
 *    - Generate smart description from variable name
 * 3. Output enriched CSV
 */

import { readFileSync, writeFileSync } from 'fs';
import { globSync } from 'glob';

interface VarRow {
  VAR_KEY: string;
  SCOPE: string;
  DEFAULT_VALUE: string;
  TYPE: string;
  DESCRIPTION: string;
  STATUS: string;
  NOTES: string;
}

function generateDescription(varName: string): string {
  // Remove VAR_ prefix and convert to readable description
  const cleaned = varName.replace(/^VAR_/, '').replace(/_/g, ' ').toLowerCase();
  
  // Capitalize first letter
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
}

function extractDefaultValue(varName: string, configFiles: string[]): string | null {
  for (const file of configFiles) {
    const content = readFileSync(file, 'utf-8');
    
    // Look for patterns like: process.env.VAR_NAME || 'defaultValue'
    const regex = new RegExp(`process\\.env\\.${varName}\\s*\\|\\|\\s*([^,;\\n]+)`, 'g');
    const match = regex.exec(content);
    
    if (match) {
      let value = match[1].trim();
      // Remove quotes
      value = value.replace(/^['"`]|['"`]$/g, '');
      return value;
    }
  }
  
  return null;
}

async function main() {
  const inputPath = 'runtime/RUNTIME_VARS_CATALOG.csv';
  const outputPath = 'runtime/RUNTIME_VARS_CATALOG_enriched.csv';

  console.log('📖 Reading RUNTIME_VARS_CATALOG...');
  const content = readFileSync(inputPath, 'utf-8');
  
  // Parse CSV manually (simple approach)
  const lines = content.split('\n').filter(l => l.trim());
  const rows: VarRow[] = [];
  
  for (const line of lines) {
    const parts = line.split(',');
    if (parts.length >= 7) {
      rows.push({
        VAR_KEY: parts[0],
        SCOPE: parts[1],
        DEFAULT_VALUE: parts[2],
        TYPE: parts[3],
        DESCRIPTION: parts[4].replace(/^"|"$/g, ''),
        STATUS: parts[5],
        NOTES: parts[6].replace(/^"|"$/g, ''),
      });
    }
  }

  console.log(`✅ Parsed ${rows.length} variables`);

  // Find all config files
  const configFiles = globSync('services/*/src/config/*.ts');
  console.log(`📂 Found ${configFiles.length} config files to scan`);

  let enrichedCount = 0;

  // Enrich each variable
  for (const row of rows) {
    if (row.DEFAULT_VALUE === 'DRAFT_VALUE') {
      const extracted = extractDefaultValue(row.VAR_KEY, configFiles);
      if (extracted) {
        row.DEFAULT_VALUE = extracted;
        enrichedCount++;
      }
    }
    
    if (row.DESCRIPTION.startsWith('Description for VAR_')) {
      row.DESCRIPTION = generateDescription(row.VAR_KEY);
    }
  }

  console.log(`✅ Enriched ${enrichedCount} variables with real default values`);

  // Write output
  const outputLines = rows.map(r => 
    `${r.VAR_KEY},${r.SCOPE},${r.DEFAULT_VALUE},${r.TYPE},"${r.DESCRIPTION}",${r.STATUS},"${r.NOTES}"`
  ).join('\n');

  writeFileSync(outputPath, outputLines, 'utf-8');
  console.log(`✅ Written to ${outputPath}`);
}

main().catch(console.error);

























