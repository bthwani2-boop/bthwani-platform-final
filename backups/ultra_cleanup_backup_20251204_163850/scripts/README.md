# Scripts Directory

**Purpose:** Automation and analysis scripts  
**Updated:** 2025-12-04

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
