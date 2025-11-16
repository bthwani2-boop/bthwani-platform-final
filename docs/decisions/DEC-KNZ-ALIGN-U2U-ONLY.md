# DEC-KNZ-ALIGN-U2U-ONLY

## Decision

KNZ (Marketplace) is a **user-to-user (U2U)** marketplace only. All buying and selling journeys for KNZ live **inside APP-USER**. KNZ does **not** integrate with APP-PARTNER and does **not** support coupons, discounts, or incentives.

## Context

- KNZ v1.1 defines KNZ as a marketplace where:
  - Both buyer and seller are regular users on APP-USER.
  - Listings are created and managed by users, not stores/partners.
  - Payments and escrow flows are handled via WLT/ARB with Wallet=Ledger invariants.
- Previous drafts included conceptual screens and flows for **APP-PARTNER ↔ KNZ** and optional coupon/discount toggles, which **do not match** the intended KNZ U2U model.

## Details

1. **Applications & Surfaces**
   - **APP-USER**:
     - Hosts both buyer and seller journeys under a single KNZ feature (`features/knz`).
     - Screens are cataloged as `APP-USER-KNZ-xx` (home, categories, search, listing details, my listings, seller orders, messages, etc.).
   - **APP-PARTNER**:
     - Has **no KNZ-specific screens, routes, or APIs**.
     - KNZ must not appear as a tab or module in APP-PARTNER.
   - **Dashboards**:
     - Admin/OPS/CRM dashboards interact with KNZ via KNZ-specific screens and APIs (categories, fees, moderation, abuse, conversations).

2. **RBAC**
   - End-user roles:
     - KNZ uses **`user`** role only (buyer and seller are the same role; the difference is contextual).
     - Optional feature flag can be added (e.g., `can_sell_in_knz`) but no separate partner role.
   - Admin roles:
     - `admin`, `ops_agent`, `ops_manager`, `crm_agent`, `crm_manager`, `finance_admin` for dashboards.
   - No roles like `partner_owner` or `partner_manager` are associated with KNZ screens or APIs.

3. **Coupons & Discounts**
   - KNZ does **not** support coupons or discounts:
     - No `coupon_code`, `discount_amount`, or `discount_pct` fields in KNZ DTOs or OpenAPI schemas.
     - No KNZ-specific coupon runtime vars.
   - KNZ pricing is limited to:
     - `unit_price`, `quantity`, `subtotal`, `fee`, `total` (+ escrow and fee profile metadata).
   - Any global `VAR_COUPONS_ENABLED` remains unused by KNZ and must not be consumed in KNZ code paths.

4. **Screen Catalog & Governance**
   - KNZ screens are defined in `docs/knz/KNZ_SCREENS_CATALOG.csv` with prefixes:
     - `APP-USER-KNZ-xx`, `DASH-ADMIN-KNZ-xx`, `DASH-OPS-KNZ-xx`, `DASH-CRM-KNZ-xx`, `WEB-APP-KNZ-xx`.
   - There must be **no** `APP-PARTNER-KNZ-xx` entries in any `SCREENS_CATALOG.csv`.
   - RBAC mapping for KNZ is tracked in `docs/security/RBAC_MATRIX_KNZ.csv`.

## Consequences

- Any existing or future attempts to:
  - Add KNZ tabs or screens under APP-PARTNER, or
  - Introduce coupons/discounts into KNZ
  **must be rejected** unless this decision is explicitly revisited and superseded.
- KNZ development in code and docs should:
  - Focus exclusively on U2U flows within APP-USER.
  - Use DSH/WLT/ARB only for delivery/escrow/payment integration, not for partner surfaces.

## Status

- **Status**: ACCEPTED  
- **Applies to**: KNZ v1.1 and subsequent minor revisions until explicitly changed.


