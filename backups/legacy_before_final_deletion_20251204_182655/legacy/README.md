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

```
legacy/
├── app_legacy/           # Legacy files from mobile/web apps
│   ├── apps_app-captain_TRACEABILITY.json.backup
│   ├── apps_app-user_TRACEABILITY.json.backup2
│   └── ...
├── service_legacy/       # Legacy files from backend services
├── web_legacy/           # Legacy files from web interfaces
│   ├── web_webapp_TRACEABILITY.json.backup
│   └── ...
└── unknown/              # Files without clear category
    ├── backup/           # General backup directory
    ├── scripts_backups-notepad-auto-disabled/
    └── runtime_env_templates/
```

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

### App Legacy Files (7 files):
- `apps_app-captain_TRACEABILITY.json.backup*` (2 files)
- `apps_app-field_TRACEABILITY.json.backup2`
- `apps_app-partner_TRACEABILITY.json.backup*` (2 files)
- `apps_app-user_TRACEABILITY.json.backup*` (2 files)

### Web Legacy Files (5 files):
- `web_dashboards_TRACEABILITY.json.backup2`
- `web_partner-portal_TRACEABILITY.json.backup2`
- `web_webapp_TRACEABILITY.json.backup*` (2 files)
- `web_website_TRACEABILITY.json.backup2`

### Unknown Category Directories (3 directories):
- `backup/` - General backup directory with ops universe backups
- `scripts_backups-notepad-auto-disabled/` - Disabled backup scripts
- `runtime_env_templates/` - Environment template files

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

*Last Updated: November 2025 - Phase 15 Legacy Archive Implementation*
*آخر تحديث: نوفمبر 2025 - تنفيذ أرشفة Phase 15*
