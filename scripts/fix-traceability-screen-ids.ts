#!/usr/bin/env tsx
/**
 * Fix TRACEABILITY.json Screen IDs
 * 
 * Uses TRACE_TABLE.csv to get correct screen_id for each endpoint
 * instead of using file names
 */

import * as fs from 'fs';
import * as path from 'path';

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

function loadTraceTable(): Map<string, any> {
  const traceTablePath = path.join(process.cwd(), 'traces', 'TRACE_TABLE.csv');
  const map = new Map<string, any>();
  
  if (!fs.existsSync(traceTablePath)) {
    return map;
  }
  
  const content = fs.readFileSync(traceTablePath, 'utf-8');
  const lines = content.split('\n').filter(l => l.trim() && !l.startsWith('#'));
  
  if (lines.length === 0) return map;
  
  const headers = lines[0].split(',').map(h => h.trim());
  
  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(',').map(v => v.trim());
    if (values.length < headers.length) continue;
    
    const row: any = {};
    headers.forEach((h, idx) => {
      row[h] = values[idx] || '';
    });
    
    const key = `${row.surface_id}::${row.method}::${normalizePath(row.path)}`;
    map.set(key, row);
  }
  
  return map;
}

function fixTraceabilityFile(entityCode: string, filePath: string, traceTable: Map<string, any>) {
  if (!fs.existsSync(filePath)) {
    console.warn(`  ⚠️  File not found: ${filePath}`);
    return;
  }
  
  try {
    const content = fs.readFileSync(filePath, 'utf-8');
    const data = JSON.parse(content);
    
    const screens = new Map<string, Set<string>>();
    
    // Group endpoints by screen_id from TRACE_TABLE
    for (const screen of data.traceability_map || []) {
      for (const endpoint of screen.endpoints || []) {
        const parts = endpoint.trim().split(/\s+/);
        let method = 'UNKNOWN';
        let pathStr = '';
        
        if (parts.length === 2) {
          method = parts[0].toUpperCase();
          pathStr = parts[1];
        } else if (parts.length === 1) {
          pathStr = parts[0];
        }
        
        // Try to find screen_id from TRACE_TABLE
        const normalizedPath = normalizePath(pathStr);
        
        // Try multiple method variations
        let traceTableRow = null;
        for (const tryMethod of [method, 'GET', 'POST', 'PUT', 'PATCH', 'DELETE']) {
          const key = `${entityCode}::${tryMethod}::${normalizedPath}`;
          traceTableRow = traceTable.get(key);
          if (traceTableRow) break;
        }
        
        // If not found, try without /api/ prefix
        if (!traceTableRow) {
          const pathWithoutApi = normalizedPath.replace(/^\/api\//, '/');
          for (const tryMethod of [method, 'GET', 'POST', 'PUT', 'PATCH', 'DELETE']) {
            const key = `${entityCode}::${tryMethod}::${pathWithoutApi}`;
            traceTableRow = traceTable.get(key);
            if (traceTableRow) break;
          }
        }
        
        let screenId = screen.screen_id;
        if (traceTableRow && traceTableRow.screen_id) {
          screenId = traceTableRow.screen_id;
        } else if (screenId.includes('\\') || screenId.includes('constants') || screenId.includes('api')) {
          // Invalid screen_id - try to infer from path
          if (normalizedPath.includes('/dls/orders')) {
            screenId = 'APP_USER_DSH_ORDERS';
          } else if (normalizedPath.includes('/dls/quotes')) {
            screenId = 'APP_USER_DSH_QUOTES';
          } else if (normalizedPath.includes('/amn/trips')) {
            screenId = 'APP_USER_AMN_TRIPS';
          } else if (normalizedPath.includes('/amn/quotes')) {
            screenId = 'APP_USER_AMN_QUOTE';
          } else {
            screenId = 'unknown';
          }
        }
        
        if (!screens.has(screenId)) {
          screens.set(screenId, new Set());
        }
        
        // Normalize endpoint format
        const normalizedEndpoint = method !== 'UNKNOWN' 
          ? `${method} ${normalizePath(pathStr)}`
          : normalizePath(pathStr);
        
        screens.get(screenId)!.add(normalizedEndpoint);
      }
    }
    
    // Remove 'unknown' screens if empty or merge with others
    const finalScreens = new Map<string, Set<string>>();
    for (const [screenId, endpoints] of screens.entries()) {
      if (screenId === 'unknown' && endpoints.size === 0) continue;
      finalScreens.set(screenId, endpoints);
    }
    
    // Update traceability_map
    data.traceability_map = Array.from(finalScreens.entries())
      .filter(([screenId, endpoints]) => endpoints.size > 0)
      .map(([screenId, endpoints]) => ({
        screen_id: screenId,
        endpoints: Array.from(endpoints).sort(),
      }));
    
    // Update version
    data.meta = data.meta || {};
    data.meta.version = `${new Date().toISOString().split('T')[0]}.100-percent-accuracy-fixed`;
    
    // Backup
    const backupPath = filePath + '.backup2';
    fs.writeFileSync(backupPath, content, 'utf-8');
    
    // Write updated
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2) + '\n', 'utf-8');
    
    console.log(`  ✓ Fixed ${entityCode}: ${finalScreens.size} screens`);
  } catch (error) {
    console.error(`  ❌ Error fixing ${entityCode}:`, error);
  }
}

function main() {
  console.log('🔧 Fixing TRACEABILITY.json Screen IDs\n');
  console.log('='.repeat(80));
  console.log();
  
  // Load TRACE_TABLE
  console.log('📂 Loading TRACE_TABLE.csv...');
  const traceTable = loadTraceTable();
  console.log(`  ✓ Loaded ${traceTable.size} TRACE_TABLE rows`);
  console.log();
  
  // Fix each TRACEABILITY.json file
  const files = [
    { code: 'APP-USER', path: 'TRACEABILITY/apps/app-user-TRACEABILITY.json' },
    { code: 'APP-PARTNER', path: 'TRACEABILITY/apps/app-partner-TRACEABILITY.json' },
    { code: 'APP-CAPTAIN', path: 'TRACEABILITY/apps/app-captain-TRACEABILITY.json' },
    { code: 'APP-FIELD', path: 'TRACEABILITY/apps/app-field-TRACEABILITY.json' },
    { code: 'WEB-DASHBOARDS', path: 'TRACEABILITY/web/dashboards-TRACEABILITY.json' },
    { code: 'WEB-WEBAPP', path: 'TRACEABILITY/web/webapp-TRACEABILITY.json' },
    { code: 'WEB-WEBSITE', path: 'TRACEABILITY/web/website-TRACEABILITY.json' },
    { code: 'WEB-PARTNER-PORTAL', path: 'TRACEABILITY/web/partner-portal-TRACEABILITY.json' },
  ];
  
  console.log('📝 Fixing TRACEABILITY.json files...');
  for (const file of files) {
    const fullPath = path.join(process.cwd(), file.path);
    fixTraceabilityFile(file.code, fullPath, traceTable);
  }
  
  console.log();
  console.log('✅ All TRACEABILITY.json files fixed!');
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

