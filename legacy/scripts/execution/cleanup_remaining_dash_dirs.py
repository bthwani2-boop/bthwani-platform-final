#!/usr/bin/env python3
"""
Cleanup Remaining dash-* Directories
=====================================
Goal: Move 12/13 dash-* directories safely

Safety: MAXIMUM
- Full backup exists
- Only classified directories
- Skip MIXED (manual review)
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


def load_evaluation():
    """Load evaluation results"""
    eval_file = REPO_ROOT / "reports/dash_dirs_evaluation.json"
    
    with open(eval_file, 'r') as f:
        results = json.load(f)
    
    return results


def move_directory(source, destination, category):
    """Move directory safely"""
    source_path = REPO_ROOT / "dashboards" / source
    dest_path = REPO_ROOT / destination / source
    
    if not source_path.exists():
        print(f"   SKIP: {source} (not found)")
        return False
    
    if dest_path.exists():
        print(f"   SKIP: {source} (destination exists)")
        return False
    
    try:
        dest_path.parent.mkdir(parents=True, exist_ok=True)
        shutil.move(str(source_path), str(dest_path))
        print(f"   OK: {source} -> {destination}")
        return True
    except Exception as e:
        print(f"   ERROR: {source}: {e}")
        return False


def main():
    """Main execution"""
    print("="*80)
    print("CLEANUP REMAINING DASH-* DIRECTORIES")
    print("="*80)
    print("Goal: Move 12/13 classified directories")
    print("Safety: Skip MIXED (manual review)")
    print(f"Timestamp: {datetime.now().isoformat()}")
    print("="*80)
    
    # Load evaluation
    results = load_evaluation()
    
    print(f"\nLoaded evaluation for {len(results)} directories")
    
    # Move OLD_APP directories
    print_section("MOVING OLD_APP DIRECTORIES")
    
    old_apps = [r for r in results if r['classification'] == 'OLD_APP']
    old_moved = 0
    for result in old_apps:
        if move_directory(result['name'], 'legacy/old-dashboards', 'OLD_APP'):
            old_moved += 1
    
    # Move DATA_ONLY directories
    print_section("MOVING DATA_ONLY DIRECTORIES")
    
    data_only = [r for r in results if r['classification'] == 'DATA_ONLY']
    data_moved = 0
    for result in data_only:
        if move_directory(result['name'], 'artifacts/derived/dashboards', 'DATA_ONLY'):
            data_moved += 1
    
    # Move SCREENS_ONLY directories
    print_section("MOVING SCREENS_ONLY DIRECTORIES")
    
    screens_only = [r for r in results if r['classification'] == 'SCREENS_ONLY']
    screens_moved = 0
    for result in screens_only:
        if move_directory(result['name'], 'artifacts/derived/dashboards', 'SCREENS_ONLY'):
            screens_moved += 1
    
    # Move REPORTS_ONLY directories
    print_section("MOVING REPORTS_ONLY DIRECTORIES")
    
    reports_only = [r for r in results if r['classification'] == 'REPORTS_ONLY']
    reports_moved = 0
    for result in reports_only:
        if move_directory(result['name'], 'reports/dashboards', 'REPORTS_ONLY'):
            reports_moved += 1
    
    # Skip MIXED
    print_section("SKIPPING MIXED DIRECTORIES")
    
    mixed = [r for r in results if r['classification'] == 'MIXED']
    print(f"\nSkipping {len(mixed)} directories for manual review:")
    for result in mixed:
        print(f"   - {result['name']}: {result['reason']}")
    
    # Move remaining report files
    print_section("MOVING REMAINING REPORT FILES")
    
    dashboards_dir = REPO_ROOT / "dashboards"
    reports_dest = REPO_ROOT / "reports/dashboards"
    reports_dest.mkdir(parents=True, exist_ok=True)
    
    report_files = [
        'DASHBOARD_ARCHITECTURE_DETAILED.md',
        'FINAL_ABSOLUTE_CONFIRMATION.md'
    ]
    
    file_moved = 0
    for filename in report_files:
        filepath = dashboards_dir / filename
        if filepath.exists():
            try:
                shutil.move(str(filepath), str(reports_dest / filename))
                print(f"   OK: {filename}")
                file_moved += 1
            except:
                pass
    
    # Summary
    print_section("CLEANUP SUMMARY")
    
    total_moved = old_moved + data_moved + screens_moved + reports_moved + file_moved
    
    print(f"\nDirectories Moved:")
    print(f"   OLD_APP: {old_moved}")
    print(f"   DATA_ONLY: {data_moved}")
    print(f"   SCREENS_ONLY: {screens_moved}")
    print(f"   REPORTS_ONLY: {reports_moved}")
    print(f"   Extra files: {file_moved}")
    print(f"   Total: {total_moved}")
    
    print(f"\nSkipped:")
    print(f"   MIXED: {len(mixed)} (needs manual review)")
    
    # Count remaining
    remaining = len(list(dashboards_dir.iterdir()))
    print(f"\nRemaining in dashboards/: {remaining} items")
    
    print(f"\nBackup:")
    print(f"   Location: backups/dashboards_backup_20251204_073007/")
    
    print(f"\nOK: Cleanup phase 2 complete")
    
    print("="*80)
    
    return True


if __name__ == "__main__":
    success = main()

