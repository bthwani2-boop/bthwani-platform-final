# Wave 2: Full Tree Cleanup & Reconciliation - Deep Analysis Report

**Generated:** 2025-12-05  
**Phase:** Wave 2 - Full Tree Cleanup & Reconciliation  
**Status:** 🔍 ANALYSIS COMPLETE - AWAITING APPROVAL

---

## Executive Summary

This report provides a comprehensive 100% analysis of the entire repository structure at the file and directory level, identifying:
- Files/directories that match the approved tree (✅ OK)
- Files/directories that are extra/conflicting/duplicate (⚠️ Needs action)
- Missing files/directories that should exist (❌ Gaps)
- Files/directories that need relocation (🔄 Move required)

---

## 1. ROOT LEVEL ANALYSIS

### ✅ Approved Root Directories (Present)
- `apps/` - Mobile Apps (Expo/React Native)
- `web/` - Web surfaces
- `services/` - Backend services (NestJS)
- `src/` - Core NestJS host app
- `libs/` - Shared libraries
- `contracts/` - Platform contracts and catalogs (SSoT)
- `runtime/` - Environment-specific runtime configs
- `TRACEABILITY/` - Per-surface and per-service trace tables
- `traces/` - Runtime traces and logs
- `dashboards/` - Dashboards CSV/JSON configuration
- `immutable/` - Locked snapshots and final approved bundles
- `registry/` - Governance and operations universe
- `artifacts/` - Build and export artifacts
- `reports/` - Analysis, parity, and coverage reports
- `scripts/` - Scripts for checks, guards, and generators
- `config/` - Meta repository configuration
- `docs/` - Official documentation
- `security/` - Security policies as code
- `n8n/` - n8n workflows and integration configs
- `infra/` - Infrastructure and deployment
- `legacy/` - Archived old/duplicate/backup content
- `tools/` - Extra development tools
- `.github/` - CI/CD (GitHub Actions)
- `.cursor/` - Cursor configuration
- `.vscode/` - Editor configuration

### ⚠️ Extra Root Directories (Not in Approved Tree)
- `backups/` - Should be moved to `legacy/backups/` (already exists in legacy)
- `docker/` - Should be moved to `infra/docker/` (already exists in infra)
- `migrations/` - Should be moved to `infra/migrations/` (already exists in infra)
- `patches/` - Should be moved to `legacy/patches/` or `ToBeRemoved/`
- `updatedssot/` - Should be moved to `legacy/updatedssot/` or consolidated into `registry/`
- `guards/` - Should be moved to `scripts/guards/` (already exists in scripts)
- `shared/` - Should be moved to `libs/shared/` (already exists in libs)
- `snapshots/` - Should be moved to `legacy/snapshots/` (already exists in legacy)
- `test/` - Should be moved to `services/*/tests/` or kept at root if shared
- `tests/` - Duplicate of `test/`, should be consolidated
- `ops/` - Should be moved to `scripts/ops/` (already exists in scripts)
- `release/` - Should be moved to `legacy/release/` or `docs/release/`
- `governance/` - Should be moved to `docs/governance/` (already exists in docs)
- `security_headers/` - Should be moved to `config/security_headers/` (already exists in config)
- `decisions/` - Should be moved to `docs/dec/` (already exists in docs)
- `ci/` - Should be moved to `config/ci/` (already exists in config)

---

## 2. CONTRACTS/ ANALYSIS

### ❌ Missing Critical SSoT Files
According to the approved tree, `contracts/` should contain:
- `contracts/master/Master_OpenAPI.yaml` - **MISSING** (currently in `oas/Master_OpenAPI.yaml`)
- `contracts/services/*.openapi.yaml` - **MISSING** (currently in `oas/services/*/openapi.yaml`)
- `contracts/ui/Master_SCREENS_CATALOG.csv` - **MISSING** (found in multiple locations)
- `contracts/trace/Master_TRACEABILITY.csv` - **MISSING** (found in multiple locations)
- `contracts/runtime/Master_RUNTIME_VARS_CATALOG.csv` - **MISSING** (found in multiple locations)
- `contracts/ia/IA_MAP.json` - **MISSING** (found in multiple locations)

### ⚠️ Current State
- `contracts/` directory exists but is **EMPTY** except for `README.md`
- All contract files are still in `oas/` directory (from Wave 1)
- Master files are scattered across `registry/master-ops/`, `artifacts/final-build/`, `backups/`, etc.

