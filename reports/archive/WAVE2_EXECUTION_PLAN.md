# Wave 2: Full Tree Cleanup & Reconciliation - Execution Plan

**Created:** 2025-12-05  
**Status:** 📋 PLAN READY - AWAITING APPROVAL  
**Based on:** WAVE2_DEEP_ANALYSIS_REPORT.md

---

## Executive Summary

This execution plan provides a detailed, step-by-step guide for implementing Wave 2: Full Tree Cleanup & Reconciliation. The plan is organized into 6 batches, each focusing on a specific area of the repository to minimize risk and ensure safe, incremental progress.

---

## Execution Principles

1. **Use `git mv` only** - Preserve git history for all moves
2. **No deletion** - Move to `legacy/` or `ToBeRemoved/` instead
3. **Batch execution** - Complete one batch before starting the next
4. **Verify after each batch** - Run lint, test, build checks
5. **Update imports/paths** - Fix broken references after moves
6. **Document everything** - Update SSoT records and registry

---

## BATCH 1: Contracts & Masters Organization (HIGH PRIORITY)

### Objective
Move all contract files to `contracts/` directory structure as per approved tree.

### Steps

#### 1.1 Create contracts/ subdirectories
```bash
mkdir -p contracts/master
mkdir -p contracts/services
mkdir -p contracts/ui
mkdir -p contracts/trace
mkdir -p contracts/runtime
mkdir -p contracts/ia
```

#### 1.2 Move Master OpenAPI
- `git mv oas/Master_OpenAPI.yaml contracts/master/Master_OpenAPI.yaml`
- Update references in:
  - `scripts/generators/*` (orval configs)
  - `libs/api-types/src/master-openapi.ts`
  - `registry/SSOT_INDEX.json`
  - Any build scripts

#### 1.3 Move Service OpenAPI files
- `git mv oas/services/dsh/openapi.yaml contracts/services/dsh.openapi.yaml`
- `git mv oas/services/knz/openapi.yaml contracts/services/knz.openapi.yaml`
- `git mv oas/services/amn/openapi.yaml contracts/services/amn.openapi.yaml`
- `git mv oas/services/wlt/openapi.yaml contracts/services/wlt.openapi.yaml`
- `git mv oas/services/arb/openapi.yaml contracts/services/arb.openapi.yaml`
- `git mv oas/services/snd/openapi.yaml contracts/services/snd.openapi.yaml`
- `git mv oas/services/esf/openapi.yaml contracts/services/esf.openapi.yaml`
- `git mv oas/services/mrf/openapi.yaml contracts/services/mrf.openapi.yaml`
- `git mv oas/services/kwd/openapi.yaml contracts/services/kwd.openapi.yaml`
- `git mv oas/services/fin/openapi.yaml contracts/services/fin.openapi.yaml`
- `git mv oas/services/hr/openapi.yaml contracts/services/hr.openapi.yaml`
- Update references in:
  - `scripts/generators/*`
  - `libs/api-clients/src/*.client.ts`
  - Build scripts

#### 1.4 Consolidate and move Master_SCREENS_CATALOG.csv
- Identify PRIMARY: `registry/master-ops/Master_SCREENS_CATALOG.csv`
- `git mv registry/master-ops/Master_SCREENS_CATALOG.csv contracts/ui/Master_SCREENS_CATALOG.csv`
- Move backups to `legacy/registry/backups/`:
  - `git mv registry/master-ops/backups/*Master_SCREENS*.csv legacy/registry/backups/`
- Move duplicates to `ToBeRemoved/`:
  - `git mv artifacts/final-build/registry/Master_SCREENS_CATALOG.csv ToBeRemoved/`
- Consolidate per-app SCREENS_CATALOG.csv into Master (manual merge, then ToBeRemoved per-app files)

