#!/usr/bin/env tsx
/**
 * Guard: G-TYPOGRAPHY-TOKENS
 *
 * Ensures that fontSize properties are not used directly in UI components.
 * Instead, components should use typography.textVariants from the design system.
 *
 * This guard scans .tsx files in apps/ and shared/ directories and reports
 * any direct usage of fontSize properties.
 */

import * as fs from 'fs';
import * as path from 'path';

interface Violation {
  file: string;
  line: number;
  column: number;
  code: string;
  message: string;
}

function scanDirectory(dirPath: string): Violation[] {
  const violations: Violation[] = [];

  if (!fs.existsSync(dirPath)) {
    return violations;
  }

  function scanFiles(dir: string): void {
    const items = fs.readdirSync(dir);

    for (const item of items) {
      const fullPath = path.join(dir, item);
      const stat = fs.statSync(fullPath);

      if (stat.isDirectory() && !item.startsWith('.') && item !== 'node_modules') {
        scanFiles(fullPath);
      } else if (stat.isFile() && item.endsWith('.tsx')) {
        const fileViolations = scanFile(fullPath);
        violations.push(...fileViolations);
      }
    }
  }

  scanFiles(dirPath);
  return violations;
}

function scanFile(filePath: string): Violation[] {
  const violations: Violation[] = [];
  const content = fs.readFileSync(filePath, 'utf-8');
  const lines = content.split('\n');

  // Patterns to detect direct fontSize usage
  const fontSizePatterns = [
    /fontSize\s*:\s*\d+/g, // fontSize: 14
    /fontSize\s*:\s*['"`]\d+[^'"]*['"`]/g, // fontSize: '14px'
    /font-size\s*:\s*\d+/g, // font-size: 14 (in CSS classes)
  ];

  // Allowed contexts (design system components)
  const allowedPatterns = [
    /typography\.textVariants\./g, // typography.textVariants.bodyMd
    /textVariants\[/g, // textVariants[variant]
    /@bthwani\/design-system/g, // design system imports
    /shared\/src\/ui\/theme/g, // theme imports
  ];

  for (let index = 0; index < lines.length; index++) {
    const line = lines[index];
    const lineNumber = index + 1;

    // Check if line contains fontSize
    let hasFontSize = false;
    for (const pattern of fontSizePatterns) {
      if (pattern.test(line)) {
        hasFontSize = true;
        break;
      }
    }

    if (!hasFontSize) {
      continue;
    }

    // Check if it's in an allowed context
    let isAllowed = false;
    for (const allowedPattern of allowedPatterns) {
      if (allowedPattern.test(line)) {
        isAllowed = true;
        break;
      }
    }

    if (!isAllowed) {
      // Find the position of fontSize in the line
      const fontSizeIndex = line.indexOf('fontSize');
      if (fontSizeIndex === -1) {
        const fontSizeDashIndex = line.indexOf('font-size');
        if (fontSizeDashIndex !== -1) {
          violations.push({
            file: filePath,
            line: lineNumber,
            column: fontSizeDashIndex + 1,
            code: 'G-TYPOGRAPHY-TOKENS',
            message: 'Direct fontSize usage detected. Use typography.textVariants instead.',
          });
        }
      } else {
        violations.push({
          file: filePath,
          line: lineNumber,
          column: fontSizeIndex + 1,
          code: 'G-TYPOGRAPHY-TOKENS',
          message: 'Direct fontSize usage detected. Use typography.textVariants instead.',
        });
      }
    }
  }

  return violations;
}

function run(): void {
  console.log('🔤 Checking Typography Tokens usage...\n');

  const dirsToScan = [
    path.join(process.cwd(), 'apps'),
    path.join(process.cwd(), 'shared'),
  ];

  let totalViolations: Violation[] = [];

  for (const dir of dirsToScan) {
    const violations = scanDirectory(dir);
    totalViolations = totalViolations.concat(violations);
  }

  if (totalViolations.length === 0) {
    console.log('✅ No typography token violations found!');
    console.log('🎉 All components are using typography.textVariants correctly.');
    return;
  }

  console.log(`❌ Found ${totalViolations.length} typography token violation(s):\n`);

  totalViolations.forEach((violation, index) => {
    const relativePath = path.relative(process.cwd(), violation.file);
    console.log(`${index + 1}. ${violation.code}: ${relativePath}:${violation.line}:${violation.column}`);
    console.log(`   ${violation.message}`);
    console.log('');
  });

  console.log('💡 Fix suggestions:');
  console.log('   - Replace direct fontSize with Text component variants');
  console.log('   - Use typography.textVariants[variant] in custom components');
  console.log('   - Import from @bthwani/design-system or shared/ui/theme');

  process.exit(1);
}

// Run the guard
if (require.main === module) {
  run();
}