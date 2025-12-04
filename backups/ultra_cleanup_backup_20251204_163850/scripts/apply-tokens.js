#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

console.log('🎨 Applying Design Tokens...');

// Typography mapping
const typographyVariants = {
  'fontSize: 32': 'displayLg',
  'fontSize: 28': 'headingLg',
  'fontSize: 24': 'headingMd',
  'fontSize: 22': 'headingSm',
  'fontSize: 20': 'subheadingLg',
  'fontSize: 18': 'subheadingMd',
  'fontSize: 16': 'bodyLg',
  'fontSize: 14': 'bodyMd',
  'fontSize: 13': 'bodySm',
  'fontSize: 12': 'caption',
  'fontSize: 11': 'micro',
  'fontSize: 10': 'micro'
};

// Spacing mapping
const spacingTokens = {
  'margin: 4': 'margin: spacing[1]',
  'margin: 8': 'margin: spacing[2]',
  'margin: 12': 'margin: spacing[3]',
  'margin: 16': 'margin: spacing[4]',
  'margin: 20': 'margin: spacing[5]',
  'margin: 24': 'margin: spacing[6]',
  'padding: 4': 'padding: spacing[1]',
  'padding: 8': 'padding: spacing[2]',
  'padding: 12': 'padding: spacing[3]',
  'padding: 16': 'padding: spacing[4]',
  'padding: 20': 'padding: spacing[5]',
  'padding: 24': 'padding: spacing[6]'
};

function processDirectory(dirPath) {
  let filesProcessed = 0;
  let totalReplacements = 0;

  function scanFiles(dir) {
    const items = fs.readdirSync(dir);

    for (const item of items) {
      const fullPath = path.join(dir, item);
      const stat = fs.statSync(fullPath);

      if (stat.isDirectory() && !item.startsWith('.') && item !== 'node_modules') {
        scanFiles(fullPath);
      } else if (stat.isFile() && item.endsWith('.tsx')) {
        const result = processFile(fullPath);
        filesProcessed += result.files;
        totalReplacements += result.replacements;
      }
    }
  }

  function processFile(filePath) {
    const content = fs.readFileSync(filePath, 'utf-8');
    let newContent = content;
    let fileReplacements = 0;

    // Apply typography replacements
    for (const [pattern, replacement] of Object.entries(typographyVariants)) {
      const regex = new RegExp(`fontSize:\\s*${pattern.split(': ')[1]}`, 'g');
      if (regex.test(newContent)) {
        newContent = newContent.replace(regex, `typography.textVariants.${replacement}`);
        fileReplacements++;
      }
    }

    // Apply spacing replacements
    for (const [pattern, replacement] of Object.entries(spacingTokens)) {
      const regex = new RegExp(pattern.replace(/([.*+?^${}()|[\]\\])/g, '\\$1'), 'g');
      if (regex.test(newContent)) {
        newContent = newContent.replace(regex, replacement);
        fileReplacements++;
      }
    }

    if (fileReplacements > 0) {
      fs.writeFileSync(filePath, newContent, 'utf-8');
      const relativePath = path.relative(process.cwd(), filePath);
      console.log(`✅ ${relativePath} - ${fileReplacements} replacements`);
      return { files: 1, replacements: fileReplacements };
    }

    return { files: 0, replacements: 0 };
  }

  scanFiles(dirPath);

  return { filesProcessed, totalReplacements };
}

const rootPath = process.argv[2] || 'apps';
console.log(`📁 Scanning directory: ${rootPath}`);

const result = processDirectory(rootPath);

console.log('\n🎉 Design tokens applied successfully!');
console.log(`📊 Summary:`);
console.log(`   Files processed: ${result.filesProcessed}`);
console.log(`   Total replacements: ${result.totalReplacements}`);

console.log('\n💡 Next steps:');
console.log('   - Run pnpm run lint to check for syntax errors');
console.log('   - Run guards to verify token usage');
console.log('   - Test components to ensure styling is correct');
