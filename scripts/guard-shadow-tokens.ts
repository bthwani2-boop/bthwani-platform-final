#!/usr/bin/env tsx
/**
 * Guard: G-SHADOW-TOKENS
 *
 * Ensures that shadow properties are not used directly in UI components.
 * Instead, components should use shadow tokens from the design system.
 *
 * This guard scans .tsx files in apps/ and shared/ directories and reports
 * any direct usage of shadow properties.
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

  // Shadow properties that should use design tokens
  const shadowProperties = [
    'shadowColor',
    'shadowOffset',
    'shadowOpacity',
    'shadowRadius',
    'elevation',
  ];

  // CSS class patterns for shadows
  const shadowClassPatterns = [
    /shadow(-\w+)?/g, // shadow, shadow-sm, shadow-md, etc.
  ];

  // Box shadow CSS patterns
  const boxShadowPatterns = [
    /box-shadow\s*:/g, // box-shadow: ...
    /boxShadow\s*:/g,  // boxShadow: ...
  ];

  // Allowed contexts (design system components and tokens)
  const allowedPatterns = [
    /shadows\./g, // shadows.sm, shadows.base
    /designShadows/g, // designShadows.shadows
    /@bthwani\/design-system/g, // design system imports
    /shared\/src\/ui\/theme/g, // theme imports
    /Shadow/g, // Shadow component
    /ShadowView/g, // ShadowView components
    /shadow-none/g, // Tailwind shadow-none (explicit no shadow)
  ];

  for (let index = 0; index < lines.length; index++) {
    const line = lines[index];
    const lineNumber = index + 1;

    // Check for inline style shadow properties
    for (const prop of shadowProperties) {
      const propRegex = new RegExp(`${prop}\\s*:\\s*([^,}]*)`, 'g');
      let match;
      while ((match = propRegex.exec(line)) !== null) {
        const value = match[1].trim();
        const column = match.index + 1;

        // Skip if it's in an allowed context
        let isAllowed = false;
        for (const allowedPattern of allowedPatterns) {
          if (allowedPattern.test(line)) {
            isAllowed = true;
            break;
          }
        }

        if (!isAllowed && value && value !== 'undefined' && value !== 'null') {
          violations.push({
            file: filePath,
            line: lineNumber,
            column: column,
            code: 'G-SHADOW-TOKENS',
            message: `Direct ${prop} value '${value}' detected. Use shadow tokens instead.`,
            property: prop,
            value: value,
          });
        }
      }
    }

    // Check for CSS class shadow patterns
    for (const pattern of shadowClassPatterns) {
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

        // Allow explicit Tailwind classes
        if (!isAllowed && !className.includes('shadow-none')) {
          violations.push({
            file: filePath,
            line: lineNumber,
            column: column,
            code: 'G-SHADOW-TOKENS',
            message: `Direct shadow class '${className}' detected. Use shadow tokens instead.`,
            property: 'className',
            value: className,
          });
        }
      }
    }

    // Check for box-shadow CSS properties
    for (const pattern of boxShadowPatterns) {
      let match;
      while ((match = pattern.exec(line)) !== null) {
        const column = match.index + 1;

        // Skip if it's in an allowed context
        let isAllowed = false;
        for (const allowedPattern of allowedPatterns) {
          if (allowedPattern.test(line)) {
            isAllowed = true;
            break;
          }
        }

        if (!isAllowed) {
          violations.push({
            file: filePath,
            line: lineNumber,
            column: column,
            code: 'G-SHADOW-TOKENS',
            message: `Direct box-shadow CSS detected. Use shadow tokens instead.`,
            property: 'boxShadow',
            value: 'custom',
          });
        }
      }
    }
  }

  return violations;
}

function run(): void {
  console.log('🌑 Checking Shadow Tokens usage...\n');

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
    console.log('✅ No shadow token violations found!');
    console.log('🎉 All components are using shadow tokens correctly.');
    return;
  }

  console.log(`❌ Found ${totalViolations.length} shadow token violation(s):\n`);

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
  console.log('   - Replace hardcoded shadow values with shadow tokens from @bthwani/design-system');
  console.log('   - Use Shadow component for consistent shadow application');
  console.log('   - Use ShadowView utilities for common shadow patterns');
  console.log('   - Import shadows from shared/ui/theme/shadows');

  process.exit(1);
}

// Run the guard
if (require.main === module) {
  run();
}