#### 1.5 Consolidate and move Master_TRACEABILITY.csv
- Identify PRIMARY: `registry/master-ops/Master_TRACEABILITY.csv`
- `git mv registry/master-ops/Master_TRACEABILITY.csv contracts/trace/Master_TRACEABILITY.csv`
- Move backups to `legacy/registry/backups/`:
  - `git mv registry/master-ops/backups/*Master_TRACEABILITY*.csv legacy/registry/backups/`
- Move duplicates to `ToBeRemoved/`:
  - `git mv artifacts/final-build/registry/Master_TRACEABILITY.csv ToBeRemoved/`

#### 1.6 Consolidate and move Master_RUNTIME_VARS_CATALOG.csv
- Identify PRIMARY: `registry/master-ops/Master_RUNTIME_VARS_CATALOG.csv`
- `git mv registry/master-ops/Master_RUNTIME_VARS_CATALOG.csv contracts/runtime/Master_RUNTIME_VARS_CATALOG.csv`
- Move backups to `legacy/registry/backups/`:
  - `git mv registry/master-ops/backups/*Master_RUNTIME_VARS*.csv legacy/registry/backups/`
- Move duplicates to `ToBeRemoved/`:
  - `git mv artifacts/final-build/registry/Master_RUNTIME_VARS_CATALOG.csv ToBeRemoved/`

#### 1.7 Consolidate and move IA_MAP.json
- Identify PRIMARY: `registry/ia/IA_MAP.json`
- `git mv registry/ia/IA_MAP.json contracts/ia/IA_MAP.json`
- Move duplicates to `ToBeRemoved/`:
  - `git mv web/dashboards/IA_MAP.json ToBeRemoved/`
  - `git mv web/dashboards/src/IA_MAP.json ToBeRemoved/`
- Consolidate `dashboards/DASHBOARDS_IA_MAP.json` into Master (manual merge, then ToBeRemoved)

#### 1.8 Move orval.config.cjs
- `git mv oas/orval.config.cjs scripts/generators/orval.config.cjs` (or `config/orval.config.cjs`)

#### 1.9 Archive oas/ directory
- After all files moved, `git mv oas legacy/oas` (or ToBeRemoved if empty)

### Verification Steps
- [ ] Run `pnpm lint` (if exists)
- [ ] Run `pnpm build` or `nx build` (verify no broken imports)
- [ ] Check that all Master_* files are in correct contracts/ locations
- [ ] Verify SSoT_INDEX.json updated
- [ ] Verify no broken references in scripts

### Files to Update (Import Paths)
- `scripts/generators/*.js`, `*.ts`, `*.cjs`
- `libs/api-types/src/*.ts`
- `libs/api-clients/src/*.ts`
- `registry/SSOT_INDEX.json`
- `config/STRUCT_REPO_TREE_TARGET.json` (if needed)

---

## BATCH 2: TRACEABILITY Organization

### Objective
Organize all TRACEABILITY files into `TRACEABILITY/` directory structure.

### Steps

#### 2.1 Create TRACEABILITY subdirectories
```bash
mkdir -p TRACEABILITY/apps/app-user
mkdir -p TRACEABILITY/apps/app-partner
mkdir -p TRACEABILITY/apps/app-captain
mkdir -p TRACEABILITY/apps/app-field
mkdir -p TRACEABILITY/web/website
mkdir -p TRACEABILITY/web/webapp
mkdir -p TRACEABILITY/web/dashboards
mkdir -p TRACEABILITY/services
```

#### 2.2 Move apps TRACEABILITY files
- `git mv apps/app-user/TRACEABILITY.json TRACEABILITY/apps/app-user/TRACEABILITY.json`
- `git mv apps/app-user/TRACEABILITY_APIS_*.csv TRACEABILITY/apps/app-user/`
- `git mv apps/app-partner/TRACEABILITY.json TRACEABILITY/apps/app-partner/TRACEABILITY.json`
- `git mv apps/app-partner/TRACEABILITY_APIS_*.csv TRACEABILITY/apps/app-partner/`
- `git mv apps/app-field/TRACEABILITY.json TRACEABILITY/apps/app-field/TRACEABILITY.json`
- `git mv apps/app-captain/TRACEABILITY.json TRACEABILITY/apps/app-captain/TRACEABILITY.json` (if exists)
- Move backup files to `legacy/app_legacy/`:
  - `git mv apps/*/TRACEABILITY.json.backup* legacy/app_legacy/`