### 🔄 Required Actions
1. Move `oas/Master_OpenAPI.yaml` → `contracts/master/Master_OpenAPI.yaml`
2. Move `oas/services/*/openapi.yaml` → `contracts/services/*.openapi.yaml`
3. Consolidate and move Master_SCREENS_CATALOG.csv to `contracts/ui/`
4. Consolidate and move Master_TRACEABILITY.csv to `contracts/trace/`
5. Consolidate and move Master_RUNTIME_VARS_CATALOG.csv to `contracts/runtime/`
6. Consolidate and move IA_MAP.json to `contracts/ia/`

---

## 3. OAS/ DIRECTORY ANALYSIS

### ⚠️ Status
- `oas/` directory contains all OpenAPI contracts (should be in `contracts/`)
- Contains `Master_OpenAPI.yaml` (should be in `contracts/master/`)
- Contains `services/*/openapi.yaml` (should be in `contracts/services/`)
- Contains `orval.config.cjs` (should be in `scripts/generators/` or `config/`)

### 🔄 Required Actions
- After moving files to `contracts/`, `oas/` directory should be moved to `legacy/oas/` or deleted

---

## 4. APPS/ ANALYSIS

### ✅ Approved Structure
- `apps/app-user/` - ✅ Present
- `apps/app-partner/` - ✅ Present
- `apps/app-captain/` - ✅ Present
- `apps/app-field/` - ✅ Present

### ⚠️ Issues Found

#### apps/app-user/
- Multiple status/report MD files in root (BUILD_COMPLETE.md, FINAL_STATUS.md, etc.) - Should be moved to `docs/apps/app-user/` or `legacy/apps/app-user/`
- `TRACEABILITY_APIS_*.csv` files (8 files) - Should be moved to `TRACEABILITY/apps/app-user/`
- `TRACEABILITY.json` and `TRACEABILITY.json.backup2` - Should be moved to `TRACEABILITY/apps/app-user/` or consolidated
- `SCREENS_CATALOG.csv` - Should be consolidated into `contracts/ui/Master_SCREENS_CATALOG.csv`

#### apps/app-partner/
- `TRACEABILITY_APIS_ARB.csv` - Should be moved to `TRACEABILITY/apps/app-partner/`
- `TRACEABILITY.json` and `TRACEABILITY.json.backup2` - Should be moved to `TRACEABILITY/apps/app-partner/` or consolidated
- `SCREENS_CATALOG.csv` - Should be consolidated into `contracts/ui/Master_SCREENS_CATALOG.csv`

#### apps/app-field/
- `TRACEABILITY.json` and `TRACEABILITY.json.backup2` - Should be moved to `TRACEABILITY/apps/app-field/` or consolidated
- `SCREENS_CATALOG.csv` - Should be consolidated into `contracts/ui/Master_SCREENS_CATALOG.csv`

#### apps/app-captain/
- No TRACEABILITY files found (may need to be created or consolidated)

---

## 5. WEB/ ANALYSIS

### ✅ Approved Structure
- `web/website/` - ✅ Present
- `web/webapp/` - ✅ Present
- `web/dashboards/` - ✅ Present

### ⚠️ Issues Found

#### web/dashboards/
- Multiple status/report MD files in root (30+ files) - Should be moved to `docs/web/dashboards/` or `legacy/web/dashboards/`
- `IA_MAP.json` (duplicate) - Should be removed (SSoT is `contracts/ia/IA_MAP.json`)
- `src/IA_MAP.json` (duplicate) - Should be removed
- `TRACEABILITY.json` and `TRACEABILITY.json.backup2` - Should be moved to `TRACEABILITY/web/dashboards/` or consolidated
- `kubernetes/` - Should be moved to `infra/k8s/` (already exists)

#### web/webapp/
- `TRACEABILITY.json` and `TRACEABILITY.json.backup2` - Should be moved to `TRACEABILITY/web/webapp/` or consolidated

#### web/website/
- `TRACEABILITY.json` - Should be moved to `TRACEABILITY/web/website/` or consolidated

#### web/ (root level)
- Multiple analysis/review MD files - Should be moved to `docs/web/` or `legacy/web/`
- `examples/` directory - Should be moved to `legacy/web/examples/` or `docs/web/examples/`

---

## 6. SERVICES/ ANALYSIS

### ✅ Approved Services (Present)
- `services/srv-dsh/` - ✅ Present
- `services/srv-knz/` - ✅ Present
- `services/srv-amn/` - ✅ Present
- `services/srv-wlt/` - ✅ Present
- `services/srv-arb/` - ✅ Present
- `services/srv-snd/` - ✅ Present
- `services/srv-esf/` - ✅ Present
- `services/srv-mrf/` - ✅ Present
- `services/srv-kwd/` - ✅ Present
- `services/srv-fin/` - ✅ Present
- `services/srv-hr/` - ✅ Present

