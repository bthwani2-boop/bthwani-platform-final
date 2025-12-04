# دليل الاستخدام - Dashboard Hub Grid

## التثبيت والاستيراد

### استيراد المكونات الرئيسية

```tsx
// استيراد Shell (التخطيط الرئيسي)
import { Shell } from '@/dashboards/_lofi/optionC';

// أو استيراد مكونات منفصلة
import { Shell, Sidebar, Header } from '@/dashboards/_lofi/optionC';

// استيراد Utilities
import { checkDashboardAccess } from '@/dashboards/_lofi/optionC';
```

## الاستخدام الأساسي

### 1. استخدام Shell كتخطيط رئيسي

```tsx
'use client';

import { Shell } from '@/dashboards/_lofi/optionC';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // الحصول على أدوار المستخدم من السياق أو API
  const userRoles = ['admin', 'ops'];
  const locale = 'ar'; // أو 'en'

  return (
    <Shell
      userRoles={userRoles}
      locale={locale}
      currentHubId="HUB_DASH_ADMIN"
    >
      {children}
    </Shell>
  );
}
```

### 2. استخدام Sidebar بشكل منفصل

```tsx
'use client';

import { Sidebar } from '@/dashboards/_lofi/optionC';

export default function CustomLayout() {
  const userRoles = ['admin'];
  const locale = 'ar';

  return (
    <div className="flex">
      <Sidebar
        currentHubId="HUB_DASH_OPS"
        userRoles={userRoles}
        locale={locale}
      />
      <main className="flex-1">
        {/* محتوى الصفحة */}
      </main>
    </div>
  );
}
```

### 3. استخدام RBAC Utilities

```tsx
import { checkDashboardAccess } from '@/dashboards/_lofi/optionC';

// فحص الوصول إلى لوحة
const dashboard = {
  hub_id: 'HUB_DASH_ADMIN',
  rbac_required: ['admin', 'platform_admin'],
};

const userRoles = ['admin', 'ops'];

const { hasAccess, warning } = checkDashboardAccess(
  dashboard.rbac_required,
  userRoles
);

if (hasAccess) {
  // السماح بالوصول
} else {
  // عرض التحذير
  console.log(warning); // "يتطلب الأدوار: admin, platform_admin"
}
```

## Props

### Shell Props

```typescript
interface ShellProps {
  children: React.ReactNode;
  userRoles?: string[];        // أدوار المستخدم
  locale?: string;             // 'ar' | 'en'
  currentHubId?: string;       // ID اللوحة الحالية
}
```

### Sidebar Props

```typescript
interface SidebarProps {
  currentHubId?: string;       // ID اللوحة الحالية
  userRoles?: string[];        // أدوار المستخدم
  locale?: string;             // 'ar' | 'en'
}
```

### Header Props

```typescript
interface HeaderProps {
  onMenuClick: () => void;     // دالة عند النقر على القائمة
  sidebarOpen: boolean;         // حالة فتح Sidebar
  locale?: string;              // 'ar' | 'en'
  userRoles?: string[];         // أدوار المستخدم
}
```

## الميزات

### 1. Pinned Dashboards

اللوحات المثبتة تُحفظ تلقائياً في `localStorage`:

```typescript
// القراءة
const pinned = JSON.parse(localStorage.getItem('dashboard_pinned') || '[]');

// الكتابة (يتم تلقائياً عند Pin/Unpin)
localStorage.setItem('dashboard_pinned', JSON.stringify(['HUB_DASH_ADMIN']));
```

### 2. Recent Dashboards

آخر 10 لوحات يتم تتبعها تلقائياً:

```typescript
// القراءة
const recent = JSON.parse(localStorage.getItem('dashboard_recent') || '[]');

// الكتابة (يتم تلقائياً عند النقر على لوحة)
localStorage.setItem('dashboard_recent', JSON.stringify(['HUB_DASH_OPS', 'HUB_DASH_FINANCE']));
```

### 3. RBAC Integration

