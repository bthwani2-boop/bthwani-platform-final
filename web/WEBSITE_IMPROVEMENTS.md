# 🌐 تحسينات الموقع - Website Improvements

**التاريخ:** 2025-02-20  
**المصدر:** أفضل الممارسات الحديثة لمواقع الويب  
**الحالة:** 📋 توصيات قابلة للتطبيق

---

## 📊 نظرة عامة

هذه الوثيقة تحتوي على تحسينات مقترحة لموقع BThwani بناءً على أفضل الممارسات الحديثة في تطوير المواقع الإلكترونية.

---

## 🚀 1. تحسين الأداء (Performance Optimization)

### 1.1 تحسين الصور
**المشكلة الحالية:** `images.unoptimized: true` في `next.config.js`

**التحسين:**
```javascript
// next.config.js
images: {
  formats: ['image/avif', 'image/webp'],
  deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
  imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
  minimumCacheTTL: 60,
  dangerouslyAllowSVG: true,
  contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
}
```

**الفوائد:**
- تقليل حجم الصور بنسبة 30-50%
- تحسين LCP (Largest Contentful Paint)
- توفير bandwidth

### 1.2 Font Optimization
**التحسين:**
```typescript
// src/app/layout.tsx
import { Cairo, Inter } from 'next/font/google';

const cairo = Cairo({
  subsets: ['arabic', 'latin'],
  variable: '--font-cairo',
  display: 'swap',
  preload: true,
});

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
  preload: true,
});
```

**الفوائد:**
- تقليل FOUT (Flash of Unstyled Text)
- تحسين CLS (Cumulative Layout Shift)
- تحميل أسرع للخطوط

### 1.3 Code Splitting & Lazy Loading
**التحسين:**
```typescript
// Lazy load heavy components
import dynamic from 'next/dynamic';

const HeavyComponent = dynamic(() => import('./HeavyComponent'), {
  loading: () => <Skeleton />,
  ssr: false, // إذا لم يكن ضرورياً للـ SSR
});
```

### 1.4 Bundle Analysis
**إضافة:**
```json
// package.json
{
  "scripts": {
    "analyze": "ANALYZE=true next build"
  },
  "devDependencies": {
    "@next/bundle-analyzer": "^14.0.0"
  }
}
```

---

## 📱 2. تحسين الاستجابة للأجهزة المحمولة (Mobile Optimization)

### 2.1 Viewport Meta Tag
**التحسين:**
```typescript
// src/app/layout.tsx
export const metadata = {
  viewport: {
    width: 'device-width',
    initialScale: 1,
    maximumScale: 5,
    userScalable: true,
  },
};
```

### 2.2 Touch Targets
**التحسين:**
```css
/* globals.css */
button, a, input, select {
  min-height: 44px;
  min-width: 44px;
}

@media (pointer: coarse) {
  /* تحسينات خاصة بالشاشات اللمسية */
  .interactive-element {
    padding: 12px 16px;
  }
}
```

### 2.3 Mobile-First Navigation
**التحسين:**
```typescript
// src/components/Header.tsx
// إضافة hamburger menu للشاشات الصغيرة
const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
```

---

## 🔍 3. تحسين محركات البحث (SEO Enhancement)

### 3.1 Structured Data (Schema.org)
**التحسين:**
```typescript
// src/app/[locale]/page.tsx
import { generateStructuredData } from '@/lib/seo';

export default function HomePage() {
  const organizationSchema = generateStructuredData('Organization', {
    name: 'BThwani',
    url: 'https://bthwani.com',
    logo: 'https://bthwani.com/logo.png',
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: '+967-XXX-XXX-XXX',
      contactType: 'customer service',
      areaServed: 'YE',
      availableLanguage: ['ar', 'en'],
    },
  });

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
      />
      {/* ... */}
    </>
  );
}
```

### 3.2 Sitemap Enhancement
**التحسين:**
```typescript
// src/app/sitemap.ts
export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://bthwani.com';
  
  return [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1,
      alternates: {
        languages: {
          ar: `${baseUrl}/ar`,
          en: `${baseUrl}/en`,
        },
      },
    },
    // ... المزيد من الصفحات
  ];
}
```

### 3.3 Robots.txt Enhancement
**التحسين:**
```typescript
// src/app/robots.ts
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/api/', '/admin/'],
      },
    ],
    sitemap: 'https://bthwani.com/sitemap.xml',
  };
}
```

