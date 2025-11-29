# Reports Directory - Naming Convention & Organization

## Purpose / الهدف

This directory contains all analysis reports, parity checks, and documentation generated during the BThwani Platform development and maintenance process.

هذا المجلد يحتوي على جميع تقارير التحليل وفحوصات التوافق والتوثيق المُنشأة أثناء تطوير وصيانة منصة BThwani.

## Directory Structure / هيكل المجلدات

```
reports/
├── README.md                          # This file - naming conventions
├── parity/                           # Parity analysis reports
│   ├── *_parity_*.csv/md            # OAS/TRACE/Screens parity reports
│   ├── *_usage_scan*.csv/txt        # Variable usage analysis
│   └── *_guard_report*.txt          # Guard execution reports
├── mapping/                          # Data mapping and linkage reports
│   ├── screens_to_ops.csv           # Screen to operations mapping
│   ├── ops_without_screens.csv      # Operations without screens
│   └── *_mapping_*.csv/json         # Various mapping reports
├── phase*_completion_report.md      # Phase completion reports
├── phase*_action_plan.md            # Phase action plans
├── FINAL_*_REPORT.md                # Final comprehensive reports
├── STAGE_*_REPORT.md                # Stage analysis reports
└── [other specific reports]         # As needed for analysis
```

## Naming Convention / اصطلاح التسمية

### General Rules / القواعد العامة:
1. **Use underscores (_) for word separation** - لا تستخدم spaces أو hyphens
2. **Use lowercase for consistency** - استخدم lowercase للتطابق
3. **Include timestamps for uniqueness** - أضف timestamp للتمييز
4. **Use descriptive names** - استخدم أسماء وصفية
5. **Include version numbers when applicable** - أضف أرقام الإصدارات عند الحاجة

### Report Categories / فئات التقارير:

#### 1. Parity Reports / تقارير التوافق:
```
Format: [SOURCE]_[TARGET]_parity_[version]_[date].[ext]
Examples:
- OAS_TRACE_parity_vv01_11.csv
- SCREENS_TRACE_IA_parity_vv01_11.csv
- BACKEND_OAS_PARITY_REPORT.csv
```

#### 2. Usage Analysis / تحليل الاستخدام:
```
Format: [TARGET]_usage_scan_[identifier]_[timestamp].[ext]
Examples:
- runtime_vars_usage_scan_amn.csv
- app_user_api_usage_scan_20251129.csv
```

#### 3. Completion Reports / تقارير الإكمال:
```
Format: phase[NUMBER]_completion_report.md
Examples:
- phase14_completion_report.md
- phase15_completion_report.md
```

#### 4. Action Plans / خطط العمل:
```
Format: phase[NUMBER]_action_plan.md
Examples:
- phase7_action_plan.md
- phase9_cleanup_plan.md
```

#### 5. Guard Reports / تقارير الحراسة:
```
Format: [TARGET]_guard_report_[timestamp].txt
Examples:
- runtime_vars_guard_report_20251129.txt
- legacy_files_guard_report_20251129.txt
```

#### 6. Mapping Reports / تقارير الربط:
```
Format: [SOURCE]_to_[TARGET]_mapping.csv
Examples:
- screens_to_ops_mapping.csv
- ops_to_screens_mapping.csv
```

### File Extensions / امتدادات الملفات:
- **.csv** - Data tables, analysis results
- **.md** - Documentation, reports, summaries
- **.txt** - Log files, simple reports
- **.json** - Structured data, API responses

## Organization Rules / قواعد التنظيم

### 1. Subdirectories / المجلدات الفرعية:
- **parity/** - All parity-related reports
- **mapping/** - Data mapping and relationship analysis
- **analytics/** - Performance and usage analytics
- **traceability/** - Traceability analysis reports
- **action_plan/** - Action plans and roadmaps

### 2. File Placement / موضع الملفات:
- **New reports** → Place in appropriate subdirectory
- **Phase reports** → Keep at root level with clear naming
- **Final reports** → Keep at root level with "FINAL_" prefix

### 3. Cleanup Rules / قواعد التنظيف:
- **Old debug files** → Move to `legacy/reports/old_debug/`
- **Duplicate reports** → Keep latest version, archive others
- **Temporary files** → Delete after 30 days
- **Large files** → Consider compression or external storage

## Maintenance / الصيانة

### Regular Tasks / المهام المنتظمة:
1. **Weekly**: Review new reports for naming compliance
2. **Monthly**: Archive old reports (>90 days) to `legacy/reports/`
3. **Quarterly**: Clean up temporary files and duplicates

### Automation / الأتمتة:
- **Scripts**: All reporting scripts should follow this convention
- **CI/CD**: Automated naming validation in build pipeline
- **Guards**: Naming convention compliance checks

## Contact / التواصل

For questions about report organization:
- Platform Governance Team
- SSOT Maintenance Process
- Report Generation Standards

---

*Last Updated: November 2025 - Phase 16 Reports Organization*
*آخر تحديث: نوفمبر 2025 - تنظيم تقارير Phase 16*