```typescript
import { checkDashboardAccess } from '@/dashboards/_lofi/optionC';

// فحص الوصول
const result = checkDashboardAccess(
  ['admin', 'ops'],  // الأدوار المطلوبة
  ['admin']          // أدوار المستخدم
);

console.log(result.hasAccess); // true
console.log(result.warning);   // undefined
```

### 4. البحث والفلترة

البحث والفلترة يعملان تلقائياً في Sidebar:
- **البحث:** في الأسماء والأوصاف
- **الفلترة:** حسب مستوى الوصول (All/Accessible/Restricted)

## التخصيص

### تخصيص الألوان

يمكن تخصيص الألوان عبر Tailwind CSS:

```tsx
// في Sidebar.tsx، استبدل:
className="bg-primary"

// بـ:
className="bg-blue-600" // أو أي لون مخصص
```

### تخصيص الأيقونات

استبدل دالة `getIconEmoji` في `Sidebar.tsx`:

```tsx
function getIconEmoji(icon: string): string {
  // استخدام مكتبة أيقونات بدلاً من Emoji
  const iconMap: Record<string, React.ComponentType> = {
    shield: ShieldIcon,
    operations: SettingsIcon,
    // ...
  };
  return iconMap[icon] || DefaultIcon;
}
```

## التكامل مع Next.js

### App Router

```tsx
// app/dashboards/layout.tsx
import { Shell } from '@/dashboards/_lofi/optionC';

export default function DashboardsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Shell userRoles={['admin']} locale="ar">
      {children}
    </Shell>
  );
}
```

### Pages Router

```tsx
// pages/_app.tsx
import { Shell } from '@/dashboards/_lofi/optionC';

function MyApp({ Component, pageProps }) {
  return (
    <Shell userRoles={['admin']} locale="ar">
      <Component {...pageProps} />
    </Shell>
  );
}
```

## أمثلة متقدمة

### ربط مع Backend API

```tsx
import { checkDashboardAccess } from '@/dashboards/_lofi/optionC';

async function checkAccessWithBackend(
  dashboardId: string,
  userRoles: string[]
) {
  // فحص محلي أولاً
  const localCheck = checkDashboardAccess(
    dashboard.rbac_required,
    userRoles
  );

  if (!localCheck.hasAccess) {
    return localCheck;
  }

  // فحص مع Backend
  try {
    const response = await fetch(`/api/dashboards/${dashboardId}/access`, {
      method: 'POST',
      body: JSON.stringify({ roles: userRoles }),
    });

    const backendCheck = await response.json();
    return backendCheck;
  } catch (error) {
    // Fallback للفحص المحلي
    return localCheck;
  }
}
```

### تخصيص Navigation

```tsx
import { Sidebar } from '@/dashboards/_lofi/optionC';
import { useRouter } from 'next/navigation';

function CustomSidebar() {
  const router = useRouter();

  const handleDashboardClick = (hubId: string) => {
    // تخصيص سلوك التنقل
    router.push(`/custom-path/${hubId}`);
  };

  return (
    <Sidebar
      userRoles={['admin']}
      locale="ar"
      // يمكن إضافة prop مخصص للتنقل
    />
  );
}
```

## استكشاف الأخطاء

### المشكلة: لا تظهر اللوحات

**الحل:**
1. تحقق من مسار `IA_MAP.json` في `Sidebar.tsx`
2. تأكد من أن الملف موجود في المسار الصحيح
3. تحقق من بنية JSON

### المشكلة: RBAC لا يعمل

**الحل:**
1. تأكد من تمرير `userRoles` بشكل صحيح
2. تحقق من `rbac_required` في `IA_MAP.json`
3. راجع `utils/rbac.ts`

### المشكلة: Pinned/Recent لا يحفظ

**الحل:**
1. تحقق من أن `localStorage` متاح (لا يعمل في SSR)
2. تأكد من استخدام `'use client'` في المكونات
3. تحقق من Console للأخطاء

## الدعم

للمزيد من المعلومات:
- راجع `README.md`
- راجع `IMPLEMENTATION_SUMMARY.md`
- راجع `IA_MAP.json` لفهم بنية اللوحات

