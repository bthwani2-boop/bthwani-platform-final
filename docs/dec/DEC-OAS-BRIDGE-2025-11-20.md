---
status: APPROVED
author: Platform Governance
date: 2025-11-20
---

# DEC-OAS-BRIDGE-2025-11-20 — Governance of the OpenAPI Bridge

## Summary

1. `contracts/master/Master_OpenAPI.yaml` is the single source of truth (SSoT) for every backend contract across the platform.
2. Any new HTTP endpoint **must** follow this petition:
   - Update or add the operation in `Master_OpenAPI.yaml` before the backend code touches the route.
   - Run `pnpm oas:all` so the generated clients/types stay in sync.
   - Consume the new endpoint in the frontend exclusively through `@bthwani/api-clients` (or other sanctioned HTTP wrapper inside `libs/shared/http-core`).
3. Direct HTTP (`axios`/`fetch`) usage inside `apps/*`, `dashboards/*`, or `web/*` is a violation caught by the `G-HTTP-SHARED` guard. Such code is not allowed.
4. `G-PARITY_OPENAPI` must run at ≥0.98 parity for SSoT-locked services (`KWD`, `MRF`, `KNZ`, `ESF`, `AMN`). Any regression fails CI.

## Enforcement

- CI now runs:
  1. `pnpm oas:lint`
  2. `pnpm oas:all` + differential check on `libs/shared/api-*`.
  3. `guard_routes_parity.mjs` in `warn` mode for the fleet and `fail` mode for SSoT-locked services.
  4. ESLint with the `G-HTTP-SHARED` rules to block unauthorized HTTP usage.

- Decisions affecting this bridge are recorded here and referenced by `registry/CHAT_REGISTRY_PATCH.csv`.

## References

- `contracts/master/Master_OpenAPI.yaml` — SSoT contract
- `scripts/guard_routes_parity.mjs` — guard modes
- `.github/workflows/gates.yml` — CI jobs enforcing parity, OpenAPI, and HTTP rules
- `.eslintrc.js` — HTTP guard definitions
- `parity/PARITY_MASTER_PLAN.md` — action plan summary

