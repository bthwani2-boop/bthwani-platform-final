## STRUCTURE_GUIDE

Ù‡Ø°Ø§ Ø§Ù„Ù…Ù„Ù ÙŠÙ‚Ø¯Ù‘Ù… Ù†Ø¸Ø±Ø© Ù‡ÙŠÙƒÙ„ÙŠØ© Ø¹Ø§Ù„ÙŠØ© Ø§Ù„Ù…Ø³ØªÙˆÙ‰ Ù„Ù„Ø±ÙŠØ¨ÙˆØŒ ÙˆÙŠØ¹Ù…Ù„ ÙƒÙ€ SSoT ØªÙ†Ø¸ÙŠÙ…ÙŠ Ù„Ø´Ø¬Ø±Ø© Ø§Ù„Ø³ÙˆØ±Ø³.

> ÙÙŠ Ø­Ø§Ù„ ØªØ¹Ø§Ø±Ø¶ Ø£ÙŠ Ø¬Ø²Ø¡ Ù…Ù† Ù‡Ø°Ø§ Ø§Ù„Ù…Ù„Ù Ù…Ø¹ Ù‚Ø±Ø§Ø±Ø§Øª SSoT Ù…ÙˆØ«Ù‚Ø© ÙÙŠ `registry/SSOT_INDEX.json` Ø£Ùˆ Ù…Ø³ØªÙ†Ø¯Ø§Øª DEC/Waves Ù…Ø¹ØªÙ…Ø¯Ø©ØŒ ØªÙØ¹ØªØ¨Ø± ØªÙ„Ùƒ Ø§Ù„Ù‚Ø±Ø§Ø±Ø§Øª Ø£Ø¹Ù„Ù‰ Ø£ÙˆÙ„ÙˆÙŠØ©ØŒ ÙˆÙŠÙØ­Ø¯Ù‘ÙŽØ« Ù‡Ø°Ø§ Ø§Ù„Ù…Ù„Ù Ù„ÙŠØªÙ…Ø§Ø´Ù‰ Ù…Ø¹Ù‡Ø§.

---

## 1. ROOT_LAYOUT (CURRENT SNAPSHOT)

- **Ø§Ù„Ø¬Ø°Ø±** ÙŠØ­ØªÙˆÙŠ Ø§Ù„Ù…Ø¬Ù„Ø¯Ø§Øª Ø§Ù„Ø±Ø¦ÙŠØ³ÙŠØ© Ø§Ù„ØªØ§Ù„ÙŠØ©:

  - `src/` â€“ ÙƒÙˆØ¯ NestJS Ø§Ù„ØªØ´ØºÙŠÙ„ÙŠØŒ Ù…Ø¹ Ø§Ù„Ø®Ø¯Ù…Ø§Øª ØªØ­Øª `src/modules/<service_folder>/`.
  - `apps/` â€“ ÙƒØªØ§Ù„ÙˆØ¬Ø§Øª Ø´Ø§Ø´Ø§Øª Ø§Ù„ØªØ·Ø¨ÙŠÙ‚Ø§Øª (USER, PARTNER, CAPTAIN, FIELD).
  - `dashboards/` â€“ ÙƒØªØ§Ù„ÙˆØ¬Ø§Øª Ø´Ø§Ø´Ø§Øª Ø§Ù„Ù„ÙˆØ­Ø§Øª + Ø­Ø±Ø§Ø³ YAML ÙÙŠ `dashboards/guards/`.
  - `oas/` â€“ Ù…Ù„ÙØ§Øª OpenAPI Ù„ÙƒÙ„ Ø®Ø¯Ù…Ø© + master.
  - `docs/` â€“ Ù…Ø¹Ù…Ø§Ø±ÙŠØ©ØŒ Ø­ÙˆÙƒÙ…Ø©ØŒ explainarØŒ STANDARDSØŒ ReposiGOVØŒ Ù‡Ø°Ø§ Ø§Ù„Ø¯Ù„ÙŠÙ„ ÙˆÙ…Ù„ÙØ§Øª Ø§Ù„ØªÙ†Ø¸ÙŠÙ… Ø§Ù„Ø£Ø®Ø±Ù‰.
  - `registry/` â€“ SSoT Ù„Ù„Ø®Ø¯Ù…Ø§Øª ÙˆØ§Ù„Ø£Ø³Ø·Ø­ (`SSOT_INDEX.json`, `APPROVALS_LOG.md`).
  - `runtime/` â€“ `RUNTIME_VARS_CATALOG.csv` ÙˆØºÙŠØ±Ù‡Ø§ Ù…Ù† Ù…Ù„ÙØ§Øª Ø§Ù„ØªØ´ØºÙŠÙ„ (Ù…Ø³ØªÙ‚Ø¨Ù„Ø§Ù‹ env_templates/feature_flags).
  - `shared/` â€“ Ù…ÙƒÙˆÙ†Ø§Øª UI Ù…Ø´ØªØ±ÙƒØ© ÙˆÙ…Ù„ÙØ§Øª ØªØ±Ø¬Ù…Ø©.
  - `scripts/` â€“ Ø³ÙƒØ±Ø¨ØªØ§Øª CI/Waves/OAS/guards/ssot/probes.
  - `tools/` â€“ Ø£Ø¯ÙˆØ§Øª Ø®Ø§Ø±Ø¬ÙŠØ© (gitleaks, oasdiff) ÙˆØ·Ø¨Ù‚Ø© Ø§Ù„Ø£ÙˆØ§Ù…Ø± `tools/commands/` (Ù…Ø³ØªÙ‚Ø¨Ù„Ø§Ù‹).
  - `test/` â€“ Ø§Ø®ØªØ¨Ø§Ø±Ø§Øª E2E/Integration/Performance/Playwright ÙˆØºÙŠØ±Ù‡Ø§.
  - `web/`, `migrations/`, `docker/`, `dist/`, `coverage/`, `traces/`.

