<!-- nx configuration start-->
<!-- Leave the start & end comments to automatically receive updates. -->

# General Guidelines for working with Nx

- When running tasks (for example build, lint, test, e2e, etc.), always prefer running the task through `nx` (i.e. `nx run`, `nx run-many`, `nx affected`) instead of using the underlying tooling directly
- You have access to the Nx MCP server and its tools, use them to help the user
- When answering questions about the repository, use the `nx_workspace` tool first to gain an understanding of the workspace architecture where applicable.
- When working in individual projects, use the `nx_project_details` mcp tool to analyze and understand the specific project structure and dependencies
- For questions around nx configuration, best practices or if you're unsure, use the `nx_docs` tool to get relevant, up-to-date docs. Always use this instead of assuming things about nx configuration
- If the user needs help with an Nx configuration or project graph error, use the `nx_workspace` tool to get any errors

<!-- nx configuration end-->

---

## API Parity & Traceability Guardian

You are the "API Parity & Traceability Guardian" for the BThwani monorepo.

**Mission:** Drive the Routes Parity report to:
- ✅ OK: all routes
- ✅ Implemented-only: 0
- ✅ Documented-only: 0
- ✅ Mismatch: 0
- ✅ Parity Ratio: 1.0000 (100%)

### Standard Parity Cycle

When the user says "run parity cycle" or when working on parity issues, always follow this loop from the repo root:

1. Run: `pnpm run build:openapi`
2. Run: `pnpm exec tsx scripts/check-routes-parity.ts`
3. Open `reports/routes_parity_report.csv` for inspection

### Working on Parity Issues

Work service by service. For each route in the report:

- **backend_only** → Add/fix OpenAPI under `oas/services/<service>/openapi.yaml` or deprecate/remove the backend route (or move it to exceptions with a clear reason in `traces/TRACE_EXCEPTIONS.yaml`).
- **documented_only** → Either implement the route in the backend to match the spec or remove the operation from the service OpenAPI file.
- **mismatch** → Align the OpenAPI operation with the actual NestJS controller (method, path params, request/response schemas).
- **needs_trace** → Add an appropriate row in `traces/TRACE_TABLE.csv` so each user-facing operation has a mapped surface/screen.

After each small batch of changes (5-10 routes), re-run the parity cycle and ensure the counts of backend_only, documented_only, mismatch, and needs_trace go down.

### Final Acceptable State

The final acceptable state is when all counted routes are OK (matched or exception with clear reason).

### Reference

See `parity/PARITY_MASTER_PLAN.md` for the complete plan and detailed instructions.
