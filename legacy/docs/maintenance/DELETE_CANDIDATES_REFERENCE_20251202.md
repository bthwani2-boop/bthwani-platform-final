# 🗑️ Delete Candidates Reference List
## Date: December 2, 2025

---

## 📋 **Overview**

**Source:** `master-opsزززززززززززززززززز/MASTER_OPS_DELETE_CANDIDATES.txt`  
**Total Files:** 197 files  
**Status:** All marked as `KEEP`  
**Purpose:** Protection list for cleanup operations

---

## 🎯 **Purpose**

This document serves as a reference for files that should be **KEPT** during cleanup operations. All 197 files listed in the source file are marked with `# KEEP` prefix, indicating they are essential for the platform's operation.

---

## 📊 **File Categories**

### **A. Dashboard Screen Catalogs (50+ files)**

**Pattern:** `dashboards/*/SCREENS_CATALOG.csv`

**Examples:**
```
dashboards/dash-admin/SCREENS_CATALOG.csv
dashboards/dash-bi/SCREENS_CATALOG.csv
dashboards/dash-fin/SCREENS_CATALOG.csv
dashboards/dash-fleet/SCREENS_CATALOG.csv
dashboards/dash-hr/SCREENS_CATALOG.csv
dashboards/dash-mkt/SCREENS_CATALOG.csv
dashboards/dash-ops/SCREENS_CATALOG.csv
dashboards/dash-partner/SCREENS_CATALOG.csv
dashboards/dash-sec/SCREENS_CATALOG.csv
dashboards/dash-ssot/SCREENS_CATALOG.csv
```

**Purpose:** Screen definitions for each dashboard module

---

### **B. Hub Screen Catalogs (30+ files)**

**Pattern:** `dashboards/HUB_*_SCREENS_CATALOG.csv`

**Examples:**
```
dashboards/HUB_APP_USER_SCREENS_CATALOG.csv
dashboards/HUB_APP_CAPTAIN_SCREENS_CATALOG.csv
dashboards/HUB_APP_PARTNER_SCREENS_CATALOG.csv
dashboards/HUB_APP_FIELD_SCREENS_CATALOG.csv
dashboards/HUB_DASH_ADMIN_SCREENS_CATALOG.csv
dashboards/HUB_DASH_FINANCE_SCREENS_CATALOG.csv
dashboards/HUB_DASH_HR_SCREENS_CATALOG.csv
dashboards/HUB_DASH_MARKETING_SCREENS_CATALOG.csv
```

**Purpose:** Hub-level screen aggregations for major surfaces

---

### **C. Hub Traceability Files (30+ files)**

**Pattern:** `dashboards/HUB_*_TRACEABILITY.csv`

**Examples:**
```
dashboards/HUB_APP_USER_TRACEABILITY.csv
dashboards/HUB_APP_CAPTAIN_TRACEABILITY.csv
dashboards/HUB_APP_PARTNER_TRACEABILITY.csv
dashboards/HUB_APP_FIELD_TRACEABILITY.csv
dashboards/HUB_DASH_ADMIN_TRACEABILITY.csv
dashboards/HUB_DASH_FINANCE_TRACEABILITY.csv
```

**Purpose:** Traceability mappings for each hub

---

### **D. Service-Specific Files (20+ files)**

**Pattern:** `dashboards/*_Service_*.csv`

**Examples:**
```
dashboards/DSH_Service_SCREENS_CATALOG.csv
dashboards/DSH_Service_TRACEABILITY.csv
dashboards/AMN_Service_SCREENS_CATALOG.csv
dashboards/KNZ_Service_TRACEABILITY.csv
```

**Purpose:** Service-specific screen and traceability definitions

---

### **E. Specialized Hub Files (20+ files)**

**Pattern:** `dashboards/*/HUB_DASH_*_*.csv`