### 3.4 Meta Tags Enhancement
**التحسين:**
```typescript
// إضافة keywords, author, robots
export const metadata = {
  keywords: ['BThwani', 'خدمات', 'Yemen', 'منصة'],
  authors: [{ name: 'BThwani Team' }],
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};
```

---

## 🎨 4. تحسين تجربة المستخدم (UX Enhancement)

### 4.1 Loading States
**التحسين:**
```typescript
// src/components/ui/Loading.tsx
export function PageSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="h-8 bg-gray-200 rounded w-3/4 mb-4"></div>
      <div className="h-4 bg-gray-200 rounded w-full mb-2"></div>
      <div className="h-4 bg-gray-200 rounded w-5/6"></div>
    </div>
  );
}
```

### 4.2 Error Boundaries
**التحسين:**
```typescript
// src/components/ErrorBoundary.tsx
'use client';

import { Component, ReactNode } from 'react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: unknown) {
    console.error('Error caught by boundary:', error, errorInfo);
    // إرسال للـ error tracking service
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback || <ErrorFallback />;
    }
    return this.props.children;
  }
}
```

### 4.3 Smooth Scrolling
**التحسين:**
```css
/* globals.css */
html {
  scroll-behavior: smooth;
}

@media (prefers-reduced-motion: reduce) {
  html {
    scroll-behavior: auto;
  }
}
```

### 4.4 Focus Management
**التحسين:**
```css
/* globals.css */
*:focus-visible {
  outline: 2px solid var(--primary);
  outline-offset: 2px;
  border-radius: 4px;
}

.skip-link {
  position: absolute;
  top: -40px;
  left: 0;
  background: var(--primary);
  color: white;
  padding: 8px;
  z-index: 100;
}

.skip-link:focus {
  top: 0;
}
```

---

## 🔒 5. الأمان (Security Enhancements)

### 5.1 Security Headers
**التحسين:**
```javascript
// next.config.js
async headers() {
  return [
    {
      source: '/:path*',
      headers: [
        {
          key: 'X-DNS-Prefetch-Control',
          value: 'on',
        },
        {
          key: 'Strict-Transport-Security',
          value: 'max-age=63072000; includeSubDomains; preload',
        },
        {
          key: 'X-Content-Type-Options',
          value: 'nosniff',
        },
        {
          key: 'X-Frame-Options',
          value: 'DENY',
        },
        {
          key: 'X-XSS-Protection',
          value: '1; mode=block',
        },
        {
          key: 'Referrer-Policy',
          value: 'strict-origin-when-cross-origin',
        },
        {
          key: 'Permissions-Policy',
          value: 'camera=(), microphone=(), geolocation=()',
        },
        {
          key: 'Content-Security-Policy',
          value: [
            "default-src 'self'",
            "script-src 'self' 'unsafe-eval' 'unsafe-inline' https://plausible.io",
            "style-src 'self' 'unsafe-inline'",
            "img-src 'self' data: https:",
            "font-src 'self' data:",
            "connect-src 'self' https://api.bthwani.com https://plausible.io",
          ].join('; '),
        },
      ],
    },
  ];
}
```

### 5.2 Environment Variables Security
**التحسين:**
```typescript
// src/lib/env.ts
import { z } from 'zod';

const envSchema = z.object({
  NEXT_PUBLIC_SITE_URL: z.string().url(),
  NEXT_PUBLIC_API_URL: z.string().url(),
  // لا تضع secrets هنا - فقط public vars
});

export const env = envSchema.parse(process.env);
```

---

## ♿ 6. إمكانية الوصول (Accessibility - A11y)

### 6.1 ARIA Labels
**التحسين:**
```typescript
// src/components/Header.tsx
<button
  aria-label={t('toggleMenu')}
  aria-expanded={isMenuOpen}
  aria-controls="mobile-menu"
>
  <MenuIcon />
</button>
```

### 6.2 Semantic HTML
**التحسين:**
```typescript
// استخدام semantic elements
<main>
  <section aria-labelledby="services-heading">
    <h2 id="services-heading">{t('services')}</h2>
    {/* ... */}
  </section>
</main>
```

### 6.3 Keyboard Navigation
**التحسين:**
```typescript
// إضافة keyboard shortcuts
useEffect(() => {
  const handleKeyPress = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && isMenuOpen) {
      setIsMenuOpen(false);
    }
  };
  window.addEventListener('keydown', handleKeyPress);
  return () => window.removeEventListener('keydown', handleKeyPress);
}, [isMenuOpen]);
```