#### 2.3 Move web TRACEABILITY files
- `git mv web/website/TRACEABILITY.json TRACEABILITY/web/website/TRACEABILITY.json`
- `git mv web/webapp/TRACEABILITY.json TRACEABILITY/web/webapp/TRACEABILITY.json`
- `git mv web/dashboards/TRACEABILITY.json TRACEABILITY/web/dashboards/TRACEABILITY.json`
- Move backup files to `legacy/web_legacy/`:
  - `git mv web/*/TRACEABILITY.json.backup* legacy/web_legacy/`

#### 2.4 Organize service TRACEABILITY files
- Keep `artifacts/derived/services/*_TRACEABILITY.csv` (they are generated)
- Create `TRACEABILITY/services/README.md` explaining structure

#### 2.5 Keep derived TRACEABILITY files
- Keep `artifacts/derived/dashboards/*_TRACEABILITY.csv` (they are generated)
- Keep `artifacts/derived/services/*_TRACEABILITY.csv` (they are generated)

### Verification Steps
- [ ] Verify all TRACEABILITY files are in correct locations
- [ ] Check that no TRACEABILITY files remain in apps/web root
- [ ] Verify backup files moved to legacy

### Files to Update (Import Paths)
- Any scripts that reference TRACEABILITY files
- Documentation that references TRACEABILITY locations

---

## BATCH 3: Root Directory Cleanup

### Objective
Move root-level directories to their correct locations per approved tree.

### Steps

#### 3.1 Move backups/ to legacy/
- `git mv backups legacy/backups-root` (merge with existing legacy/backups/ manually or keep separate)

#### 3.2 Move docker/ to infra/
- `git mv docker/* infra/docker/` (merge with existing)
- `git mv docker legacy/docker-root` (after merge, or ToBeRemoved if empty)

#### 3.3 Move migrations/ to infra/
- `git mv migrations/* infra/migrations/` (merge with existing)
- `git mv migrations legacy/migrations-root` (after merge, or ToBeRemoved if empty)

#### 3.4 Move patches/ to legacy/
- `git mv patches legacy/patches`

#### 3.5 Move updatedssot/ to legacy/ or consolidate
- Review contents, then `git mv updatedssot legacy/updatedssot` or consolidate into `registry/`

#### 3.6 Move guards/ to scripts/guards/
- `git mv guards/* scripts/guards/` (merge with existing)
- `git mv guards legacy/guards-root` (after merge, or ToBeRemoved if empty)

#### 3.7 Move shared/ to libs/shared/
- `git mv shared/* libs/shared/` (merge with existing, be careful of conflicts)
- `git mv shared legacy/shared-root` (after merge, or ToBeRemoved if empty)

#### 3.8 Move snapshots/ to legacy/
- `git mv snapshots legacy/snapshots-root` (merge with existing legacy/snapshots/)

#### 3.9 Consolidate test/ and tests/
- Review both, consolidate into one location (likely keep `test/` at root for shared tests)
- `git mv tests/* test/` (if consolidating)
- `git mv tests legacy/tests-duplicate` (after consolidation)

#### 3.10 Move ops/ to scripts/ops/
- `git mv ops/* scripts/ops/` (merge with existing)
- `git mv ops legacy/ops-root` (after merge, or ToBeRemoved if empty)

#### 3.11 Move release/ to legacy/ or docs/
- `git mv release legacy/release` or `git mv release docs/release`

#### 3.12 Move governance/ to docs/
- `git mv governance/* docs/governance/` (merge with existing)
- `git mv governance legacy/governance-root` (after merge, or ToBeRemoved if empty)

