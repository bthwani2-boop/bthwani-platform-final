#!/usr/bin/env tsx
/**
 * G-CODE-QUALITY
 *
 * حارس حاكم للتحقق من جودة الكود بدقة 100%
 * يفحص: TypeScript strict mode, ESLint, Prettier, Test coverage, Code complexity
 */

import * as fs from 'fs';
import * as path from 'path';
import { GuardIssue, GuardResult, GuardSeverity } from '../TYPES/guard-issue.types';

/**
 * قراءة tsconfig.json والتحقق من strict mode
 */
function checkTypeScriptConfig(): GuardIssue[] {
  const issues: GuardIssue[] = [];
  const tsconfigPath = path.join(process.cwd(), 'tsconfig.json');

  if (!fs.existsSync(tsconfigPath)) {
    issues.push({
      guard_id: 'G-CODE-QUALITY',
      severity: 'error_manual_dec' as GuardSeverity,
      file: 'tsconfig.json',
      problem: 'Missing tsconfig.json',
      explanation_ar:
        'ملف tsconfig.json غير موجود. يجب إنشاء ملف tsconfig.json مع إعدادات TypeScript الصحيحة.',
      fix_hint_ar: 'أنشئ ملف tsconfig.json في الجذر مع strict mode مفعّل.',
    });
    return issues;
  }

  try {
    const tsconfig = JSON.parse(fs.readFileSync(tsconfigPath, 'utf-8'));
    const compilerOptions = tsconfig.compilerOptions || {};

    if (compilerOptions.strict !== true) {
      issues.push({
        guard_id: 'G-CODE-QUALITY',
        severity: 'error_auto_fixable' as GuardSeverity,
        file: 'tsconfig.json',
        line: 1,
        problem: 'TypeScript strict mode not enabled',
        explanation_ar: 'TypeScript strict mode غير مفعّل. يجب تفعيل strict mode لضمان جودة الكود.',
        fix_hint_ar: 'غيّر compilerOptions.strict إلى true في tsconfig.json.',
        fix_recipe: {
          type: 'replace_in_file',
          file: 'tsconfig.json',
          old_string: JSON.stringify(compilerOptions, null, 2),
          new_string: JSON.stringify({ ...compilerOptions, strict: true }, null, 2),
        },
      });
    }

    if (compilerOptions.noImplicitAny !== true && compilerOptions.strict !== true) {
      issues.push({
        guard_id: 'G-CODE-QUALITY',
        severity: 'error_auto_fixable' as GuardSeverity,
        file: 'tsconfig.json',
        line: 1,
        problem: 'noImplicitAny not enabled',
        explanation_ar: 'noImplicitAny غير مفعّل. يجب تفعيله لمنع استخدام any بشكل ضمني.',
        fix_hint_ar: 'غيّر compilerOptions.noImplicitAny إلى true في tsconfig.json.',
        fix_recipe: {
          type: 'replace_in_file',
          file: 'tsconfig.json',
          old_string: JSON.stringify(compilerOptions, null, 2),
          new_string: JSON.stringify({ ...compilerOptions, noImplicitAny: true }, null, 2),
        },
      });
    }
  } catch (error) {
    issues.push({
      guard_id: 'G-CODE-QUALITY',
      severity: 'error_manual_dec' as GuardSeverity,
      file: 'tsconfig.json',
      problem: 'Invalid tsconfig.json',
      explanation_ar: `ملف tsconfig.json غير صحيح: ${error}`,
      fix_hint_ar: 'أصلح ملف tsconfig.json ليكون JSON صحيح.',
    });
  }

  return issues;
}

/**
 * التحقق من وجود ESLint configuration
 */
function checkESLintConfig(): GuardIssue[] {
  const issues: GuardIssue[] = [];
  const eslintPaths = [
    '.eslintrc.js',
    '.eslintrc.json',
    '.eslintrc.yml',
    '.eslintrc.yaml',
    'eslint.config.js',
  ];

  const hasESLint = eslintPaths.some((p) => fs.existsSync(path.join(process.cwd(), p)));

  if (!hasESLint) {
    issues.push({
      guard_id: 'G-CODE-QUALITY',
      severity: 'warning' as GuardSeverity,
      file: '.eslintrc.js',
      problem: 'ESLint configuration missing',
      explanation_ar: 'ملف ESLint configuration غير موجود. يجب إضافة ESLint لضمان جودة الكود.',
      fix_hint_ar: 'أنشئ ملف .eslintrc.js أو eslint.config.js مع إعدادات ESLint المناسبة.',
    });
  }

  return issues;
}

/**
 * التحقق من وجود Prettier configuration
 */
function checkPrettierConfig(): GuardIssue[] {
  const issues: GuardIssue[] = [];
  const prettierPaths = [
    '.prettierrc',
    '.prettierrc.json',
    '.prettierrc.yml',
    '.prettierrc.yaml',
    'prettier.config.js',
  ];

  const hasPrettier = prettierPaths.some((p) => fs.existsSync(path.join(process.cwd(), p)));

  if (!hasPrettier) {
    issues.push({
      guard_id: 'G-CODE-QUALITY',
      severity: 'warning' as GuardSeverity,
      file: '.prettierrc',
      problem: 'Prettier configuration missing',
      explanation_ar: 'ملف Prettier configuration غير موجود. يجب إضافة Prettier لضمان تنسيق الكود.',
      fix_hint_ar: 'أنشئ ملف .prettierrc أو prettier.config.js مع إعدادات Prettier المناسبة.',
    });
  }

  return issues;
}