### 6.4 Color Contrast
**التحسين:**
```css
/* التأكد من contrast ratio 4.5:1 للـ normal text */
.text-primary {
  color: #1a1a1a; /* على خلفية بيضاء */
}

.text-secondary {
  color: #4a4a4a; /* على خلفية بيضاء */
}
```

---

## 📊 7. التحليلات والمراقبة (Analytics & Monitoring)

### 7.1 Performance Monitoring
**التحسين:**
```typescript
// src/lib/performance.ts
export function reportWebVitals(metric: any) {
  // إرسال لـ analytics
  if (window.plausible) {
    window.plausible('web_vital', {
      props: {
        name: metric.name,
        value: Math.round(metric.value),
        id: metric.id,
      },
    });
  }
}
```

### 7.2 Error Tracking
**التحسين:**
```typescript
// src/lib/errorTracking.ts
export function logError(error: Error, context?: Record<string, unknown>) {
  // إرسال لـ error tracking service (Sentry, LogRocket, etc.)
  console.error('Error:', error, context);
  
  if (window.plausible) {
    window.plausible('error', {
      props: {
        message: error.message,
        ...context,
      },
    });
  }
}
```

---

## 🌍 8. تحسينات RTL (RTL Enhancements)

### 8.1 RTL-Specific Styles
**التحسين:**
```css
/* globals.css */
[dir='rtl'] {
  direction: rtl;
}

[dir='rtl'] .text-left {
  text-align: right;
}

[dir='rtl'] .ml-4 {
  margin-left: 0;
  margin-right: 1rem;
}
```

### 8.2 RTL Icons
**التحسين:**
```typescript
// استخدام icons متوافقة مع RTL
import { ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/24/outline';

const ChevronIcon = locale === 'ar' ? ChevronRightIcon : ChevronLeftIcon;
```

---

## 🎯 9. تحسينات محددة للمحتوى

### 9.1 Hero Section Enhancement
**التحسين:**
```typescript
// src/app/[locale]/page.tsx
<section className="relative overflow-hidden">
  <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-secondary/10" />
  <div className="relative container mx-auto px-4 py-24">
    <h1 className="text-6xl font-bold mb-6">{t('title')}</h1>
    {/* ... */}
  </div>
</section>
```

### 9.2 Call-to-Action Optimization
**التحسين:**
```typescript
// استخدام ألوان واضحة وcontrast عالي
<Link
  href="https://app.bthwani.com"
  className="bg-primary text-white px-8 py-4 rounded-lg hover:bg-primary-dark transition-all transform hover:scale-105 shadow-lg hover:shadow-xl"
>
  {t('getStarted')}
</Link>
```

---

## 📋 10. Checklist للتطبيق

### الأداء
- [ ] تفعيل Next.js Image Optimization
- [ ] تحسين Font Loading
- [ ] إضافة Code Splitting
- [ ] تحليل Bundle Size
- [ ] تحسين LCP, FID, CLS

### SEO
- [ ] إضافة Structured Data
- [ ] تحسين Meta Tags
- [ ] تحديث Sitemap
- [ ] تحسين Robots.txt
- [ ] إضافة Open Graph Images

### الأمان
- [ ] تحديث Security Headers
- [ ] إضافة CSP
- [ ] تأمين Environment Variables
- [ ] تفعيل HTTPS فقط

### إمكانية الوصول
- [ ] إضافة ARIA Labels
- [ ] تحسين Keyboard Navigation
- [ ] اختبار Screen Readers
- [ ] تحسين Color Contrast
- [ ] إضافة Skip Links

### تجربة المستخدم
- [ ] إضافة Loading States
- [ ] تحسين Error Handling
- [ ] تحسين Mobile Navigation
- [ ] إضافة Animations (مع respect لـ prefers-reduced-motion)

---

## 🔗 مراجع

- [Web.dev Performance](https://web.dev/performance/)
- [Next.js Image Optimization](https://nextjs.org/docs/app/building-your-application/optimizing/images)
- [WCAG Guidelines](https://www.w3.org/WAI/WCAG21/quickref/)
- [MDN Web Docs](https://developer.mozilla.org/)

---

## 📝 ملاحظات

- جميع التحسينات متوافقة مع Engineering Guidelines
- يجب اختبار كل تحسين قبل النشر
- مراعاة Performance Budgets (LCP ≤ 2000ms, INP ≤ 150ms, CLS ≤ 0.10)
- التأكد من RTL support في جميع التحسينات

---

**آخر تحديث:** 2025-02-20

