# Web Surfaces Summary

## 1. Surfaces

- **WEB-APP**: pp.bthwani.com (PWA) â€” documented in web/webapp/SERVICES.md.
- **WEB-SITE**: thwani.com (marketing site) â€” future-facing, to be captured under web/website/.

## 2. Relationship to Services

- **DSH (SRV-DSH-01)**: Exposed via WEB-APP in ull mode (checkout + tracking) â€” toggle: VAR_WEBAPP_FEATURE_DSH_MODE.
- **KNZ (SRV-KNZ-01)**: Exposed via WEB-APP in rowse_only mode â€” toggle: VAR_WEBAPP_FEATURE_KNZ_MODE.
- **AMN (SRV-AMN-01)**: Exposed via WEB-APP in info_only mode â€” toggle: VAR_WEBAPP_FEATURE_AMN_MODE.
- **KWD (SRV-KWD-01)**: Exposed via WEB-APP in search_details_only mode â€” toggle: VAR_WEBAPP_FEATURE_KWD_MODE.
- **MRF (SRV-MRF-01)**: Exposed via WEB-APP in ull mode â€” toggle: VAR_WEBAPP_FEATURE_MRF_MODE.
- **ESF (SRV-ESF-01)**: Exposed via WEB-APP in ull mode â€” toggle: VAR_WEBAPP_FEATURE_ESF_MODE.
- **SND (SRV-SND-01)**: Exposed via WEB-APP in ull mode â€” toggle: VAR_WEBAPP_FEATURE_SND_MODE.
- **ARB (SRV-ARB-01)**: Exposed via WEB-APP in ull mode â€” toggle: VAR_WEBAPP_FEATURE_ARB_MODE.
- **WLT (SRV-WLT-01)**: Exposed via WEB-APP in embedded_only mode (within DSH checkout) â€” toggle: VAR_WEBAPP_FEATURE_WLT_MODE.

## 3. Runtime Control (High Level)

- All web exposure is driven by runtime vars VAR_WEBAPP_FEATURE_* (no hard-coded enable/disable in code).
- Changes are logged via webapp.service_mode_change.
- Deep links and session flow are described in web/webapp/SERVICES.md.

## 4. Governance Pointers

- Host-level policies, SEO, security headers: web/README.md + security_headers/ (templates).
- Service capabilities and surfaces: docs/SERVICES_MATRIX.md.
- Overall repo structure: docs/REPO_MAP.md, docs/STRUCTURE_GUIDE.md.