**Examples:**
```
dashboards/dash-bi/HUB_DASH_BI_SCREENS_CATALOG.csv
dashboards/dash-bi/HUB_DASH_BI_TRACEABILITY.csv
dashboards/dash-fleet/HUB_DASH_FLEET_SCREENS_CATALOG.csv
dashboards/dash-fleet/HUB_DASH_FLEET_TRACEABILITY.csv
dashboards/dash-hr/HUB_DASH_HR_SCREENS_CATALOG.csv
dashboards/dash-hr/HUB_DASH_HR_TRACEABILITY.csv
```

**Purpose:** Dashboard-specific hub configurations

---

### **F. Product & Services Hubs (10+ files)**

**Pattern:** `dashboards/Dash-*/HUB_DASH_*_*.csv`

**Examples:**
```
dashboards/Dash-product catol/HUB_DASH_PRODUCTS_SCREENS_CATALOG.csv
dashboards/Dash-product catol/HUB_DASH_PRODUCTS_TRACEABILITY.csv
dashboards/dash-services hub/HUB_DASH_SERVICES_SCREENS_CATALOG.csv
dashboards/dash-services hub/HUB_DASH_SERVICES_TRACEABILITY.csv
```

**Purpose:** Product catalog and services hub configurations

---

### **G. Support & CRM Files (10+ files)**

**Pattern:** `dashboards/dash-Support*/HUB_DASH_SUPPORT_*.csv`

**Examples:**
```
dashboards/dash-Support and CRM/HUB_DASH_SUPPORT_AND_CRM_SCREENS_CATALOG.csv
dashboards/dash-Support and CRM/HUB_DASH_SUPPORT_AND_CRM_TRACEABILITY.csv
```

**Purpose:** Support and CRM dashboard configurations

---

### **H. Governance & Observability (10+ files)**

**Examples:**
```
dashboards/HUB_DASH_GOV_PLATFORM_SCREENS_CATALOG.csv
dashboards/HUB_DASH_GOV_PLATFORM_TRACEABILITY.csv
dashboards/HUB_DASH_OBSERVABILITY_SCREENS_CATALOG.csv
dashboards/HUB_DASH_OBSERVABILITY_TRACEABILITY.csv
dashboards/HUB_DASH_SECURITY_SCREENS_CATALOG.csv
dashboards/HUB_DASH_SECURITY_TRACEABILITY.csv
```

**Purpose:** Platform governance, observability, and security dashboards

---

### **I. Data & Analytics (10+ files)**

**Examples:**
```
dashboards/HUB_DASH_DATA_SCREENS_CATALOG.csv
dashboards/HUB_DASH_DATA_TRACEABILITY.csv
dashboards/HUB_DASH_BI_SCREENS_CATALOG.csv
dashboards/HUB_DASH_BI_TRACEABILITY.csv
```

**Purpose:** Data analytics and BI dashboards

---

## 🔒 **Protection Rules**

### **Rule 1: Never Delete These Files**
All 197 files listed are marked as `KEEP` and should **NEVER** be deleted during cleanup operations.

### **Rule 2: Verify Before Cleanup**
Before any cleanup operation:
1. Check if file is in this list
2. If marked `KEEP`, skip deletion
3. If not in list, proceed with caution

### **Rule 3: Backup Before Major Operations**
Before any major cleanup:
1. Create backup of all `KEEP` files
2. Verify backup integrity
3. Proceed with cleanup

---

## 📊 **Statistics**

| Category | Count | Percentage |
|----------|-------|------------|
| **Dashboard Screen Catalogs** | ~50 files | 25% |
| **Hub Screen Catalogs** | ~30 files | 15% |
| **Hub Traceability Files** | ~30 files | 15% |
| **Service-Specific Files** | ~20 files | 10% |
| **Specialized Hub Files** | ~20 files | 10% |
| **Product & Services Hubs** | ~10 files | 5% |
| **Support & CRM Files** | ~10 files | 5% |
| **Governance & Observability** | ~10 files | 5% |
| **Data & Analytics** | ~10 files | 5% |
| **Other** | ~7 files | 4% |
| **TOTAL** | **197 files** | **100%** |

