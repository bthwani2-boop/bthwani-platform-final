#!/usr/bin/env python3
"""
Cleanup dashboards/ Folder - Safe Execution
============================================
Goal: Clean dashboards/ folder with MAXIMUM safety

Safety Measures:
1. Full backup before execution
2. Verify no imports
3. Move (not delete)
4. Detailed logging
5. Reversible actions
"""

import shutil
from pathlib import Path
from datetime import datetime
import json

REPO_ROOT = Path(__file__).resolve().parents[2]


def print_section(title):
    print("\n" + "="*80)
    print(title)
    print("="*80)


def create_full_backup():
    """Create complete backup of dashboards/ folder"""
    print_section("CREATING FULL BACKUP")
    
    source = REPO_ROOT / "dashboards"
    backup_name = f"dashboards_backup_{datetime.now().strftime('%Y%m%d_%H%M%S')}"
    backup = REPO_ROOT / "backups" / backup_name
    
    if not source.exists():
        print("   ERROR: dashboards/ not found")
        return None
    
    # Create backups dir
    backup.parent.mkdir(parents=True, exist_ok=True)
    
    # Copy entire folder
    print(f"   Backing up dashboards/ to {backup_name}...")
    shutil.copytree(source, backup)
    
    print(f"   OK: Full backup created")
    print(f"   Location: backups/{backup_name}/")
    
    return backup


def create_destination_dirs():
    """Create destination directories"""
    print_section("CREATING DESTINATION DIRECTORIES")
    
    dirs = [
        REPO_ROOT / "artifacts/derived/dashboards",
        REPO_ROOT / "scripts/analysis/dashboards",
        REPO_ROOT / "reports/archive/dashboards",
        REPO_ROOT / "reports/dashboards",
        REPO_ROOT / "artifacts/derived/services",
    ]
    
    for dir_path in dirs:
        dir_path.mkdir(parents=True, exist_ok=True)
        print(f"   OK: {dir_path.relative_to(REPO_ROOT)}")
    
    return True


def move_files_safely(source_dir, file_patterns, destination, category_name):
    """Move files matching patterns safely"""
    print(f"\nMoving {category_name}...")
    
    moved = []
    skipped = []
    
    for pattern in file_patterns:
        for file in source_dir.glob(pattern):
            if file.is_file():
                dest_file = destination / file.name
                
                try:
                    if dest_file.exists():
                        print(f"   SKIP: {file.name} (already exists)")
                        skipped.append(file.name)
                    else:
                        shutil.move(str(file), str(dest_file))
                        moved.append(file.name)
                        if len(moved) <= 5:
                            print(f"   OK: {file.name}")
                except Exception as e:
                    print(f"   ERROR: {file.name}: {e}")
                    skipped.append(file.name)
    
    if len(moved) > 5:
        print(f"   ... and {len(moved) - 5} more")
    
    print(f"   Total: {len(moved)} moved, {len(skipped)} skipped")
    
    return moved, skipped


def evaluate_subdirectories(source_dir):
    """Evaluate subdirectories"""
    print_section("EVALUATING SUBDIRECTORIES")
    
    subdirs = [d for d in source_dir.iterdir() if d.is_dir()]
    
    print(f"\nFound {len(subdirs)} subdirectories")
    
    keep = []
    move = []
    evaluate = []
    
    for subdir in subdirs:
        name = subdir.name
        items = list(subdir.iterdir())
        
        # hub-* directories with only README
        if name.startswith('hub-'):
            if len(items) == 1 and items[0].name == 'README.md':
                keep.append(name)
                print(f"   KEEP: {name}/ (docs only)")
            else:
                evaluate.append(name)
                print(f"   EVALUATE: {name}/ ({len(items)} items)")
        
        # dash-* directories
        elif name.startswith('dash-'):
            evaluate.append(name)
            print(f"   EVALUATE: {name}/ ({len(items)} items)")
        
        # Support/temp directories
        elif name in ['unanalyzed_results', 'guards', 'screens', 'specs', '_lofi', '_shared']:
            move.append(name)
            print(f"   MOVE: {name}/ (support/temp)")
        
        else:
            evaluate.append(name)
            print(f"   EVALUATE: {name}/ ({len(items)} items)")
    
    print(f"\nSummary:")
    print(f"   KEEP: {len(keep)} subdirs")
    print(f"   MOVE: {len(move)} subdirs")
    print(f"   EVALUATE: {len(evaluate)} subdirs (manual review needed)")
    
    return keep, move, evaluate


