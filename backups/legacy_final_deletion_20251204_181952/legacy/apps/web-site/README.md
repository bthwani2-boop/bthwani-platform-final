# BThwani Web Site

موقع بثواني الرسمي - Landing Pages للأفراد والتجار والكباتن.

## 🚀 التقنيات

- **Framework**: Next.js 14
- **Styling**: Tailwind CSS
- **Language**: TypeScript
- **Icons**: Lucide React
- **Animations**: Framer Motion

## 📁 هيكل المشروع

```
apps/web-site/
├── public/              # الملفات الثابتة
├── src/
│   ├── components/      # المكونات المشتركة
│   │   ├── Header.tsx
│   │   ├── Footer.tsx
│   │   ├── HeroSection.tsx
│   │   ├── ServicesSection.tsx
│   │   └── CTASection.tsx
│   ├── pages/           # صفحات الموقع
│   │   ├── index.tsx    # الصفحة الرئيسية
│   │   ├── users.tsx    # للأفراد
│   │   ├── partners.tsx # للتجار
│   │   ├── captains.tsx # للكباتن
│   │   ├── privacy.tsx  # سياسة الخصوصية
│   │   ├── terms.tsx    # الشروط والأحكام
│   │   └── faq.tsx      # الأسئلة الشائعة
│   └── styles/
│       └── globals.css  # الأنماط العامة
├── next.config.js
├── tailwind.config.js
├── tsconfig.json
└── package.json
```

## 🛠️ التشغيل

```bash
# تثبيت التبعيات
pnpm install

# تشغيل بيئة التطوير
pnpm dev

# بناء للإنتاج
pnpm build

# تشغيل الإنتاج
pnpm start
```

## 📄 الصفحات

| الصفحة | المسار | الوصف |
|--------|--------|-------|
| الرئيسية | `/` | Landing page رئيسية |
| للأفراد | `/users` | صفحة المستخدمين |
| للتجار | `/partners` | صفحة التجار |
| للكباتن | `/captains` | صفحة الكباتن |
| سياسة الخصوصية | `/privacy` | Privacy Policy |
| الشروط والأحكام | `/terms` | Terms of Service |
| الأسئلة الشائعة | `/faq` | FAQ |

## 🎨 نظام الألوان

- **Primary**: `#0066CC` (أزرق)
- **Secondary**: `#FF6B35` (برتقالي)
- **Accent**: `#FF500D` (أحمر برتقالي)

## 🌐 دعم اللغات

- العربية (RTL) - افتراضي
- الإنجليزية (LTR)

## 📱 Responsive Design

الموقع متجاوب بالكامل ويدعم:
- Mobile (< 640px)
- Tablet (640px - 1024px)
- Desktop (> 1024px)