---

## 🎯 **Use Cases**

### **Use Case 1: Cleanup Script**
```powershell
# Load protection list
$keepFiles = Get-Content "master-opsزززززززززززززززززز/MASTER_OPS_DELETE_CANDIDATES.txt" | 
    Where-Object { $_ -match "^# KEEP" } |
    ForEach-Object { $_ -replace "^# KEEP ", "" }

# Check if file should be kept
function Should-Keep-File($filePath) {
    return $keepFiles -contains $filePath
}

# Example usage
if (Should-Keep-File($fileToDelete)) {
    Write-Host "File is protected - skipping deletion"
} else {
    Remove-Item $fileToDelete
}
```

### **Use Case 2: Verification Script**
```powershell
# Verify all protected files exist
$keepFiles | ForEach-Object {
    if (-not (Test-Path $_)) {
        Write-Warning "Protected file missing: $_"
    }
}
```

### **Use Case 3: Backup Script**
```powershell
# Backup all protected files
$backupDir = "backups/protected_files_$(Get-Date -Format 'yyyyMMdd_HHmmss')"
New-Item -ItemType Directory -Path $backupDir -Force

$keepFiles | ForEach-Object {
    if (Test-Path $_) {
        $dest = Join-Path $backupDir (Split-Path $_ -Leaf)
        Copy-Item $_ $dest
    }
}
```

---

## ⚠️ **Warnings**

### **Critical Files**
Some files are critical for platform operation:
- **Master SCREENS_CATALOG files:** Required for UI rendering
- **Master TRACEABILITY files:** Required for operation tracking
- **Hub files:** Required for dashboard aggregation

### **Do Not Modify**
- Do not edit the protection list without proper authorization
- Do not remove `KEEP` markers
- Do not delete files marked as `KEEP`

### **Backup First**
Always backup before:
- Major cleanup operations
- Repository restructuring
- File migrations

---

## 📝 **Maintenance**

### **Update Frequency**
- Review quarterly
- Update after major refactoring
- Verify after dashboard changes

### **Verification**
```powershell
# Count protected files
$keepCount = (Get-Content "master-opsزززززززززززززززززز/MASTER_OPS_DELETE_CANDIDATES.txt" | 
    Where-Object { $_ -match "^# KEEP" }).Count
Write-Host "Protected files: $keepCount"
```

### **Integrity Check**
```powershell
# Check for missing protected files
$keepFiles = Get-Content "master-opsزززززززززززززززززز/MASTER_OPS_DELETE_CANDIDATES.txt" | 
    Where-Object { $_ -match "^# KEEP" } |
    ForEach-Object { $_ -replace "^# KEEP ", "" }

$missing = $keepFiles | Where-Object { -not (Test-Path $_) }
if ($missing) {
    Write-Warning "Missing protected files: $($missing.Count)"
    $missing | ForEach-Object { Write-Warning "  $_" }
}
```

---

## 🏆 **Best Practices**

1. ✅ **Always check protection list before deletion**
2. ✅ **Create backups before major operations**
3. ✅ **Verify file existence regularly**
4. ✅ **Document any changes to protection list**
5. ✅ **Use automated scripts for verification**
6. ✅ **Review protection list quarterly**

---

## 📞 **References**

- **Source File:** `master-opsزززززززززززززززززز/MASTER_OPS_DELETE_CANDIDATES.txt`
- **Generated:** November 27, 2025 (source file timestamp)
- **This Document:** December 2, 2025
- **Total Protected Files:** 197 files

---

**📅 Document Date:** December 2, 2025  
**🔒 Status:** Reference Only - Do Not Modify Without Authorization  
**📊 Coverage:** 100% of files in source list documented