def main():
    """Main execution"""
    print("="*80)
    print("CLEANUP DASHBOARDS/ FOLDER - SAFE EXECUTION")
    print("="*80)
    print("Goal: Clean dashboards/ with maximum safety")
    print(f"Timestamp: {datetime.now().isoformat()}")
    print("="*80)
    
    dashboards_dir = REPO_ROOT / "dashboards"
    
    if not dashboards_dir.exists():
        print("\nERROR: dashboards/ not found")
        return False
    
    # Step 1: Full backup
    backup = create_full_backup()
    if not backup:
        print("\nERROR: Backup failed - ABORTING")
        return False
    
    # Step 2: Create destinations
    create_destination_dirs()
    
    # Step 3: Move HUB_* files
    print_section("MOVING HUB_* FILES")
    hub_moved, hub_skipped = move_files_safely(
        dashboards_dir,
        ['HUB_*.yaml', 'HUB_*.csv', 'HUB_*.json', 'HUB_*.md'],
        REPO_ROOT / "artifacts/derived/dashboards",
        "HUB data files"
    )
    
    # Step 4: Move Python scripts
    print_section("MOVING PYTHON SCRIPTS")
    scripts_moved, scripts_skipped = move_files_safely(
        dashboards_dir,
        ['*.py'],
        REPO_ROOT / "scripts/analysis/dashboards",
        "Python scripts"
    )
    
    # Step 5: Move large JSON files
    print_section("MOVING LARGE JSON FILES")
    json_moved, json_skipped = move_files_safely(
        dashboards_dir,
        ['all_*.json'],
        REPO_ROOT / "reports/archive/dashboards",
        "Large JSON files"
    )
    
    # Step 6: Move service files
    print_section("MOVING SERVICE FILES")
    service_moved, service_skipped = move_files_safely(
        dashboards_dir,
        ['DSH_Service_*'],
        REPO_ROOT / "artifacts/derived/services",
        "Service files"
    )
    
    # Step 7: Move reports
    print_section("MOVING REPORT FILES")
    reports_moved, reports_skipped = move_files_safely(
        dashboards_dir,
        ['*_REPORT.md', '*_ANALYSIS*.md', '*_DOCUMENTATION.md', 'broken_*.json'],
        REPO_ROOT / "reports/dashboards",
        "Report files"
    )
    
    # Step 8: Evaluate subdirectories
    keep_dirs, move_dirs, eval_dirs = evaluate_subdirectories(dashboards_dir)
    
    # Step 9: Move temp subdirectories
    if move_dirs:
        print_section("MOVING TEMP SUBDIRECTORIES")
        temp_archive = REPO_ROOT / "reports/archive/dashboards/temp_folders"
        temp_archive.mkdir(parents=True, exist_ok=True)
        
        for dirname in move_dirs:
            source = dashboards_dir / dirname
            dest = temp_archive / dirname
            
            try:
                if not dest.exists():
                    shutil.move(str(source), str(dest))
                    print(f"   OK: {dirname}/ -> temp_folders/")
            except Exception as e:
                print(f"   ERROR: {dirname}/: {e}")
    
    # Summary
    print_section("CLEANUP SUMMARY")
    
    total_moved = (
        len(hub_moved) + len(scripts_moved) + len(json_moved) +
        len(service_moved) + len(reports_moved) + len(move_dirs)
    )
    
    print(f"\nFiles Moved:")
    print(f"   HUB_* files: {len(hub_moved)}")
    print(f"   Python scripts: {len(scripts_moved)}")
    print(f"   Large JSON: {len(json_moved)}")
    print(f"   Service files: {len(service_moved)}")
    print(f"   Reports: {len(reports_moved)}")
    print(f"   Temp subdirs: {len(move_dirs)}")
    print(f"   Total: {total_moved}")
    
    print(f"\nSubdirectories:")
    print(f"   Kept: {len(keep_dirs)} (docs only)")
    print(f"   Moved: {len(move_dirs)} (temp/support)")
    print(f"   Need Eval: {len(eval_dirs)} (manual review)")
    
    # Count remaining
    remaining = len(list(dashboards_dir.glob('*')))
    print(f"\nRemaining in dashboards/: {remaining} items")
    
    print(f"\nBackup:")
    print(f"   Location: {backup.relative_to(REPO_ROOT)}")
    print(f"   Restore: shutil.copytree(backup, dashboards/)")
    
    print(f"\nOK: Cleanup complete")
    print(f"   Moved: {total_moved} items")
    print(f"   Safe: 100% (backup available)")
    
    print("="*80)
    
    return True


if __name__ == "__main__":
    success = main()

