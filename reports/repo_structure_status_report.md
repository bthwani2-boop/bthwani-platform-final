# Repository Structure Status Report

**Date**: 2025-11-30  
**Status**: ⚠️ **NEEDS CLEANUP**  
**Target Compliance**: ~60%

## Current Structure Analysis

### ✅ Correctly Placed Directories

The following directories are correctly placed according to target structure:

- `apps/` - ✅ Mobile applications (Expo/React Native)
- `web/` - ✅ Web surfaces
- `services/` - ✅ Backend services (NestJS)
- `libs/` - ✅ Shared libraries
- `contracts/` - ✅ SSoT contracts (EXISTS but needs cleanup)
- `artifacts/` - ✅ Final build artifacts (EXISTS)
- `registry/` - ✅ Governance registry (EXISTS but needs cleanup)
- `reports/` - ✅ Analysis reports (EXISTS)
- `scripts/` - ✅ Control scripts (EXISTS)
- `config/` - ✅ Meta configuration (EXISTS)
- `docs/` - ✅ Documentation (EXISTS)
- `legacy/` - ✅ Archive directory (EXISTS)
- `runtime/` - ✅ Runtime settings (EXISTS)
- `TRACEABILITY/` - ✅ Trace tables (EXISTS)
- `traces/` - ✅ Performance traces (EXISTS)
- `dashboards/` - ✅ Dashboard configs (EXISTS)

### ❌ Issues Found

#### 1. Root-Level Files (223 files need cleanup)

**Critical Issues:**
- Many Python scripts in root: `*.py` files
- Many CSV files in root: `*.csv` files
- Many Markdown reports in root: `*.md` files
- Temporary files: `test_*.txt`, `temp_*.py`

**Examples:**
- `add_missing_operations_complete.py`
- `all_controller_operations.csv`
- `FINAL_100_PERCENT_ACHIEVEMENT_REPORT.md`
- `test_backup_file.txt`
- `test_pr_file.txt`

**Action Required**: Move to `legacy/` or appropriate subdirectories

#### 2. Contracts/ Directory Issues

**Duplicate Files Found:**
- `contracts/runtime/` has multiple versions:
  - `Master_RUNTIME_VARS_CATALOG.csv` (canonical)
  - `Master_RUNTIME_VARS_CATALOG_v2.csv`
  - `Master_RUNTIME_VARS_CATALOG_v3.csv`
  - `Master_RUNTIME_VARS_CATALOG_final.csv`
  - `Master_RUNTIME_VARS_CATALOG_final2.csv`
  - `Master_RUNTIME_VARS_CATALOG_fixed_v2.csv`
  - `Master_RUNTIME_VARS_CATALOG_temp.csv`
  - `Master_RUNTIME_VARS_CATALOG_temp2.csv`

- `contracts/ui/` has duplicates:
  - `Master_SCREENS_CATALOG.csv` (canonical)
  - `Master_SCREENS_CATALOG_updated.csv`

- `contracts/master/` has duplicates:
  - `Master_OAS_OPERATIONS.csv` (canonical)
  - `Master_OAS_OPERATIONS_with_missing_apis.csv`
  - `Master_OAS_OPERATIONS_with_top50.csv`

**Action Required**: Keep only canonical versions, move others to `legacy/contracts/old_reports/`

#### 3. Registry/ Directory Issues

**Files that should be in contracts/:**
- `registry/ia/IA_MAP.json` → Should be in `contracts/ia/` (already exists there)
- `registry/master/Master_OpenAPI.yaml` → Should be in `contracts/master/` (already exists there)

**Action Required**: Remove duplicates from `registry/`, keep only in `contracts/`

#### 4. Additional Directories in Root

Some directories may need review:
- `master/` - Should be moved to `legacy/` (replaced by `contracts/`)
- `oas/` - May need to be merged with `contracts/master/`
- `parity/` - Should be in `reports/parity/`
- `draft/` - Should be in `legacy/`
- `automation/` - Review and move to `scripts/` or `legacy/`
- `cache/` - Should be in `.gitignore` or `legacy/`
- `guards/` - Should be in `scripts/guards/` (already exists)

## Target Structure Compliance

### Required Structure (from target config)