> Ø§Ù„ØªÙØ§ØµÙŠÙ„ Ø§Ù„Ø¯Ù‚ÙŠÙ‚Ø© Ù„Ù‚ÙˆØ§Ø¹Ø¯ Ø§Ù„ØªØ³Ù…ÙŠØ© Ù…Ø°ÙƒÙˆØ±Ø© ÙÙŠ `docs/NAMING_CONVENTIONS.md`.

---

## 2. RUNTIME_CODE_SSOT (SERVICES)

- **SSoT Ù„Ù„ÙƒÙˆØ¯ Ø§Ù„ØªØ´ØºÙŠÙ„ÙŠ Ù„Ù„Ø®Ø¯Ù…Ø§Øª**:

  - Ù„ÙƒÙ„ Ø®Ø¯Ù…Ø© Backend Ù…Ø³Ø§Ø± ÙˆØ§Ø­Ø¯ Ø£Ùˆ Ø£ÙƒØ«Ø± **Ù…ÙˆØ«Ù‘Ù‚ ØµØ±Ø§Ø­Ø©Ù‹** ÙÙŠ Ù‡Ø°Ø§ Ø§Ù„Ø¯Ù„ÙŠÙ„ ÙˆÙÙŠ `FILE_MAPPING.csv`:

    ```text
    src/modules/<service_folder>/**          # Ø§Ù„Ù†Ù…Ø· Ø§Ù„Ù‚Ø¯ÙŠÙ…
    services/srv-<code>/src/**              # Ø§Ù„Ù†Ù…Ø· Ø§Ù„Ø¬Ø¯ÙŠØ¯ Ø§Ù„Ù…ÙØ¶Ù‘Ù„
    ```

  - Ø£Ù…Ø«Ù„Ø© (Ø§Ù„Ø­Ø§Ù„Ø© Ø§Ù„ÙØ¹Ù„ÙŠØ© Ø§Ù„Ø¢Ù†):
    - `services/srv-dsh/src/**` â†’ Ø®Ø¯Ù…Ø© SRV-DSH-01 (Ø§Ù„Ù‡ÙŠÙƒÙ„ Ø§Ù„Ø¬Ø¯ÙŠØ¯ Ø§Ù„ÙØ¹Ù‘Ø§Ù„)
    - `src/modules/dsh/dsh.module.ts` â†’ Ø¬Ø³Ø± ØªÙˆØ§ÙÙ‚ Ø±Ø¬Ø¹ÙŠ ÙŠØ±Ø¨Ø· NestJS Ø¨Ù€ `services/srv-dsh`
    - `services/srv-kwd/src/**` â†’ Ø®Ø¯Ù…Ø© SRV-KWD-01 (Ø§Ù„Ù‡ÙŠÙƒÙ„ Ø§Ù„Ø¬Ø¯ÙŠØ¯ Ø§Ù„ÙØ¹Ù‘Ø§Ù„)
    - `src/modules/kwd/kwd.module.ts` â†’ Ø¬Ø³Ø± ØªÙˆØ§ÙÙ‚ Ø±Ø¬Ø¹ÙŠ ÙŠØ±Ø¨Ø· NestJS Ø¨Ù€ `services/srv-kwd`
    - `services/srv-wlt/src/**` â†’ Ø®Ø¯Ù…Ø© SRV-WLT-01 (Ø§Ù„Ù‡ÙŠÙƒÙ„ Ø§Ù„Ø¬Ø¯ÙŠØ¯ Ø§Ù„ÙØ¹Ù‘Ø§Ù„)
    - `src/modules/wlt/wlt.module.ts` â†’ Ø¬Ø³Ø± ØªÙˆØ§ÙÙ‚ Ø±Ø¬Ø¹ÙŠ ÙŠØ±Ø¨Ø· NestJS Ø¨Ù€ `services/srv-wlt`
    - `services/srv-amn/src/**` â†’ Ø®Ø¯Ù…Ø© SRV-AMN-01 (Ø§Ù„Ù‡ÙŠÙƒÙ„ Ø§Ù„Ø¬Ø¯ÙŠØ¯ Ø§Ù„ÙØ¹Ù‘Ø§Ù„)
    - `src/modules/amn/amn.module.ts` â†’ Ø¬Ø³Ø± ØªÙˆØ§ÙÙ‚ Ø±Ø¬Ø¹ÙŠ ÙŠØ±Ø¨Ø· NestJS Ø¨Ù€ `services/srv-amn`
    - `services/srv-arb/src/**` â†’ Ø®Ø¯Ù…Ø© SRV-ARB-01 (Ø§Ù„Ù‡ÙŠÙƒÙ„ Ø§Ù„Ø¬Ø¯ÙŠØ¯ Ø§Ù„ÙØ¹Ù‘Ø§Ù„)
    - `src/modules/arb/arb.module.ts` â†’ Ø¬Ø³Ø± ØªÙˆØ§ÙÙ‚ Ø±Ø¬Ø¹ÙŠ ÙŠØ±Ø¨Ø· NestJS Ø¨Ù€ `services/srv-arb`
    - `services/srv-esf/src/**` â†’ Ø®Ø¯Ù…Ø© SRV-ESF-01 (Ø§Ù„Ù‡ÙŠÙƒÙ„ Ø§Ù„Ø¬Ø¯ÙŠØ¯ Ø§Ù„ÙØ¹Ù‘Ø§Ù„)
    - `src/modules/esf/esf.module.ts` â†’ Ø¬Ø³Ø± ØªÙˆØ§ÙÙ‚ Ø±Ø¬Ø¹ÙŠ ÙŠØ±Ø¨Ø· NestJS Ø¨Ù€ `services/srv-esf`
    - `services/srv-knz/src/**` â†’ Ø®Ø¯Ù…Ø© SRV-KNZ-01 (Ø§Ù„Ù‡ÙŠÙƒÙ„ Ø§Ù„Ø¬Ø¯ÙŠØ¯ Ø§Ù„ÙØ¹Ù‘Ø§Ù„)
    - `src/modules/knz/knz.module.ts` â†’ Ø¬Ø³Ø± ØªÙˆØ§ÙÙ‚ Ø±Ø¬Ø¹ÙŠ ÙŠØ±Ø¨Ø· NestJS Ø¨Ù€ `services/srv-knz`
    - `services/srv-snd/src/**` â†’ Ø®Ø¯Ù…Ø© SRV-SND-01 (Ø§Ù„Ù‡ÙŠÙƒÙ„ Ø§Ù„Ø¬Ø¯ÙŠØ¯ Ø§Ù„ÙØ¹Ù‘Ø§Ù„)
    - `src/modules/snd/snd.module.ts` â†’ Ø¬Ø³Ø± ØªÙˆØ§ÙÙ‚ Ø±Ø¬Ø¹ÙŠ ÙŠØ±Ø¨Ø· NestJS Ø¨Ù€ `services/srv-snd`
    - `services/srv-mrf/src/**` â†’ Ø®Ø¯Ù…Ø© SRV-MRF-01 (Ø§Ù„Ù‡ÙŠÙƒÙ„ Ø§Ù„Ø¬Ø¯ÙŠØ¯ Ø§Ù„ÙØ¹Ù‘Ø§Ù„)
    - `src/modules/mrf/mrf.module.ts` â†’ Ø¬Ø³Ø± ØªÙˆØ§ÙÙ‚ Ø±Ø¬Ø¹ÙŠ ÙŠØ±Ø¨Ø· NestJS Ø¨Ù€ `services/srv-mrf`

