# 🛡️ تطبيق الحراس (Guards Implementation)

**التاريخ:** 2025-02-20  
**الحالة:** ✅ **مكتمل**

---

## 📋 نظرة عامة

تم تطبيق نظام حراس (Guards) شامل للتحقق من صحة البيانات ومعالجة الأخطاء في جميع الملفات المحدثة، بنفس الآلية المتبعة في المشروع.

---

## 🛡️ الحراس المطبقة

### 1. Locale Guards (`src/lib/guards/locale.guard.ts`)

**الغرض:** التحقق من صحة اللغة وتطبيعها

**الوظائف:**
- `isValidLocale(locale: string): boolean` - التحقق من صحة اللغة
- `normalizeLocale(locale: string, fallback: SupportedLocale): SupportedLocale` - تطبيع اللغة مع fallback
- `getLocaleDirection(locale: SupportedLocale): 'rtl' | 'ltr'` - الحصول على اتجاه اللغة

**التطبيق:**
- ✅ `src/i18n/request.ts` - التحقق من اللغة في next-intl config
- ✅ `src/app/[locale]/layout.tsx` - التحقق من اللغة في layout

---

### 2. Translation Guards (`src/lib/guards/translation.guard.ts`)

**الغرض:** التحقق من وجود مفاتيح الترجمة

**الوظائف:**
- `isValidTranslationKey(key: string, messages: Record<string, any>): boolean` - التحقق من وجود مفتاح الترجمة
- `safeGetTranslation(key: string, messages: Record<string, any>, fallback: string): string` - الحصول الآمن على الترجمة

**الاستخدام:**
- يمكن استخدامها في أي مكان يحتاج للتحقق من مفاتيح الترجمة

---

### 3. API Guards (`src/lib/guards/api.guard.ts`)

**الغرض:** معالجة الأخطاء في استدعاءات API

**الوظائف:**
- `isValidApiResponse(response: any): boolean` - التحقق من صحة استجابة API
- `parseApiError(error: unknown): ApiError` - تحليل الأخطاء
- `safeApiCall<T>(apiCall: () => Promise<T>, onError?: (error: ApiError) => void)` - استدعاء API آمن مع معالجة الأخطاء

**التطبيق:**
- ✅ `src/app/[locale]/join/captain/page.tsx` - في handleSubmit

---

### 4. Form Validation Guards (`src/lib/validation/form.ts`)

**الغرض:** التحقق من صحة بيانات النماذج

**الوظائف:**
- `validateEmail(email: string): boolean` - التحقق من صحة البريد الإلكتروني
- `validatePhone(phone: string): boolean` - التحقق من صحة رقم الهاتف (تنسيق اليمن)
- `validateName(name: string): boolean` - التحقق من صحة الاسم
- `validateMessage(message: string | undefined): boolean` - التحقق من صحة الرسالة (اختيارية)
- `validateFile(file: File | null | undefined): { isValid: boolean; error?: string }` - التحقق من صحة الملف (PDF, max 5MB)
- `validateJoinForm(data: {...}): ValidationResult` - التحقق الشامل من النموذج

**التطبيق:**
- ✅ `src/app/[locale]/join/captain/page.tsx` - في handleSubmit قبل إرسال البيانات

---

## ✅ التطبيق في الملفات المحدثة

### 1. `src/i18n/request.ts`
- ✅ Guard: `isValidLocale()` للتحقق من اللغة
- ✅ Guard: `normalizeLocale()` لتطبيع اللغة
- ✅ Guard: `getLocaleDirection()` للحصول على الاتجاه
- ✅ Guard: التحقق من بنية messages

### 2. `src/app/[locale]/layout.tsx`
- ✅ Guard: `isValidLocale()` للتحقق من اللغة
- ✅ Guard: Safe get messages مع error handling
- ✅ Guard: التحقق من بنية messages

### 3. `src/app/[locale]/join/captain/page.tsx`
- ✅ Guard: `validateJoinForm()` للتحقق من بيانات النموذج
- ✅ Guard: `safeApiCall()` لاستدعاء API آمن
- ✅ Guard: عرض أخطاء التحقق في النموذج
- ✅ Guard: معالجة أخطاء API

---

## 🎯 المبادئ المتبعة

### 1. **نفس الآلية المتبعة**
- ✅ استخدام guards functions بدلاً من classes (لـ React/Next.js)
- ✅ نفس نمط التحقق ومعالجة الأخطاء
- ✅ نفس نمط الرسائل والأكواد

### 2. **Type Safety**
- ✅ TypeScript types لكل guard
- ✅ Type guards حيثما أمكن
- ✅ Proper error types

### 3. **Error Handling**
- ✅ Fallback values في جميع الحالات
- ✅ Console logging للأخطاء
- ✅ رسائل خطأ واضحة

### 4. **Validation**
- ✅ Client-side validation قبل الإرسال
- ✅ رسائل خطأ واضحة للمستخدم
- ✅ Visual feedback للأخطاء

---

## 📝 ملاحظات

### الفرق بين Backend و Frontend Guards

**Backend (NestJS):**
- Guards كـ `@Injectable()` classes
- Implement `CanActivate` interface
- استخدام `@UseGuards()` decorator

**Frontend (Next.js/React):**
- Guards كـ functions عادية
- استخدام في event handlers و validation
- Type guards للتحقق من الأنواع

### الممارسات المتبعة

1. **Guards في Frontend:**
   - Validation functions
   - Type guards
   - Error handling functions
   - Safe accessors

2. **Patterns:**
   - `isValid*()` - للتحقق
   - `validate*()` - للتحقق مع errors
   - `safe*()` - للوصول الآمن
   - `normalize*()` - للتطبيع

---

## ✅ Checklist

- [x] Locale guards
- [x] Translation guards
- [x] API guards
- [x] Form validation guards
- [x] تطبيق guards في i18n/request.ts
- [x] تطبيق guards في layout.tsx
- [x] تطبيق guards في join pages
- [x] عرض validation errors في النماذج
- [x] Error handling شامل
- [x] Type safety

---

**🎉 تم تطبيق جميع الحراس بنجاح!**

جميع الملفات المحدثة تستخدم الآن guards للتحقق من صحة البيانات ومعالجة الأخطاء بنفس الآلية المتبعة في المشروع.

