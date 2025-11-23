#!/usr/bin/env tsx
/**
 * Typography Tokens Guard
 *
 * يتحقق من استخدام typography tokens في المكونات
 * بدلاً من fontSize و fontWeight مباشرة
 */

import * as fs from 'fs';
import * as path from 'path';
import { glob } from 'glob';

const ALLOWED_FONT_SIZES = [12, 14, 16, 18, 20, 24, 30, 36, 48];
const ALLOWED_FONT_WEIGHTS = [300, 400, 500, 600, 700];

interface Violation {
  file: string;
  line: number;
  type: 'fontSize' | 'fontWeight' | 'fontFamily';
  value: string | number;
  suggestion: string;
}

async function scanFiles(): Promise<Violation[]> {
  const violations: Violation[] = [];
  const files = await glob('apps/**/*.{ts,tsx}');

  for (const file of files) {
    if (file.includes('node_modules') || file.includes('__generated__')) {
      continue;
    }

    const content = fs.readFileSync(file, 'utf-8');
    const lines = content.split('\n');

    lines.forEach((line, index) => {
      const lineNumber = index + 1;

      // Check for direct fontSize usage
      const fontSizeMatch = line.match(/fontSize:\s*(\d+)/);
      if (fontSizeMatch) {
        const fontSize = parseInt(fontSizeMatch[1]);
        if (!ALLOWED_FONT_SIZES.includes(fontSize)) {
          violations.push({
            file,
            line: lineNumber,
            type: 'fontSize',
            value: fontSize,
            suggestion: `Use typography.textVariants instead of fontSize: ${fontSize}px`
          });
        }
      }

      // Check for direct fontWeight usage
      const fontWeightMatch = line.match(/fontWeight:\s*['"]?(\d+)['"]?/);
      if (fontWeightMatch) {
        const fontWeight = parseInt(fontWeightMatch[1]);
        if (!ALLOWED_FONT_WEIGHTS.includes(fontWeight)) {
          violations.push({
            file,
            line: lineNumber,
            type: 'fontWeight',
            value: fontWeight,
            suggestion: `Use typography.fontWeights instead of fontWeight: ${fontWeight}`
          });
        }
      }

      // Check for direct fontFamily usage (Arabic/English fonts)
      const fontFamilyMatch = line.match(/fontFamily:\s*['"]([^'"]*Cairo[^'"]*|Inter[^'"]*)['"]/);
      if (fontFamilyMatch) {
        violations.push({
          file,
          line: lineNumber,
          type: 'fontFamily',
          value: fontFamilyMatch[1],
          suggestion: `Use typography.fontFamilies.arabic or typography.fontFamilies.english`
        });
      }
    });
  }

  return violations;
}

function printViolations(violations: Violation[]): void {
  if (violations.length === 0) {
    console.log('✅ تم اجتياز حارس Typography - لا توجد انتهاكات');
    return;
  }

  console.log('🚨 انتهاكات حارس Typography Tokens:');
  console.log(`📊 إجمالي المشاكل: ${violations.length}`);
  console.log('');

  violations.forEach((violation, index) => {
    console.log(`${index + 1}. ${violation.type}: ${violation.value}`);
    console.log(`   📁 ${violation.file}:${violation.line}`);
    console.log(`   💡 ${violation.suggestion}`);
    console.log('');
  });
}

async function main(): Promise<void> {
  console.log('🔍 تشغيل G-TYPOGRAPHY-TOKENS - فحص استخدام typography tokens...\n');

  try {
    const violations = await scanFiles();
    printViolations(violations);

    if (violations.length > 0) {
      console.log('❌ فشل الحارس - يجب إصلاح استخدام typography tokens');
      process.exit(1);
    }

    console.log('🎯 انتهى فحص G-TYPOGRAPHY-TOKENS');

  } catch (error) {
    console.error('❌ خطأ في تشغيل الحارس:', error);
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}
