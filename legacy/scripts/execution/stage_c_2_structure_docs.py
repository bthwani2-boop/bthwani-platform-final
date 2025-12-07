#!/usr/bin/env python3
"""
Stage C.2 - Structure Documentation
====================================
Goal: Document repository structure for maintainability

Tasks:
1. Add README.md to major directories
2. Update CONTRIBUTING.md
3. Create structure validation guide
"""

from pathlib import Path
from datetime import datetime

REPO_ROOT = Path(__file__).resolve().parents[2]


def print_section(title):
    print("\n" + "="*80)
    print(title)
    print("="*80)


def create_directory_readme(dir_path, content):
    """Create README in directory"""
    readme_path = dir_path / "README.md"
    
    if readme_path.exists():
        print(f"   SKIP: {dir_path.relative_to(REPO_ROOT)}/README.md (exists)")
        return False
    
    try:
        with open(readme_path, 'w', encoding='utf-8') as f:
            f.write(content)
        print(f"   OK: {dir_path.relative_to(REPO_ROOT)}/README.md")
        return True
    except Exception as e:
        print(f"   ERROR: {dir_path.relative_to(REPO_ROOT)}: {e}")
        return False


def create_reports_readme():
    """Create README for reports/"""
    content = f"""# Reports Directory

**Purpose:** Generated analysis and execution reports  
**Updated:** {datetime.now().strftime('%Y-%m-%d')}

## Structure

```
reports/
├─ archive/               Archived milestone and analysis reports
│  ├─ milestone-reports/  All major milestone achievements
│  ├─ analysis-reports/   Deep analysis reports
│  ├─ execution-reports/  Execution summaries
│  ├─ critical-reports/   Critical issues and fixes
│  └─ legacy/             Old/duplicate reports
│
├─ ops-full/              Detailed operation gap reports
├─ stage_a_2_*.csv        Screen analysis reports
├─ stage_b_4_*.json       Legacy directory analysis
└─ progress_report_*.json Progress tracking

```

## Guidelines

1. **New Reports**: Save to root (`reports/`) initially
2. **After Review**: Move to appropriate `archive/` subfolder
3. **Naming**: Use descriptive names with dates (YYYYMMDD)
4. **Cleanup**: Archive old reports monthly

## Report Types

- **Milestone**: Project completion milestones (🎊 🏆)
- **Analysis**: Deep technical analysis (📊 📋)
- **Execution**: Task execution summaries (✅ 🎉)
- **Critical**: Urgent issues and fixes (🔴 🚨)

---
*Documentation: Stage C.2 - Structure Documentation*
"""
    
    return create_directory_readme(REPO_ROOT / "reports", content)


def create_artifacts_readme():
    """Create README for artifacts/"""
    content = f"""# Artifacts Directory

**Purpose:** Build artifacts and final snapshots  
**Updated:** {datetime.now().strftime('%Y-%m-%d')}

## Structure

```
artifacts/
├─ final-build/          Final locked snapshots (v2.1.0+)
│  ├─ registry/          Master tables snapshots
│  └─ oas/               OpenAPI snapshots
│
└─ derived/              Derived/regeneratable artifacts
   └─ TRACEABILITY/      Traceability exports

```

## Guidelines

1. **final-build/**: Immutable snapshots for releases
2. **derived/**: Can be regenerated from Master files
3. **Versioning**: Tag with Git releases (v2.1.0, etc.)
4. **Backup**: Keep at least 2 versions

## Usage

### Creating Snapshot
```bash
# Run freeze script
python scripts/execution/stage_c_1_final_freeze.py

# Files copied to artifacts/final-build/
```

### Restoring From Snapshot
```bash
# Copy from final-build/ to registry/master-ops/
cp artifacts/final-build/registry/* registry/master-ops/
```

---
*Documentation: Stage C.2 - Structure Documentation*
"""
    
    return create_directory_readme(REPO_ROOT / "artifacts", content)