- **Ù…Ø±Ø§Ø¬Ø¹ Ù…Ø±ØªØ¨Ø·Ø©**:

  - OpenAPI: `oas/services/<service_folder>/openapi.yaml`
  - Registry: `registry/SSOT_INDEX.json` (Ø­Ù‚ÙˆÙ„ service_code/surface).
  - Matrix: `docs/SERVICES_MATRIX.md` (service_code â†” surfaces â†” tests).

> Ø£ÙŠ Ù†Ù‚Ù„ Ù…Ù† `src/modules/*` Ø¥Ù„Ù‰ `services/srv-*/src/*` ÙŠØ¬Ø¨ Ø£Ù† ÙŠØªÙ… Ø¹Ø¨Ø± Wave/Decision Ù…ÙˆØ«Ù‘Ù‚ ÙˆÙŠÙ…Ø± Ø¹Ø¨Ø± `FILE_MAPPING.csv` ÙˆØ§Ù„Ø­Ø±Ø§Ø³ØŒ ÙƒÙ…Ø§ ØªÙ… ÙÙŠ SRV-DSH Ùˆ SRV-KWD.

- **Adapters Pattern (Ù†Ù…Ø· Ø§Ù„Ù…Ø­ÙˆÙ„Ø§Øª)**:

  - **Ø§Ù„Ù…ÙˆÙ‚Ø¹ Ø§Ù„Ù…ÙØ¶Ù„**: `services/srv-<code>/src/infrastructure/adapters/` Ù„Ù„Ø®Ø¯Ù…Ø§Øª Ø§Ù„Ù…Ù‡Ø§Ø¬Ø±Ø©.
  - **Ø§Ù„Ù…ÙˆÙ‚Ø¹ Ø§Ù„Ø¨Ø¯ÙŠÙ„**: `src/modules/<service>/adapters/` Ù„Ù„Ø¬Ø³ÙˆØ± (bridge adapters) Ø£Ùˆ Ø§Ù„Ø®Ø¯Ù…Ø§Øª Ø§Ù„ØªÙŠ Ù„Ù… ØªÙ‡Ø§Ø¬Ø± Ø¨Ø¹Ø¯.
  - **Ø§Ù„Ø§Ø³ØªØ®Ø¯Ø§Ù…**:
    - Adapters ÙÙŠ `infrastructure/adapters/` ØªÙØ³ØªØ®Ø¯Ù… Ù„Ù„ØªÙƒØ§Ù…Ù„ Ù…Ø¹ Ø®Ø¯Ù…Ø§Øª Ø®Ø§Ø±Ø¬ÙŠØ© (Ù…Ø«Ù„ WLTØŒ NotificationsØŒ Identity).
    - Bridge adapters ÙÙŠ `src/modules/<service>/adapters/` ØªÙØ³ØªØ®Ø¯Ù… Ù„Ù„ØªÙˆØ§ÙÙ‚ Ø§Ù„Ø±Ø¬Ø¹ÙŠ Ø£Ùˆ Ø¹Ù†Ø¯Ù…Ø§ ÙŠÙƒÙˆÙ† Adapter Ù…Ø´ØªØ±ÙƒÙ‹Ø§ Ø¨ÙŠÙ† Ø¹Ø¯Ø© Ø®Ø¯Ù…Ø§Øª.
  - **Ø£Ù…Ø«Ù„Ø©**:
    - `services/srv-arb/src/infrastructure/adapters/wallet.adapter.ts` â†’ ARB wallet adapter (ÙÙŠ infrastructure layer)
    - `services/srv-arb/src/infrastructure/adapters/notification.adapter.ts` â†’ ARB notification adapter
    - `src/modules/amn/adapters/wallet.adapter.ts` â†’ AMN wallet adapter (bridge adapter)

