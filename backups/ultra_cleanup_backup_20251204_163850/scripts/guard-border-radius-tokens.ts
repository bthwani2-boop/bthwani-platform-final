#!/usr/bin/env tsx
/**
 * Guard: G-BORDER-RADIUS-TOKENS
 *
 * Ensures that borderRadius properties are not used directly in UI components.
 * Instead, components should use borderRadius tokens from the design system.
 *
 * This guard scans .tsx files in apps/ and shared/ directories and reports
 * any direct usage of borderRadius properties.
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

  // Border radius properties that should use design tokens
  const borderRadiusProperties = [
    'borderRadius',
    'borderTopLeftRadius',
    'borderTopRightRadius',
    'borderBottomLeftRadius',
    'borderBottomRightRadius',
    'borderTopStartRadius',
    'borderTopEndRadius',
    'borderBottomStartRadius',
    'borderBottomEndRadius',
  ];

  // CSS class patterns for border radius
  const borderRadiusClassPatterns = [
    /rounded(-\w+)?/g, // rounded, rounded-sm, rounded-md, etc.
  ];

  // Allowed contexts (design system components and tokens)
  const allowedPatterns = [
    /borderRadius\./g, // borderRadius.base, borderRadius.lg
    /designBorderRadius/g, // designBorderRadius.borderRadius
    /@bthwani\/design-system/g, // design system imports
    /shared\/src\/ui\/theme/g, // theme imports
    /BorderRadius/g, // BorderRadius component
    /RoundedView/g, // RoundedView components
    /rounded-none/g, // Tailwind rounded-none (explicit square corners)
    /rounded-full/g, // Tailwind rounded-full (explicit full rounding)
  ];

  for (let index = 0; index < lines.length; index++) {
    const line = lines[index];
    const lineNumber = index + 1;

    // Check for inline style border radius properties
    for (const prop of borderRadiusProperties) {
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
            code: 'G-BORDER-RADIUS-TOKENS',
            message: `Direct ${prop} value '${value}' detected. Use borderRadius tokens instead.`,
            property: prop,
            value: value,
          });
        }
      }
    }

    // Check for CSS class border radius patterns
    for (const pattern of borderRadiusClassPatterns) {
      let match;
      while ((match = pattern.exec(line)) !== null) {
        const className = match[0];
        const column = match.index + 1;

        // Skip if it's in an allowed context or explicit Tailwind classes
        let isAllowed = false;
        for (const allowedPattern of allowedPatterns) {
          if (allowedPattern.test(line) || allowedPattern.test(className)) {
            isAllowed = true;
            break;
          }
        }

        // Allow explicit Tailwind classes like rounded-none and rounded-full
        if (!isAllowed && !className.includes('rounded-none') && !className.includes('rounded-full')) {
          violations.push({
            file: filePath,
            line: lineNumber,
            column: column,
            code: 'G-BORDER-RADIUS-TOKENS',
            message: `Direct border radius class '${className}' detected. Use borderRadius tokens instead.`,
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
  console.log('🔘 Checking Border Radius Tokens usage...\n');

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
    console.log('✅ No border radius token violations found!');
    console.log('🎉 All components are using borderRadius tokens correctly.');
    return;
  }

  console.log(`❌ Found ${totalViolations.length} border radius token violation(s):\n`);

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
  console.log('   - Replace hardcoded values with borderRadius tokens from @bthwani/design-system');
  console.log('   - Use BorderRadius component for consistent border radius');
  console.log('   - Use RoundedView utilities for common rounded shapes');
  console.log('   - Import borderRadius from shared/ui/theme/border-radius');

  process.exit(1);
}

// Run the guard
if (require.main === module) {
  run();
}
