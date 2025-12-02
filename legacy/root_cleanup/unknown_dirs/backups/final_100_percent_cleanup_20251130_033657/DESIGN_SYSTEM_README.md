# 🎨 BThwani Design System

> **نظام التصميم الشامل لمنصة BThwani** - بناء تجربة مستخدم متسقة وعصرية

## 📋 نظرة عامة

نظام التصميم BThwani هو إطار عمل شامل يوحد التصميم والتطوير عبر جميع منصاتنا (Web, Mobile, Desktop). يضمن هذا النظام تجربة مستخدم متسقة وسهلة الصيانة مع أداء عالي.

## 🏗️ البنية الأساسية

### Design Tokens (الرموز الأساسية)

```typescript
// 🎨 الألوان - Colors
import { colors } from '@bthwani/design-system';

// 📝 الخطوط - Typography
import { typography } from '@bthwani/design-system';

// 📏 المسافات - Spacing
import { spacing } from '@bthwani/design-system';

// 🔘 الحواف الدائرية - Border Radius
import { borderRadius } from '@bthwani/design-system';

// 🌑 الظلال - Shadows
import { shadows } from '@bthwani/design-system';
```

### المكونات الأساسية - Core Components

```typescript
// النصوص
import { Text, BodyMd, HeadingLg } from '@bthwani/design-system';

// المسافات
import { Spacing, Spacer } from '@bthwani/design-system';

// الحواف الدائرية
import { BorderRadius, RoundedView } from '@bthwani/design-system';

// الظلال
import { Shadow, ShadowView } from '@bthwani/design-system';

// المكونات الأساسية
import { Button, Card, Input, Modal } from '@bthwani/design-system';
```

## 🎯 الألوان - Colors

### نظام الألوان الرئيسي

```typescript
colors.primary     // أزرق BThwani الرئيسي
colors.secondary   // برتقالي التأكيد
colors.accent      // ذهبي التميز
colors.semantic    // ألوان الحالات (success, error, warning)
colors.neutral     // ألوان محايدة للخلفيات والحدود
```

### استخدام الألوان

```typescript
// ✅ صحيح - استخدام design tokens
<Text style={{ color: colors.primary.main }}>نص أزرق</Text>

// ❌ خطأ - استخدام قيم مباشرة
<Text style={{ color: '#0066CC' }}>نص أزرق</Text>
```

## 📝 النصوص - Typography

### Variants الخطوط

```typescript
typography.textVariants.displayLg    // عناوين كبيرة (32px)
typography.textVariants.headingLg    // عناوين رئيسية (24px)
typography.textVariants.bodyMd       // نص عادي (14px)
typography.textVariants.caption      // نص صغير (12px)
typography.textVariants.micro        // نص دقيق (10px)
```

### استخدام النصوص

```typescript
// ✅ صحيح - استخدام Text component
<Text variant="bodyMd">نص عادي</Text>

// ✅ صحيح - استخدام variants مباشرة
<Text style={typography.textVariants.headingLg}>عنوان</Text>

// ❌ خطأ - fontSize مباشر
<Text style={{ fontSize: 14 }}>نص</Text>
```

## 📏 المسافات - Spacing

### قيم المسافات

```typescript
spacing[1]   // 4px
spacing[2]   // 8px
spacing[4]   // 16px
spacing[6]   // 24px
spacing[8]   // 32px
```

### استخدام المسافات

```typescript
// ✅ صحيح - استخدام spacing tokens
<View style={{ padding: spacing[4] }}>

// ✅ صحيح - استخدام Spacing component
<Spacing size={4} direction="vertical" />

// ❌ خطأ - قيم مباشرة
<View style={{ padding: 16 }}>
```

## 🔘 الحواف الدائرية - Border Radius

### قيم الحواف

```typescript
borderRadius.sm     // 2px
borderRadius.base   // 4px
borderRadius.lg     // 8px
borderRadius.full   // 9999px (دائري)
```

### استخدام الحواف

```typescript
// ✅ صحيح - استخدام borderRadius tokens
<View style={{ borderRadius: borderRadius.base }}>

// ✅ صحيح - استخدام BorderRadius component
<BorderRadius size="base">
  <Card>محتوى</Card>
</BorderRadius>

// ❌ خطأ - قيم مباشرة
<View style={{ borderRadius: 8 }}>
```