### ⚠️ Extra Services (Not in Approved Tree)
- `services/srv-assets/` - Should be moved to `legacy/services/srv-assets/` or kept if needed
- `services/srv-controlplane/` - Should be moved to `legacy/services/srv-controlplane/` or kept if needed
- `services/srv-shared/` - Should be moved to `libs/shared/` or `src/shared/`
- `services/partner/` - Should be moved to `legacy/services/partner/` or `docs/services/partner/`

### ⚠️ Issues Found
- Multiple services have status/report MD files in their roots - Should be moved to `docs/services/{service}/` or `legacy/services/{service}/`
- No TRACEABILITY files found in services (may need to be created in `TRACEABILITY/services/`)

---

## 7. LIBS/ ANALYSIS

### ✅ Approved Structure
- `libs/api-types/` - ✅ Present
- `libs/api-clients/` - ✅ Present
- `libs/core/` - ✅ Present (but mostly empty)
- `libs/design-system/` - ✅ Present (but mostly empty)
- `libs/ui-kit/` - ✅ Present (but mostly empty)
- `libs/shared/` - ✅ Present

### ⚠️ Issues Found
- `libs/core/`, `libs/design-system/`, `libs/ui-kit/` are mostly empty (only README.md)
- `libs/shared/` has substantial content (should verify if this is correct location)

---

## 8. REGISTRY/ ANALYSIS

### ✅ Approved Structure
- `registry/SSoT_INDEX.json` - ✅ Present
- `registry/CHAT_REGISTRY.csv` - ✅ Present (as CHAT_REGISTRY_PATCH.csv)
- `registry/APPROVALS_LOG.md` - ✅ Present
- `registry/GUARDS_REGISTRY.json` - ✅ Present
- `registry/Master_SERVICES_CLASSIFICATION_MATRIX.json` - ✅ Present
- `registry/ia/` - ✅ Present
- `registry/master-ops/` - ✅ Present

### ⚠️ Issues Found
- `registry/master/` contains multiple Master_* files that should be in `contracts/`:
  - `Master_OPERATIONS_UNIVERSE_normalized.csv` - Should be in `contracts/` or `artifacts/`
  - `Master_ROUTES_FRONTEND.csv` - Should be in `contracts/` or `artifacts/`
  - `Master_ROUTES_BACKEND.csv` - Should be in `contracts/` or `artifacts/`
  - `Master_DASH_ACTIONS.csv` - Should be in `contracts/` or `artifacts/`
- `registry/master-ops/` contains Master_* files with backups - Should be cleaned up
- Multiple backup files in `registry/master-ops/backups/` - Should be moved to `legacy/registry/backups/`
- `registry/worklists/` - Contains execution plans (should stay or move to `docs/registry/worklists/`)

---

## 9. TRACEABILITY/ ANALYSIS

### ❌ Missing Structure
According to approved tree, `TRACEABILITY/` should contain:
- `TRACEABILITY/apps/` - **MISSING** (should contain per-app trace tables)
- `TRACEABILITY/web/` - **MISSING** (should contain per-web trace tables)
- `TRACEABILITY/services/` - **MISSING** (should contain per-service trace tables)

### ⚠️ Current State
- `TRACEABILITY/` directory exists but only contains `README.md`
- TRACEABILITY files are scattered:
  - `apps/*/TRACEABILITY.json` and `TRACEABILITY_APIS_*.csv`
  - `web/*/TRACEABILITY.json`
  - `artifacts/derived/dashboards/*_TRACEABILITY.csv`
  - `artifacts/derived/services/*_TRACEABILITY.csv`

### 🔄 Required Actions
1. Create `TRACEABILITY/apps/`, `TRACEABILITY/web/`, `TRACEABILITY/services/` directories
2. Move/consolidate TRACEABILITY files from apps/web/services to appropriate TRACEABILITY subdirectories
3. Keep derived TRACEABILITY files in `artifacts/derived/` (they are generated)

---

## 10. DASHBOARDS/ ANALYSIS

### ✅ Approved Structure
- `dashboards/` directory exists

### ⚠️ Issues Found
- `dashboards/DASHBOARDS_IA_MAP.json` - Should be consolidated into `contracts/ia/IA_MAP.json`
- `dashboards/hub-*/` directories - Should verify if these match approved structure
- Multiple README.md files - Should be consolidated

