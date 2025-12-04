#!/usr/bin/env tsx
/**
 * Phase 1 - Safe Execution (بدون duplicates)
 * 
 * Task-02 فقط: إثراء Master_RUNTIME_VARS بإضافة أعمدة
 */

import * as fs from 'fs';
import * as path from 'path';

const REPO_ROOT = process.cwd();

console.log('\n🚀 Phase 1 - Safe Execution (Task-02 only)');
console.log('='.repeat(60));

// Parse CSV line by line
function parseCSVLine(line: string): string[] {
  const values: string[] = [];
  let current = '';
  let inQuotes = false;
  
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"' && (i === 0 || line[i-1] !== '\\')) {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      values.push(current.trim().replace(/^"|"$/g, ''));
      current = '';
    } else {
      current += char;
    }
  }
  values.push(current.trim().replace(/^"|"$/g, ''));
  return values;
}

function enrichRuntimeVars() {
  console.log('\n📋 Task-02: إثراء Master_RUNTIME_VARS (إضافة أعمدة بدون duplicates)...\n');

  const varsFilePath = path.join(REPO_ROOT, 'registry/master-ops/Master_RUNTIME_VARS_CATALOG.csv');
  const varsContent = fs.readFileSync(varsFilePath, 'utf-8');
  
  const lines = varsContent.split('\n').filter(l => l.trim());
  
  // Check if already enriched
  const header = parseCSVLine(lines[0]);
  if (header.includes('description')) {
    console.log('⚠️  الملف مُثرى مسبقًا - تم التخطي');
    return 0;
  }
  
  console.log(`✓ قراءة ${lines.length - 1} متغير من Master_RUNTIME_VARS`);
  
  // New header
  const newHeader = '"key","description","service","type","default_value","required","source_file"';
  
  // Process each data line
  const enrichedLines = lines.slice(1).map(line => {
    const key = parseCSVLine(line)[0];
    if (!key || key === 'key') return null;
    
    // Extract service
    const serviceMatch = key.match(/^VAR_([A-Z]+)_/);
    const service = serviceMatch ? serviceMatch[1] : 'COMMON';
    
    // Determine type
    let type = 'string';
    let defaultValue = '';
    
    if (key.includes('_ENABLED') || key.includes('_REQUIRED')) {
      type = 'boolean';
      defaultValue = 'false';
    } else if (
      key.includes('_RATE') || key.includes('_FEE') || key.includes('_FARE') ||
      key.includes('_TIMEOUT') || key.includes('_MINUTES') || key.includes('_HOURS') ||
      key.includes('_SECONDS') || key.includes('_COUNT') || key.includes('_SIZE') ||
      key.includes('_MAX') || key.includes('_MIN') || key.includes('_PCT') ||
      key.includes('_AGE') || key.includes('_RADIUS') || key.includes('_DURATION') ||
      key.includes('_LIMIT') || key.includes('_THRESHOLD') || key.includes('_HOUR')
    ) {
      type = 'number';
      defaultValue = '0';
    } else if (key.includes('_IDS') || key.includes('_LIST') || key.includes('_REGIONS')) {
      type = 'array';
      defaultValue = '[]';
    }
    
    // Generate description
    let description = `Configuration variable: ${key.replace(/^VAR_/, '').replace(/_/g, ' ').toLowerCase()}`;
    
    if (key.includes('_BASE_FARE')) description = 'Base fare for service';
    else if (key.includes('_PER_MIN_RATE')) description = 'Rate charged per minute';
    else if (key.includes('_MIN_FARE')) description = 'Minimum fare amount';
    else if (key.includes('_SLAB_')) description = 'Distance slab pricing rate';
    else if (key.includes('_NIGHT_SURCHARGE')) description = 'Night time surcharge percentage';
    else if (key.includes('_NIGHT_START')) description = 'Night period start hour';
    else if (key.includes('_NIGHT_END')) description = 'Night period end hour';
    else if (key.includes('_WAITING_FEE')) description = 'Waiting fee per minute';
    else if (key.includes('_CANCEL_FEE')) description = 'Cancellation fee amount';
    else if (key.includes('_QUOTE_EXPIRY')) description = 'Quote validity duration';
    else if (key.includes('_MAX_MATCH_RADIUS')) description = 'Maximum matching search radius';
    else if (key.includes('_SOS_')) description = 'SOS emergency configuration';
    else if (key.includes('_NEGOTIATION_')) description = 'Negotiation feature configuration';
    
    const sourceFile = service !== 'COMMON' 
      ? `services/srv-${service.toLowerCase()}/src/config/${service.toLowerCase()}.config.ts`
      : 'config/common.ts';
    
    return `"${key}","${description}","${service}","${type}","${defaultValue}","false","${sourceFile}"`;
  }).filter(Boolean);
  
  const newContent = [newHeader, ...enrichedLines].join('\n') + '\n';
  
  fs.writeFileSync(varsFilePath, newContent, 'utf-8');
  
  console.log(`✓ إثراء ${enrichedLines.length} متغير`);
  console.log(`✓ حفظ الملف: ${varsFilePath}\n`);
  
  return enrichedLines.length;
}

// Main
try {
  const count = enrichRuntimeVars();
  
  console.log('='.repeat(60));
  console.log(`✅ Phase 1 - Task-02 Complete!`);
  console.log(`📊 إثراء ${count} متغير بنجاح`);
  console.log('='.repeat(60));
  
  process.exit(0);
} catch (error) {
  console.error('\n❌ Error:', error);
  process.exit(1);
}

