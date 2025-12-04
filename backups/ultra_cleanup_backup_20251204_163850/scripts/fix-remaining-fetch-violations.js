#!/usr/bin/env node

/**
 * Script to fix remaining fetch() violations in dashboards
 */

const fs = require('fs');
const path = require('path');

function fixFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  let modified = false;

  // Add import if not present
  if (!content.includes("import { fetchClient }")) {
    const lines = content.split('\n');
    let insertIndex = 0;

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      if (line.startsWith('import') || line.startsWith('\'use client\'') || line.startsWith('"use client"')) {
        insertIndex = i + 1;
      } else if (line !== '' && !line.startsWith('//') && !line.startsWith('/*')) {
        break;
      }
    }

    lines.splice(insertIndex, 0, "import { fetchClient } from '@bthwani/http-core';");
    content = lines.join('\n');
    modified = true;
  }

  // Replace fetch calls - handle various patterns
  const patterns = [
    // Pattern 1: Simple GET request
    {
      regex: /const\s+(\w+)\s*=\s*await\s+fetch\s*\(\s*['"`]([^'"`]+)['"`]\s*\);\s*\n?\s*const\s+\w+\s*=\s*await\s+\w+\.json\(\s*\);/g,
      replacement: (match, responseVar, url) => {
        return `const data = await fetchClient('${url}');`;
      }
    },
    // Pattern 2: POST/PUT/PATCH with body
    {
      regex: /const\s+(\w+)\s*=\s*await\s+fetch\s*\(\s*['"`]([^'"`]+)['"`]\s*,\s*\{\s*method:\s*['"`](POST|PUT|PATCH|DELETE)['"`]\s*,\s*headers:\s*\{\s*['"`]Content-Type['"`]\s*:\s*['"`]application\/json['"`]\s*\}\s*,\s*body:\s*([^}]+)\s*\}\s*\);\s*\n?\s*const\s+\w+\s*=\s*await\s+\w+\.json\(\s*\);/g,
      replacement: (match, responseVar, url, method, body) => {
        return `const data = await fetchClient('${url}', { method: '${method}', body: ${body} });`;
      }
    },
    // Pattern 3: Response check pattern
    {
      regex: /const\s+(\w+)\s*=\s*await\s+fetch\s*\(\s*['"`]([^'"`]+)['"`]\s*(,\s*\{[^}]*\})?\s*\);\s*\n?\s*if\s*\(\s*\w+\.ok\s*\)\s*\{\s*\n?\s*const\s+(\w+)\s*=\s*await\s+\w+\.json\(\s*\);\s*\n?\s*([^}]+)\s*\}/g,
      replacement: (match, responseVar, url, options, dataVar, returnCode) => {
        const methodMatch = options?.match(/method:\s*['"`]([^'"`]+)['"`]/);
        const method = methodMatch ? methodMatch[1] : 'GET';
        const bodyMatch = options?.match(/body:\s*([^,}]+)/);
        const body = bodyMatch ? bodyMatch[1] : null;

        let call = `const data = await fetchClient('${url}'`;
        if (method !== 'GET' || body) {
          call += `, { method: '${method}'`;
          if (body) call += `, body: ${body}`;
          call += `}`;
        }
        call += `);`;

        return call + '\n' + returnCode.replace(/\bdata\b/g, 'data').replace(/\bresponse\b/g, 'data');
      }
    }
  ];

  patterns.forEach(({ regex, replacement }) => {
    content = content.replace(regex, replacement);
  });

  // Simple fetch replacements that might have been missed
  content = content.replace(
    /const\s+(\w+)\s*=\s*await\s+fetch\s*\(\s*['"`]([^'"`]+)['"`]\s*\);/g,
    "const data = await fetchClient('$2');"
  );

  if (modified || content !== fs.readFileSync(filePath, 'utf8')) {
    fs.writeFileSync(filePath, content);
    console.log(`✅ Fixed: ${filePath}`);
    return true;
  }

  return false;
}

// Files that still have violations based on our analysis
const remainingFiles = [
  'dashboards/_shared/components/OmniInspector.tsx',
  'dashboards/_shared/services/rbac.service.ts',
  'dashboards/dash-fin/pages/ChartOfAccounts.tsx',
  'dashboards/dash-ssot/src/app/feature-flags/page.tsx',
  'dashboards/dash-ssot/src/app/page.tsx',
];

console.log('🔧 Fixing remaining fetch() violations...\n');

remainingFiles.forEach(filePath => {
  try {
    if (fs.existsSync(filePath)) {
      fixFile(filePath);
    } else {
      console.log(`⚠️  File not found: ${filePath}`);
    }
  } catch (error) {
    console.error(`❌ Error fixing ${filePath}:`, error.message);
  }
});

console.log('\n🎉 Remaining violations fix completed!');
console.log('Please run ESLint again to verify.');
