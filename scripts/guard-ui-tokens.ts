#!/usr/bin/env tsx
/**
 * G-BAR-UI-TOKENS Guard
 *
 * يتحقق من عدم استخدام الألوان المباشرة (#hex) في ملفات الواجهات
 * يضمن استخدام نظام التصميم فقط
 */

import * as fs from 'fs';
import * as path from 'path';
import { glob } from 'glob';

interface GuardIssue {
  guard_id: string;
  severity: 'error_auto_fixable' | 'error_manual_fix' | 'warning';
  file: string;
  line?: number;
  problem: string;
  explanation_ar: string;
  fix_hint_ar: string;
  fix_recipe?: any;
}

interface GuardResult {
  guard_id: string;
  summary: {
    total: number;
    errors: number;
    warnings: number;
    auto_fixable: number;
  };
  issues: GuardIssue[];
  passed: boolean;
}

// قائمة بالألوان المسموحة مباشرة (استثناءات محدودة)
const ALLOWED_DIRECT_COLORS = [
  '#ffffff', '#fff', // أبيض
  '#000000', '#000', // أسود
  'transparent', // شفاف
];

// نمط للعثور على الألوان المباشرة
const HEX_COLOR_PATTERN = /#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})\b/g;

// مسارات الملفات التي يجب فحصها
const TARGET_PATHS = [
  'apps/*/src/**/*.{ts,tsx,js,jsx}',
  'web/*/src/**/*.{ts,tsx,js,jsx}',
  'libs/shared/src/**/*.{ts,tsx,js,jsx}',
];

async function scanFileForDirectColors(filePath: string): Promise<GuardIssue[]> {
  const issues: GuardIssue[] = [];

  try {
    const content = fs.readFileSync(filePath, 'utf-8');
    const lines = content.split('\n');

    lines.forEach((line, lineIndex) => {
      const matches = line.match(HEX_COLOR_PATTERN);
      if (matches) {
        matches.forEach(match => {
          const normalizedColor = match.toLowerCase();
          if (!ALLOWED_DIRECT_COLORS.includes(normalizedColor)) {
            issues.push({
              guard_id: 'G-BAR-UI-TOKENS',
              severity: 'error_manual_fix',
              file: filePath,
              line: lineIndex + 1,
              problem: `Direct hex color usage: ${match}`,
              explanation_ar: `تم العثور على لون مباشر (${match}) في الملف. يجب استخدام نظام التصميم tokens بدلاً من الألوان المباشرة.`,
              fix_hint_ar: `استبدل ${match} بـ token من نظام التصميم (مثل: tokens.colors.primary.main)`,
            });
          }
        });
      }
    });
  } catch (error) {
    console.error(`Error reading file ${filePath}:`, error);
  }

  return issues;
}

async function runGuard(): Promise<GuardResult> {
  console.log('🔍 تشغيل G-BAR-UI-TOKENS - فحص استخدام الألوان المباشرة...\n');

  const allIssues: GuardIssue[] = [];
  const processedFiles = new Set<string>();

  for (const pattern of TARGET_PATHS) {
    try {
      const files = await glob(pattern, {
        ignore: [
          '**/node_modules/**',
          '**/dist/**',
          '**/*.spec.{ts,tsx,js,jsx}',
          '**/*.test.{ts,tsx,js,jsx}',
          '**/*.stories.{ts,tsx,js,jsx}',
          '**/coverage/**',
        ],
      });

      for (const file of files) {
        if (processedFiles.has(file)) continue;
        processedFiles.add(file);

        const issues = await scanFileForDirectColors(file);
        allIssues.push(...issues);
      }
    } catch (error) {
      console.error(`Error scanning pattern ${pattern}:`, error);
    }
  }

  const summary = {
    total: allIssues.length,
    errors: allIssues.filter(i => i.severity.startsWith('error')).length,
    warnings: allIssues.filter(i => i.severity === 'warning').length,
    auto_fixable: allIssues.filter(i => i.severity === 'error_auto_fixable').length,
  };

  const result: GuardResult = {
    guard_id: 'G-BAR-UI-TOKENS',
    summary,
    issues: allIssues,
    passed: summary.errors === 0,
  };

  // طباعة النتائج
  console.log(`📊 ملخص الفحص:`);
  console.log(`   الملفات المفحوصة: ${processedFiles.size}`);
  console.log(`   إجمالي المشاكل: ${summary.total}`);
  console.log(`   الأخطاء: ${summary.errors}`);
  console.log(`   التحذيرات: ${summary.warnings}`);
  console.log(`   قابل للإصلاح التلقائي: ${summary.auto_fixable}\n`);

  if (allIssues.length > 0) {
    console.log('🚨 المشاكل المكتشفة:\n');
    allIssues.forEach((issue, index) => {
      console.log(`${index + 1}. ${issue.problem}`);
      console.log(`   الملف: ${issue.file}${issue.line ? `:${issue.line}` : ''}`);
      console.log(`   الشرح: ${issue.explanation_ar}`);
      console.log(`   الحل: ${issue.fix_hint_ar}\n`);
    });
  }

  if (result.passed) {
    console.log('✅ تم اجتياز الحارس - لا توجد ألوان مباشرة غير مسموحة');
  } else {
    console.log('❌ فشل الحارس - يجب إصلاح استخدام الألوان المباشرة');
    process.exit(1);
  }

  return result;
}

// تشغيل الحارس
if (require.main === module) {
  runGuard()
    .then(() => {
      console.log('\n🎯 انتهى فحص G-BAR-UI-TOKENS');
    })
    .catch((error) => {
      console.error('خطأ في تشغيل الحارس:', error);
      process.exit(1);
    });
}

export { runGuard };