```
/
├─ apps/              ✅ EXISTS
├─ web/               ✅ EXISTS
├─ services/          ✅ EXISTS
├─ libs/              ✅ EXISTS
├─ contracts/         ✅ EXISTS (needs cleanup)
│  ├─ master/        ✅ EXISTS (has duplicates)
│  ├─ ui/            ✅ EXISTS (has duplicates)
│  ├─ trace/         ✅ EXISTS
│  ├─ runtime/       ✅ EXISTS (has duplicates)
│  ├─ ia/            ✅ EXISTS
│  └─ services/      ❌ MISSING (optional)
├─ runtime/          ✅ EXISTS
├─ TRACEABILITY/     ✅ EXISTS
├─ traces/           ✅ EXISTS
├─ dashboards/       ✅ EXISTS
├─ immutable/        ❌ MISSING (should be created)
├─ registry/         ✅ EXISTS (needs cleanup)
├─ artifacts/        ✅ EXISTS
├─ reports/          ✅ EXISTS
├─ scripts/          ✅ EXISTS
├─ config/           ✅ EXISTS
├─ docs/             ✅ EXISTS
├─ legacy/           ✅ EXISTS
└─ tools/            ✅ EXISTS
```

## Cleanup Plan

### Phase 1: Root-Level Files Cleanup (HIGH PRIORITY)

1. **Move Python Scripts**
   - Target: `legacy/scripts/old_analysis/`
   - Count: ~50 files
   - Command: `.\scripts\automate_legacy_move.ps1 -CreateBackup`

2. **Move CSV Reports**
   - Target: `legacy/reports/old_csv/`
   - Count: ~30 files
   - Command: `.\scripts\automate_legacy_move.ps1 -CreateBackup`

3. **Move Markdown Reports**
   - Target: `reports/archive/` or `legacy/reports/old_md/`
   - Count: ~100 files
   - Review each before moving

4. **Move Test Files**
   - Target: `legacy/test_files/`
   - Files: `test_*.txt`, `test_*.py`

### Phase 2: Contracts/ Cleanup (HIGH PRIORITY)

1. **Clean runtime/ duplicates**
   - Keep: `Master_RUNTIME_VARS_CATALOG.csv`
   - Move others to: `legacy/contracts/old_reports/runtime/`

2. **Clean ui/ duplicates**
   - Keep: `Master_SCREENS_CATALOG.csv`
   - Move: `Master_SCREENS_CATALOG_updated.csv` to legacy

3. **Clean master/ duplicates**
   - Keep: `Master_OAS_OPERATIONS.csv` and `Master_OpenAPI.yaml`
   - Move others to legacy

### Phase 3: Registry/ Cleanup (MEDIUM PRIORITY)

1. Remove duplicate `IA_MAP.json` (keep only in `contracts/ia/`)
2. Remove duplicate `Master_OpenAPI.yaml` (keep only in `contracts/master/`)
3. Move old reports from `registry/master-ops/reports/` to `legacy/`

### Phase 4: Create Missing Directories (LOW PRIORITY)

1. Create `immutable/` directory for locked snapshots
2. Create `contracts/services/` if needed for per-service OpenAPI files

## Immediate Actions

### Quick Win Commands

```powershell
# 1. Preview what would be moved
.\scripts\automate_legacy_move.ps1 -DryRun

# 2. Classify root files
.\scripts\file_classifier.ps1 -TargetPath "." -Detailed

# 3. Run structure guard
.\scripts\guards\repo-structure-guard.ps1
```

### Manual Review Required

Before automated cleanup, review:
1. Root-level `.md` files - Some may be important documentation
2. Root-level `.py` scripts - Some may be active scripts
3. `registry/master-ops/` - Contains operational reports that may be needed

## Compliance Score

**Current**: ~60%  
**Target**: 100%

**Breakdown**:
- ✅ Core directories: 95% (most exist)
- ❌ Root files: 0% (223 invalid files)
- ⚠️ Contracts cleanup: 70% (has duplicates)
- ⚠️ Registry cleanup: 80% (has duplicates)

## Next Steps

1. ✅ **Run cleanup preview**: `.\scripts\automate_legacy_move.ps1 -DryRun`
2. ✅ **Review classification**: `.\scripts\file_classifier.ps1 -TargetPath "."`
3. ⏳ **Execute cleanup**: After review, run with `-CreateBackup`
4. ⏳ **Clean contracts/**: Remove duplicate files
5. ⏳ **Clean registry/**: Remove duplicates
6. ⏳ **Create immutable/**: For final snapshots
7. ⏳ **Verify**: Run all guards to confirm 100% compliance

## Conclusion

The repository structure is **partially ready** but needs significant cleanup:

- ✅ **Core structure exists**: All major directories are in place
- ❌ **Root-level pollution**: 223 files need to be moved
- ⚠️ **Duplicate files**: Multiple versions in contracts/ and registry/
- ⏳ **Missing directories**: `immutable/` should be created

**Estimated cleanup time**: 2-3 hours with automated scripts  
**Risk level**: Low (with backup creation enabled)

---

**Report Generated**: 2025-11-30  
**Status**: ⚠️ **CLEANUP REQUIRED BEFORE 100% READY**