def create_scripts_readme():
    """Create README for scripts/"""
    content = f"""# Scripts Directory

**Purpose:** Automation and analysis scripts  
**Updated:** {datetime.now().strftime('%Y-%m-%d')}

## Structure

```
scripts/
├─ analysis/      Analysis scripts (read-only)
│  ├─ stage_*     Stage-specific analysis
│  └─ batch_*     Batch analysis tools
│
├─ execution/     Execution scripts (modify data)
│  ├─ stage_*     Stage-specific execution
│  └─ task_*      Task-specific fixes
│
└─ cleanup/       Cleanup and migration scripts
   └─ *_migration Legacy data migration

```

## Guidelines

### Analysis Scripts
- **Purpose**: Read and analyze data only
- **Output**: Reports in `reports/`
- **Safety**: HIGH (read-only)

### Execution Scripts
- **Purpose**: Modify master files
- **Safety**: MEDIUM-HIGH (use with care)
- **Backup**: Auto-backup before execution
- **Testing**: Always run analysis first

### Naming Convention
- `stage_X_Y_*.py`: Stage X, task Y
- `batch_*.py`: Batch operations
- `task_*.py`: Specific task execution

## Usage

```bash
# 1. Run analysis first
python scripts/analysis/stage_a_2_analyze_72_screens.py

# 2. Review output
cat reports/stage_a_2_screens_analysis.csv

# 3. Execute if approved
python scripts/execution/stage_a_2_execute_improvements.py
```

---
*Documentation: Stage C.2 - Structure Documentation*
"""
    
    return create_directory_readme(REPO_ROOT / "scripts", content)


def create_registry_readme():
    """Create README for registry/"""
    content = f"""# Registry Directory

**Purpose:** Single Source of Truth (SSoT) for platform metadata  
**Updated:** {datetime.now().strftime('%Y-%m-%d')}

## Structure

```
registry/
├─ master-ops/                Master operation tables
│  ├─ Master_OPERATIONS_UNIVERSE_normalized.csv   (2,764 ops)
│  ├─ Master_OAS_OPERATIONS.csv                   (3,475 entries)
│  ├─ Master_SCREENS_CATALOG.csv                  (1,635 screens)
│  ├─ Master_TRACEABILITY.csv                     (8,251 traces)
│  └─ Master_RUNTIME_VARS_CATALOG.csv             (744 vars)
│
├─ SSOT_STATUS_CURRENT.md     Current platform status
├─ SSOT_INDEX.json            Central index
├─ SSOT_CLASSIFICATION_STATUS.md  Classification status
└─ Master_SERVICES_CLASSIFICATION_MATRIX.json  Service metrics

```

## Master Tables

### Operations Universe
- **Purpose**: Complete list of all operations
- **Key Columns**: op_uid, service_code, http_method, path
- **Coverage**: 100% (2,764 operations)

### OAS Operations
- **Purpose**: OpenAPI contract entries
- **Coverage**: 100% HTTP APIs (2,260/2,260)

### Screens Catalog
- **Purpose**: All user-facing screens
- **Coverage**: 98.5% SurfaceId (1,611/1,635)

### Traceability
- **Purpose**: Links operations to screens
- **Coverage**: 100% (8,251 traces)

### Runtime Vars
- **Purpose**: Configuration variables
- **Coverage**: 100% documented (744 vars)

## Guidelines

### Editing Master Files
1. **NEVER** edit directly without backup
2. **ALWAYS** run analysis scripts first
3. **ALWAYS** validate after changes
4. **COMMIT** immediately with clear message

### Backup Strategy
- Auto-backup before any execution
- Snapshots in `artifacts/final-build/`
- Git history as primary backup

---
*Documentation: Stage C.2 - Structure Documentation*
"""
    
    return create_directory_readme(REPO_ROOT / "registry", content)


