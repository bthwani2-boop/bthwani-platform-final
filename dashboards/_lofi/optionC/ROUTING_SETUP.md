# إعداد Routing - Dashboard Hub Grid

## نظرة عامة

هذا الدليل يوضح كيفية إعداد Routing للوحات الـ 15 مع Next.js App Router.

---

## الهيكل المطلوب

```
app/
└── dashboards/
    ├── layout.tsx          # Layout مع Shell
    ├── page.tsx            # صفحة قائمة اللوحات
    └── [hubId]/
        └── page.tsx         # صفحة Dashboard ديناميكية
```

---

## الخطوات

### 1. إنشاء Layout

```tsx
// app/dashboards/layout.tsx
'use client';

import { Shell } from '@/dashboards/_lofi/optionC';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth'; // نظام المصادقة الخاص بك

export default function DashboardsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { user } = useAuth();

  // استخراج hub ID من المسار
  const currentHubId = React.useMemo(() => {
    const match = pathname?.match(/\/dashboards\/([^/]+)/);
    return match ? match[1] : undefined;
  }, [pathname]);

  return (
    <Shell
      userRoles={user?.roles || []}
      locale={user?.locale || 'ar'}
      currentHubId={currentHubId}
    >
      {children}
    </Shell>
  );
}
```

### 2. إنشاء صفحة قائمة اللوحات

```tsx
// app/dashboards/page.tsx
'use client';

import { Sidebar } from '@/dashboards/_lofi/optionC';
import { useAuth } from '@/hooks/useAuth';

export default function DashboardsListPage() {
  const { user } = useAuth();

  return (
    <div className="flex h-screen">
      <div className="w-80 border-r border-gray-200">
        <Sidebar
          userRoles={user?.roles || []}
          locale={user?.locale || 'ar'}
        />
      </div>
      <main className="flex-1 p-6">
        <h1 className="text-2xl font-bold mb-4">
          {user?.locale === 'ar' ? 'لوحات التحكم' : 'Dashboards'}
        </h1>
        <p className="text-gray-600">
          {user?.locale === 'ar'
            ? 'اختر لوحة من الشريط الجانبي'
            : 'Select a dashboard from the sidebar'}
        </p>
      </main>
    </div>
  );
}
```

### 3. إنشاء صفحة Dashboard ديناميكية

```tsx
// app/dashboards/[hubId]/page.tsx
'use client';

import { DashboardPage } from '@/dashboards/_lofi/optionC/pages';
import { useAuth } from '@/hooks/useAuth';

export default function HubDashboardPage({
  params,
}: {
  params: { hubId: string };
}) {
  const { user } = useAuth();

  return (
    <DashboardPage
      hubId={params.hubId}
      userRoles={user?.roles || []}
      locale={user?.locale || 'ar'}
    />
  );
}
```

---

## المسارات المدعومة

### قائمة اللوحات
- `/dashboards` - عرض Hub Grid

### لوحات محددة
- `/dashboards/HUB_DASH_ADMIN` - لوحة الإدارة
- `/dashboards/HUB_DASH_OPS` - لوحة العمليات
- `/dashboards/HUB_DASH_FINANCE` - لوحة المالية
- `/dashboards/HUB_DASH_SUPPORT` - لوحة الدعم
- `/dashboards/HUB_DASH_MARKETING` - لوحة التسويق
- `/dashboards/HUB_DASH_HR` - لوحة الموارد البشرية
- `/dashboards/HUB_DASH_OBSERVABILITY` - لوحة المراقبة
- `/dashboards/HUB_DASH_SECURITY` - لوحة الأمن
- `/dashboards/HUB_DASH_DATA` - لوحة البيانات
- `/dashboards/HUB_DASH_DEVELOPER` - لوحة المطورين
- `/dashboards/HUB_DASH_FLEET` - لوحة الأسطول
- `/dashboards/HUB_DASH_PARTNER` - بوابة الشريك
- `/dashboards/HUB_DASH_SSOT` - لوحة SSoT Viewer
- `/dashboards/HUB_DASH_SERVICES` - لوحات الخدمات
- `/dashboards/HUB_DASH_PLATFORM` - لوحة إدارة المنصة

---

## الميزات

### 1. Routing تلقائي
- جميع اللوحات الـ 15 متاحة تلقائياً
- لا حاجة لإنشاء صفحة لكل لوحة
- صفحة واحدة ديناميكية تتعامل مع كل اللوحات

### 2. RBAC تلقائي
- فحص الوصول تلقائياً عند فتح لوحة
- إعادة توجيه أو عرض رسالة خطأ إذا لم يكن هناك وصول

### 3. Tabs ديناميكية
- عرض التبويبات من IA_MAP.json
- تبديل بين التبويبات
- محتوى ديناميكي لكل تبويب

### 4. Breadcrumbs
- يمكن إضافة Breadcrumbs بسهولة
- يعرض المسار الكامل

---

## التخصيص

### إضافة محتوى حقيقي للتبويبات

استبدل `TabContent` في `DashboardPage.tsx`:

```tsx
function TabContent({ tabId, dashboard, locale, isRTL }) {
  // استيراد مكونات حقيقية
  switch (tabId) {
    case 'TAB_ADMIN_OVERVIEW':
      return <AdminOverviewTab />;
    case 'TAB_ADMIN_SERVICES':
      return <AdminServicesTab />;
    // ...
    default:
      return <DefaultTabContent tabId={tabId} />;
  }
}
```

### إضافة Protected Routes

```tsx
// middleware.ts
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // حماية مسارات Dashboards
  if (pathname.startsWith('/dashboards')) {
    const token = request.cookies.get('auth-token');
    
    if (!token) {
      return NextResponse.redirect(new URL('/login', request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: '/dashboards/:path*',
};
```

---

## ملاحظات

- تأكد من أن `IA_MAP.json` في المسار الصحيح
- استبدل المحتوى التجريبي بمحتوى حقيقي
- أضف Error Boundaries للتعامل مع الأخطاء
- استخدم Server Components عندما ممكن

---

## الدعم

- راجع `INTEGRATION_GUIDE.md` للتكامل الكامل
- راجع `USAGE.md` للاستخدام التفصيلي
- راجع `examples/` للأمثلة العملية

