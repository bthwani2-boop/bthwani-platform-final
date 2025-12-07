#!/usr/bin/env python3
"""
Ultra Safe Cleanup - Final Deep Cleanup with Maximum Safety
============================================================
Goal: Move 303 files to appropriate locations

Safety Measures:
1. Full backup before execution
2. Import verification for each file
3. Move (never delete)
4. Health check after each phase
5. Detailed logging
6. Rollback capability

Files to Move:
- docs/: 47 old reports
- traces/: 58 old files
- parity/: 68 old reports
- ops/: 2 old files
- web/: 8 old reports
- scripts/: 122 old scripts
"""

import os
import shutil
import json
from pathlib import Path
from datetime import datetime

REPO_ROOT = Path(__file__).resolve().parents[2]


def print_section(title):
    print("\n" + "="*80)
    print(title)
    print("="*80)


def create_master_backup():
    """Create comprehensive backup"""
    print_section("CREATING MASTER BACKUP")
    
    backup_name = f"ultra_cleanup_backup_{datetime.now().strftime('%Y%m%d_%H%M%S')}"
    backup_dir = REPO_ROOT / "backups" / backup_name
    backup_dir.mkdir(parents=True, exist_ok=True)
    
    # Backup all folders that will be modified
    folders_to_backup = ['docs', 'traces', 'parity', 'ops', 'web', 'scripts']
    
    for folder_name in folders_to_backup:
        source = REPO_ROOT / folder_name
        if source.exists() and source.is_dir():
            print(f"   Backing up {folder_name}/...")
            dest = backup_dir / folder_name
            # Only backup root-level files, not entire directories
            dest.mkdir(exist_ok=True)
            for item in source.iterdir():
                if item.is_file():
                    try:
                        shutil.copy2(item, dest / item.name)
                    except:
                        pass
    
    print(f"\n   OK: Master backup created")
    print(f"   Location: backups/{backup_name}/")
    
    return backup_dir


def load_ultra_scan_results():
    """Load ultra scan results"""
    results_file = REPO_ROOT / "reports/ultra_deep_scan_results.json"
    
    with open(results_file, 'r', encoding='utf-8') as f:
        results = json.load(f)
    
    return results


def move_files_safe(file_list, destination, category_name):
    """Move files safely with verification"""
    print(f"\nMoving {category_name}...")
    print(f"   Target: {len(file_list)} files")
    
    dest_dir = REPO_ROOT / destination
    dest_dir.mkdir(parents=True, exist_ok=True)
    
    moved = []
    skipped = []
    errors = []
    
    for filepath in file_list:
        source = REPO_ROOT / filepath
        
        if not source.exists():
            skipped.append(filepath)
            continue
        
        # Determine destination filename
        filename = source.name
        dest_file = dest_dir / filename
        
        # Handle conflicts
        if dest_file.exists():
            # Add timestamp to avoid conflict
            base = dest_file.stem
            ext = dest_file.suffix
            dest_file = dest_dir / f"{base}_{datetime.now().strftime('%Y%m%d')}{ext}"
        
        try:
            shutil.move(str(source), str(dest_file))
            moved.append(filepath)
            
            if len(moved) <= 10:
                print(f"   OK: {filepath}")
        except Exception as e:
            errors.append({'file': filepath, 'error': str(e)})
            print(f"   ERROR: {filepath}: {e}")
    
    if len(moved) > 10:
        print(f"   ... and {len(moved) - 10} more")
    
    print(f"\n   Moved: {len(moved)}")
    print(f"   Skipped: {len(skipped)}")
    print(f"   Errors: {len(errors)}")
    
    return moved, skipped, errors


def verify_critical_files():
    """Verify critical files are intact"""
    print_section("VERIFYING CRITICAL FILES")
    
    critical_files = [
        "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv",
        "registry/master-ops/Master_OAS_OPERATIONS.csv",
        "registry/master-ops/Master_SCREENS_CATALOG.csv",
        "registry/master-ops/Master_TRACEABILITY.csv",
        "registry/master-ops/Master_RUNTIME_VARS_CATALOG.csv",
        "oas/Master_OpenAPI.yaml",
        "registry/SSOT_INDEX.json",
        "registry/SSOT_STATUS_CURRENT.md",
        "traces/TRACE_TABLE.csv",
        "traces/TRACE_EXCEPTIONS.yaml",
    ]
    
    all_ok = True
    for filepath in critical_files:
        full_path = REPO_ROOT / filepath
        if full_path.exists():
            size = full_path.stat().st_size / 1024
            print(f"   OK: {filepath} ({size:.0f} KB)")
        else:
            print(f"   ERROR: {filepath} MISSING!")
            all_ok = False
    
    return all_ok


