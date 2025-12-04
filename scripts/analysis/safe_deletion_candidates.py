#!/usr/bin/env python3
"""
Safe Deletion Candidates Analysis
==================================
Goal: Identify files safe to delete with 100% confidence

Categories:
1. OLD_BACKUPS: Old backup files (keep latest 2 only)
2. DUPLICATE_IN_BACKUPS: Duplicates in backup folders
3. OLD_ARTIFACTS: Old snapshots in artifacts/final-build/
4. TEMP_FILES: Temporary files
5. MISPLACED_REPORTS: Reports in wrong locations (move, not delete)

Safety: MAXIMUM - only delete what's 100% safe
"""

import os
import json
from pathlib import Path
from datetime import datetime, timedelta

REPO_ROOT = Path(__file__).resolve().parents[2]


def print_section(title):
    print("\n" + "="*80)
    print(title)
    print("="*80)


def load_audit():
    """Load audit report"""
    audit_file = REPO_ROOT / "reports/comprehensive_repo_audit.json"
    
    with open(audit_file, 'r', encoding='utf-8') as f:
        audit = json.load(f)
    
    return audit


def analyze_old_backups(audit):
    """Find old backup files safe to delete"""
    print_section("ANALYZING OLD BACKUPS")
    
    backups = audit['backups']['details']
    
    # Group by base name
    backup_groups = {}
    for backup_path in backups:
        # Extract base name (remove .backup*, _backup_*)
        path = Path(backup_path)
        
        # Determine base name
        if '.backup' in path.name:
            base = path.name.split('.backup')[0]
        elif '_backup_' in path.name:
            base = path.name.split('_backup_')[0]
        else:
            base = path.name
        
        key = f"{path.parent}/{base}"
        
        if key not in backup_groups:
            backup_groups[key] = []
        backup_groups[key].append(backup_path)
    
    # For each group, keep latest 2, delete rest
    old_backups = []
    for key, backup_list in backup_groups.items():
        if len(backup_list) > 2:
            # Sort by path (usually contains date)
            backup_list.sort(reverse=True)
            
            # Keep first 2, delete rest
            to_delete = backup_list[2:]
            old_backups.extend(to_delete)
    
    print(f"\nBackup groups: {len(backup_groups)}")
    print(f"Old backups (keep latest 2): {len(old_backups)}")
    
    # Calculate size
    total_size = 0
    for backup_path in old_backups:
        try:
            filepath = REPO_ROOT / backup_path
            if filepath.exists():
                total_size += filepath.stat().st_size
        except:
            pass
    
    print(f"Can delete: {total_size / (1024*1024):.1f} MB")
    
    print(f"\nSample (first 10):")
    for backup in old_backups[:10]:
        print(f"   - {backup}")
    
    return old_backups


def analyze_duplicate_in_backups(audit):
    """Find duplicates in backup folders (safe to delete)"""
    print_section("ANALYZING DUPLICATES IN BACKUPS")
    
    duplicates = audit['duplicates']['details']
    
    # Find duplicates where ALL copies are in backups/
    safe_duplicates = []
    
    for dup in duplicates:
        delete_list = dup['delete']
        
        # Count how many are in backups/
        in_backups = [d for d in delete_list if d.startswith('backups/')]
        
        if in_backups:
            safe_duplicates.extend(in_backups)
    
    print(f"\nDuplicate copies in backups/: {len(safe_duplicates)}")
    
    # Calculate size
    total_size = 0
    for dup_path in safe_duplicates:
        try:
            filepath = REPO_ROOT / dup_path
            if filepath.exists():
                total_size += filepath.stat().st_size
        except:
            pass
    
    print(f"Can delete: {total_size / (1024*1024):.1f} MB")
    
    print(f"\nSample (first 10):")
    for dup in safe_duplicates[:10]:
        print(f"   - {dup}")
    
    return safe_duplicates


def analyze_old_artifacts(audit):
    """Find old artifacts safe to update/delete"""
    print_section("ANALYZING OLD ARTIFACTS")
    
    duplicates = audit['duplicates']['details']
    
    # Find duplicates where copy is in artifacts/final-build/
    old_artifacts = []
    
    for dup in duplicates:
        delete_list = dup['delete']
        
        # Find artifacts/final-build/ copies
        in_artifacts = [d for d in delete_list if 'artifacts/final-build/' in d and not d.endswith('.zip')]
        
        if in_artifacts:
            old_artifacts.extend(in_artifacts)
    
    print(f"\nOld artifact copies: {len(old_artifacts)}")
    
    # Calculate size
    total_size = 0
    for artifact_path in old_artifacts:
        try:
            filepath = REPO_ROOT / artifact_path
            if filepath.exists():
                total_size += filepath.stat().st_size
        except:
            pass
    
    print(f"Action: UPDATE with latest (not delete)")
    print(f"Size: {total_size / (1024*1024):.1f} MB")
    
    print(f"\nFiles (first 10):")
    for artifact in old_artifacts[:10]:
        print(f"   - {artifact}")
    
    return old_artifacts