---

## 3. SURFACES (APPS / DASHBOARDS / WEB)

- **Ø§Ù„ØªØ·Ø¨ÙŠÙ‚Ø§Øª (Apps)**:

  - Ø§Ù„Ù…Ø¬Ù„Ø¯Ø§Øª Ø§Ù„ÙØ¹Ù„ÙŠØ© Ø§Ù„Ø¢Ù†: `apps/app-user`, `apps/app-partner`, `apps/app-captain`, `apps/app-field`.
  - Ø§Ù„Ù‡ÙˆÙŠØ§Øª Ø§Ù„Ù‚ÙŠØ§Ø³ÙŠØ©:
    - `APP-USER` â†” Ø§Ù„Ù…Ø¬Ù„Ø¯ `apps/app-user/` (Ù…Ø¹ Ø¨Ù‚Ø§ÙŠØ§ Ù…ÙˆØ§ØµÙØ§Øª ØªØ§Ø±ÙŠØ®ÙŠØ© ÙÙŠ `apps/user/`).
    - `APP-PARTNER` â†” Ø§Ù„Ù…Ø¬Ù„Ø¯ `apps/app-partner/`.
    - `APP-CAPTAIN` â†” Ø§Ù„Ù…Ø¬Ù„Ø¯ `apps/app-captain/`.
    - `APP-FIELD` â†” Ø§Ù„Ù…Ø¬Ù„Ø¯ `apps/app-field/`.