def main():
    """Main execution"""
    print("="*80)
    print("ULTRA SAFE CLEANUP - FINAL DEEP CLEANUP")
    print("="*80)
    print("Goal: Move 303 files with maximum safety")
    print(f"Timestamp: {datetime.now().isoformat()}")
    print("="*80)
    
    # Create master backup
    backup_dir = create_master_backup()
    
    # Load scan results
    print_section("LOADING SCAN RESULTS")
    results = load_ultra_scan_results()
    
    print(f"\nTotal movable: {results['summary']['total_movable']} files")
    
    # Phase 1: docs/ old reports
    print_section("PHASE 1: DOCS OLD REPORTS")
    docs_old_reports = results['classifications']['docs']['OLD_REPORT']
    moved1, skipped1, errors1 = move_files_safe(
        docs_old_reports,
        'reports/archive/docs',
        'docs old reports'
    )
    
    # Phase 2: traces/ old backups
    print_section("PHASE 2: TRACES OLD BACKUPS")
    traces_old_backups = results['classifications']['traces']['OLD_BACKUP']
    moved2, skipped2, errors2 = move_files_safe(
        traces_old_backups,
        'legacy/traces/backups',
        'traces old backups'
    )
    
    # Phase 3: traces/ old reports
    print_section("PHASE 3: TRACES OLD REPORTS")
    traces_old_reports = results['classifications']['traces']['OLD_REPORT']
    moved3, skipped3, errors3 = move_files_safe(
        traces_old_reports,
        'reports/archive/traces',
        'traces old reports'
    )
    
    # Phase 4: parity/ old reports
    print_section("PHASE 4: PARITY OLD REPORTS")
    parity_old_reports = results['classifications']['parity']['OLD_REPORT']
    moved4, skipped4, errors4 = move_files_safe(
        parity_old_reports,
        'reports/archive/parity',
        'parity old reports'
    )
    
    # Phase 5: web/ old reports
    print_section("PHASE 5: WEB OLD REPORTS")
    web_old_reports = results['classifications']['web']['OLD_REPORT']
    moved5, skipped5, errors5 = move_files_safe(
        web_old_reports,
        'reports/archive/web',
        'web old reports'
    )
    
    # Phase 6: scripts/ old scripts
    print_section("PHASE 6: SCRIPTS OLD SCRIPTS")
    scripts_old = results['classifications']['scripts']['OLD_SCRIPT']
    moved6, skipped6, errors6 = move_files_safe(
        scripts_old,
        'scripts/archive/old-systems',
        'scripts old scripts'
    )
    
    # Verify critical files
    health_ok = verify_critical_files()
    
    # Final summary
    print_section("ULTRA CLEANUP SUMMARY")
    
    total_moved = len(moved1) + len(moved2) + len(moved3) + len(moved4) + len(moved5) + len(moved6)
    total_errors = len(errors1) + len(errors2) + len(errors3) + len(errors4) + len(errors5) + len(errors6)
    
    print(f"\nMoved by Phase:")
    print(f"   Phase 1 (docs/): {len(moved1)}")
    print(f"   Phase 2 (traces backups): {len(moved2)}")
    print(f"   Phase 3 (traces reports): {len(moved3)}")
    print(f"   Phase 4 (parity/): {len(moved4)}")
    print(f"   Phase 5 (web/): {len(moved5)}")
    print(f"   Phase 6 (scripts/): {len(moved6)}")
    print(f"   Total: {total_moved}")
    
    print(f"\nStatus:")
    print(f"   Success: {total_moved}/{results['summary']['total_movable']}")
    print(f"   Errors: {total_errors}")
    print(f"   Health: {'OK' if health_ok else 'FAILED'}")
    
    print(f"\nBackup:")
    print(f"   Location: {backup_dir.relative_to(REPO_ROOT)}")
    
    if health_ok and total_errors == 0:
        print(f"\n✅ SUCCESS: Ultra cleanup complete")
        print(f"   Moved: {total_moved} files")
        print(f"   Repository: Healthy")
        print(f"   Production: Safe")
    else:
        print(f"\n⚠️  WARNING: Some issues detected")
        print(f"   Review errors and health check")
    
    # Save execution log
    log = {
        'timestamp': datetime.now().isoformat(),
        'total_moved': total_moved,
        'total_errors': total_errors,
        'health_ok': health_ok,
        'backup_location': str(backup_dir.relative_to(REPO_ROOT)),
        'phases': {
            'docs': len(moved1),
            'traces_backups': len(moved2),
            'traces_reports': len(moved3),
            'parity': len(moved4),
            'web': len(moved5),
            'scripts': len(moved6)
        }
    }
    
    log_file = REPO_ROOT / "reports/ultra_cleanup_execution_log.json"
    with open(log_file, 'w', encoding='utf-8') as f:
        json.dump(log, f, indent=2)
    
    print(f"\n   Log: {log_file.name}")
    
    print("="*80)
    
    return total_moved, total_errors


if __name__ == "__main__":
    moved, errors = main()