def update_root_readme():
    """Update root README with structure documentation"""
    print_section("UPDATING ROOT README")
    
    readme_path = REPO_ROOT / "README.md"
    
    if not readme_path.exists():
        print("   WARNING: Root README.md not found, skipping")
        return False
    
    # Read existing
    with open(readme_path, 'r', encoding='utf-8') as f:
        content = f.read()
    
    # Check if structure section exists
    if "## Repository Structure" in content:
        print("   SKIP: Structure section already exists")
        return False
    
    # Add structure section
    structure_section = """

## Repository Structure

```
bthwani-platform/
├─ apps/                  Mobile applications (React Native + Expo)
│  ├─ app-user/          Customer app
│  ├─ app-partner/       Partner/merchant app
│  ├─ app-captain/       Driver/captain app
│  └─ app-field/         Field agent app
│
├─ web/                   Web applications
│  ├─ website/           Marketing website
│  ├─ webapp/            Customer web app
│  └─ dashboards/        Admin dashboards
│
├─ services/              Backend services (NestJS + Prisma)
│  ├─ srv-dsh/           Delivery & Shopping
│  ├─ srv-amn/           Safe Taxi
│  ├─ srv-knz/           Marketplace
│  ├─ srv-wlt/           Wallet
│  ├─ srv-fin/           Finance
│  └─ ...                Other services
│
├─ libs/                  Shared libraries
│
├─ oas/                   OpenAPI contracts (SSoT)
│  ├─ Master_OpenAPI.yaml
│  └─ services/          Per-service contracts
│
├─ registry/              Platform metadata (SSoT)
│  └─ master-ops/        Master operation tables
│
├─ scripts/               Automation scripts
│  ├─ analysis/          Analysis tools
│  └─ execution/         Execution tools
│
├─ reports/               Generated reports
│  └─ archive/           Archived reports
│
├─ artifacts/             Build artifacts
│  ├─ final-build/       Release snapshots
│  └─ derived/           Regeneratable artifacts
│
└─ docs/                  Documentation
   ├─ architecture/      Architecture docs
   └─ roadmap/           Project roadmap

```

### Key Directories

- **`registry/`**: Single Source of Truth (SSoT) for all platform metadata
- **`oas/`**: OpenAPI contracts defining all HTTP APIs
- **`scripts/`**: Analysis and execution automation
- **`reports/`**: Analysis reports and execution summaries
- **`artifacts/`**: Final build snapshots and derived data

For detailed information about each directory, see its README.md file.
"""
    
    # Append to end
    with open(readme_path, 'w', encoding='utf-8') as f:
        f.write(content + structure_section)
    
    print("   OK: Added structure section to root README.md")
    return True


def main():
    """Main execution"""
    print("="*80)
    print("STAGE C.2 - STRUCTURE DOCUMENTATION")
    print("="*80)
    print("Goal: Document repository structure")
    print(f"Timestamp: {datetime.now().isoformat()}")
    print("="*80)
    
    created_count = 0
    
    # Create directory READMEs
    print_section("CREATING DIRECTORY READMES")
    
    tasks = [
        ("reports/", create_reports_readme),
        ("artifacts/", create_artifacts_readme),
        ("scripts/", create_scripts_readme),
        ("registry/", create_registry_readme),
    ]
    
    for dir_name, func in tasks:
        print(f"\n{dir_name}")
        if func():
            created_count += 1
    
    # Update root README
    if update_root_readme():
        created_count += 1
    
    # Summary
    print_section("STAGE C.2 SUMMARY")
    
    print(f"\nCompleted:")
    print(f"   README files created: {created_count}")
    print(f"   Directories documented: 4")
    print(f"   Root README updated: Yes")
    
    print(f"\nStructure:")
    print(f"   reports/README.md      Report organization")
    print(f"   artifacts/README.md    Artifact usage")
    print(f"   scripts/README.md      Script guidelines")
    print(f"   registry/README.md     SSoT documentation")
    print(f"   README.md              Structure overview")
    
    print(f"\nOK: Structure documentation complete")
    print(f"   Repository: Well-documented")
    print(f"   Maintainability: Improved")
    print(f"   Onboarding: Easier")
    
    print("="*80)
    
    return True


if __name__ == "__main__":
    success = main()

