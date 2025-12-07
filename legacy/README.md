# Legacy Archive Directory

## Purpose / الهدف

This directory contains archived files and directories that are no longer used in active production code but are kept for historical reference or potential future use.

هذا المجلد يحتوي على الملفات والمجلدات المؤرشفة التي لم تعد مستخدمة في كود الإنتاج النشط، ولكنها محفوظة للرجوع إليها تاريخياً أو للاستخدام المحتمل في المستقبل.

## Content Rules / قواعد المحتوى

### What Belongs Here / ما ينتمي هنا:
- ✅ Files with legacy naming patterns (backup, old, temp, copy, bak, etc.)
- ✅ Deprecated code files that are no longer in use
- ✅ Historical configuration files
- ✅ Old documentation that may still be relevant
- ✅ Backup files from development processes
- ✅ Temporary files that became permanent accidentally

### What Does NOT Belong Here / ما لا ينتمي هنا:
- ❌ Active production code
- ❌ Current configuration files
- ❌ Files that are referenced by active code
- ❌ Single Source of Truth (SSoT) files
- ❌ Files that would break the build if removed

### File Naming Convention / اصطلاح تسمية الملفات:
- Files are renamed to avoid conflicts: `original_path_file.ext` → `original_path_file.ext`
- Example: `apps/app-user/trace.json` → `apps_app-user_trace.json`

## Directory Structure / هيكل المجلدات

According to approved structure (todolist lines 141-146):

```
legacy/
├── registry/            # Old registry snapshots and backups
│   ├── duplicates/      # Duplicate registry files
│   ├── orchestrator-reports/  # Orchestrator execution reports
│   ├── orchestrator-self-check/  # Self-check reports
│   ├── orchestrator-sessions/  # Session logs
│   └── worklists/       # Worklist documents
├── backups/             # Moved from /backups
│   └── registry/        # Registry backup files
├── snapshots/           # Moved from /snapshots
├── experiments/         # Experimental code and files
└── tmp/                 # Temporary dumps
```

### Additional Historical Directories / مجلدات تاريخية إضافية

The following directories are kept for historical reference:

- `apps/` - Old app code (historical reference)
- `artifacts/` - Old build artifacts
- `docs/` - Historical documentation
- `oas/` - Old OpenAPI files
- `old-dashboards/` - Old dashboard code
- `reports/` - Historical reports
- `scripts/` - Archive of old scripts
- `test/`, `tests/` - Test files
- `trace/` - Legacy trace entries
- `web/` - Old web code

## Archive Process / عملية الأرشفة

### When to Archive / متى يتم الأرشفة:
1. **Legacy Scanner Detection**: Files found by automated legacy scanner
2. **Code Cleanup**: Files identified during refactoring
3. **Deprecation**: Files from deprecated features
4. **Backup Management**: Development backups that became permanent

### Archive Steps / خطوات الأرشفة:
1. **Identify**: Use legacy scanner or manual review
2. **Classify**: Determine appropriate legacy subdirectory
3. **Copy**: Copy (don't move) to legacy/ with renamed path
4. **Document**: Update this README with new entries
5. **Verify**: Run legacy guard to ensure no active references

## Current Contents / المحتويات الحالية

### Approved Directories / المجلدات المعتمدة

- **registry/**: 173 files, 4.10 MB
  - Old registry snapshots, SSOT updates, IA maps, patches
- **backups/**: 42 files, 17.64 MB
  - Registry backups, app backups, web backups, service backups
- **snapshots/**: 1 file
  - Historical snapshots
- **experiments/**: 1 file
  - Experimental code and files (ready for use)
- **tmp/**: 1 file
  - Temporary dumps (ready for use)

### Historical Directories / المجلدات التاريخية

- **scripts/**: ~399 files, ~2.82 MB - Archive of old scripts
- **docs/**: ~139 files, ~1.58 MB - Historical documentation
- **reports/**: ~39 files, ~0.38 MB - Historical reports
- **artifacts/**: ~33 files, ~3.08 MB - Old build artifacts
- **apps/**: ~78 files, ~0.28 MB - Old app code
- **oas/**: ~18 files, ~0.97 MB - Old OpenAPI files
- **old-dashboards/**: ~26 files, ~0.06 MB - Old dashboard code
- **web/**: ~24 files, ~0.05 MB - Old web code
- **test/**, **tests/**: ~23 files, ~0.10 MB - Test files
- **trace/**: ~1 file - Legacy trace entries

## Access Guidelines / إرشادات الوصول

### When to Access / متى يتم الوصول:
- **Historical Research**: Understanding past implementations
- **Migration Reference**: When migrating from old to new systems
- **Audit Trails**: Reviewing development history
- **Regression Testing**: Testing against old behavior

### How to Access / كيفية الوصول:
1. **Search**: Use git log or file search to find relevant files
2. **Review**: Check file modification dates and content
3. **Copy**: Never modify files in legacy/ directly
4. **Restore**: If needed, copy to active location and rename appropriately

## Maintenance / الصيانة

### Regular Tasks / المهام المنتظمة:
- **Quarterly Review**: Review files older than 1 year for deletion
- **Scanner Updates**: Update legacy scanner patterns as needed
- **Documentation**: Keep this README current with new additions

### Cleanup Process / عملية التنظيف:
1. **Identify**: Files older than retention policy (typically 2 years)
2. **Review**: Check if files are truly obsolete
3. **Delete**: Remove with git commit documenting deletion
4. **Update**: Remove from this README

## Contact / التواصل

For questions about legacy files or archive process:
- Platform Governance Team
- SSOT Maintenance Process
- Phase 15: Legacy Cleanup Implementation

---

*Last Updated: December 2025 - Final Reorganization Complete*
*آخر تحديث: ديسمبر 2025 - إعادة التنظيم النهائية مكتملة*

**See also:**
- `FINAL_REORGANIZATION_REPORT.md` - Complete reorganization report
- `ANALYSIS_REPORT.md` - Comprehensive analysis report
