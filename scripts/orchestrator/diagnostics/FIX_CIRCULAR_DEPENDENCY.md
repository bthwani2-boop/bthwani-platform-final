# إصلاح مشكلة Call Depth Overflow

## المشكلة
كان يظهر الخطأ:
```
run-pdd.ps1: The script failed due to call depth overflow.
```

## السبب
كان هناك **استدعاء متكرر لا نهائي (circular dependency)** بين:
- `pddr-sections.ps1` يحمل `pddr-sections-complete.ps1`
- `pddr-sections-complete.ps1` يحمل `pddr-sections.ps1` مرة أخرى
- هذا يسبب loop لا نهائي

## الحل المطبق

### 1. إزالة التحميل المتبادل
- ✅ إزالة تحميل `pddr-sections.ps1` من `pddr-sections-complete.ps1`
- ✅ إزالة تحميل `pddr-sections-complete.ps1` من `pddr-sections.ps1`

### 2. تحميل منظم في pddr-generator.ps1
الآن `pddr-generator.ps1` يحمل الملفات بالترتيب الصحيح:
1. أولاً: `pddr-sections.ps1` (الأقسام الأساسية 0-5)
2. ثانياً: `pddr-sections-complete.ps1` (الأقسام المكتملة 6-17)

### 3. Placeholder Functions
- تم إضافة placeholder functions في `pddr-sections.ps1` للأقسام 6-12
- هذه ستُستبدل تلقائياً عند تحميل `pddr-sections-complete.ps1`

## الترتيب الصحيح للتحميل

```
pddr-generator.ps1
  ├─> pddr-sections.ps1 (Sections 0-5 + placeholders for 6-12)
  └─> pddr-sections-complete.ps1 (Sections 6-17 - overrides placeholders)
```

## التحقق من الإصلاح

بعد الإصلاح، جرب:

```powershell
pdd -Quick
```

يجب ألا يظهر خطأ "call depth overflow" بعد الآن.

## الملفات المحدثة

- ✅ `pddr-sections.ps1` - إزالة تحميل pddr-sections-complete.ps1
- ✅ `pddr-sections-complete.ps1` - إزالة تحميل pddr-sections.ps1
- ✅ `pddr-generator.ps1` - تحميل منظم للملفين بالترتيب الصحيح

