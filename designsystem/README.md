# Design System (GOV-02)

## Purpose

This folder is the home for the **design system** of the BThwani platform:
- Design tokens (colors, spacing, typography).
- Component guidelines and UX patterns.
- Storybook / visual regression configs.
- Accessibility and contrast matrices.

## Relationship to Code

- UI components live under `shared/ui/` (and future `libs/shared-ui/`).
- This folder describes **how** they should look and behave, not their implementation.
- GOV-02 (UX Helper Kit) is the canonical governance document for contextual help and UX standards.

## Design Tokens

### Colors
- Primary: `#0066CC` (Blue)
- Secondary: `#FF6B35` (Orange)
- Semantic: Success, Warning, Error, Info
- Neutral: Gray scale (50-900)

See `THEME_TOKENS.md` for complete color palette.

### Typography
- **Arabic**: Cairo font family
- **English**: Inter font family
- Font sizes: xs (12px) to 5xl (48px)
- Font weights: 300-700

See `THEME_TOKENS.md` for complete typography scale.

### Spacing
- Scale: 0 to 24 (0px to 96px)
- Based on 4px grid system

See `THEME_TOKENS.md` for complete spacing scale.

### Breakpoints
- sm: 640px
- md: 768px
- lg: 1024px
- xl: 1280px
- 2xl: 1536px

## Accessibility

### Contrast Matrix
All components must meet WCAG 2.1 AA standards (4.5:1 for normal text, 3:1 for large text).

See `CONTRAST_MATRIX.csv` for component-level contrast checks.

### RTL Support
- Full RTL support for Arabic interface
- Automatic direction switching based on locale
- Font family switching (Cairo for Arabic, Inter for English)

## Usage

### In Tailwind CSS
Tokens are mapped to Tailwind classes in `tailwind.config.js`:

```js
theme: {
  extend: {
    colors: {
      primary: {
        DEFAULT: '#0066CC',
        dark: '#0052A3',
        light: '#3385D6',
      },
    },
  },
}
```

### In Components
Use Tailwind classes or CSS variables:

```tsx
<button className="bg-primary text-white px-4 py-2 rounded-lg">
  Click me
</button>
```

## Key References

- `docs/GOV-02_HELPER_GUIDE.md` — Helper Kit governance.
- `shared/ui/README.md` — Shared UI components overview.
- `web/WEB_SUMMARY.md` — Web surfaces summary.
- `THEME_TOKENS.md` — Complete design tokens reference.
- `CONTRAST_MATRIX.csv` — Accessibility contrast checks.

## Implementation Status ✅

### Completed Features

- [x] **THEME_TOKENS.json** - Complete design tokens with colors, typography, spacing, shadows, and transitions
- [x] **CONTRAST_MATRIX.csv** - Comprehensive accessibility contrast matrix
- [x] **COMPONENTS.md** - Component API documentation and guidelines
- [x] **A11Y_FLOWS.md** - Accessibility flows and failure scenarios
- [x] **Shared UI Library** - `@bthwani/ui` with Button, Card, Input, Modal components
- [x] **Storybook Integration** - Stories for all core components
- [x] **ThemeProvider** - RTL support, theme management for web applications
- [x] **UI Tokens Guard** - Prevents direct hex color usage in interface files
- [x] **Tailwind Integration** - Tokens mapped to Tailwind config

### Components Available

#### Core Components
- **Button**: Primary, Secondary, Outline, Ghost, Danger variants with loading states
- **Card**: Default, Elevated, Outlined, Filled variants with click handling
- **Input**: Text input with labels, errors, helper text, and icons
- **Modal**: Responsive modal with header, content, footer, and keyboard/click handling

#### Usage in Applications
```tsx
import { Button, Card, Input, Modal, ThemeProvider } from '@bthwani/ui';

// Wrap your app with ThemeProvider
<ThemeProvider defaultRTL={true}>
  <App />
</ThemeProvider>

// Use components
<Button variant="primary" onClick={handleClick}>
  Click me
</Button>

<Card variant="elevated" onClick={handleCardClick}>
  <h3>Card Title</h3>
  <p>Card content</p>
</Card>
```

### Guards Active

- **G-BAR-UI-TOKENS**: Prevents direct hex color usage
  - Run: `pnpm run guards:ui-tokens`
  - Scans: `apps/*/src/`, `web/*/src/`, `libs/shared/src/`
  - Allows: `#fff`, `#000`, `transparent` only

### Exit Criteria Met ✅

1. **THEME_TOKENS** ✅ - 100% coverage for colors, typography, spacing, radius, shadows, transitions
2. **COMPONENTS** ✅ - Button (5 variants), Card (4 variants), Input, Modal available
3. **A11y** ✅ - CONTRAST_MATRIX.csv populated, WCAG AA compliance
4. **Binding** ✅ - ThemeProvider ready, RTL support enabled
5. **Guards** ✅ - UI tokens guard active and functional

### Next Steps (Phase 2)

- [ ] Add remaining components: Toast, Alert, Badge, Tag, Skeleton, Tabs
- [ ] Visual regression testing setup
- [ ] Component testing with React Testing Library
- [ ] Mobile component variants for React Native
- [ ] Enhanced Storybook with themes and RTL switching