---

## 11. ARTIFACTS/ ANALYSIS

### ✅ Approved Structure
- `artifacts/final-build/` - ✅ Present

### ⚠️ Issues Found
- `artifacts/derived/` - Contains derived/generated files (should stay, but verify structure)
- `artifacts/final-build/registry/` - Contains Master_* files (duplicates of SSoT)
- `artifacts/final-build/reports/` - Contains analysis reports (should stay)

---

## 12. BACKUPS/ ANALYSIS

### ⚠️ Status
- `backups/` directory exists at root level
- Contains `backups/registry/` with multiple timestamped backups
- Should be moved to `legacy/backups/` (already exists in legacy)

### 🔄 Required Actions
- Move `backups/` → `legacy/backups/` (merge with existing)

---

## 13. LEGACY/ ANALYSIS

### ✅ Approved Structure
- `legacy/registry/` - ✅ Present
- `legacy/backups/` - ✅ Present (but `backups/` also exists at root)
- `legacy/snapshots/` - ✅ Present (but `snapshots/` also exists at root)
- `legacy/experiments/` - ✅ Present
- `legacy/tmp/` - ✅ Present

### ⚠️ Issues Found
- `legacy/` contains well-organized subdirectories
- Some content may need further organization (app_legacy, web_legacy, etc.)

---

## 14. SCRIPTS/ ANALYSIS

### ✅ Approved Structure
- `scripts/guards/` - ✅ Present
- `scripts/checks/` - ✅ Present (as `scripts/analysis/`)
- `scripts/generators/` - ✅ Present (as `scripts/contract/`, `scripts/wave/`, etc.)
- `scripts/ops/` - ✅ Present

### ⚠️ Issues Found
- `scripts/` contains 658 files (very large)
- Many scripts in root of `scripts/` that should be organized into subdirectories
- `scripts/archive/` - Should be moved to `legacy/scripts/archive/`
- `scripts/backups-notepad-auto-disabled/` - Should be moved to `legacy/scripts/`

---

## 15. DOCS/ ANALYSIS

### ✅ Approved Structure
- `docs/brd/` - ✅ Present (as `docs/analysis/`)
- `docs/c4/` - ✅ Present
- `docs/adr/` - ✅ Present (as `docs/decisions/`)
- `docs/dec/` - ✅ Present (as `docs/decisions/`)
- `docs/governance/` - ✅ Present
- `docs/guides/` - ✅ Present (as `docs/process_guides/`)

### ⚠️ Issues Found
- Many MD files in root of `docs/` that should be organized into subdirectories
- Some structure differences (e.g., `decisions/` vs `dec/`)

---

## 16. INFRA/ ANALYSIS

### ✅ Approved Structure
- `infra/docker/` - ✅ Present (but `docker/` also exists at root)
- `infra/k8s/` - ✅ Present (as `infra/monitoring/` and `web/dashboards/kubernetes/`)
- `infra/migrations/` - ✅ Present (but `migrations/` also exists at root)

### ⚠️ Issues Found
- `docker/` at root should be moved to `infra/docker/` (merge with existing)
- `migrations/` at root should be moved to `infra/migrations/` (merge with existing)
- `web/dashboards/kubernetes/` should be moved to `infra/k8s/`

---

## 17. CONFIG/ ANALYSIS

### ✅ Approved Structure
- `config/STRUCT_REPO_TREE_TARGET.json` - ✅ Present
- `config/env/` - ✅ Present (as `config/ssot/`)
- `config/security_headers/` - ✅ Present (but `security_headers/` also exists at root)
- `config/cursor/` - ✅ Present (but `.cursor/` also exists at root)
- `config/ci/` - ✅ Present (but `ci/` also exists at root)

### ⚠️ Issues Found
- `security_headers/` at root should be moved to `config/security_headers/` (merge with existing)
- `ci/` at root should be moved to `config/ci/` (merge with existing)

---

## 18. MASTER FILES DUPLICATION ANALYSIS

### Master_OpenAPI.yaml
- `oas/Master_OpenAPI.yaml` - **PRIMARY** (should move to `contracts/master/`)
- `artifacts/final-build/Master_OpenAPI.yaml` - Generated artifact (keep)
- `legacy/oas/Master_OpenAPI.yaml` - Legacy (keep)
- `legacy/registry/duplicates/Master_OpenAPI.yaml` - Duplicate (move to `ToBeRemoved/`)