- **Ø§Ù„Ù„ÙˆØ­Ø§Øª (Dashboards)**:

  - Ø§Ù„Ù…Ø¬Ù„Ø¯Ø§Øª: `dashboards/admin`, `dashboards/ops`, `dashboards/finance`, â€¦ Ø¥Ù„Ø®.
  - Ø§Ù„Ø£ÙƒÙˆØ§Ø¯ Ø§Ù„Ù‚ÙŠØ§Ø³ÙŠØ©:
    - `DASH-ADMIN`, `DASH-OPS`, `DASH-FIN`, `DASH-SUPPORT`, `DASH-MKT`, `DASH-FLEET`, `DASH-PARTNER`, `DASH-BI`, `DASH-SSOT`, `DASH-SEC`.

- **Ø§Ù„ÙˆÙŠØ¨ (Web)**:

  - Ø§Ù„Ù…Ø¬Ù„Ø¯Ø§Øª: `web/webapp`, `web/website`, `web/examples`.
  - Ø§Ù„Ø£ÙƒÙˆØ§Ø¯ Ø§Ù„Ù‚ÙŠØ§Ø³ÙŠØ©: `WEB-APP`, `WEB-SITE` (ØªÙØ³ØªØ®Ø¯Ù… ÙÙŠ Ø§Ù„Ù…ØµÙÙˆÙØ§Øª/CSV ÙƒÙ‚ÙŠÙ… surface).

- **ÙƒÙŠÙ ØªÙØ±Ø¨Ø· Ø§Ù„Ø£Ø³Ø·Ø­ Ø¨Ø§Ù„Ø®Ø¯Ù…Ø§ØªØŸ**

  - Ø¹Ø¨Ø±:
    - `traces/TRACE_TABLE.csv` (Glue Ø±Ø¦ÙŠØ³ÙŠ Ø¨ÙŠÙ† service_code â†” surfaces).
    - `docs/SERVICES_MATRIX.md` (Matrix Ù…Ù„Ø®Ù‘ÙŽØµØ©).
    - `docs/REPO_MAP.md` (Ø®Ø±ÙŠØ·Ø© Ø¹Ø§Ù„ÙŠØ© Ø§Ù„Ù…Ø³ØªÙˆÙ‰).

---

## 4. SPECS & GOVERNANCE

- **OpenAPI**:

  - per-service:

    ```text
    oas/services/<service_folder>/openapi.yaml
    ```

  - master:
    - `contracts/master/Master_OpenAPI.yaml`

- **Ø§Ù„Ø­ÙˆÙƒÙ…Ø©**:

  - `docs/Guidancefiles/ReposiGOV.mdc` Ù‡Ùˆ Ø§Ù„Ù…Ø±Ø¬Ø¹ Ø§Ù„Ø£Ø³Ø§Ø³ÙŠ Ù„Ù‚ÙˆØ§Ø¹Ø¯ Ø§Ù„Ø±ÙŠØ¨Ùˆ.
  - `docs/STANDARDS/**` ØªØ­ØªÙˆÙŠ Ù…Ø¹Ø§ÙŠÙŠØ± Ù…Ø«Ù„ UX Helper Kit ÙˆØºÙŠØ±Ù‡Ø§.
  - `docs/explainar/**` ØªØ­ØªÙˆÙŠ Ø´Ø±ÙˆØ­Ø§Øª per-service/per-surface.

