#!/usr/bin/env tsx
/**
 * Guard: G-SPACING-TOKENS
 *
 * Ensures that spacing properties are not used directly in UI components.
 * Instead, components should use spacing tokens from the design system.
 *
 * This guard scans .tsx files in apps/ and shared/ directories and reports
 * any direct usage of spacing properties like margin, padding, width, height
 * with hardcoded values.
 */

import * as fs from 'fs';
import * as path from 'path';

interface Violation {
  file: string;
  line: number;
  column: number;
  code: string;
  message: string;
  property: string;
  value: string;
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

  // Spacing-related properties that should use design tokens
  const spacingProperties = [
    'margin',
    'marginTop',
    'marginBottom',
    'marginLeft',
    'marginRight',
    'marginHorizontal',
    'marginVertical',
    'padding',
    'paddingTop',
    'paddingBottom',
    'paddingLeft',
    'paddingRight',
    'paddingHorizontal',
    'paddingVertical',
    'width',
    'height',
    'minWidth',
    'minHeight',
    'maxWidth',
    'maxHeight',
    'gap',
    'rowGap',
    'columnGap',
  ];

  // CSS class patterns that should use spacing tokens
  const spacingClassPatterns = [
    /m-\d+/g,  // margin
    /mt-\d+/g, // margin-top
    /mb-\d+/g, // margin-bottom
    /ml-\d+/g, // margin-left
    /mr-\d+/g, // margin-right
    /mx-\d+/g, // margin-x
    /my-\d+/g, // margin-y
    /p-\d+/g,  // padding
    /pt-\d+/g, // padding-top
    /pb-\d+/g, // padding-bottom
    /pl-\d+/g, // padding-left
    /pr-\d+/g, // padding-right
    /px-\d+/g, // padding-x
    /py-\d+/g, // padding-y
    /w-\d+/g,  // width
    /h-\d+/g,  // height
    /min-w-\d+/g, // min-width
    /min-h-\d+/g, // min-height
    /max-w-\d+/g, // max-width
    /max-h-\d+/g, // max-height
    /gap-\d+/g,   // gap
    /gap-x-\d+/g, // gap-x
    /gap-y-\d+/g, // gap-y
  ];

  // Allowed contexts (design system components and tokens)
  const allowedPatterns = [
    /spacing\./g, // spacing.4, spacing[4]
    /designSpacing/g, // designSpacing.spacing
    /@bthwani\/design-system/g, // design system imports
    /shared\/src\/ui\/theme/g, // theme imports
    /Spacing/g, // Spacing component
    /Spacer/g, // Spacer components
    /LayoutSpacing/g, // LayoutSpacing presets
    /space-\w+/g, // space-x-4, space-y-2 (Tailwind space utilities)
    /w-\w+-\d+/g, // w-1/2, w-full (fractional widths)
    /h-\w+-\d+/g, // h-1/2, h-full (fractional heights)
  ];

  for (let index = 0; index < lines.length; index++) {
    const line = lines[index];
    const lineNumber = index + 1;

    // Check for inline style spacing properties
    for (const prop of spacingProperties) {
      const propRegex = new RegExp(`${prop}\\s*:\\s*([0-9]+)`, 'g');
      let match;
      while ((match = propRegex.exec(line)) !== null) {
        const value = match[1];
        const column = match.index + 1;

        // Skip if it's in an allowed context
        let isAllowed = false;
        for (const allowedPattern of allowedPatterns) {
          if (allowedPattern.test(line)) {
            isAllowed = true;
            break;
          }
        }

        if (!isAllowed && parseInt(value) > 0) {
          violations.push({
            file: filePath,
            line: lineNumber,
            column: column,
            code: 'G-SPACING-TOKENS',
            message: `Direct ${prop} value '${value}' detected. Use spacing tokens instead.`,
            property: prop,
            value: value,
          });
        }
      }
    }

    // Check for CSS class spacing patterns
    for (const pattern of spacingClassPatterns) {
      let match;
      while ((match = pattern.exec(line)) !== null) {
        const className = match[0];
        const column = match.index + 1;

        // Skip if it's in an allowed context or using design tokens
        let isAllowed = false;
        for (const allowedPattern of allowedPatterns) {
          if (allowedPattern.test(line)) {
            isAllowed = true;
            break;
          }
        }

        // Allow spacing tokens (like w-4, h-6, p-2, etc.)
        if (!isAllowed && !className.includes('space-') && !className.includes('w-1/') && !className.includes('h-1/')) {
          violations.push({
            file: filePath,
            line: lineNumber,
            column: column,
            code: 'G-SPACING-TOKENS',
            message: `Direct spacing class '${className}' detected. Use spacing tokens instead.`,
            property: 'className',
            value: className,
          });
        }
      }
    }
  }

  return violations;
}

function run(): void {
  console.log('📏 Checking Spacing Tokens usage...\n');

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
    console.log('✅ No spacing token violations found!');
    console.log('🎉 All components are using spacing tokens correctly.');
    return;
  }

  console.log(`❌ Found ${totalViolations.length} spacing token violation(s):\n`);

  // Group violations by file
  const violationsByFile: Record<string, Violation[]> = {};
  totalViolations.forEach(violation => {
    if (!violationsByFile[violation.file]) {
      violationsByFile[violation.file] = [];
    }
    violationsByFile[violation.file].push(violation);
  });

  Object.entries(violationsByFile).forEach(([file, fileViolations]) => {
    const relativePath = path.relative(process.cwd(), file);
    console.log(`📁 ${relativePath}:`);
    fileViolations.forEach(violation => {
      console.log(`   ${violation.line}:${violation.column} - ${violation.message}`);
    });
    console.log('');
  });

  console.log('💡 Fix suggestions:');
  console.log('   - Replace hardcoded values with spacing tokens from @bthwani/design-system');
  console.log('   - Use Spacing component for layout spacing');
  console.log('   - Use Spacer utilities for consistent gaps');
  console.log('   - Use LayoutSpacing presets for common spacing patterns');
  console.log('   - Import spacing from shared/ui/theme/spacing');

  // ✅ RE-ACTIVATED: الحارس الآن gate حقيقي يمنع violations
  process.exit(1);
}

// Run the guard
if (require.main === module) {
  run();
}
