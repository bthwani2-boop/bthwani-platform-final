#!/usr/bin/env node

/**
 * Script to fix fetch() violations in dashboards
 * Replaces direct fetch() calls with fetchClient from @bthwani/http-core
 */

const fs = require('fs');
const path = require('path');

// Files with fetch violations based on ESLint output
const filesToFix = [
  'dashboards/_lofi/optionC/utils/rbac.ts', // Already fixed
  'dashboards/_shared/bars/fin/SettlementBar.tsx', // Already fixed
  'dashboards/_shared/bars/incident/IncidentBar.tsx',
  'dashboards/_shared/bars/jobs/JobsQueueBar.tsx',
  'dashboards/_shared/bars/release/ReleaseBar.tsx',
  'dashboards/_shared/bars/sys/FeatureFlagsBar.tsx',
  'dashboards/_shared/bars/sys/GatesBar.tsx',
  'dashboards/_shared/bars/sys/SearchBar.tsx',
  'dashboards/_shared/bars/sys/StepUpBar.tsx',
  'dashboards/_shared/components/OmniInspector.tsx',
  'dashboards/_shared/components/SavedViews.tsx',
  'dashboards/_shared/components/TabsWarehouse.tsx',
  'dashboards/_shared/services/rbac.service.ts',
  'dashboards/_shared/services/stepup.service.ts',
  'dashboards/dash-fin/pages/ChartOfAccounts.tsx',
  'dashboards/dash-ssot/src/app/feature-flags/page.tsx',
  'dashboards/dash-ssot/src/app/page.tsx',
];

function addImportToFile(filePath, importStatement) {
  const content = fs.readFileSync(filePath, 'utf8');

  // Check if import already exists
  if (content.includes(importStatement.trim())) {
    return false; // Already has the import
  }

  // Find the first import statement
  const lines = content.split('\n');
  let insertIndex = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (line.startsWith('import') || line.startsWith("import") || line.startsWith("'import")) {
      insertIndex = i + 1;
    } else if (line !== '' && !line.startsWith('//') && !line.startsWith('/*')) {
      break; // Found first non-import line
    }
  }

  // Insert the import
  lines.splice(insertIndex, 0, importStatement);

  fs.writeFileSync(filePath, lines.join('\n'));
  return true;
}

function replaceFetchCalls(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  let modified = false;

  // Pattern to match fetch() calls
  const fetchPattern = /const\s+(\w+)\s*=\s*await\s+fetch\s*\(\s*['"`]([^'"`]+)['"`]\s*(,\s*\{[^}]*\})?\s*\);?\s*\n?\s*const\s+\w+\s*=\s*await\s+\w+\.json\(\s*\);?/g;

  content = content.replace(fetchPattern, (match, responseVar, url, options) => {
    modified = true;
    const methodMatch = options?.match(/method:\s*['"`]([^'"`]+)['"`]/);
    const method = methodMatch ? methodMatch[1] : 'GET';

    const bodyMatch = options?.match(/body:\s*([^,}]+)/);
    const hasBody = bodyMatch && bodyMatch[1];

    let replacement = `const data = await fetchClient(`;

    if (hasBody && (method === 'POST' || method === 'PUT' || method === 'PATCH')) {
      replacement += `${options ? options.replace(/body:[^,]*/, 'body: ' + bodyMatch[1]) : '{}'}`;
    } else {
      replacement += `'${url}'`;
      if (options && !hasBody) {
        replacement += `, ${options}`;
      }
    }

    replacement += `);`;

    return replacement;
  });

  // Handle cases where response.ok check exists
  const responseOkPattern = /if\s*\(\s*(\w+)\.ok\s*\)\s*\{\s*\n?\s*const\s+(\w+)\s*=\s*await\s+\1\.json\(\s*\);\s*\n?\s*return\s+([^;}]+);\s*\}/g;

  content = content.replace(responseOkPattern, (match, responseVar, dataVar, returnExpr) => {
    modified = true;
    // This pattern should have been handled by the previous replacement
    return match;
  });

  if (modified) {
    fs.writeFileSync(filePath, content);
    console.log(`✅ Fixed: ${filePath}`);
  } else {
    console.log(`⚠️  No changes needed: ${filePath}`);
  }

  return modified;
}

// Process all files
console.log('🔧 Fixing fetch() violations in dashboard files...\n');

filesToFix.forEach(filePath => {
  try {
    // Skip files we've already fixed
    if (filePath.includes('rbac.ts') || filePath.includes('SettlementBar.tsx')) {
      console.log(`⏭️  Skipped (already fixed): ${filePath}`);
      return;
    }

    // Add import
    const importAdded = addImportToFile(filePath, "import { fetchClient } from '@bthwani/http-core';\n");

    // Replace fetch calls
    const fetchReplaced = replaceFetchCalls(filePath);

    if (importAdded || fetchReplaced) {
      console.log(`✅ Processed: ${filePath}`);
    } else {
      console.log(`⚠️  No changes: ${filePath}`);
    }
  } catch (error) {
    console.error(`❌ Error processing ${filePath}:`, error.message);
  }
});

console.log('\n🎉 Fetch violations fix completed!');
console.log('Please run ESLint again to verify all violations are resolved.');
