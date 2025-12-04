# Bars & Features v3 Design Guide

## Overview

This guide describes the Bars & Features v3 system for the BThwani Platform dashboards. The system provides a comprehensive set of UI bars, components, and features that enhance the dashboard experience while maintaining security, accessibility, and performance standards.

## Architecture

### Core Components

1. **Bars**: Contextual UI components that appear in different positions (top, context, modal)
2. **Shell**: The main dashboard container that orchestrates bars and features
3. **Registry**: Central registry mapping bars to their configurations and placements
4. **Feature Flags**: Runtime configuration for enabling/disabling features

### File Structure

```
dashboards/_shared/
├── bars/
│   ├── sys/          # System bars (Gates, Search, Step-Up, etc.)
│   ├── nav/          # Navigation bars (Scope Switch)
│   ├── privacy/      # Privacy bars
│   ├── table/        # Table toolbars
│   ├── form/         # Form toolbars
│   ├── release/      # Release management
│   ├── incident/     # Incident management
│   ├── rbac/         # RBAC visualizer
│   ├── web/          # Web headers
│   ├── jobs/         # Jobs queue
│   └── fin/          # Finance bars (Ledger, Settlement)
├── components/
│   ├── CommandPalette.tsx
│   ├── OmniInspector.tsx
│   ├── SavedViews.tsx
│   ├── TabManager.tsx
│   ├── TabsWarehouse.tsx
│   └── DashboardShell.tsx
├── BARS_REGISTRY.json
└── FEATURE_FLAGS.json
```

## Bars

### System Bars (Top Bar)

#### BAR.SYS.GATES
- **Purpose**: Display system gates status and requirements
- **Placement**: Top bar
- **Visibility**: admin, ops, support, security, dev
- **Actions**: View guards panel, view last run
- **Telemetry**: `ui.guard_violations`, `ui.time_to_action_sec_p75`

#### BAR.SYS.SEARCH
- **Purpose**: Universal search across services and screens
- **Placement**: Top bar
- **Visibility**: All surfaces
- **Actions**: Search, export search results (step-up required)
- **Shortcut**: Ctrl/⌘+K
- **Telemetry**: `ui.search_queries`, `ui.search_time_to_result_p75`

#### BAR.SYS.STEP_UP
- **Purpose**: Step-up authentication for sensitive actions
- **Placement**: Modal
- **Visibility**: Triggered on demand
- **Actions**: Verify step-up token
- **Telemetry**: `ui.stepup_requests`, `ui.stepup_success_rate`

#### BAR.NAV.SCOPE_SWITCH
- **Purpose**: Switch between scopes (region, city, service)
- **Placement**: Top bar
- **Visibility**: admin, ops, support, security, dev
- **Actions**: Switch scope
- **Telemetry**: `ui.scope_switches`

#### BAR.SYS.FEATURE_FLAGS
- **Purpose**: Manage and view feature flags
- **Placement**: Top bar
- **Visibility**: admin, dev, ops
- **Actions**: Toggle flags (step-up required), view flags
- **Telemetry**: `ui.feature_flag_toggles`

#### BAR.SYS.HELP
- **Purpose**: Contextual help and documentation
- **Placement**: Top-right
- **Visibility**: All surfaces
- **Actions**: Open help
- **Telemetry**: `ui.help_requests`

### Context Bars

#### BAR.PRIVACY
- **Purpose**: Privacy status and PII masking
- **Placement**: Context (conditional)
- **Visibility**: All surfaces (conditional on sensitive screens)
- **Actions**: Toggle masking (step-up required), view privacy policy
- **Telemetry**: `ui.privacy_mask_toggles`, `ui.export_masked_rate`

#### BAR.TBL.TOOLBAR
- **Purpose**: Table operations (filter, sort, export)
- **Placement**: Context (conditional)
- **Visibility**: All surfaces (conditional on table screens)
- **Actions**: Export (step-up required), filter, sort
- **Telemetry**: `ui.table_exports`, `ui.table_filters`

#### BAR.FORM.TOOLBAR
- **Purpose**: Form operations (save, validate, reset)
- **Placement**: Context (conditional)
- **Visibility**: All surfaces (conditional on form screens)
- **Actions**: Save, validate, reset
- **Telemetry**: `ui.form_saves`, `ui.form_validation_errors`

### Finance Bars (Finance Surface Only)