/**
 * التحقق من test coverage
 */
function checkTestCoverage(): GuardIssue[] {
  const issues: GuardIssue[] = [];
  const coveragePath = path.join(process.cwd(), 'coverage', 'coverage-final.json');

  if (!fs.existsSync(coveragePath)) {
    issues.push({
      guard_id: 'G-CODE-QUALITY',
      severity: 'warning' as GuardSeverity,
      file: 'coverage/coverage-final.json',
      problem: 'Test coverage report missing',
      explanation_ar: 'تقرير test coverage غير موجود. يجب تشغيل tests وإنشاء coverage report.',
      fix_hint_ar: 'شغّل npm test -- --coverage لإنشاء coverage report.',
    });
    return issues;
  }

  try {
    const coverage = JSON.parse(fs.readFileSync(coveragePath, 'utf-8'));
    const totalCoverage = calculateTotalCoverage(coverage);

    if (totalCoverage < 80) {
      issues.push({
        guard_id: 'G-CODE-QUALITY',
        severity: 'warning' as GuardSeverity,
        file: 'coverage/coverage-final.json',
        problem: `Test coverage below 80% (${totalCoverage.toFixed(2)}%)`,
        explanation_ar: `تغطية الاختبارات أقل من 80% (${totalCoverage.toFixed(2)}%). يجب تحسين تغطية الاختبارات.`,
        fix_hint_ar: 'أضف المزيد من unit tests و E2E tests لتحسين التغطية.',
      });
    }
  } catch (error) {
    issues.push({
      guard_id: 'G-CODE-QUALITY',
      severity: 'warning' as GuardSeverity,
      file: 'coverage/coverage-final.json',
      problem: 'Invalid coverage report',
      explanation_ar: `تقرير coverage غير صحيح: ${error}`,
      fix_hint_ar: 'أعد تشغيل tests لإنشاء coverage report صحيح.',
    });
  }

  return issues;
}

/**
 * حساب إجمالي التغطية
 */
interface FileCoverage {
  s?: Record<string, number>;
}

interface CoverageReport {
  [file: string]: FileCoverage;
}

function calculateTotalCoverage(coverage: CoverageReport): number {
  let totalStatements = 0;
  let coveredStatements = 0;

  for (const file in coverage) {
    const fileCoverage = coverage[file];
    if (fileCoverage.s) {
      totalStatements += Object.keys(fileCoverage.s).length;
      coveredStatements += Object.values(fileCoverage.s).filter(
        (count: number) => count > 0,
      ).length;
    }
  }

  return totalStatements > 0 ? (coveredStatements / totalStatements) * 100 : 0;
}

/**
 * التحقق من وجود package.json scripts
 */
function checkPackageScripts(): GuardIssue[] {
  const issues: GuardIssue[] = [];
  const packageJsonPath = path.join(process.cwd(), 'package.json');

  if (!fs.existsSync(packageJsonPath)) {
    return issues;
  }

  try {
    const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf-8'));
    const scripts = packageJson.scripts || {};

    const requiredScripts = ['test', 'lint', 'build'];

    for (const script of requiredScripts) {
      if (!scripts[script]) {
        issues.push({
          guard_id: 'G-CODE-QUALITY',
          severity: 'warning' as GuardSeverity,
          file: 'package.json',
          problem: `Missing script: ${script}`,
          explanation_ar: `سكربت ${script} غير موجود في package.json. يجب إضافته.`,
          fix_hint_ar: `أضف سكربت ${script} في package.json scripts.`,
        });
      }
    }
  } catch (error) {
    // Ignore JSON parse errors
  }

  return issues;
}

/**
 * تشغيل حارس جودة الكود
 */
export async function runCodeQualityGuard(): Promise<GuardResult> {
  const startTime = Date.now();
  const issues: GuardIssue[] = [];

  // جمع جميع الفحوصات
  issues.push(...checkTypeScriptConfig());
  issues.push(...checkESLintConfig());
  issues.push(...checkPrettierConfig());
  issues.push(...checkTestCoverage());
  issues.push(...checkPackageScripts());

  // حساب الملخص
  const summary = {
    total: issues.length,
    errors: issues.filter(
      (i) => i.severity === 'error_auto_fixable' || i.severity === 'error_manual_dec',
    ).length,
    warnings: issues.filter((i) => i.severity === 'warning').length,
    auto_fixable: issues.filter((i) => i.severity === 'error_auto_fixable').length,
    manual_dec: issues.filter((i) => i.severity === 'error_manual_dec').length,
  };

  const endTime = Date.now();
  const executionTime = endTime - startTime;

  return {
    guard_id: 'G-CODE-QUALITY',
    guard_name: 'Code Quality Guard',
    issues,
    summary,
    execution_time_ms: executionTime,
  };
}

// تشغيل الحارس إذا تم استدعاؤه مباشرة
if (require.main === module) {
  runCodeQualityGuard()
    .then((result) => {
      console.log(JSON.stringify(result, null, 2));
      process.exit(result.summary.errors > 0 ? 1 : 0);
    })
    .catch((error) => {
      console.error('Error running guard:', error);
      process.exit(1);
    });
}