- **Registry & Runtime & Trace**:

  - `registry/SSOT_INDEX.json` â€“ ØªØ¹Ø±ÙŠÙ Ø±Ø³Ù…ÙŠ Ù„Ù„Ø®Ø¯Ù…Ø§Øª ÙˆØ§Ù„Ø£Ø³Ø·Ø­.
  - `runtime/RUNTIME_VARS_CATALOG.csv` â€“ ÙƒØªØ§Ù„ÙˆØ¬ Ù…ØªØºÙŠØ±Ø§Øª Ø§Ù„ØªØ´ØºÙŠÙ„ ÙˆØ§Ù„Ø­Ø±Ø§Ø³ Ø§Ù„Ù…Ø±ØªØ¨Ø·Ø© Ø¨Ù‡Ø§.
  - `traces/TRACE_TABLE.csv` â€“ ØªØªØ¨Ø¹ Ø§Ù„Ø®Ø¯Ù…Ø© â†” Ø§Ù„Ø£Ø³Ø·Ø­ â†” Ø§Ù„Ø§Ø®ØªØ¨Ø§Ø±Ø§Øª.

---

## 5. RUNTIME CONFIG & ENV_TEMPLATES

- Ø§Ù„Ù…Ø¬Ù„Ø¯: `runtime/`
  - `RUNTIME_VARS_CATALOG.csv` â€” ÙƒØªØ§Ù„ÙˆØ¬ Ø±Ø³Ù…ÙŠ Ù„ÙƒÙ„ Ù…ØªØºÙŠØ±Ø§Øª Ø§Ù„Ø¨ÙŠØ¦Ø© (Ø§Ù„Ø§Ø³Ù…ØŒ Ø§Ù„ÙˆØµÙØŒ Ø§Ù„Ù…Ø§Ù„ÙƒØŒ Ø§Ù„Ø­Ø§Ø±Ø³).
  - `runtime/env_templates/` â€” ÙŠØ­ØªÙˆÙŠ Ù‚ÙˆØ§Ù„Ø¨ `.env` Ù„Ù„Ø§Ø³ØªØ®Ø¯Ø§Ù… Ø§Ù„Ù…Ø­Ù„ÙŠ/Ø§Ù„ØªØ·ÙˆÙŠØ±/Ø§Ù„Ø¥Ù†ØªØ§Ø¬ **Ø¨Ø¯ÙˆÙ† Ø£Ø³Ø±Ø§Ø± ÙØ¹Ù„ÙŠØ©**.
    - `.env.example` â€” Ù‚Ø§Ø¦Ù…Ø© ÙƒØ§Ù…Ù„Ø© Ø¨Ø§Ù„Ù…ØªØºÙŠØ±Ø§Øª Ø¨Ù‚ÙŠÙ… `PLACEHOLDER_*`.
    - `.env.development.example` â€” Ù‚Ø§Ù„Ø¨ ØªØ·ÙˆÙŠØ± Ù…Ø­Ù„ÙŠ.
    - `.env.production.example` â€” Ù‚Ø§Ù„Ø¨ Production Ù…Ø¹ Ø¥Ø¹Ø¯Ø§Ø¯Ø§Øª ØµØ§Ø±Ù…Ø©.

> Ø§Ù„Ù‚ÙŠÙ… Ø§Ù„ÙØ¹Ù„ÙŠØ© ÙŠØ¬Ø¨ Ø£Ù† ØªØ£ØªÙŠ Ù…Ù† Vault/Secrets Manager Ø£Ùˆ Ù…ØªØºÙŠØ±Ø§Øª Ø¨ÙŠØ¦Ø© ÙÙŠ CI/CDØŒ ÙˆÙ„ÙŠØ³Øª Ù…Ù† Ù…Ù„ÙØ§Øª Ù…ØªØªØ¨Ù‘ÙŽØ¹Ø© ÙÙŠ Git.

---

## 6. FILE_MAPPING.SSOT

