# WEB-SITE Specification (bthwani.com)

## 1. Scope

- Surface: **WEB-SITE** â€” https://bthwani.com.
- Goal: Acquisition, education, and redirection to apps / WEB-APP.

## 2. Content Types

- Marketing pages (home, services, partners, captains).
- Trust & compliance pages (about, legal, privacy, security posture).
- Links/deep-links to:
  - Mobile apps (APP-USER, APP-PARTNER, APP-CAPTAIN, APP-FIELD).
  - WEB-APP (PWA) when appropriate.

## 3. Non-Goals

- No transactional flows (orders, bookings, payments) â€” those live in apps/WEB-APP + API services.
- No authenticated dashboards â€” those live under dashboards/.

## 4. Dependencies & Integration

- Uses shared components from shared/ui/ (and future libs/shared-ui/).
- Should follow GOV-02 design system rules (designsystem/).
- SEO and security headers should be aligned with templates in security_headers/.

## 5. Tech Stack & Configuration

- **Tech Stack**: Next.js 14 (App Router) with Static Export (SSG)
- **Localization**: `next-intl` with `/ar` and `/en` subpaths (default: Arabic RTL)
- **Analytics**: Plausible (privacy-focused, GDPR compliant)
- **See**: `TECH_STACK.md`, `I18N_STRATEGY.md`, `ERROR_CATALOG.md`

## 6. Implementation Status

✅ **Completed**:
- Tech stack defined (Next.js 14 with SSG)
- Localization strategy implemented (`next-intl` with `/ar` and `/en`)
- Project structure created
- Design system integration ready
- Error catalog created
- Accessibility checklist created

⏳ **In Progress**:
- Content pages implementation
- Analytics integration
- SEO optimization

📝 **Next Steps**:
1. Implement service landing pages
2. Add structured data (Schema.org)
3. Integrate analytics (Plausible)
4. Add entries to `traces/TRACE_TABLE.csv` for routes