### Master_SCREENS_CATALOG.csv
- `registry/master-ops/Master_SCREENS_CATALOG.csv` - **PRIMARY** (should move to `contracts/ui/`)
- `artifacts/final-build/Master_SCREENS_CATALOG.csv` - Generated artifact (keep)
- `artifacts/final-build/registry/Master_SCREENS_CATALOG.csv` - Duplicate (move to `ToBeRemoved/`)
- `backups/registry/*/Master_SCREENS_CATALOG.csv` - Backups (move to `legacy/backups/`)
- `apps/*/SCREENS_CATALOG.csv` - Per-app (consolidate into Master)

### Master_TRACEABILITY.csv
- `registry/master-ops/Master_TRACEABILITY.csv` - **PRIMARY** (should move to `contracts/trace/`)
- `artifacts/final-build/Master_TRACEABILITY.csv` - Generated artifact (keep)
- `artifacts/final-build/registry/Master_TRACEABILITY.csv` - Duplicate (move to `ToBeRemoved/`)
- `backups/registry/*/Master_TRACEABILITY.csv` - Backups (move to `legacy/backups/`)
- `apps/*/TRACEABILITY.json` and `TRACEABILITY_APIS_*.csv` - Per-app (move to `TRACEABILITY/apps/`)
- `web/*/TRACEABILITY.json` - Per-web (move to `TRACEABILITY/web/`)

### Master_RUNTIME_VARS_CATALOG.csv
- `registry/master-ops/Master_RUNTIME_VARS_CATALOG.csv` - **PRIMARY** (should move to `contracts/runtime/`)
- `artifacts/final-build/Master_RUNTIME_VARS_CATALOG.csv` - Generated artifact (keep)
- `artifacts/final-build/registry/Master_RUNTIME_VARS_CATALOG.csv` - Duplicate (move to `ToBeRemoved/`)
- `backups/registry/*/Master_RUNTIME_VARS_CATALOG.csv` - Backups (move to `legacy/backups/`)

### IA_MAP.json
- `registry/ia/IA_MAP.json` - **PRIMARY** (should move to `contracts/ia/`)
- `web/dashboards/IA_MAP.json` - Duplicate (move to `ToBeRemoved/`)
- `web/dashboards/src/IA_MAP.json` - Duplicate (move to `ToBeRemoved/`)
- `dashboards/DASHBOARDS_IA_MAP.json` - Should be consolidated into Master
- `legacy/ia_archive/*.json` - Legacy archives (keep)

---

## 19. SUMMARY STATISTICS

### Files Requiring Action
- **Move to contracts/**: ~15 files (Master_* and OpenAPI files)
- **Move to TRACEABILITY/**: ~20 files (TRACEABILITY.json and CSV files)
- **Move to legacy/**: ~100+ files (backups, old reports, duplicates)
- **Move to ToBeRemoved/**: ~30 files (conflicting duplicates)
- **Consolidate**: ~50 files (multiple versions of same file)
- **Organize into subdirectories**: ~200+ files (scattered reports, scripts)

### Directories Requiring Action
- **Move to legacy/**: 8 directories (backups, snapshots, guards, shared, etc.)
- **Move to infra/**: 2 directories (docker, migrations)
- **Move to config/**: 3 directories (security_headers, ci, cursor)
- **Move to docs/**: 2 directories (governance, decisions)
- **Create**: 3 directories (TRACEABILITY/apps, TRACEABILITY/web, TRACEABILITY/services)
- **ToBeRemoved/Archive**: 1 directory (oas/ after moving to contracts/)

---

## 20. RISK ASSESSMENT

### High Risk (Requires Careful Handling)
- Moving Master_* files (may break imports/references)
- Moving OpenAPI files (may break code generation)
- Moving TRACEABILITY files (may break trace links)
- Consolidating duplicate files (may lose data if not careful)

### Medium Risk
- Moving backup directories
- Organizing scripts directory
- Moving status/report MD files

### Low Risk
- Moving legacy content
- Organizing docs directory
- Cleaning up empty directories

---

## 21. NEXT STEPS

1. **Review and Approve** this analysis report
2. **Create Detailed Execution Plan** (Wave 2 Plan)
3. **Execute in Batches**:
   - Batch 1: Contracts & Masters (High Priority)
   - Batch 2: TRACEABILITY organization
   - Batch 3: Root directory cleanup
   - Batch 4: Apps/Web/Services cleanup
   - Batch 5: Scripts/Docs organization
   - Batch 6: Final verification and cleanup

---

**End of Analysis Report**