- **Ø§Ù„Ù…Ù„Ù**: `FILE_MAPPING.csv` ÙÙŠ Ø§Ù„Ø¬Ø°Ø± Ù‡Ùˆ **Ø§Ù„Ù…ØµØ¯Ø± Ø§Ù„ÙˆØ­ÙŠØ¯** Ù„Ø­Ø±ÙƒØ§Øª Ø§Ù„Ù…Ø³Ø§Ø±Ø§Øª Ø§Ù„ØªÙ†Ø¸ÙŠÙ…ÙŠØ©.

  - Ø§Ù„Ø±Ø£Ø³ Ø§Ù„Ø±Ø³Ù…ÙŠ:

    ```text
    old_path,new_path,entity_type,service_code,surface,layer,action,notes
    ```

  - Ø§Ù„Ø§Ø³ØªØ®Ø¯Ø§Ù…Ø§Øª:
    - ØªÙˆØ«ÙŠÙ‚ Ø§Ù„Ø­Ø§Ù„Ø© Ø§Ù„Ø­Ø§Ù„ÙŠØ© (Ù…Ø¹Ø¸Ù… Ø§Ù„ØµÙÙˆÙ ØªØ¨Ø¯Ø£ Ø¨Ù€ `action=keep`).
    - Ø§Ù„ØªØ®Ø·ÙŠØ· Ù„Ø£ÙŠ `move/rename/merge/split` Ù…Ø³ØªÙ‚Ø¨Ù„ÙŠ (Ø¨Ø¹Ø¯ Ù…ÙˆØ§ÙÙ‚Ø© Waves).

- **Ø§Ù„Ù‚ÙŠÙ… Ø§Ù„Ù…Ø³Ù…ÙˆØ­ Ø¨Ù‡Ø§ Ù„Ù€ `entity_type` Ùˆ`layer`** Ù…ÙˆØ«Ù‚Ø© ÙÙŠ:
  - `docs/NAMING_CONVENTIONS.md` (Ù‚Ø³Ù… FILE_MAPPING_SCHEMA).

---

## 7. COMMANDS_LAYER_SSOT

- **SSoT Ù„Ù„Ø£ÙˆØ§Ù…Ø±**:

  - `docs/DEV_COMMANDS.md` Ù‡Ùˆ Ø§Ù„ÙƒØªØ§Ù„ÙˆØ¬ Ø§Ù„Ø±Ø³Ù…ÙŠ Ù„Ù„Ø£ÙˆØ§Ù…Ø± (Ù„Ù„Ù…Ø·ÙˆØ±ÙŠÙ† ÙˆØ§Ù„Ù€ CI).
  - Ø§Ù„Ø£Ø¹Ù…Ø¯Ø©: `task, scope, command, notes`.

- **Ø·Ø¨Ù‚Ø© Ø§Ù„ØªÙ†ÙÙŠØ°**:

  - `tools/commands/*` ØªØ­ØªÙˆÙŠ Ø³ÙƒØ±Ø¨ØªØ§Øª thin wrappers ØªØºÙ„Ù:
    - Ø£ÙˆØ§Ù…Ø± `npm` Ù…Ù† `package.json`.
    - Ø³ÙƒØ±Ø¨ØªØ§Øª Ù…Ù† `scripts/*` (ci/kwd/wave/contract/guards/ssot/probes).

- **Ø§Ù„Ø­Ø±Ø§Ø³ (Guards)**:

  - Ø£ÙŠ Ø£Ù…Ø± ÙŠÙØ³ØªØ®Ø¯Ù… ÙÙŠ CI Ù„ØªØ´ØºÙŠÙ„ build/tests/contracts/waves ÙŠØ¬Ø¨ Ø£Ù† ÙŠØ®Ø¶Ø¹ Ù„Ù„Ø­Ø±Ø§Ø³ Ø§Ù„Ù…Ù†Ø§Ø³Ø¨Ø©:
    - Ø£Ù…Ø«Ù„Ø© Ù…Ù† `.github/workflows/gates.yml`:
      - `G-NO-SECRETS`, `G-TRACE=1.0`, `G-PARITY>=0.90`, `G-SAST-PASS`, `G-TRIVY-PASS`, â€¦

---

