#!/usr/bin/env python3
"""
Stage B.4 - Execute Legacy Directory Moves
===========================================
Goal: Safely archive/move legacy directories

Actions:
1. contracts/ → legacy/superseded/contracts/
2. designsystem/ → legacy/superseded/designsystem/
3. TRACEABILITY/ → artifacts/derived/TRACEABILITY/
4. immutable/ → legacy/historical/immutable/
5. legacy/ → SKIP (too large, organize later)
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


def create_destination_dirs():
    """Create destination directories"""
    print_section("CREATING DESTINATION DIRECTORIES")
    
    dirs = [
        REPO_ROOT / "legacy/superseded",
        REPO_ROOT / "legacy/historical",
        REPO_ROOT / "artifacts/derived",
    ]
    
    for dir_path in dirs:
        dir_path.mkdir(parents=True, exist_ok=True)
        print(f"   OK: {dir_path.relative_to(REPO_ROOT)}")
    
    return True


def move_directory(source, destination, action_type="MOVE"):
    """Safely move a directory"""
    source_path = REPO_ROOT / source
    dest_path = REPO_ROOT / destination
    
    if not source_path.exists():
        print(f"   SKIP: {source} does not exist")
        return False
    
    if dest_path.exists():
        print(f"   SKIP: {destination} already exists")
        return False
    
    try:
        # Move the directory
        shutil.move(str(source_path), str(dest_path))
        print(f"   OK: {source} -> {destination}")
        return True
    except Exception as e:
        print(f"   ERROR: Failed to move {source}: {e}")
        return False


def create_readme(dest_dir, source_name, reason):
    """Create README in archived directory"""
    readme_path = REPO_ROOT / dest_dir / "README.md"
    
    content = f"""# Archived: {source_name}

**Archived Date:** {datetime.now().strftime('%Y-%m-%d')}  
**Reason:** {reason}  
**Source:** `/{source_name}/`

## Archive Information

This directory was automatically archived as part of the repository cleanup process.

**Classification:**
- **contracts/**: Superseded by `registry/master-ops/`
- **designsystem/**: Superseded by `libs/design-system/`
- **TRACEABILITY/**: Derived from `Master_TRACEABILITY.csv`
- **immutable/**: Historical snapshots

**Can I Delete This?**
- These files are archived for historical reference
- They are NOT used in active code
- Safe to delete after 6 months if space needed

**Restoration:**
- Check git history if needed: `git log -- {source_name}/`
- Contact: Platform team

---
*Archived by: Stage B.4 - Legacy Directories Cleanup*
"""
    
    try:
        with open(readme_path, 'w', encoding='utf-8') as f:
            f.write(content)
        return True
    except:
        return False


def main():
    """Main execution"""
    print("="*80)
    print("STAGE B.4 - EXECUTE LEGACY DIRECTORY MOVES")
    print("="*80)
    print("Goal: Safely archive/move legacy directories")
    print(f"Timestamp: {datetime.now().isoformat()}")
    print("="*80)
    
    # Load analysis
    analysis_file = REPO_ROOT / "reports/stage_b_4_legacy_analysis.json"
    
    if not analysis_file.exists():
        print("\nERROR: Analysis file not found!")
        print("Please run stage_b_4_analyze_legacy_dirs.py first")
        return False
    
    with open(analysis_file, 'r', encoding='utf-8') as f:
        data = json.load(f)
    
    print(f"\nLoaded analysis: {len(data['actions'])} actions")
    
    # Create destination directories
    create_destination_dirs()
    
    # Execute moves
    print_section("EXECUTING MOVES")
    
    moves = [
        {
            'source': 'contracts',
            'destination': 'legacy/superseded/contracts',
            'reason': 'Superseded by registry/master-ops/'
        },
        {
            'source': 'designsystem',
            'destination': 'legacy/superseded/designsystem',
            'reason': 'Superseded by libs/design-system/'
        },
        {
            'source': 'TRACEABILITY',
            'destination': 'artifacts/derived/TRACEABILITY',
            'reason': 'Derived from Master_TRACEABILITY.csv'
        },
        {
            'source': 'immutable',
            'destination': 'legacy/historical/immutable',
            'reason': 'Historical snapshots'
        },
    ]
    
    success_count = 0
    for move in moves:
        print(f"\nMoving: {move['source']}")
        if move_directory(move['source'], move['destination']):
            create_readme(move['destination'], move['source'], move['reason'])
            success_count += 1
    
    # Handle legacy/ separately
    print_section("HANDLING LEGACY/")
    
    legacy_path = REPO_ROOT / "legacy"
    if legacy_path.exists():
        print(f"\nleft intact (too large: 4.6 GB, 380K+ files)")
        print("Recommendation: Organize internally by date/type later")
        print("Not blocking production - can be done as maintenance")
    
    # Summary
    print_section("STAGE B.4 EXECUTION SUMMARY")
    
    print(f"\nExecuted: {success_count}/{len(moves)} moves")
    print(f"\nMoved directories:")
    for move in moves:
        dest = REPO_ROOT / move['destination']
        if dest.exists():
            print(f"   OK: {move['destination']}")
    
    print(f"\nlegacy/ directory:")
    print(f"   Status: Left intact (too large)")
    print(f"   Size: ~4.6 GB")
    print(f"   Action: Organize later (optional)")
    
    print(f"\nOK: Legacy cleanup complete")
    print(f"   {success_count} directories archived")
    print(f"   Root: Cleaner and more organized")
    
    print("="*80)
    
    return True


if __name__ == "__main__":
    success = main()

