# Web Specification Review

## 1. Scope

This document reviews the current specification status for the web surfaces (web/), focusing on:
- The PWA surface pp.bthwani.com (WEB-APP).
- The marketing site thwani.com (WEB-SITE, future work).

## 2. Current State (WEB-APP)

- Canonical document: web/webapp/SERVICES.md.
- The WEB-APP mirrors the **APP-USER** mobile app and uses the same feature toggles:
  - DSH, KNZ, AMN, KWD, MRF, ESF, SND, ARB, WLT.
- Each service has a default mode and a runtime variable VAR_WEBAPP_FEATURE_* that controls exposure.
- Governance rule: **no service is enabled/disabled via code or hard-coded constants** â€” all changes go through runtime vars.

## 3. Gaps / TBD

- web/website/ (marketing) is not yet structured as a separate surface (WEB-SITE):
  - Needs:
    - Information architecture (IA).
    - SEO & landing flows.
    - Mapping to services (mostly read-only / acquisition flows).
- No dedicated docs yet for:
  - Error catalog for WEB-APP.
  - Web-specific accessibility checklist (can be anchored to GOV-02 / UX Helper Kit).

## 4. Recommended Next Steps

1. **Stabilize WEB-APP spec as SSoT**
   - Treat web/webapp/SERVICES.md as the canonical contract for WEB-APP exposure.
   - Link it explicitly from:
     - docs/REPO_MAP.md (WEB section).
     - docs/SERVICES_MATRIX.md (surfaces column for each service).

2. **Introduce WEB-SITE structure under web/website/**
   - Create:
     - web/website/WEB_SITE_SITEMAP.md (routes, SEO, entry points).
     - web/website/WEB_SITE_SPEC.md (content types, CTAs, tracking).

3. **Connect Web â†” Design System**
   - Ensure all web surfaces consume components from shared/ui/ (and future designsystem/).
   - Document this in designsystem/README.md and shared/ui/README.md.

4. **Traceability & Guards**
   - For each web route, ensure there is a corresponding trace entry in 	races/TRACE_TABLE.csv where applicable.
   - Add web-specific checks in guards (e.g., scripts/guard_web_surfaces.py) to ensure:
     - Every VAR_WEBAPP_FEATURE_* used in code exists in untime/RUNTIME_VARS_CATALOG.csv.
     - No hard-coded feature flags exist in the web code.

## 5. Status

- WEB-APP: **documented and wired to services via runtime vars**, needs hardening of traceability and design system integration.
- WEB-SITE: **planned**, directory reserved (web/website/) but specification to be authored.