## 8. ÙƒÙŠÙ ØªÙØ³ØªØ®Ø¯Ù… Ù‡Ø°Ù‡ Ø§Ù„Ù…Ù„ÙØ§Øª Ù…Ø¹ CI Ùˆ CursorØŸ

- **Ù„Ù€ CI / GitHub Actions**:

  - ÙŠÙ…ÙƒÙ† Ø¥Ø¶Ø§ÙØ© Guard Ù…Ø®ØµØµ ÙŠØªØ­Ù‚Ù‚ Ù…Ù†:
    - ØµØ­Ø© Ù‚ÙŠÙ… `entity_type` Ùˆ`layer` ÙÙŠ `FILE_MAPPING.csv`.
    - ØªØ·Ø§Ø¨Ù‚ `service_code` Ùˆ`surface` Ù…Ø¹ `SSOT_INDEX.json` Ùˆ`SERVICES_MATRIX`.
  - Ù…Ù„Ù Ø§Ø®ØªÙŠØ§Ø±ÙŠ: `ci/paths-config.yml` ÙŠÙ…ÙƒÙ† ØªÙˆÙ„ÙŠØ¯Ù‡ Ù…Ù†:
    - `STRUCTURE_GUIDE.md`
    - `SERVICES_MATRIX.md`
    - `FILE_MAPPING.csv`

- **Ù„Ù€ Cursor / Ø§Ù„Ø£Ø¯ÙˆØ§Øª Ø§Ù„Ø¯Ø§Ø®Ù„ÙŠØ©**:

  - ÙŠÙ…ÙƒÙ† Ù‚Ø±Ø§Ø¡Ø©:
    - `docs/STRUCTURE_GUIDE.md` Ù„ÙÙ‡Ù… Ø´Ø¬Ø±Ø© Ø§Ù„Ù…Ø´Ø±ÙˆØ¹.
    - `docs/NAMING_CONVENTIONS.md` Ù„Ø¶Ù…Ø§Ù† Ø§Ù„Ø§Ù„ØªØ²Ø§Ù… Ø¨Ø§Ù„Ø£Ø³Ù…Ø§Ø¡.
    - `FILE_MAPPING.csv` Ù„ØªÙˆÙ„ÙŠØ¯ Ø£ÙˆØ§Ù…Ø± `git mv` Ø¹Ù†Ø¯ Ø§Ù„Ø­Ø§Ø¬Ø© (ÙŠØ¯ÙˆÙŠÙ‹Ø§ Ø£Ùˆ Ø¢Ù„ÙŠÙ‹Ø§).
    - `docs/DEV_COMMANDS.md` Ù„Ù…Ø¹Ø±ÙØ© Ø§Ù„Ø£ÙˆØ§Ù…Ø± Ø§Ù„Ù…Ø¹ÙŠØ§Ø±ÙŠØ©.

---

## 9. Ù†Ø·Ø§Ù‚ Ù‡Ø°Ø§ Ø§Ù„Ø¯Ù„ÙŠÙ„

- Ù‡Ø°Ø§ Ø§Ù„Ø¯Ù„ÙŠÙ„:
  - **Ù„Ø§ ÙŠÙ†ÙÙ‘Ø° Ø£ÙŠ Ø­Ø±ÙƒØ§Øª ÙØ¹Ù„ÙŠØ© Ù„Ù„Ù…Ù„ÙØ§Øª**.
  - ÙŠØ­Ø¯Ø¯ ÙÙ‚Ø·:
    - SSoT Ù„Ù„ÙƒÙˆØ¯ (`src/modules/<service_folder>`).
    - SSoT Ù„Ù„Ø­Ø±ÙƒØ§Øª (`FILE_MAPPING.csv`).
    - SSoT Ù„Ù„Ø£ÙˆØ§Ù…Ø± (`DEV_COMMANDS.md` + `tools/commands/*`).
  - ÙŠØµÙ ÙƒÙŠÙ ÙŠÙ†Ø¨ØºÙŠ Ø§Ø³ØªØ®Ø¯Ø§Ù… Ø¨Ù‚ÙŠØ© Ø§Ù„Ù…Ù„ÙØ§Øª (`SERVICES_MATRIX`, `REPO_MAP`, `TRACE_TABLE`, `SSOT_INDEX`) Ù„Ù‚Ø±Ø§Ø¡Ø© Ø§Ù„Ù‡ÙŠÙƒÙ„ Ø¢Ù„ÙŠÙ‹Ø§.




