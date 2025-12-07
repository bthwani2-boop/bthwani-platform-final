# Legacy Reorganization Plan
# خطة إعادة تنظيم Legacy

**Date**: 2025-12-05  
**Total Files Analyzed**: 1,008 files  
**Analysis Method**: 100% deep scan with path tracking

---

## Executive Summary / الملخص التنفيذي

### Current State / الحالة الحالية
- **Total Files**: 1,008 files
- **Total Size**: ~32 MB
- **Directories**: 24 directories (after cleanup)
- **Files to Delete**: 45 files (no value)
- **Files to Reorganize**: 860 files

### Target Structure / البنية المستهدفة
According to `todolist` lines 141-146:
```
legacy/
├─ registry/            # Old registry snapshots and backups
├─ backups/             # Moved from /backups
├─ snapshots/           # Moved from /snapshots
├─ experiments/         # Experimental code and files
└─ tmp/                 # Temporary dumps
```

---

## Classification Results / نتائج التصنيف

### 1. Files to DELETE (Move to ToBeRemoved/) / الملفات للحذف

**Total**: 45 files

**Categories**:
- Backup files with no value: `.backup2`, `.backup3` extensions
- Temporary test files: `*test*.txt`, `*temp*.txt`
- Duplicate files: `*duplicate*`
- Old files with no reference: `*old*` (excluding valuable old_final_build)

**Top Sources**:
- `app_legacy/`: 6 files (backup files)
- `scripts/execution/`: 5 files (temp files)
- `web_legacy/`: 5 files (backup files)
- `scripts/kwd/`: 3 files
- `scripts/wave/`: 3 files

### 2. Files to Move to legacy/backups/ / الملفات لنقلها إلى backups/

**Total**: 54 files, 17.65 MB

**Sources**:
- Current `legacy/backups/`: 22 files (keep)
- `app_legacy/`: 9 files (backup files)
- `web_legacy/`: 8 files (backup files)
- `master-dashboard/`: 2 files (backup files)
- `service_legacy/`: 1 file (backup file)
- `traces/backups/`: 7 files
- Other backup files scattered in various directories

### 3. Files to Move to legacy/registry/ / الملفات لنقلها إلى registry/

**Total**: 164 files, 19.24 MB

**Sources**:
- Current `legacy/registry/`: 123 files (keep)
- `updatedssot/`: 12 files (SSOT updates)
- `ia_archive/`: 3 files (IA maps)
- `master-dashboard/`: 2 files (Master_* files)
- `patches/`: 2 files (traceability patches)
- Other registry-related files

### 4. Files to Move to legacy/snapshots/ / الملفات لنقلها إلى snapshots/

**Total**: 3 files, 0.01 MB

**Sources**:
- Current `legacy/snapshots/`: 1 file (keep)
- Historical snapshots from other directories

### 5. Files to Move to legacy/experiments/ / الملفات لنقلها إلى experiments/

**Total**: ~50 files

**Sources**:
- Experimental code from `apps/`, `web/`, `old-dashboards/`
- Test code that may be useful
- Prototype implementations

### 6. Files to Move to legacy/tmp/ / الملفات لنقلها إلى tmp/

**Total**: ~30 files

**Sources**:
- Temporary files from `scripts/execution/`
- Temp files from various directories
- One-time exports

### 7. Files to Keep in Current Location / الملفات للاحتفاظ بها في مكانها

**Total**: ~662 files

**Categories**:
- `scripts/`: 419 files (archive of old scripts - valuable for reference)
- `docs/`: 141 files (historical documentation - valuable)
- `reports/`: 46 files (historical reports - valuable)
- `artifacts/`: 33 files (old build artifacts - valuable)
- `oas/`: 20 files (old OpenAPI files - valuable for reference)
- `test/`, `tests/`: 23 files (test files - may be useful)
- `trace/`, `traces/`: 8 files (trace files - may be useful)

**Decision**: These directories contain valuable historical content. They should remain but be documented.

---

## Execution Plan / خطة التنفيذ

### Phase 1: Delete Useless Files / المرحلة 1: حذف الملفات بلا فائدة
1. Move 45 files to `ToBeRemoved/legacy-useless/`
2. Verify no active references
3. Document deleted files

### Phase 2: Reorganize to Approved Structure / المرحلة 2: إعادة التنظيم
1. Move backup files → `legacy/backups/`
2. Move registry files → `legacy/registry/`
3. Move snapshot files → `legacy/snapshots/`
4. Move experimental files → `legacy/experiments/`
5. Move temp files → `legacy/tmp/`

### Phase 3: Document Remaining Directories / المرحلة 3: توثيق المجلدات المتبقية
1. Update `legacy/README.md` with all directories
2. Document purpose of each directory
3. Add retention policy

---

## Detailed File List / قائمة الملفات التفصيلية

See `legacy_analysis.csv` for complete file inventory.

---

*Generated: 2025-12-05*