#### BAR.FIN.LEDGER
- **Purpose**: Financial ledger operations
- **Placement**: Context
- **Visibility**: finance surface only
- **Actions**: View ledger (step-up required), export (step-up + dual-sign)
- **Telemetry**: `ui.ledger_views`, `ui.ledger_exports`

#### BAR.FIN.SETTLEMENT
- **Purpose**: Settlement operations and approvals
- **Placement**: Context
- **Visibility**: finance surface only
- **Actions**: View settlements (step-up required), approve (step-up + dual-sign)
- **Telemetry**: `ui.settlement_views`, `ui.settlement_approvals`

## Features

### Command Palette

- **Shortcut**: Ctrl/⌘+K
- **Purpose**: Quick access to navigation, actions, and settings
- **Commands**:
  - Navigation: Go to admin, finance, etc.
  - Actions: New order, export masked data
  - Settings: Toggle sensitive mode

### Omni-Inspector

- **Purpose**: Inspect entity details (relations, audit trail, variables, evidence)
- **Access**: Right-side drawer
- **Tabs**: Relations, Audit, Variables, Evidence

### Saved Views 2.0

- **Purpose**: Save and restore view configurations
- **Features**:
  - Role/scope-based views
  - Default view assignment
  - Shared views
  - Per-role/scope filtering

### Tab Manager

- **Purpose**: Manage dashboard tabs
- **Features**:
  - Pin/unpin tabs
  - Drag-and-drop reordering
  - Badge counters
  - Tab warehouse integration

## RBAC Integration

Each bar action is mapped to RBAC roles via `RBAC_MATRIX.csv`:

- `*`: All roles
- Specific roles: `admin`, `ops`, `support`, `security`, `dev`, `finance`
- Step-up required actions are enforced via `StepUpGuard`

## Step-Up Authentication

Sensitive actions require step-up authentication:

1. **Step-Up Required**: User must verify with token
2. **Dual-Sign Required**: Financial actions require two approvals
3. **Session Window**: 5 minutes (configurable)

## Telemetry

All bars emit telemetry events:

- `ui.guard_violations`
- `ui.time_to_action_sec_p75`
- `ui.export_masked_rate`
- `ui.bulk_dry_run_rate`
- And more (see `BARS_SPEC.json` for complete list)

## Feature Flags

Feature flags control feature availability:

- `tabs_scroller`: Enable tab scrolling
- `split_view_master_detail`: Enable split view
- `peek_drawer`: Enable peek drawer
- `saved_views_v2`: Enable saved views 2.0
- `command_palette_v2`: Enable command palette v2
- And more (see `FEATURE_FLAGS.json`)

## Usage Examples

### Basic Dashboard Shell

```tsx
import { DashboardShell } from '@/dashboards/_shared';

export default function AdminDashboard() {
  return (
    <DashboardShell surface="admin" role="admin" scope="service">
      <YourDashboardContent />
    </DashboardShell>
  );
}
```

### Custom Bar Integration

```tsx
import { GatesBar, SearchBar } from '@/dashboards/_shared';

export default function CustomLayout() {
  return (
    <div>
      <GatesBar />
      <SearchBar />
      <YourContent />
    </div>
  );
}
```

## Accessibility

All bars follow WCAG AA standards:

- Proper ARIA labels and roles
- Keyboard navigation
- Screen reader support
- RTL support (Arabic/English)

## Performance

- LCP ≤ 2000ms
- INP ≤ 150ms
- CLS ≤ 0.10

## Security

- All exports are masked by default (OPA enforced)
- Step-up required for sensitive actions
- Dual-sign for financial operations
- RBAC/ABAC enforcement

## Best Practices

1. **Conditional Rendering**: Use visibility conditions to show bars only when needed
2. **Telemetry**: Emit telemetry events for all user actions
3. **Error Handling**: Handle API failures gracefully
4. **Loading States**: Show loading indicators during async operations
5. **RTL Support**: Always test with RTL enabled

## Troubleshooting

### Bar Not Showing

1. Check `surface_scope` in `BARS_SPEC.json`
2. Verify RBAC role in `RBAC_MATRIX.csv`
3. Check visibility conditions
4. Verify feature flags are enabled

### Step-Up Not Triggering

1. Check action configuration in `BARS_SPEC.json`
2. Verify `StepUpGuard` is applied
3. Check RBAC permissions

### Performance Issues

1. Check telemetry events (may indicate slow API calls)
2. Verify lazy loading for conditional bars
3. Check bundle size

## Future Enhancements

- Machine learning for personalized bar placement
- Advanced analytics dashboard
- Custom bar builder
- Bar templates library

