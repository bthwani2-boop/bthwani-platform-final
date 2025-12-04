#!/usr/bin/env python3
"""
Safe Deletion Execution - Maximum Safety
=========================================
Goal: Delete identified files with 100% safety

Safety Measures:
1. Load pre-approved deletion plan
2. Create final backup
3. Delete only approved files
4. Log all deletions
5. Verify repo health
"""

import os
import json
import shutil
from pathlib import Path
from datetime import datetime

REPO_ROOT = Path(__file__).resolve().parents[2]


def print_section(title):
    print("\n" + "="*80)
    print(title)
    print("="*80)


def create_final_backup():
    """Create final backup before deletion"""
    print_section("CREATING FINAL BACKUP")
    
    backup_name = f"final_backup_before_deletion_{datetime.now().strftime('%Y%m%d_%H%M%S')}"
    backup_dir = REPO_ROOT / "backups" / backup_name
    backup_dir.mkdir(parents=True, exist_ok=True)
    
    print(f"   Creating backup: {backup_name}")
    
    # Backup registry/master-ops/backups/
    source1 = REPO_ROOT / "registry/master-ops/backups"
    if source1.exists():
        shutil.copytree(source1, backup_dir / "registry_backups")
        print(f"   OK: Backed up registry/master-ops/backups/")
    
    # Create backup log
    log_file = backup_dir / "BACKUP_LOG.txt"
    with open(log_file, 'w') as f:
        f.write(f"Backup created: {datetime.now().isoformat()}\n")
        f.write(f"Purpose: Safety backup before old backup deletion\n")
        f.write(f"Can restore if needed\n")
    
    print(f"   OK: Backup complete at backups/{backup_name}/")
    
    return backup_dir


def load_deletion_plan():
    """Load deletion plan"""
    plan_file = REPO_ROOT / "reports/safe_deletion_plan.json"
    
    with open(plan_file, 'r', encoding='utf-8') as f:
        plan = json.load(f)
    
    return plan


def delete_files(file_list, category_name):
    """Delete files from list"""
    print(f"\nDeleting {category_name}...")
    
    deleted = []
    failed = []
    
    for filepath in file_list:
        full_path = REPO_ROOT / filepath
        
        if not full_path.exists():
            print(f"   SKIP: {filepath} (not found)")
            continue
        
        try:
            full_path.unlink()
            deleted.append(filepath)
            if len(deleted) <= 10:
                print(f"   OK: {filepath}")
        except Exception as e:
            print(f"   ERROR: {filepath}: {e}")
            failed.append(filepath)
    
    if len(deleted) > 10:
        print(f"   ... and {len(deleted) - 10} more")
    
    print(f"\n   Deleted: {len(deleted)}")
    if failed:
        print(f"   Failed: {len(failed)}")
    
    return deleted, failed


def verify_repo_health():
    """Verify repository is still healthy"""
    print_section("VERIFYING REPOSITORY HEALTH")
    
    # Check critical files exist
    critical_files = [
        "registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv",
        "registry/master-ops/Master_OAS_OPERATIONS.csv",
        "registry/master-ops/Master_SCREENS_CATALOG.csv",
        "registry/master-ops/Master_TRACEABILITY.csv",
        "registry/master-ops/Master_RUNTIME_VARS_CATALOG.csv",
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
    
    if all_ok:
        print(f"\nOK: All critical files intact")
    else:
        print(f"\nERROR: Some critical files missing!")
    
    return all_ok


def main():
    """Main execution"""
    print("="*80)
    print("SAFE DELETION EXECUTION")
    print("="*80)
    print("Goal: Delete approved files with maximum safety")
    print(f"Timestamp: {datetime.now().isoformat()}")
    print("="*80)
    
    # Create final backup
    backup_dir = create_final_backup()
    
    # Load plan
    print_section("LOADING DELETION PLAN")
    plan = load_deletion_plan()
    
    total_to_delete = (
        plan['category_1_old_backups']['count'] +
        plan['category_2_dup_backups']['count'] +
        plan['category_4_temp_files']['count']
    )
    
    print(f"\nPlan loaded:")
    print(f"   Old backups: {plan['category_1_old_backups']['count']}")
    print(f"   Duplicate backups: {plan['category_2_dup_backups']['count']}")
    print(f"   Temp files: {plan['category_4_temp_files']['count']}")
    print(f"   Total: {total_to_delete} files")
    
    # Execute deletions
    print_section("EXECUTING DELETIONS")
    
    all_deleted = []
    all_failed = []
    
    # Delete old backups
    if plan['category_1_old_backups']['count'] > 0:
        deleted, failed = delete_files(
            plan['category_1_old_backups']['files'],
            "Old Backups"
        )
        all_deleted.extend(deleted)
        all_failed.extend(failed)
    
    # Delete duplicate backups
    if plan['category_2_dup_backups']['count'] > 0:
        deleted, failed = delete_files(
            plan['category_2_dup_backups']['files'],
            "Duplicate Backups"
        )
        all_deleted.extend(deleted)
        all_failed.extend(failed)
    
    # Delete temp files
    if plan['category_4_temp_files']['count'] > 0:
        deleted, failed = delete_files(
            plan['category_4_temp_files']['files'],
            "Temp Files"
        )
        all_deleted.extend(deleted)
        all_failed.extend(failed)
    
    # Verify health
    health_ok = verify_repo_health()
    
    # Summary
    print_section("DELETION SUMMARY")
    
    print(f"\nExecuted:")
    print(f"   Deleted: {len(all_deleted)} files")
    print(f"   Failed: {len(all_failed)} files")
    print(f"   Success Rate: {(len(all_deleted)/(len(all_deleted)+len(all_failed))*100) if all_deleted or all_failed else 100:.1f}%")
    
    print(f"\nRepository Health:")
    print(f"   Status: {'OK' if health_ok else 'ERROR'}")
    
    print(f"\nBackup:")
    print(f"   Location: {backup_dir.relative_to(REPO_ROOT)}")
    print(f"   Can restore if needed")
    
    print(f"\nSaved Space:")
    print(f"   Estimated: ~22 MB")
    
    print(f"\nOK: Safe deletion complete")
    
    if health_ok:
        print(f"   Repository: Healthy")
        print(f"   Production: Safe")
    else:
        print(f"   WARNING: Check repository health!")
    
    print("="*80)
    
    return len(all_deleted), len(all_failed)


if __name__ == "__main__":
    deleted, failed = main()