## 🌑 الظلال - Shadows

### مستويات الظلال

```typescript
shadows.sm      // ظل خفيف
shadows.base    // ظل قياسي
shadows.md      // ظل متوسط
shadows.lg      // ظل كبير
shadows.xl      // ظل كبير جداً
```

### استخدام الظلال

```typescript
// ✅ صحيح - استخدام shadow tokens
<View style={shadows.base}>

// ✅ صحيح - استخدام Shadow component
<Shadow size="base">
  <Card>بطاقة مع ظل</Card>
</Shadow>

// ❌ خطأ - خصائص ظل مباشرة
<View style={{
  shadowColor: '#000',
  shadowOpacity: 0.1,
  // ...
}}>
```

## 🛡️ الحراس - Guards

نظام الحراس يضمن الامتثال لقواعد نظام التصميم:

```bash
# فحص جميع الـ tokens
pnpm run guards:ui-tokens           # الألوان المباشرة
pnpm run guards:typography-tokens   # fontSize المباشر
pnpm run guards:spacing-tokens      # المسافات المباشرة
pnpm run guards:border-radius-tokens # الحواف المباشرة
pnpm run guards:shadow-tokens       # الظلال المباشرة

# فحص شامل
pnpm run guards:run                 # جميع الحراس
```

## 🔧 الأدوات المساعدة - Helper Scripts

### تطبيق الـ Tokens تلقائياً

```bash
# تطبيق جميع الـ tokens
.\scripts\apply-all-design-tokens.ps1

# تطبيق tokens محددة
.\scripts\apply-typography-tokens.ps1
.\scripts\apply-spacing-tokens.ps1
.\scripts\apply-border-radius-tokens.ps1
.\scripts\apply-shadow-tokens.ps1
```

### التحقق من النظام

```bash
# فحص شامل للنظام
.\scripts\verify-design-system.ps1

# تحديث Tailwind config
pnpm run generate:tailwind
```

## 🎨 أمثلة عملية

### مكون بطاقة متسق

```tsx
import React from 'react';
import { View } from 'react-native';
import {
  colors,
  spacing,
  borderRadius,
  shadows,
  Card,
  Text,
  Spacing
} from '@bthwani/design-system';

export const ProductCard: React.FC = () => {
  return (
    <Card style={shadows.base}>
      <Spacing size={4} direction="both">
        <Text variant="headingMd">اسم المنتج</Text>

        <Spacing size={2} direction="vertical" />

        <Text variant="bodyMd" style={{ color: colors.text.secondary }}>
          وصف المنتج هنا
        </Text>

        <Spacing size={4} direction="vertical" />

        <View style={{
          backgroundColor: colors.primary.main,
          borderRadius: borderRadius.base,
          padding: spacing[3]
        }}>
          <Text variant="button" style={{ color: colors.primary.onPrimary }}>
            اشترِ الآن
          </Text>
        </View>
      </Spacing>
    </Card>
  );
};
```

### نموذج تسجيل دخول

```tsx
import React from 'react';
import { View } from 'react-native';
import {
  colors,
  spacing,
  borderRadius,
  shadows,
  Input,
  Button,
  Text,
  Spacing,
  Shadow
} from '@bthwani/design-system';

export const LoginForm: React.FC = () => {
  return (
    <Shadow size="lg">
      <View style={{
        backgroundColor: colors.background.primary,
        borderRadius: borderRadius.lg,
        padding: spacing[6]
      }}>
        <Text variant="headingLg">تسجيل الدخول</Text>

        <Spacing size={6} direction="vertical" />

        <Input
          placeholder="البريد الإلكتروني"
          style={{
            borderRadius: borderRadius.base,
            borderColor: colors.neutral.border
          }}
        />

        <Spacing size={4} direction="vertical" />

        <Input
          placeholder="كلمة المرور"
          secureTextEntry
          style={{
            borderRadius: borderRadius.base,
            borderColor: colors.neutral.border
          }}
        />

        <Spacing size={6} direction="vertical" />

        <Button
          variant="primary"
          style={{
            borderRadius: borderRadius.base,
            paddingVertical: spacing[3]
          }}
        >
          <Text variant="button">دخول</Text>
        </Button>
      </View>
    </Shadow>
  );
};
```

