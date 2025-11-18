# أمثلة الاستخدام - Dashboard Hub Grid

هذا المجلد يحتوي على أمثلة عملية لاستخدام Dashboard Hub Grid.

## الملفات

### 1. DashboardExample.tsx
مثال كامل يوضح كيفية استخدام النظام بشكل أساسي.

**الاستخدام:**
```tsx
import DashboardExample from './examples/DashboardExample';

export default function Page() {
  return <DashboardExample />;
}
```

### 2. NextJsAppRouterLayout.tsx
مثال تكامل مع Next.js App Router.

**الاستخدام:**
```tsx
// app/dashboards/layout.tsx
import DashboardsLayout from './examples/NextJsAppRouterLayout';

export default DashboardsLayout;
```

### 3. WithAuthContext.tsx
مثال تكامل مع نظام المصادقة (Auth Context).

**الاستخدام:**
```tsx
// app/layout.tsx أو _app.tsx
import { AppWithAuth } from './examples/WithAuthContext';

export default function RootLayout({ children }) {
  return <AppWithAuth>{children}</AppWithAuth>;
}
```

## التكامل السريع

### مع Next.js App Router

1. أنشئ ملف `app/dashboards/layout.tsx`:
```tsx
'use client';
import { Shell } from '@/dashboards/_lofi/optionC';

export default function Layout({ children }) {
  return (
    <Shell userRoles={['admin']} locale="ar">
      {children}
    </Shell>
  );
}
```

2. أنشئ ملف `app/dashboards/page.tsx`:
```tsx
export default function DashboardsPage() {
  return <div>Dashboard Content</div>;
}
```

### مع Auth Context

1. استورد `AuthProvider`:
```tsx
import { AuthProvider, AuthenticatedDashboardLayout } from '@/dashboards/_lofi/optionC/examples/WithAuthContext';
```

2. لف التطبيق:
```tsx
<AuthProvider>
  <AuthenticatedDashboardLayout>
    {children}
  </AuthenticatedDashboardLayout>
</AuthProvider>
```

## ملاحظات

- جميع الأمثلة تستخدم `'use client'` لأنها تحتاج إلى تفاعل
- استبدل البيانات الوهمية (mock data) ببيانات حقيقية من API
- تأكد من تكوين نظام المصادقة قبل الاستخدام

