حراس حكام (Meta Guards)
تاريخ الإنشاء: 2025-01-XX
الحالة: حراس خاصة لإدارة الحراس الأخرى
النطاق: جميع الحراس في المنصة

📋 نظرة عامة
حراس حكام هي حراس خاصة تدير الحراس الأخرى. تقوم بـ:


مراقبة صحة الحراس - كشف الحراس المعطلة أو البطيئة


كشف التكرار - كشف الحراس المكررة أو المتداخلة


التحقق من التغطية - التأكد من تغطية 100% لجميع الحراس المطلوبة


التحقق من السجل - التأكد من تسجيل جميع الحراس في GUARDS_INVENTORY.csv


التحقق من التزامن - التأكد من تطابق GUARDS_INVENTORY.csv مع GUARDS_REGISTRY.json



🎯 الحراس المتوفرة
1. G-GUARDS-COVERAGE
الدور: التأكد من تغطية 100% لجميع الحراس المطلوبة
الهدف: ضمان عدم وجود حراس مفقودة أو غير معرَّفة في السجلات
الملف: guards/META_GUARDS/guard-guards-coverage.ts
الفحوصات الأساسية:


مقارنة GUARDS_INVENTORY.csv مع GUARDS_REGISTRY.json


التحقق من وجود جميع الحراس الحرجة (Critical Guards)


التحقق من تغطية جميع الفئات (Finance, Security, Dashboards, ...)


منطق الحماية من القيم غير المعروفة (防 undefined):
في هذا الحارس تم إضافة طبقة حماية تمنع أخطاء الـ TypeScript من نوع
Object is possibly 'undefined' عبر:


عند البحث عن حارس في GUARDS_REGISTRY:
const guard = guardsRegistry.find((g) => g.id === guardId);

if (!guard) {
  issues.push({
    severity: 'warning',
    code: 'GUARD_MISSING_IN_REGISTRY',
    message: `Guard "${guardId}" موجود في الحالة لكن غير موجود في GUARDS_REGISTRY.`,
  });
  continue; // تخطي هذا الـ guard والانتقال للي بعده
}



عند قراءة حالة الحارس أو تغطيته من الخرائط:
const status = statusMap[guard.id]?.status ?? 'UNKNOWN';
const coverage = coverageMap[guard.id] ?? 'UNKNOWN';



إذا لم توجد قيمة في statusMap أو coverageMap يتم التعامل معها كـ UNKNOWN بدل كسر التنفيذ.




أكواد النتائج (Issues Codes):


GUARD_MISSING_IN_REGISTRY


النوع: warning


المعنى: الحارس موجود في الحالة/النتائج لكن غير مسجَّل في GUARDS_REGISTRY.json.




GUARD_COVERAGE_FAIL


النوع: error


المعنى: حارس مسجَّل في الريجستري لكن حالته أو تغطيته لا تحقق الحد الأدنى المطلوب (مثلاً status=FAIL أو coverage أقل من العتبة).





2. G-GUARDS-DUPLICATION
الدور: كشف الحراس المكررة أو المتداخلة
الهدف: تقليل عدد الحراس مع الحفاظ على التغطية
الملف: guards/META_GUARDS/guard-guards-duplication.ts
الفحوصات:


كشف الحراس التي تفحص نفس الشيء (نفس النطاق ونفس نوع الشرط)


كشف الحراس المتداخلة (Guard يغطي تمامًا Guard آخر)


اقتراح دمج الحراس المكررة ضمن حارس واحد أوسع



3. G-GUARDS-HEALTH
الدور: مراقبة صحة الحراس وأدائها
الهدف: كشف الحراس المعطلة أو البطيئة
الملف: guards/META_GUARDS/guard-guards-health.ts
الفحوصات:


قياس وقت تنفيذ كل حارس (Execution Time)


كشف الحراس التي تفشل باستمرار (High Failure Rate)