## 📱 دعم المنصات

### React Native (Mobile)

- ✅ جميع الـ tokens متوفرة
- ✅ مكونات محسّنة للأداء
- ✅ دعم iOS/Android layout
- ✅ touch targets محسّنة

### Web (React + Tailwind)

- ✅ جميع الـ tokens متوفرة
- ✅ Tailwind classes تلقائية
- ✅ responsive design
- ✅ accessibility أولاً

### Desktop (Electron)

- ✅ نفس الـ API
- ✅ مكونات محسّنة للديسكتوب
- ✅ دعم shortcuts و navigation

## 🔄 عملية التطوير

### إضافة Token جديد

1. **تحديث THEME_TOKENS.json**
```json
{
  "colors": {
    "tertiary": {
      "main": "#8B5CF6",
      "soft": "#EDE9FE"
    }
  }
}
```

2. **تحديث ملف الـ theme**
```typescript
// shared/src/ui/theme/colors.ts
export const colors = {
  // ... existing colors
  tertiary: {
    main: '#8B5CF6',
    soft: '#EDE9FE'
  }
};
```

3. **تحديث Tailwind config**
```bash
pnpm run generate:tailwind
```

4. **إضافة إلى exports**
```typescript
// shared/src/ui/theme/index.ts
export { colors } from './colors';
```

### إضافة Component جديد

1. **إنشاء المكون**
```typescript
// shared/src/lib/components/NewComponent.tsx
export const NewComponent = () => { /* ... */ };
```

2. **إضافة للـ exports**
```typescript
// shared/src/lib/components/index.ts
export { NewComponent } from './NewComponent';
```

3. **إضافة للـ types**
```typescript
export type { NewComponentProps } from './NewComponent';
```

## 📊 المقاييس والأداء

### أهداف الأداء

- **Bundle Size**: < 50KB gzipped
- **Runtime Performance**: < 150ms render time
- **Accessibility**: WCAG AA compliant
- **Cross-platform**: 100% API consistency

### مراقبة الجودة

```bash
# مقاييس الأداء
pnpm run test:performance

# اختبارات الوصولية
pnpm run test:accessibility

# اختبارات التصميم البصري
pnpm run test:visual-regression
```

## 🤝 المساهمة

### إرشادات المساهمة

1. **استخدم الـ tokens دائماً** - لا قيم مباشرة
2. **أضف اختبارات** - لكل مكون و token
3. **تحقق من الحراس** - تأكد من عدم وجود violations
4. **حدث التوثيق** - أضف أمثلة للاستخدام

### Code Review Checklist

- [ ] استخدام design tokens فقط
- [ ] عدم وجود hardcoded values
- [ ] اختبارات شاملة
- [ ] توثيق محدث
- [ ] حراس passing
- [ ] accessibility compliant

## 📚 المراجع

- [Design Tokens](designsystem/THEME_TOKENS.json)
- [Color Migration Guide](designsystem/COLOR_MIGRATION.md)
- [Component Documentation](shared/src/lib/components/README.md)
- [Guards Documentation](scripts/README.md)

## 🎯 الخطوات التالية

1. **إكمال الـ Migration** - تطبيق tokens على جميع المكونات
2. **إضافة Storybook** - توثيق تفاعلي للمكونات
3. **Visual Regression Testing** - ضمان عدم تغيير التصميم
4. **Performance Optimization** - تحسين bundle size و runtime
5. **Design System Website** - موقع توثيق شامل

---

## 🚀 البدء السريع

```bash
# استنساخ المشروع
git clone https://github.com/bthwani/bthwani-platform.git
cd bthwani-platform

# تثبيت التبعيات
pnpm install

# فحص النظام
.\scripts\verify-design-system.ps1

# تشغيل التطبيق
pnpm run dev
```

**نظام التصميم BThwani - بناء تجارب مستخدم استثنائية! 🎨✨**
