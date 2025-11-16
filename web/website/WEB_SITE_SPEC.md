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

## 5. Open Questions / TBD

- Exact tech stack (static site vs Next.js app).
- Localization strategy (ar/en) and routing (/ar, /en).
- Analytics and tracking (privacy-compliant).

## 6. Next Steps

1. Finalize sitemap (WEB_SITE_SITEMAP.md).
2. Choose stack and bootstrap project under web/website/.
3. Wire to design system and shared UI components.
4. Add entries to docs/SERVICES_MATRIX.md for WEB-SITE where applicable.
