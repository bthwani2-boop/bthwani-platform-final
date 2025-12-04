# دليل التكامل - Dashboard Hub Grid

## التكامل السريع (5 دقائق)

### الخطوة 1: التثبيت

لا حاجة لتثبيت - المكونات جاهزة في `dashboards/_lofi/optionC/`

### الخطوة 2: إنشاء Layout

**لـ Next.js App Router:**

```tsx
// app/dashboards/layout.tsx
'use client';

import { Shell } from '@/dashboards/_lofi/optionC';

export default function DashboardsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // الحصول على بيانات المستخدم (من Context/API/Store)
  const userRoles = ['admin', 'ops']; // استبدل ببيانات حقيقية
  const locale = 'ar'; // أو 'en'

  return (
    <Shell userRoles={userRoles} locale={locale}>
      {children}
    </Shell>
  );
}
```

### الخطوة 3: إنشاء صفحة

```tsx
// app/dashboards/page.tsx
export default function DashboardsPage() {
  return (
    <div className="p-6">
      <h1>لوحة التحكم الرئيسية</h1>
      {/* محتوى الصفحة */}
    </div>
  );
}
```

### الخطوة 4: الجاهزية! ✅

افتح `/dashboards` وستجد Hub Grid جاهزاً.

---

## التكامل المتقدم

### 1. التكامل مع Auth System

```tsx
// app/dashboards/layout.tsx
'use client';

import { Shell } from '@/dashboards/_lofi/optionC';
import { useAuth } from '@/hooks/useAuth'; // نظام المصادقة الخاص بك

export default function DashboardsLayout({ children }) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (!user) {
    redirect('/login');
  }

  return (
    <Shell
      userRoles={user.roles}
      locale={user.locale || 'ar'}
    >
      {children}
    </Shell>
  );
}
```

### 2. التكامل مع Routing

```tsx
// app/dashboards/[hubId]/page.tsx
export default function DashboardHubPage({
  params,
}: {
  params: { hubId: string };
}) {
  return (
    <div className="p-6">
      <h1>Dashboard: {params.hubId}</h1>
      {/* محتوى اللوحة */}
    </div>
  );
}
```

### 3. التكامل مع RBAC Backend

```tsx
import { checkDashboardAccess } from '@/dashboards/_lofi/optionC';

// في Server Component أو API Route
async function checkAccess(hubId: string, userRoles: string[]) {
  // جلب بيانات اللوحة من IA_MAP.json
  const dashboard = await getDashboard(hubId);
  
  // فحص محلي
  const localCheck = checkDashboardAccess(
    dashboard.rbac_required,
    userRoles
  );

  if (!localCheck.hasAccess) {
    return localCheck;
  }

  // فحص مع Backend (اختياري)
  try {
    const response = await fetch(`/api/dashboards/${hubId}/access`, {
      method: 'POST',
      body: JSON.stringify({ roles: userRoles }),
    });
    return await response.json();
  } catch {
    return localCheck; // Fallback
  }
}
```

### 4. التكامل مع State Management

```tsx
// مع Zustand
import { create } from 'zustand';
import { Shell } from '@/dashboards/_lofi/optionC';

const useDashboardStore = create((set) => ({
  currentHubId: null,
  setCurrentHubId: (id) => set({ currentHubId: id }),
}));

export default function Layout({ children }) {
  const currentHubId = useDashboardStore((s) => s.currentHubId);
  const userRoles = useAuthStore((s) => s.user.roles);

  return (
    <Shell
      userRoles={userRoles}
      locale="ar"
      currentHubId={currentHubId}
    >
      {children}
    </Shell>
  );
}
```

---

## التخصيص

### تخصيص الألوان

```tsx
// tailwind.config.js
module.exports = {
  theme: {
    extend: {
      colors: {
        primary: '#0066CC', // لونك المخصص
      },
    },
  },
};
```

### تخصيص الأيقونات

استبدل `getIconEmoji` في `Sidebar.tsx`:

```tsx
import { Shield, Settings, DollarSign } from 'lucide-react';

function getIcon(icon: string) {
  const iconMap = {
    shield: Shield,
    operations: Settings,
    dollar: DollarSign,
    // ...
  };
  const IconComponent = iconMap[icon] || Shield;
  return <IconComponent className="w-8 h-8" />;
}
```

### تخصيص التخطيط

```tsx
// تخصيص عرض Sidebar
<Shell
  userRoles={userRoles}
  locale={locale}
  sidebarWidth="320px" // إضافة prop مخصص
>
  {children}
</Shell>
```

---

## استكشاف الأخطاء

### المشكلة: لا تظهر اللوحات

**الحل:**
1. تحقق من مسار `IA_MAP.json` في `Sidebar.tsx`
2. تأكد من أن الملف موجود: `../../../../IA_MAP.json`
3. تحقق من Console للأخطاء

### المشكلة: RBAC لا يعمل

**الحل:**
1. تأكد من تمرير `userRoles` بشكل صحيح
2. تحقق من `rbac_required` في `IA_MAP.json`
3. راجع `utils/rbac.ts`

### المشكلة: Pinned/Recent لا يحفظ

**الحل:**
1. تأكد من استخدام `'use client'`
2. تحقق من أن `localStorage` متاح
3. راجع Console للأخطاء

---

## أفضل الممارسات

1. **استخدم Server Components عندما ممكن:**
   ```tsx
   // Server Component
   export default async function Layout({ children }) {
     const user = await getServerUser();
     return <Shell userRoles={user.roles}>{children}</Shell>;
   }
   ```

2. **احفظ Pinned/Recent في Backend:**
   ```tsx
   // بدلاً من localStorage فقط
   useEffect(() => {
     syncPinnedToBackend(pinnedDashboards);
   }, [pinnedDashboards]);
   ```

3. **استخدم Error Boundaries:**
   ```tsx
   <ErrorBoundary>
     <Shell userRoles={userRoles}>
       {children}
     </Shell>
   </ErrorBoundary>
   ```

---

## الدعم

- راجع `README.md` للنظرة العامة
- راجع `USAGE.md` للاستخدام التفصيلي
- راجع `examples/` للأمثلة العملية