#### 3.13 Move security_headers/ to config/
- `git mv security_headers/* config/security_headers/` (merge with existing)
- `git mv security_headers legacy/security_headers-root` (after merge, or ToBeRemoved if empty)

#### 3.14 Move decisions/ to docs/dec/
- `git mv decisions/* docs/dec/` (merge with existing docs/decisions/ or create docs/dec/)
- `git mv decisions legacy/decisions-root` (after merge, or ToBeRemoved if empty)

#### 3.15 Move ci/ to config/ci/
- `git mv ci/* config/ci/` (merge with existing)
- `git mv ci legacy/ci-root` (after merge, or ToBeRemoved if empty)

### Verification Steps
- [ ] Verify root directory is clean (only approved directories)
- [ ] Check that all moved directories are in correct locations
- [ ] Run `pnpm lint` and `pnpm build` to ensure no broken paths

### Files to Update (Import Paths)
- All import statements referencing moved directories
- Build scripts
- CI/CD configurations
- Documentation

---

## BATCH 4: Apps/Web/Services Cleanup

### Objective
Clean up status/report files and organize content within apps/, web/, and services/.

### Steps

#### 4.1 Clean up apps/app-user/
- Move status/report MD files to `docs/apps/app-user/` or `legacy/apps/app-user/`:
  - BUILD_COMPLETE.md, FINAL_STATUS.md, BUILD_STATUS.md, etc.
- Keep only essential files in root (package.json, tsconfig.json, etc.)

#### 4.2 Clean up apps/app-partner/
- Similar cleanup as app-user

#### 4.3 Clean up apps/app-captain/
- Similar cleanup as app-user

#### 4.4 Clean up apps/app-field/
- Similar cleanup as app-user

#### 4.5 Clean up web/dashboards/
- Move 30+ status/report MD files to `docs/web/dashboards/` or `legacy/web/dashboards/`
- Move `kubernetes/` to `infra/k8s/` (merge with existing)
- Keep only essential files in root

#### 4.6 Clean up web/webapp/
- Move any status/report files to `docs/web/webapp/`

#### 4.7 Clean up web/website/
- Move any status/report files to `docs/web/website/`

#### 4.8 Clean up web/ (root level)
- Move analysis/review MD files to `docs/web/` or `legacy/web/`
- Move `examples/` to `legacy/web/examples/` or `docs/web/examples/`

#### 4.9 Clean up services/
- Move status/report MD files from each service to `docs/services/{service}/` or `legacy/services/{service}/`
- Move `services/partner/` to `legacy/services/partner/`
- Review `services/srv-assets/` and `services/srv-controlplane/` - move to legacy if not needed
- Move `services/srv-shared/` to `libs/shared/` or `src/shared/`

### Verification Steps
- [ ] Verify apps/ contain only essential files
- [ ] Verify web/ is organized
- [ ] Verify services/ are clean
- [ ] Run `pnpm lint` and `pnpm build`

### Files to Update (Import Paths)
- Any references to moved files
- Documentation links

---

## BATCH 5: Scripts/Docs Organization

### Objective
Organize scripts/ and docs/ directories for better structure.

### Steps

#### 5.1 Organize scripts/
- Move root-level scripts to appropriate subdirectories:
  - Analysis scripts → `scripts/analysis/` (already exists)
  - Guard scripts → `scripts/guards/` (already exists)
  - Generator scripts → `scripts/generators/` (create if needed)
  - Cleanup scripts → `scripts/cleanup/` (already exists)
- Move `scripts/archive/` to `legacy/scripts/archive/`
- Move `scripts/backups-notepad-auto-disabled/` to `legacy/scripts/`

#### 5.2 Organize docs/
- Move root-level MD files to appropriate subdirectories:
  - Architecture docs → `docs/architecture/`
  - Analysis docs → `docs/analysis/`
  - Process guides → `docs/process_guides/`
  - Status reports → `docs/status/` or `legacy/docs/status/`
- Ensure `docs/dec/` or `docs/decisions/` is consistent
- Ensure `docs/governance/` is organized

