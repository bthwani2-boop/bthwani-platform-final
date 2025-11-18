#!/usr/bin/env tsx
/**
 * تشغيل جميع الحراس
 * 
 * هذا السكربت يشغّل جميع الحراس ويعيد تقرير شامل
 */

import * as fs from 'fs';
import * as path from 'path';
import { AllGuardsResult, GuardResult } from '../../guards/TYPES/guard-issue.types';
import { runMetaGuards } from '../../guards/META_GUARDS/run_meta_guards';

// استيراد الحراس
// TODO: استيراد جميع الحراس من scripts/guards/

async function runAllGuards(): Promise<AllGuardsResult> {
  const startTime = Date.now();
  const results: GuardResult[] = [];

  console.log('🔍 تشغيل جميع الحراس...\n');

  // TODO: تشغيل جميع الحراس العادية
  // const guards = [
  //   guardIdempotency,
  //   guardRbac,
  //   guardOpenApi,
  //   guardPrivacyExport,
  //   // ... إلخ
  // ];

  // for (const guard of guards) {
  //   const result = await guard.run();
  //   results.push(result);
  // }

  // تشغيل حراس حكام في النهاية
  console.log('🔍 تشغيل حراس حكام...\n');
  const metaResults = await runMetaGuards();
  results.push(...metaResults);

  const endTime = Date.now();
  const executionTime = endTime - startTime;

  // حساب الملخص
  const summary = {
    total_issues: results.reduce((sum, r) => sum + r.summary.total, 0),
    total_errors: results.reduce((sum, r) => sum + r.summary.errors, 0),
    total_warnings: results.reduce((sum, r) => sum + r.summary.warnings, 0),
    total_auto_fixable: results.reduce((sum, r) => sum + r.summary.auto_fixable, 0),
    total_manual_dec: results.reduce((sum, r) => sum + r.summary.manual_dec, 0),
  };

  const allGuardsResult: AllGuardsResult = {
    timestamp: new Date().toISOString(),
    total_guards: results.length,
    total_issues: summary.total_issues,
    results,
    summary,
  };

  return allGuardsResult;
}

// تشغيل الحراس
async function main() {
  console.log('🔍 تشغيل جميع الحراس...\n');

  try {
    const result = await runAllGuards();

    // طباعة الملخص
    console.log('📊 الملخص:');
    console.log(`  - إجمالي الحراس: ${result.total_guards}`);
    console.log(`  - إجمالي المشاكل: ${result.summary.total_issues}`);
    console.log(`  - الأخطاء: ${result.summary.total_errors}`);
    console.log(`  - التحذيرات: ${result.summary.total_warnings}`);
    console.log(`  - قابلة للإصلاح التلقائي: ${result.summary.total_auto_fixable}`);
    console.log(`  - تحتاج قرار يدوي: ${result.summary.total_manual_dec}`);

    // حفظ النتيجة
    const outputPath = path.join(process.cwd(), 'guards', 'REPORTS', 'all-guards-result.json');
    fs.mkdirSync(path.dirname(outputPath), { recursive: true });
    fs.writeFileSync(outputPath, JSON.stringify(result, null, 2), 'utf-8');

    console.log(`\n✅ تم حفظ النتيجة في: ${outputPath}`);

    // إرجاع كود الخروج
    if (result.summary.total_errors > 0) {
      process.exit(1);
    } else {
      process.exit(0);
    }
  } catch (error) {
    console.error('❌ خطأ في تشغيل الحراس:', error);
    process.exit(1);
  }
}

main();

