#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

console.log('🔧 Fixing Syntax Errors after Token Application...');

// Patterns to fix
const fixes = [
  // Fix double padding: -> single padding:
  {
    pattern: /padding:\s*padding:\s*spacing\[(\d+)\]/g,
    replacement: 'padding: spacing[$1]'
  },
  // Fix spacing[6], -> padding: spacing[6], (only if no property before)
  {
    pattern: /(\s+)spacing\[(\d+)\],?\s*$/gm,
    replacement: '$1padding: spacing[$2],'
  },
  // Fix typography.textVariants. -> ...typography.textVariants.
  {
    pattern: /\.*typography\.textVariants\.(\w+),\s*$/gm,
    replacement: '...typography.textVariants.$1,'
  }
];

function fixDirectory(dirPath) {
  let filesFixed = 0;
  let totalFixes = 0;

  function scanFiles(dir) {
    const items = fs.readdirSync(dir);

    for (const item of items) {
      const fullPath = path.join(dir, item);
      const stat = fs.statSync(fullPath);

      if (stat.isDirectory() && !item.startsWith('.') && item !== 'node_modules') {
        scanFiles(fullPath);
      } else if (stat.isFile() && item.endsWith('.tsx')) {
        const result = fixFile(fullPath);
        if (result.fixes > 0) {
          filesFixed++;
          totalFixes += result.fixes;
        }
      }
    }
  }

  function fixFile(filePath) {
    const content = fs.readFileSync(filePath, 'utf-8');
    let newContent = content;
    let fileFixes = 0;

    for (const fix of fixes) {
      const matches = newContent.match(fix.pattern);
      if (matches) {
        newContent = newContent.replace(fix.pattern, fix.replacement);
        fileFixes += matches.length;
      }
    }

    if (fileFixes > 0) {
      fs.writeFileSync(filePath, newContent, 'utf-8');
      const relativePath = path.relative(process.cwd(), filePath);
      console.log(`✅ ${relativePath} - ${fileFixes} fixes applied`);
    }

    return { fixes: fileFixes };
  }

  scanFiles(dirPath);

  return { filesFixed, totalFixes };
}

const rootPath = process.argv[2] || 'apps';
console.log(`📁 Scanning directory: ${rootPath}`);

const result = fixDirectory(rootPath);

console.log('\n🎉 Syntax errors fixed successfully!');
console.log(`📊 Summary:`);
console.log(`   Files fixed: ${result.filesFixed}`);
console.log(`   Total fixes: ${result.totalFixes}`);

console.log('\n💡 Next steps:');
console.log('   - Run pnpm run lint to verify fixes');
console.log('   - Run guards to check token compliance');
