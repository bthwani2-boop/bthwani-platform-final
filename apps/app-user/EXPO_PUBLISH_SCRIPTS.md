# سكربتات نشر تطبيق Expo - App User

## 📋 المتطلبات الأساسية

قبل استخدام سكربتات النشر، تأكد من:

1. **تثبيت EAS CLI** (إذا لم يكن مثبتاً):
```bash
npm install -g eas-cli
# أو
pnpm add -g eas-cli
```

2. **تسجيل الدخول إلى Expo**:
```bash
eas login
```

3. **التحقق من إعدادات المشروع**:
- ملف `eas.json` موجود ومُكوّن بشكل صحيح
- ملف `app.json` يحتوي على `projectId` الخاص بـ EAS

## 🚀 سكربتات البناء (Build)

### Android

```bash
# بناء نسخة تطوير
pnpm run build:android:dev

# بناء نسخة معاينة
pnpm run build:android:preview

# بناء نسخة إنتاج
pnpm run build:android:prod
```

### iOS

```bash
# بناء نسخة تطوير
pnpm run build:ios:dev

# بناء نسخة معاينة
pnpm run build:ios:preview

# بناء نسخة إنتاج
pnpm run build:ios:prod
```

### كلا المنصتين

```bash
# بناء نسخة تطوير لكلا المنصتين
pnpm run build:all:dev

# بناء نسخة معاينة لكلا المنصتين
pnpm run build:all:preview

# بناء نسخة إنتاج لكلا المنصتين
pnpm run build:all:prod
```

## 📤 سكربتات الإرسال إلى المتاجر (Submit)

بعد بناء التطبيق، يمكنك إرساله إلى متاجر التطبيقات:

```bash
# إرسال إلى Google Play Store
pnpm run submit:android

# إرسال إلى Apple App Store
pnpm run submit:ios

# إرسال لكلا المتجرين
pnpm run submit:all
```

## 🔄 سكربتات النشر والتحديثات (Publish/Update)

لنشر تحديثات OTA (Over-The-Air) بدون الحاجة لإعادة بناء التطبيق:

```bash
# نشر تحديث على فرع الإنتاج
pnpm run publish

# نشر تحديث على فرع المعاينة
pnpm run publish:preview

# التحقق من التحديثات المتاحة
pnpm run update:check

# عرض قائمة التحديثات
pnpm run update:list
```

## 📝 ملاحظات مهمة

### ملفات الإعدادات

- **`eas.json`**: يحتوي على إعدادات البناء (development, preview, production)
- **`app.json`**: يحتوي على `projectId` الخاص بـ EAS: `3fec5625-12d5-4615-a997-59994c314513`

### ملفات البناء الحالية

- **Development**: للاختبار المحلي مع `developmentClient`
- **Preview**: للاختبار الداخلي (internal distribution)
- **Production**: للنسخة النهائية مع `autoIncrement` للإصدارات

### خطوات النشر الكاملة

1. **بناء التطبيق**:
   ```bash
   pnpm run build:all:prod
   ```

2. **اختبار البناء** (اختياري):
   - تحميل ملف APK/IPA من Expo Dashboard
   - اختباره على أجهزة حقيقية

3. **إرسال إلى المتاجر**:
   ```bash
   pnpm run submit:all
   ```

4. **نشر تحديثات OTA** (بعد النشر الأولي):
   ```bash
   pnpm run publish
   ```

## 🔗 روابط مفيدة

- [Expo Dashboard](https://expo.dev)
- [EAS Build Documentation](https://docs.expo.dev/build/introduction/)
- [EAS Submit Documentation](https://docs.expo.dev/submit/introduction/)
- [EAS Update Documentation](https://docs.expo.dev/eas-update/introduction/)

## ⚠️ تحذيرات

- تأكد من تحديث رقم الإصدار في `app.json` قبل بناء نسخة إنتاج جديدة
- تحقق من أن جميع المتغيرات البيئية (environment variables) مُكوّنة بشكل صحيح
- راجع `eas.json` قبل كل عملية بناء للتأكد من الإعدادات الصحيحة

