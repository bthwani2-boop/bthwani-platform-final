---
title: SOP – Adding or Updating an OpenAPI Endpoint
---

# SOP_ADDING_NEW_ENDPOINT.md

1. **Update the single source of truth**  
   - Modify `contracts/master/Master_OpenAPI.yaml` with the new or updated operation. The operation must exist in Master *before* backend code changes run.
2. **Regenerate clients/types**  
   - Run `pnpm oas:all` to keep `libs/shared/api-types` and `libs/shared/api-clients` synchronized with Master.
3. **Develop the backend**  
   - Implement the NestJS controllers/services. Ensure the route decorator matches the Master path/method/parameters.
4. **Consume through approved HTTP wrappers**  
   - Frontend must import from `@bthwani/api-clients` or `libs/shared/http-core`. Direct `axios`/`fetch` usage in `apps/*`, `dashboards/*`, or `web/*` is blocked by `G-HTTP-SHARED`.
5. **Run the guards/tests**  
   - Run `pnpm run build:openapi` (optional if already run).  
   - Execute `node scripts/guard_routes_parity.mjs --mode=fail --services=<list>` (at least for the relevant service).  
   - Run `pnpm oas:lint` + `pnpm oas:all` (CI jobs now do this).  
   - Validate ESLint (G-HTTP-SHARED) and application tests affected by the route.

**Violation of this SOP** → CI failure via `guard_parity`, `guard_routes_parity_ssot`, or `guard_http_shared`.