### Verification Steps
- [ ] Verify scripts/ is well-organized
- [ ] Verify docs/ is well-organized
- [ ] Check that all scripts still work

---

## BATCH 6: Final Verification & Cleanup

### Objective
Final verification, cleanup of duplicates, and documentation updates.

### Steps

#### 6.1 Move duplicates to ToBeRemoved/
- Move all identified duplicate files to `ToBeRemoved/` directory
- Document what was moved and why

#### 6.2 Clean up registry/master-ops/backups/
- Move all backups to `legacy/registry/backups/`
- Keep only active files in `registry/master-ops/`

#### 6.3 Update SSoT records
- Update `registry/SSOT_INDEX.json` with new file locations
- Update `registry/CHAT_REGISTRY.csv` (or create new entry)
- Update `registry/APPROVALS_LOG.md` with Wave 2 completion

#### 6.4 Update documentation
- Update `contracts/README.md` with actual structure
- Update `TRACEABILITY/README.md` with structure
- Update `config/STRUCT_REPO_TREE_TARGET.json` if needed
- Create `WAVE2_COMPLETION_REPORT.md`

#### 6.5 Final verification
- [ ] Run full `pnpm lint`
- [ ] Run full `pnpm test` (if exists)
- [ ] Run full `pnpm build` or `nx build`
- [ ] Verify no broken imports
- [ ] Verify all Master_* files in correct locations
- [ ] Verify all TRACEABILITY files organized
- [ ] Verify root directory matches approved tree
- [ ] Verify no files outside approved structure

### Files to Create/Update
- `WAVE2_COMPLETION_REPORT.md` (new)
- `registry/APPROVALS_LOG.md` (update)
- `registry/CHAT_REGISTRY.csv` (update)
- `contracts/README.md` (update)
- `TRACEABILITY/README.md` (update)

---

## Risk Mitigation

### Before Each Batch
1. Create a git branch: `git checkout -b wave2-batch-N`
2. Review the batch steps
3. Ensure you understand all file dependencies

### During Each Batch
1. Use `git mv` only (never `rm` or `mv`)
2. Commit after each logical group of moves
3. Test after each commit

### After Each Batch
1. Run verification steps
2. Fix any broken imports/paths
3. Run lint/test/build
4. Commit fixes
5. Merge to main branch (or create PR)

### Rollback Plan
- Each batch is in a separate branch
- Can revert individual batches if issues arise
- All moves use `git mv` so history is preserved

---

## Success Criteria

### Wave 2 is complete when:
- ✅ All Master_* files are in `contracts/` subdirectories
- ✅ All OpenAPI files are in `contracts/services/`
- ✅ All TRACEABILITY files are in `TRACEABILITY/` subdirectories
- ✅ Root directory contains only approved directories
- ✅ No duplicate Master_* files (except in artifacts/ and legacy/)
- ✅ All backups moved to `legacy/backups/`
- ✅ All duplicate files moved to `ToBeRemoved/`
- ✅ All imports/paths updated and working
- ✅ All tests pass
- ✅ All builds succeed
- ✅ Documentation updated
- ✅ SSoT records updated

---

## Estimated Timeline

- **Batch 1**: 2-3 hours (Contracts & Masters)
- **Batch 2**: 1-2 hours (TRACEABILITY)
- **Batch 3**: 2-3 hours (Root cleanup)
- **Batch 4**: 2-3 hours (Apps/Web/Services)
- **Batch 5**: 1-2 hours (Scripts/Docs)
- **Batch 6**: 1-2 hours (Final verification)

**Total**: ~9-15 hours (depending on complexity and verification time)

---

## Approval Required

This plan requires explicit approval before execution. Please review:
1. The analysis report (WAVE2_DEEP_ANALYSIS_REPORT.md)
2. This execution plan
3. Risk assessment
4. Success criteria

**Status**: ⏳ AWAITING APPROVAL

---

**End of Execution Plan**
