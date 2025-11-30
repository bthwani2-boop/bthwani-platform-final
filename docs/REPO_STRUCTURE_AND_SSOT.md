# Repository Structure and Single Source of Truth (SSoT) Guide

**تاريخ آخر تحديث:** 30 نوفمبر 2025  
**Last Updated:** November 30, 2025  
**Version:** 2.0.0 - Final Structure

---

## 📋 Table of Contents / جدول المحتويات

- [Overview / نظرة عامة](#overview)
- [Directory Structure / هيكل المجلدات](#directory-structure)
- [SSoT Locations / مواقع SSoT](#ssot-locations)
- [Reports Location / موقع التقارير](#reports-location)
- [Legacy Policy / سياسة Legacy](#legacy-policy)
- [Governance / الحوكمة](#governance)

---

## Overview / نظرة عامة

This document defines the **official repository structure** and **Single Source of Truth (SSoT)** locations for the BThwani Platform monorepo. All contributors must follow this structure.

هذا المستند يحدد **هيكل المستودع الرسمي** و**مواقع Single Source of Truth (SSoT)** لمنصة BThwani. يجب على جميع المساهمين اتباع هذا الهيكل.

---

## Directory Structure / هيكل المجلدات

### Core Categories / الفئات الأساسية

The repository is organized into **5 main categories**:

#### 1. **LIVE CODE** (كود حي) - `apps/`, `web/`, `services/`, `libs/`

**Purpose:** Active application code, services, and shared libraries  
**الغرض:** كود التطبيقات النشطة والخدمات والمكتبات المشتركة

- `apps/` - Mobile applications (Expo/React Native)
  - `app-user/` - User mobile app
  - `app-partner/` - Partner mobile app
  - `app-captain/` - Captain mobile app
  - `app-field/` - Field representative app

- `web/` - Web surfaces
  - `website/` - Public website (bthwani.com)
  - `webapp/` - Web application (app.bthwani.com)
  - `dashboards/` - Admin/Ops/Finance dashboards
  - `partner-portal/` - Partner portal (partner.bthwani.com)

- `services/` - Backend services (NestJS)
  - `srv-dsh/` - Delivery & Shopping
  - `srv-knz/` - Marketplace
  - `srv-amn/` - Safe Taxi
  - `srv-wlt/` - Wallet/Ledger
  - `srv-arb/` - Escrow/Booking
  - `srv-snd/` - On-demand Services
  - `srv-esf/` - Blood Donation (اسعِفني)
  - `srv-mrf/` - Lost & Found
  - `srv-kwd/` - Jobs Platform
  - `srv-fin/` - Finance (when activated)
  - `srv-hr/` - HRMS (when activated)

- `libs/` - Shared libraries
  - `api-types/` - Generated API types from Master_OpenAPI
  - `api-clients/` - Generated HTTP clients
  - `core/` - Guards, Interceptors, Config
  - `design-system/` - Design system tokens (SSoT for design)
  - `ui-kit/` - Shared UI components (RN/React)
  - `shared/` - Helpers and domain utilities

#### 2. **SSoT** (مصدر الحقيقة الوحيد) - `contracts/`, `registry/`, `config/`

**Purpose:** Single Source of Truth for all platform contracts and governance  
**الغرض:** المصدر الوحيد للحقيقة لجميع عقود المنصة والحوكمة

- `contracts/` - **PRIMARY SSoT** for all platform contracts
  - `master/` - Master OpenAPI contract
  - `ui/` - UI Screens Catalog
  - `trace/` - Traceability Matrix
  - `runtime/` - Runtime Variables Catalog
  - `ia/` - Information Architecture Map
  - `services/` - Per-service OpenAPI files (optional)

- `registry/` - Governance registry
  - `SSoT_INDEX.json` - SSoT locations registry
  - `APPROVALS_LOG.md` - Change approvals log
  - `CHAT_REGISTRY.csv` - Chat registry
  - `master-ops/` - Operations universe (analytical layer)

- `config/` - Meta configuration
  - `STRUCT_REPO_TREE_TARGET.json` - Repository structure definition (SSoT)

#### 3. **DERIVED** (مشتق) - `artifacts/`, `reports/`, `TRACEABILITY/`, `traces/`

**Purpose:** Generated content that can be regenerated  
**الغرض:** محتوى مُولد يمكن إعادة توليده

- `artifacts/` - Final build artifacts
  - `final-build/` - Final build outputs

- `reports/` - Analysis reports
  - `parity/` - Parity analysis reports
  - `guards/` - Guard execution reports
  - `phase_reports/` - Phase completion reports

- `TRACEABILITY/` - Trace tables (per-service/per-surface)

- `traces/` - Performance traces and logs

#### 4. **CONTROL** (تحكم) - `scripts/`, `tools/`, `.github/`, `.cursor/`

**Purpose:** Automation, configuration, and control systems  
**الغرض:** الأتمتة والإعدادات وأنظمة التحكم

- `scripts/` - Automation scripts
  - `guards/` - Guard scripts
  - `build/` - Build scripts
  - `analysis/` - Analysis scripts

- `tools/` - Development tools

- `.github/` - CI/CD workflows

- `.cursor/` - Cursor IDE configuration

#### 5. **ARCHIVE** (أرشيف) - `legacy/`

**Purpose:** Historical content, backups, deprecated files  
**الغرض:** المحتوى التاريخي والنسخ الاحتياطية والملفات المهجورة

- `legacy/` - **ONLY** location for legacy files
  - `root_cleanup/` - Files moved from root
  - `contracts/old_reports/` - Old contract versions
  - `registry/duplicates/` - Duplicate files
  - `oas/` - Legacy OpenAPI files

---

## SSoT Locations / مواقع SSoT

### Primary SSoT Files / ملفات SSoT الأساسية

All SSoT files are located in `contracts/` directory:

#### 1. **API Contracts / عقود API**

**Location:** `contracts/master/Master_OpenAPI.yaml`  
**Status:** PRIMARY_SSOT  
**Governance:** Platform Governance Committee  
**Description:** Single source of truth for all HTTP API contracts

**Alternative:** `contracts/services/<service>/openapi.yaml` (per-service, optional)

#### 2. **UI Screens Catalog / كتالوج شاشات UI**

**Location:** `contracts/ui/Master_SCREENS_CATALOG.csv`  
**Status:** PRIMARY_SSOT  
**Governance:** UI/UX Team  
**Description:** Complete catalog of all UI screens and dashboards

#### 3. **Traceability Matrix / مصفوفة التتبع**

**Location:** `contracts/trace/Master_TRACEABILITY.csv`  
**Status:** PRIMARY_SSOT  
**Governance:** Product Team  
**Description:** Links API operations to UI screens and user flows

#### 4. **Runtime Variables / المتغيرات التشغيلية**

**Location:** `contracts/runtime/Master_RUNTIME_VARS_CATALOG.csv`  
**Status:** PRIMARY_SSOT  
**Governance:** DevOps/Security Team  
**Description:** All runtime variables, feature flags, and configuration

#### 5. **Information Architecture / هندسة المعلومات**

**Location:** `contracts/ia/IA_MAP.json`  
**Status:** PRIMARY_SSOT  
**Governance:** UX Architecture Team  
**Description:** Navigation structure, hubs, and IA definitions

#### 6. **Repository Structure / هيكل المستودع**

**Location:** `config/STRUCT_REPO_TREE_TARGET.json`  
**Status:** PRIMARY_SSOT  
**Governance:** Architecture Committee  
**Description:** Official repository structure definition

#### 7. **Governance Registry / سجل الحوكمة**

**Location:** `registry/SSoT_INDEX.json`  
**Status:** PRIMARY_SSOT  
**Governance:** Platform Governance  
**Description:** Registry of all SSoT locations and their status

---

## Reports Location / موقع التقارير

All reports are located in `reports/` directory with specific subdirectories:

### Report Categories / فئات التقارير

1. **Parity Reports / تقارير التكافؤ**
   - Location: `reports/parity/`
   - Pattern: `SOURCE_TARGET_parity_version_date.csv`
   - Examples:
     - `OAS_TRACE_parity_v01_20251130.csv`
     - `OAS_SURFACES_parity_v01_20251130.csv`

2. **Guard Reports / تقارير الحراس**
   - Location: `reports/guards/`
   - Pattern: `target_guard_report_date.txt`
   - Examples:
     - `contracts_integrity_guard_report_20251130.txt`
     - `repo_structure_guard_report_20251130.txt`

3. **Phase Reports / تقارير المراحل**
   - Location: `reports/phase_reports/` or root `reports/`
   - Pattern: `phaseN_completion_report.md`
   - Examples:
     - `phase_19_final_documentation_report.md`
     - `phase_18_comprehensive_scan_report.md`

4. **Usage Scan Reports / تقارير فحص الاستخدام**
   - Location: `reports/parity/` or `reports/usage/`
   - Pattern: `target_usage_scan_identifier_date.csv`
   - Examples:
     - `runtime_vars_usage_scan_amn_20251130.csv`

5. **Final Reports / التقارير النهائية**
   - Location: `reports/` or `reports/final_reports/`
   - Pattern: `FINAL_CATEGORY_REPORT.md`
   - Examples:
     - `FINAL_SSOT_ADOPTION_REPORT.md`

### Naming Convention / قواعد التسمية

- Use **lowercase** with **underscores** (snake_case)
- Include **timestamps** for uniqueness (YYYYMMDD)
- Follow **category-specific patterns**
- No **hyphens** (-), only **underscores** (_)

See `reports/README.md` for detailed naming rules.

---

## Legacy Policy / سياسة Legacy

### What Goes to Legacy? / ما الذي يذهب إلى Legacy؟

**ALL** of the following should be moved to `legacy/`:

1. **Backup files** (`*.backup`, `*.bak`, `*_backup`)
2. **Old versions** (`*_old`, `*_v2`, `*_v3`, `*_final`)
3. **Temporary files** (`temp_*`, `tmp_*`, `*_temp`)
4. **Deprecated files** (`deprecated_*`, `*_deprecated`)
5. **Copy files** (`*_copy`, `copy_*`)
6. **Archive files** (`archive_*`, `*_archive`)
7. **Duplicate files** (when canonical version exists in `contracts/`)

### Legacy Directory Structure / هيكل مجلد Legacy

```
legacy/
├── root_cleanup/          # Files moved from root
│   ├── python_scripts/
│   ├── csv_reports/
│   ├── markdown_reports/
│   └── json_data/
├── contracts/old_reports/ # Old contract versions
│   ├── runtime/
│   ├── ui/
│   └── master/
├── registry/duplicates/   # Duplicate registry files
└── oas/                  # Legacy OpenAPI files
```

### Rules / القواعد

1. ✅ **ONLY** location for legacy files is `legacy/`
2. ❌ **NO** legacy files outside `legacy/` directory
3. ✅ Use **automated scripts** to move files: `scripts/automate_legacy_move.ps1`
4. ✅ **Always create backup** before moving: Use `-CreateBackup` flag
5. ✅ **Document** in `legacy/README.md` if needed

### Automation / الأتمتة

Use the automated legacy move script:

```powershell
# Preview what would be moved
.\scripts\automate_legacy_move.ps1 -DryRun

# Execute with backup
.\scripts\automate_legacy_move.ps1 -CreateBackup
```

See `scripts/automate_legacy_move_README.md` for details.

---

## Governance / الحوكمة

### Change Approval Process / عملية الموافقة على التغييرات

All changes to SSoT files require approval:

1. **Create PR** with proposed changes
2. **Run guards** to verify compliance
3. **Get approval** from governance committee
4. **Update APPROVALS_LOG.md** with approval entry
5. **Merge** after approval

### Governance Committee / لجنة الحوكمة

- **Platform Governance** - Overall SSoT governance
- **UI/UX Team** - Screens catalog governance
- **Product Team** - Traceability governance
- **DevOps/Security** - Runtime variables governance
- **UX Architecture** - IA Map governance
- **Architecture Committee** - Repository structure governance

### Regular Audits / المراجعات الدورية

- **Monthly** - Structure compliance review
- **Quarterly** - SSoT integrity audit
- **Annually** - Complete repository audit

### Guard System / نظام الحراس

**6 Active Guards:**

1. Repository Structure Guard
2. Contracts Integrity Guard
3. Master Files Location Guard
4. IA_MAP Location Guard
5. Legacy Files Guard
6. Reports Naming Guard

All guards run automatically in CI/CD on every PR.

See `scripts/guards/README.md` for guard documentation.

---

## Quick Reference / مرجع سريع

### Where to Find / أين تجد

| Type | Location | SSoT Status |
|------|----------|-------------|
| API Contracts | `contracts/master/Master_OpenAPI.yaml` | ✅ PRIMARY |
| UI Screens | `contracts/ui/Master_SCREENS_CATALOG.csv` | ✅ PRIMARY |
| Traceability | `contracts/trace/Master_TRACEABILITY.csv` | ✅ PRIMARY |
| Runtime Vars | `contracts/runtime/Master_RUNTIME_VARS_CATALOG.csv` | ✅ PRIMARY |
| IA Map | `contracts/ia/IA_MAP.json` | ✅ PRIMARY |
| Repo Structure | `config/STRUCT_REPO_TREE_TARGET.json` | ✅ PRIMARY |
| Governance | `registry/SSoT_INDEX.json` | ✅ PRIMARY |
| Reports | `reports/` | 📊 DERIVED |
| Legacy Files | `legacy/` | 🗄️ ARCHIVE |

### Where to Put / أين تضع

| Item | Location | Notes |
|------|----------|-------|
| New API Contract | `contracts/master/Master_OpenAPI.yaml` | Update existing |
| New Screen | `contracts/ui/Master_SCREENS_CATALOG.csv` | Add row |
| New Trace Link | `contracts/trace/Master_TRACEABILITY.csv` | Add row |
| New Runtime Var | `contracts/runtime/Master_RUNTIME_VARS_CATALOG.csv` | Add row |
| New Report | `reports/` | Follow naming convention |
| Old File | `legacy/` | Use automation script |
| Backup File | `legacy/` | Use automation script |

---

## Related Documentation / الوثائق ذات الصلة

- `registry/SSoT_INDEX.json` - Complete SSoT registry
- `registry/APPROVALS_LOG.md` - Change approvals log
- `config/STRUCT_REPO_TREE_TARGET.json` - Structure definition
- `scripts/guards/README.md` - Guard documentation
- `reports/README.md` - Reports organization
- `legacy/README.md` - Legacy management

---

## Support / الدعم

For questions or issues:
- Check guard reports: `reports/guards/`
- Review approvals log: `registry/APPROVALS_LOG.md`
- Contact Platform Governance Committee

---

**Last Updated:** 2025-11-30  
**Version:** 2.0.0  
**Status:** ✅ FINAL - APPROVED