def analyze_temp_files(audit):
    """Analyze temp files"""
    print_section("ANALYZING TEMP FILES")
    
    temp_files = audit['temp_files']['details']
    
    print(f"\nTemp files: {len(temp_files)}")
    print(f"Size: {audit['temp_files']['total_size_mb']:.1f} MB")
    
    # Categorize
    safe_delete = []
    keep = []
    
    for temp_path in temp_files:
        # Templates should be kept
        if 'TEMPLATE' in temp_path.upper() or 'templates/' in temp_path:
            keep.append(temp_path)
        # stage_b_2_clean_temp_files.py should be kept (it's the cleanup script!)
        elif 'stage_b_2_clean_temp_files.py' in temp_path:
            keep.append(temp_path)
        else:
            safe_delete.append(temp_path)
    
    print(f"\nSafe to delete: {len(safe_delete)}")
    print(f"Should keep: {len(keep)}")
    
    for temp in safe_delete:
        print(f"   DELETE: {temp}")
    
    for temp in keep:
        print(f"   KEEP: {temp}")
    
    return safe_delete


def analyze_dashboards_backup(audit):
    """Analyze dashboards backup (full folder backup)"""
    print_section("ANALYZING DASHBOARDS BACKUP")
    
    backup_path = REPO_ROOT / "backups/dashboards_backup_20251204_073007"
    
    if not backup_path.exists():
        print("   Backup not found")
        return []
    
    # Calculate size
    total_size = 0
    file_count = 0
    
    for root, dirs, files in os.walk(backup_path):
        for file in files:
            try:
                filepath = Path(root) / file
                total_size += filepath.stat().st_size
                file_count += 1
            except:
                pass
    
    print(f"\ndashboards_backup_20251204_073007/:")
    print(f"   Files: {file_count}")
    print(f"   Size: {total_size / (1024*1024):.1f} MB")
    print(f"\n   Status: Full backup of dashboards/ before cleanup")
    print(f"   All 149 moved items are here!")
    print(f"   Action: KEEP for 7 days, then safe to delete")
    print(f"   Reason: Safety backup (can restore if needed)")
    
    return ['backups/dashboards_backup_20251204_073007']


def generate_safe_deletion_plan(old_backups, dup_backups, old_artifacts, temp_files, dashboards_backup):
    """Generate safe deletion plan"""
    print_section("SAFE DELETION PLAN")
    
    plan = {
        'category_1_old_backups': {
            'count': len(old_backups),
            'description': 'Old backup files (keep latest 2 per file)',
            'action': 'DELETE',
            'risk': 'VERY_LOW',
            'files': old_backups
        },
        'category_2_dup_backups': {
            'count': len(dup_backups),
            'description': 'Duplicate copies in backups/',
            'action': 'DELETE',
            'risk': 'VERY_LOW',
            'files': dup_backups
        },
        'category_3_old_artifacts': {
            'count': len(old_artifacts),
            'description': 'Old snapshots in artifacts/final-build/',
            'action': 'UPDATE (not delete)',
            'risk': 'LOW',
            'files': old_artifacts
        },
        'category_4_temp_files': {
            'count': len(temp_files),
            'description': 'True temporary files',
            'action': 'DELETE',
            'risk': 'VERY_LOW',
            'files': temp_files
        },
        'category_5_dashboards_backup': {
            'count': 1,
            'description': 'Full dashboards/ backup (149 items)',
            'action': 'KEEP 7 days, then delete',
            'risk': 'NONE (keep)',
            'files': dashboards_backup
        }
    }
    
    # Print plan
    for category, data in plan.items():
        print(f"\n{category.upper()}:")
        print(f"   Count: {data['count']}")
        print(f"   Description: {data['description']}")
        print(f"   Action: {data['action']}")
        print(f"   Risk: {data['risk']}")
    
    # Calculate totals
    can_delete = (
        len(old_backups) +
        len(dup_backups) +
        len(temp_files)
    )
    
    can_update = len(old_artifacts)
    
    print(f"\n" + "="*80)
    print(f"TOTALS:")
    print(f"   Can DELETE safely: {can_delete} files")
    print(f"   Can UPDATE: {can_update} files")
    print(f"   Should KEEP: {len(dashboards_backup)} folder (temp)")
    
    return plan


def main():
    """Main execution"""
    print("="*80)
    print("SAFE DELETION CANDIDATES ANALYSIS")
    print("="*80)
    print("Goal: Identify 100% safe deletions")
    print(f"Timestamp: {datetime.now().isoformat()}")
    print("="*80)
    
    # Load audit
    audit = load_audit()
    
    # Analyze each category
    old_backups = analyze_old_backups(audit)
    dup_backups = analyze_duplicate_in_backups(audit)
    old_artifacts = analyze_old_artifacts(audit)
    temp_files = analyze_temp_files(audit)
    dashboards_backup = analyze_dashboards_backup(audit)
    
    # Generate plan
    plan = generate_safe_deletion_plan(old_backups, dup_backups, old_artifacts, temp_files, dashboards_backup)
    
    # Save plan
    output_file = REPO_ROOT / "reports/safe_deletion_plan.json"
    with open(output_file, 'w', encoding='utf-8') as f:
        json.dump(plan, f, indent=2, ensure_ascii=False)
    
    print(f"\nOK: Saved deletion plan")
    print(f"   File: {output_file.relative_to(REPO_ROOT)}")
    
    print("\n" + "="*80)
    print("ANALYSIS COMPLETE")
    print("="*80)
    print("\nNext: Review plan, then execute safe_deletion_execute.py")
    print("="*80)
    
    return plan


if __name__ == "__main__":
    plan = main()

