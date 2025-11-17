# Internationalization Strategy - Website

## Overview
The website uses `next-intl` for internationalization with Arabic (RTL) as the default language and English (LTR) as fallback.

## Routing Strategy
- **Subpath Routing**: `/ar` and `/en` subpaths
  - Arabic: `https://bthwani.com/ar/services`
  - English: `https://bthwani.com/en/services`
- **Default Redirect**: Root `/` redirects to `/ar` (Arabic)
- **Locale Detection**: Browser language detection with fallback to Arabic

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
  /services
  /pricing
  /about
  ...
  
/en (English - LTR)
  /services
  /pricing
  /about
  ...
```

## Translation Files
- Base translations: `shared/i18n/ar/ui-help.json`
- Base translations: `shared/i18n/en/ui-help.json`
- Website-specific translations: `src/messages/{locale}.json` (future)

## Usage Example
```tsx
import { useTranslations } from 'next-intl';

export default function HomePage() {
  const t = useTranslations('HomePage');
  
  return (
    <div>
      <h1>{t('title')}</h1>
      <p>{t('description')}</p>
    </div>
  );
}
```

## SEO Considerations
- **Hreflang Tags**: Automatic hreflang tags for `/ar` and `/en`
- **Canonical URLs**: Self-referencing canonical tags per locale
- **Structured Data**: Locale-aware Schema.org markup

