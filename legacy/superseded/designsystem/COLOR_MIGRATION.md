# COLOR_MIGRATION (old hex → DSYS tokens)

## دليل ترحيل الألوان من القيم المباشرة إلى نظام التصميم

هذا الملف يحتوي على خريطة ترحيل الألوان المستخدمة في النظام القديم إلى tokens نظام التصميم الجديد.
كل hex color قديم له token واضح واحد لضمان الاتساق.

## Brand / Primary (الأزرق الهوية)

#0066CC → tokens.colors.primary.main (أزرق الهوية الجديد)
#E6F2FF → tokens.colors.primary.surface (خلفية ناعمة مرتبطة بالـ primary)

## Secondary / Accent (البرتقالي)

#FF500D → tokens.colors.secondary.main (البرتقالي البراند)
#FFA500 → tokens.colors.semantic.warning (برتقالي تحذير)

## Neutrals (الرماديات والخلفيات)

#f5f5f5 → tokens.colors.neutral.background (خلفيات عامة)
#f9f9f9 → tokens.colors.neutral.backgroundAlt (خلفيات بديلة أفتح)
#f0f0f0 → tokens.colors.neutral.surface (سطح كارد خفيف)
#ddd → tokens.colors.neutral.border (لون حدود)
#999 → tokens.colors.neutral.muted (نص ثانوي)
#666 → tokens.colors.neutral.textSubtle (نص أغمق شوي من muted)

## Semantic States (حالات النظام)

### Success (نجاح)
#00AA00 → tokens.colors.semantic.success
#28a745 → tokens.colors.semantic.success
#E8F5E9 → tokens.colors.semantic.successSurface

### Error (خطأ)
#ff4444 → tokens.colors.semantic.error
#dc3545 → tokens.colors.semantic.error
#FFEBEE → tokens.colors.semantic.errorSurface

### Warning (تحذير)
#FFA500 → tokens.colors.semantic.warning

### Info (معلومات)
#E6F2FF → tokens.colors.semantic.infoSurface

## قواعد الترحيل

1. **الاتساق**: نفس الـ hex في كل الملفات يتحول لنفس الـ token
2. **السياق**: اختيار الـ token يعتمد على الاستخدام (primary للعناصر الرئيسية، semantic للحالات)
3. **الأولوية**: ابدأ بالألوان الأكثر استخداماً (#0066CC, #f5f5f5, #666)
4. **التحقق**: شغّل `pnpm run guards:ui-tokens` بعد كل دفعة

## خطوات التطبيق

1. أنشئ ملف `shared/ui/theme/colors.ts` لربط tokens
2. اعمل استبدال دفعة دفعة لكل لون
3. شغّل الحارس بعد كل دفعة للتأكد من التقدم
4. استمر حتى لا توجد استخدامات للألوان المباشرة
