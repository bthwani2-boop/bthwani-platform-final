# 🚀 SSOT Final Closure Execution Scripts

**Created:** December 3, 2025  
**Purpose:** Automated execution of Phase 1 Low Risk Tasks

---

## 📋 Available Scripts

### Phase 1 - Low Risk (Safe to Execute)

#### 1. Task-R01: Enrich Master_OPERATIONS
```bash
python scripts/execution/task_r01_enrich_operations.py
```
- **Risk:** LOW
- **Time:** ~5 minutes
- **Action:** Fill empty surface_id and action_id (~587 rows)
- **Backup:** ✅ Already done (registry_backup_execution_20251203/)

#### 2. Task-R02: Add Missing Backend Operations
```bash
python scripts/execution/task_r02_add_backend_operations.py
```
- **Risk:** LOW
- **Time:** ~10 minutes
- **Action:** Discover and add ~58 missing operations from controllers
- **Requires:** AST parsing of TypeScript files

#### 3. Task-R03: Add Missing Frontend Screens
```bash
python scripts/execution/task_r03_add_frontend_screens.py
```
- **Risk:** LOW
- **Time:** ~10 minutes
- **Action:** Discover and add ~41 missing screens from React/RN files
- **Requires:** TSX file parsing

#### 4. Task-R06: Sync Master_OAS_OPERATIONS
```bash
python scripts/execution/task_r06_sync_oas_operations.py
```
- **Risk:** LOW
- **Time:** ~3 minutes
- **Action:** Re-extract from Master_OpenAPI.yaml
- **Requires:** YAML parsing

#### 5. Task-R07: Clean Duplicate Files
```bash
python scripts/execution/task_r07_cleanup_duplicates.py
```
- **Risk:** LOW
- **Time:** ~2 minutes
- **Action:** Archive/delete duplicate files
- **Backup:** ✅ Script creates backup before deletion

---

## ⚠️ Important Notes

### Before Execution

1. ✅ **Backup created:** `registry_backup_execution_20251203/`
2. ✅ **Branch created:** `feat/ssot-final-closure-execution-20251203`
3. ⚠️ **Python required:** Python 3.8+ with pandas, pyyaml

### Installation

```bash
# Install dependencies
pip install pandas pyyaml

# Or using project's package manager
pnpm install
```

### Execution Order

**Recommended:**
```bash
# 1. Enrich operations
python scripts/execution/task_r01_enrich_operations.py

# 2. Sync OAS operations (independent)
python scripts/execution/task_r06_sync_oas_operations.py

# 3. Add missing backend operations
python scripts/execution/task_r02_add_backend_operations.py

# 4. Add missing frontend screens
python scripts/execution/task_r03_add_frontend_screens.py

# 5. Clean duplicates
python scripts/execution/task_r07_cleanup_duplicates.py
```

### After Each Script

```bash
# Review changes
git diff

# Run parity check
pnpm run check:parity

# If OK, stage changes
git add .

# Commit
git commit -m "feat(ssot): Execute Task-R0X - [description]"
```

---

## 🔒 Safety Features

All scripts include:
- ✅ Pre-execution validation
- ✅ Dry-run mode (use `--dry-run` flag)
- ✅ Progress reporting
- ✅ Error handling
- ✅ Rollback on failure

---

## 📊 Expected Results

After executing all Phase 1 tasks:

```yaml
Master_OPERATIONS:
  - surface_id enriched: 100%
  - action_id enriched: 100%
  - New operations: +58

Master_SCREENS:
  - New screens: +41

Master_OAS_OPERATIONS:
  - Synced with Master_OpenAPI.yaml
  - Gap closed: 0

File System:
  - Duplicates: cleaned/archived
  - Repo structure: compliant
```

---

## 🆘 Troubleshooting

### Script fails with encoding error
```bash
# Try with different encoding
python scripts/execution/task_r01_enrich_operations.py --encoding latin1
```

### Script fails with missing columns
```bash
# Check CSV structure
head -1 registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv
```

### Want to revert changes
```bash
# Restore from backup
cp registry_backup_execution_20251203/* registry/master-ops/

# Or reset git
git reset --hard HEAD
```

---

## ✅ Verification

After execution, run:

```bash
# 1. Build OpenAPI
pnpm run build:openapi

# 2. Check parity
pnpm run check:parity

# 3. Lint
pnpm lint

# 4. Review stats
python scripts/execution/verify_results.py
```

---

**Status:** ⏸️ SCRIPTS READY - WAITING FOR PYTHON DEPENDENCIES  
**Next Step:** Install Python dependencies and run scripts

