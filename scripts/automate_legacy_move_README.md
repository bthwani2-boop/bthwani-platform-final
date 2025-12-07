# Legacy Files Automation Script

## Overview

The `automate_legacy_move.ps1` script automatically identifies and moves legacy files (backup, old, temp, copy, etc.) to the `legacy/` directory with comprehensive validation, backup, and error recovery capabilities.

## Features

✅ **Pattern Detection**: Automatically detects legacy files based on naming patterns  
✅ **Move Validation**: Validates moves before execution to prevent errors  
✅ **Backup Creation**: Optional backup creation before moving files  
✅ **Git Integration**: Uses `git mv` for tracked files when available  
✅ **Batch Processing**: Processes large file sets in configurable batches  
✅ **Error Recovery**: Automatic recovery from backups on failure  
✅ **Dry Run Mode**: Preview changes without making actual moves  
✅ **Comprehensive Logging**: Detailed logs and reports of all operations  

## Usage

### Basic Usage

```powershell
# Dry run to preview changes
.\scripts\automate_legacy_move.ps1 -DryRun

# Execute actual moves
.\scripts\automate_legacy_move.ps1

# With backup creation
.\scripts\automate_legacy_move.ps1 -CreateBackup

# With git integration
.\scripts\automate_legacy_move.ps1 -UseGit

# Custom batch size
.\scripts\automate_legacy_move.ps1 -BatchSize 50
```

### Advanced Usage

```powershell
# Full featured execution
.\scripts\automate_legacy_move.ps1 `
    -TargetPath "." `
    -CreateBackup `
    -UseGit `
    -BatchSize 100 `
    -Force `
    -BackupDir "backups/custom_backup" `
    -LogFile "traces/custom.log"
```

## Parameters

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `TargetPath` | string | `.` | Path to scan for legacy files |
| `DryRun` | switch | `false` | Preview mode - no actual changes |
| `Force` | switch | `false` | Overwrite existing files at destination |
| `CreateBackup` | switch | `false` | Create backup before moving |
| `UseGit` | switch | `false` | Use `git mv` for tracked files |
| `BatchSize` | int | `100` | Number of files to process per batch |
| `BackupDir` | string | `backups/legacy_move_YYYYMMDD_HHMMSS` | Backup directory path |
| `LogFile` | string | `traces/legacy_move_YYYYMMDD_HHMMSS.log` | Log file path |

## Legacy File Patterns

The script detects files matching these patterns:

- `backup`, `old`, `temp`, `copy`, `bak`
- `archive`, `deprecated`
- `_v\d+`, `_version`
- `_backup`, `_old`, `_temp`, `_copy`, `_bak`

## Excluded Paths

These paths are automatically excluded from scanning:

- `node_modules`, `.git`, `.next`, `.expo`
- `dist`, `build`, `.cursor`, `.pnpm`, `coverage`
- `legacy` (to avoid recursive moves)

## Output Files

1. **Log File**: Detailed execution log with timestamps
2. **Report File**: Comprehensive report with statistics and file lists
3. **Backup Files**: Copies of moved files (if `-CreateBackup` is used)

## Error Recovery

If a move fails, the script will:

1. Log the error with full details
2. Attempt to restore from backup if available
3. Generate a recovery report
4. Continue processing remaining files

## Examples

### Example 1: Safe Preview

```powershell
.\scripts\automate_legacy_move.ps1 -DryRun
```

### Example 2: Production Move with Backup

```powershell
.\scripts\automate_legacy_move.ps1 -CreateBackup -UseGit
```

### Example 3: Large Repository Processing

```powershell
.\scripts\automate_legacy_move.ps1 -BatchSize 50 -CreateBackup
```

## Integration with File Classifier

Use `file_classifier.ps1` to identify files before moving:

```powershell
# Classify files first
.\scripts\file_classifier.ps1 -TargetPath "." -Detailed

# Then move legacy files
.\scripts\automate_legacy_move.ps1 -CreateBackup
```

## Best Practices

1. **Always use `-DryRun` first** to preview changes
2. **Enable `-CreateBackup`** for production moves
3. **Use `-UseGit`** if files are tracked in git
4. **Adjust `-BatchSize`** based on repository size
5. **Review logs and reports** after execution

## Troubleshooting

### Issue: Files not detected

- Check if file names match legacy patterns
- Verify file is not in excluded paths
- Use `-DryRun` to see what would be detected

### Issue: Move failures

- Check file permissions
- Verify disk space
- Review error messages in log file
- Use `-Force` to overwrite existing files

### Issue: Git integration not working

- Ensure git is installed and in PATH
- Verify files are tracked by git
- Check git repository status

## Related Scripts

- `file_classifier.ps1` - Classify files by type and location
- `scripts/guards/legacy_files_guard.js` - Guard to prevent legacy files outside legacy/

## Support

For issues or questions, check:
- Log files in `traces/` directory
- Report files (same name as log, with `_report.txt` extension)
- Guard reports in `reports/guards/`
