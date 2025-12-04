# Dashboard Shared Components

This directory contains shared components, bars, and features for all BThwani Platform dashboards.

## Structure

```
dashboards/_shared/
├── bars/                    # Bar components
│   ├── sys/                # System bars
│   ├── nav/                # Navigation bars
│   ├── privacy/            # Privacy bars
│   ├── table/              # Table toolbars
│   ├── form/               # Form toolbars
│   ├── release/            # Release management
│   ├── incident/           # Incident management
│   ├── rbac/               # RBAC visualizer
│   ├── web/                # Web headers
│   ├── jobs/               # Jobs queue
│   └── fin/                # Finance bars
├── components/             # Core features
│   ├── CommandPalette.tsx
│   ├── OmniInspector.tsx
│   ├── SavedViews.tsx
│   ├── TabManager.tsx
│   ├── TabsWarehouse.tsx
│   └── DashboardShell.tsx
├── services/              # Business logic services
│   ├── rbac.service.ts    # RBAC integration
│   ├── stepup.service.ts  # Step-up authentication
│   └── index.ts
├── hooks/                  # React hooks
│   ├── useBarAction.ts    # Bar action hook with RBAC/Step-Up
│   └── index.ts
├── BARS_REGISTRY.json      # Bar registry
├── FEATURE_FLAGS.json      # Feature flags
└── index.ts                # Exports
```

## Quick Start

```tsx
import { DashboardShell } from '@/dashboards/_shared';

export default function MyDashboard() {
  return (
    <DashboardShell surface="admin" role="admin" scope="service">
      <YourContent />
    </DashboardShell>
  );
}
```

## Using Bar Actions with RBAC/Step-Up

```tsx
import { useBarAction } from '@/dashboards/_shared/hooks';

function MyComponent() {
  const { execute, isLoading, error } = useBarAction({
    barId: 'BAR.TBL.TOOLBAR',
    actionId: 'export_table',
    userRole: 'admin',
    screenId: 'DASH_ADMIN_ORDERS',
    onAction: async () => {
      // Your export logic
      await exportTable();
    },
    onStepUpRequired: (action, reason) => {
      // Handle step-up modal
      setStepUpRequired(true);
    },
  });

  return (
    <button onClick={execute} disabled={isLoading}>
      {isLoading ? 'Exporting...' : 'Export'}
    </button>
  );
}
```

## Services

### RBAC Service

```tsx
import { rbacService } from '@/dashboards/_shared/services';

// Check if user can view bar
const canView = await rbacService.canViewBar('BAR.SYS.GATES', 'admin', 'admin');

// Check if user can perform action
const permission = await rbacService.checkBarAction(
  'BAR.TBL.TOOLBAR',
  'export_table',
  'admin',
  'DASH_ADMIN_ORDERS'
);
```

### Step-Up Service

```tsx
import { stepUpService } from '@/dashboards/_shared/services';

// Check if step-up is required
const requirement = await stepUpService.requireStepUp('BAR.TBL.TOOLBAR', 'export_table', 'admin');

// Verify token
const verified = await stepUpService.verifyStepUp(token, {
  action: 'export_table',
  reason: 'Data export',
});

// Check session validity
const isValid = stepUpService.isSessionValid('export_table');
```

## Documentation

- **[DASHBOARD_ARCHITECTURE_DETAILED.md](../DASHBOARD_ARCHITECTURE_DETAILED.md)** - ✅ **الوثيقة المعتمدة** - شرح شامل لجميع مكونات لوحة التحكم (845 سطر)
- [BARS_DESIGN_GUIDE.md](../../docs/BARS_DESIGN_GUIDE.md) - Complete design guide
- [BARS_IMPLEMENTATION_REPORT.md](../../reports/dash-00/p2/BARS_IMPLEMENTATION_REPORT.md) - Implementation report

## Specifications

- [BARS_SPEC.json](../../BARS_SPEC.json) - Bar specifications
- [BARS_REGISTRY.json](./BARS_REGISTRY.json) - Bar registry
- [FEATURE_FLAGS.json](./FEATURE_FLAGS.json) - Feature flags

## Features

- ✅ 16 Bars (System, Context, Finance)
- ✅ Command Palette (Ctrl/⌘+K)
- ✅ Omni-Inspector
- ✅ Saved Views 2.0
- ✅ Tab Manager
- ✅ Tabs Warehouse
- ✅ Full RTL support
- ✅ WCAG AA compliant
- ✅ RBAC/ABAC integration
- ✅ Step-Up authentication
- ✅ i18n support (ar/en)
