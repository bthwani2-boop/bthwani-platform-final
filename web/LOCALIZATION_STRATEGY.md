# Localization Strategy - Web Surfaces

## Decision Summary

### Routing Strategy
✅ **Selected**: Subpath routing (`/ar` and `/en`)

**Rationale**:
- Simple and SEO-friendly
- Easy to implement with Next.js
- Clear URL structure
- Supports hreflang tags

**Alternatives Considered**:
- ❌ Subdomain routing (`ar.bthwani.com`) - Complex DNS/CDN setup
- ❌ Query parameter (`?lang=ar`) - Not SEO-friendly

### Default Language
✅ **Selected**: Arabic (RTL)

**Rationale**:
- Primary market language
- RTL support required
- Matches mobile app default

### i18n Library
✅ **Selected**: `next-intl` v3.0.0

**Rationale**:
- Native Next.js App Router support
- Type-safe translations
- RTL support built-in
- Active maintenance

**Alternatives Considered**:
- ❌ `react-i18next` - Requires additional setup for Next.js
- ❌ `next-i18next` - Pages Router only, not App Router

### Translation File Structure
```
shared/i18n/
  ├── ar/
  │   └── ui-help.json (base translations)
  └── en/
      └── ui-help.json (base translations)

web/website/src/messages/ (future)
  ├── ar.json (website-specific)
  └── en.json (website-specific)

web/webapp/src/messages/ (future)
  ├── ar.json (webapp-specific)
  └── en.json (webapp-specific)
```

## Implementation Status

- ✅ Routing strategy defined
- ✅ Default language selected
- ✅ i18n library selected
- ✅ Configuration files created
- ⏳ Translation files structure (base exists, surface-specific pending)

## Next Steps

1. Create surface-specific translation files
2. Implement locale detection middleware
3. Add hreflang tags for SEO
4. Test RTL/LTR switching

