# Internationalization Strategy - Web App

## Overview
The web app uses `next-intl` for internationalization with Arabic (RTL) as the default language and English (LTR) as fallback.

## Routing Strategy
- **Subpath Routing**: `/ar` and `/en` subpaths
  - Arabic: `https://app.bthwani.com/ar/dsh`
  - English: `https://app.bthwani.com/en/dsh`
- **Default Redirect**: Root `/` redirects to `/ar` (Arabic)
- **Locale Detection**: Browser language detection with fallback to Arabic
- **Session Persistence**: Locale preference stored in user session

## Implementation
- **Library**: `next-intl` v3.0.0
- **Configuration**: `i18n.config.ts`
- **Messages**: `shared/i18n/{locale}/ui-help.json`
- **RTL Support**: Automatic direction based on locale

## Locale Structure
```
/ (root)
  → Redirects to /ar
  
/ar (Arabic - RTL)
  /dsh
  /knz
  /orders
  /profile
  ...
  
/en (English - LTR)
  /dsh
  /knz
  /orders
  /profile
  ...
```

## Translation Files
- Base translations: `shared/i18n/ar/ui-help.json`
- Base translations: `shared/i18n/en/ui-help.json`
- Web app-specific translations: `src/messages/{locale}.json` (future)

## Usage Example
```tsx
import { useTranslations } from 'next-intl';

export default function OrdersPage() {
  const t = useTranslations('Orders');
  
  return (
    <div>
      <h1>{t('title')}</h1>
      <p>{t('emptyState')}</p>
    </div>
  );
}
```

## Deep Links
- Deep links preserve locale: `https://app.bthwani.com/ar/dsh?utm=site`
- Guest users: Redirected to sign-in with locale preserved
- Logged-in users: Use locale from user preferences

