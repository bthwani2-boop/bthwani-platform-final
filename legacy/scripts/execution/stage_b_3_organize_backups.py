#!/usr/bin/env python3
"""
Stage B.3 - Organize Backup Directories
========================================
Goal: Move registry_backup_* directories to backups/

Target: 7 backup directories at root
Action: Move to backups/registry/{date}/
"""

import shutil
from pathlib import Path
from datetime import datetime

REPO_ROOT = Path(__file__).resolve().parents[2]


def print_section(title):
    print("\n" + "="*80)
    print(title)
    print("="*80)


def organize_backups():
    """Move backup directories"""
    print_section("ORGANIZING BACKUP DIRECTORIES")
    
    # Find backup directories
    backup_dirs = list(REPO_ROOT.glob('registry_backup_*'))
    backup_dirs = [d for d in backup_dirs if d.is_dir()]
    
    print(f"\n📊 Found {len(backup_dirs)} backup directories")
    
    if len(backup_dirs) == 0:
        print("\n✅ No backup directories to organize!")
        return 0
    
    # Create target structure
    target_base = REPO_ROOT / "backups/registry"
    target_base.mkdir(parents=True, exist_ok=True)
    
    print(f"✅ Created backups/registry/")
    
    # Move each
    moved = []
    for backup_dir in backup_dirs:
        # Extract date from name
        name = backup_dir.name
        target = target_base / name.replace('registry_backup_', '')
        
        try:
            shutil.move(str(backup_dir), str(target))
            moved.append(name)
            print(f"   ✅ Moved: {name}")
        except Exception as e:
            print(f"   ⚠️  Error moving {name}: {e}")
    
    print(f"\n✅ Moved {len(moved)} backup directories")
    
    # Create index
    index_file = target_base / "README.md"
    with open(index_file, 'w', encoding='utf-8') as f:
        f.write(f"# Registry Backups\n\n")
        f.write(f"**Organized:** {datetime.now().strftime('%Y-%m-%d')}\n\n")
        f.write(f"**Total Backups:** {len(moved)}\n\n")
        f.write(f"## Backups\n\n")
        for backup in sorted(moved):
            f.write(f"- {backup}\n")
    
    print(f"✅ Created backups index")
    
    return len(moved)


def main():
    """Main execution"""
    print("="*80)
    print("STAGE B.3 - ORGANIZE BACKUP DIRECTORIES")
    print("="*80)
    print(f"Timestamp: {datetime.now().isoformat()}")
    print("="*80)
    
    moved = organize_backups()
    
    # Summary
    print_section("STAGE B.3 SUMMARY")
    
    print(f"\n🎊 SUCCESS!")
    print(f"   Backups Organized: {moved}")
    print(f"   Location: backups/registry/")
    
    print(f"\n✅ Root is getting cleaner!")
    
    print("="*80)


if __name__ == "__main__":
    main()