كشف الحراس التي لا تنتج أي نتائج (No Output / Silent Guards)



4. G-GUARDS-INVENTORY
الدور: التأكد من تسجيل جميع الحراس في GUARDS_INVENTORY.csv
الهدف: ضمان السجل الكامل لكل الحراس الفعّالة
الملف: guards/META_GUARDS/guard-guards-inventory.ts
الفحوصات:


التحقق من وجود جميع الحراس التنفيذية في GUARDS_INVENTORY.csv


التحقق من صحة البيانات (id, scope, owner, service, surface, ...)


التحقق من الحقول المطلوبة وعدم وجود فراغات حرجة



5. G-GUARDS-REGISTRY
الدور: التأكد من تطابق GUARDS_INVENTORY.csv مع GUARDS_REGISTRY.json
الهدف: ضمان التزامن بين السجلات التشغيلية والريجستري الرسمي
الملف: guards/META_GUARDS/guard-guards-registry.ts
الفحوصات:


مقارنة GUARDS_INVENTORY.csv مع GUARDS_REGISTRY.json على مستوى:


guard_id


service_id


surface_id


status / severity




كشف التناقضات (موجود هنا ومفقود هناك، أو اختلاف في الحقول الرئيسية)


اقتراح التصحيحات (إضافة، تحديث، أو تعطيل حارس في أحد السجلين)



🚀 الاستخدام
تشغيل حراس حكام من سطر الأوامر
# تشغيل جميع حراس حكام (مع TypeScript عبر ts-node/tsx)
pnpm ts-node guards/META_GUARDS/run_meta_guards.ts
# أو
pnpm tsx guards/META_GUARDS/run_meta_guards.ts

حفظ تقرير إلى ملف (مثال PowerShell)
pnpm ts-node guards/META_GUARDS/run_meta_guards.ts `
  | Tee-Object -FilePath reports\guards\GUARDS_STATUS_2025-11-19.txt

تشغيل حارس محدد (مثال: G-GUARDS-COVERAGE)
pnpm ts-node guards/META_GUARDS/guard-guards-coverage.ts
# أو
pnpm tsx guards/META_GUARDS/guard-guards-coverage.ts


🔄 التكامل مع run_all_guards
// scripts/guards/run_all_guards.ts
import { runMetaGuards } from '../../guards/META_GUARDS/run_meta_guards';

async function main() {
  // 1) تشغيل حراس الخدمات/الأسطح العادية
  // ...

  // 2) تشغيل حراس حكام في النهاية للتحقق من الصورة الكاملة
  const metaResults = await runMetaGuards();

  // يمكن هنا:
  // - طباعة ملخص
  // - فشل الـ CI لو هناك error من نوع GUARD_COVERAGE_FAIL
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});


📊 التقارير
التقارير تُحفظ في مجلد مثل: guards/REPORTS/ أو reports/guards/ (حسب ما هو معتمد في المستودع)، وأمثلة على الملفات:


guards-health-report.json — تقرير صحة الحراس


guards-coverage-report.json — تقرير التغطية (يتضمّن أكواد مثل GUARD_MISSING_IN_REGISTRY, GUARD_COVERAGE_FAIL)


guards-duplication-report.json — تقرير التكرار والتداخل


يمكن ربط هذه التقارير بلوحات مراقبة (Dashboards) أو بتقارير CI.

🔗 المراجع


docs/guards/GUARDS_GUIDE.md — الدليل الإرشادي الشامل للحراس


guards/GUARDS_INVENTORY.csv — سجل الحراس التشغيلي


registry/GUARDS_REGISTRY.json — سجل الحراس في Registry (SSoT)


scripts/guards/run_all_guards.ts — نقطة الدخول لتشغيل جميع الحراس ضمن CI/Local



آخر تحديث: 2025-11-19
المسؤول: فريق الحوكمة والأمان (Meta Guards Owners)
