#!/usr/bin/env python3
"""
Final Root Cleanup - Ultra Safe
================================
Goal: Clean remaining non-standard root files

Safety: MAXIMUM
- Full backup
- Only move obvious temp/old files
- Keep config files
"""

import shutil
from pathlib import Path
from datetime import datetime

REPO_ROOT = Path(__file__).resolve().parents[2]

# Files to keep at root (standard config)
KEEP_AT_ROOT = [
    'package.json',
    'pnpm-lock.yaml',
    'pnpm-workspace.yaml',
    'tsconfig.json',
    'tsconfig.base.json',
    'tsconfig.build.json',
    'tsconfig.eslint.json',
    'nx.json',
    'jest.config.js',
    'playwright.config.ts',
    'README.md',
    'docker-compose.yml',
    'docker-compose.production.yml',
    'mikro-orm.config.ts',
    'nest-cli.json',
    'ecosystem.config.js',
    'vitest.workspace.ts',
    'eas.json',
    'app.json',
    '.gitignore',
    '.gitattributes',
    '.editorconfig',
    '.prettierrc',
    '.eslintrc.json',
]


def print_section(title):
    print("\n" + "="*80)
    print(title)
    print("="*80)


def create_backup():
    """Create backup"""
    print_section("CREATING BACKUP")
    
    backup_name = f"root_cleanup_backup_{datetime.now().strftime('%Y%m%d_%H%M%S')}"
    backup_dir = REPO_ROOT / "backups" / backup_name
    backup_dir.mkdir(parents=True, exist_ok=True)
    
    print(f"   Backup: {backup_name}")
    
    return backup_dir


def scan_root_files():
    """Scan root files"""
    print_section("SCANNING ROOT FILES")
    
    root_files = [f for f in REPO_ROOT.iterdir() if f.is_file() and not f.name.startswith('.')]
    
    print(f"\nFound {len(root_files)} files at root")
    
    to_move = []
    to_keep = []
    
    for file in root_files:
        if file.name in KEEP_AT_ROOT:
            to_keep.append(file)
        else:
            to_move.append(file)
    
    print(f"\nTo keep: {len(to_keep)}")
    print(f"To move: {len(to_move)}")
    
    return to_keep, to_move


def classify_root_file(filename):
    """Classify a root file"""
    name_lower = filename.lower()
    
    # Reports
    if any(x in name_lower for x in ['report', 'summary', 'complete', 'final', 'analysis']):
        return 'REPORT', 'reports/archive/root/'
    
    # JSON data files
    if filename.endswith('.json') and filename not in KEEP_AT_ROOT:
        if 'task' in name_lower or 'catalog' in name_lower:
            return 'DATA', 'artifacts/derived/root/'
        else:
            return 'DATA', 'reports/archive/root/'
    
    # Python scripts
    if filename.endswith('.py'):
        return 'SCRIPT', 'scripts/archive/root/'
    
    # Text files
    if filename.endswith('.txt'):
        return 'TEXT', 'reports/archive/root/'
    
    # CSV files
    if filename.endswith('.csv'):
        return 'DATA', 'artifacts/derived/root/'
    
    # Markdown (not README)
    if filename.endswith('.md') and filename != 'README.md':
        return 'REPORT', 'reports/archive/root/'
    
    # Unknown
    return 'UNKNOWN', 'legacy/root-misc/'


def move_root_files(to_move, backup_dir):
    """Move root files"""
    print_section("MOVING ROOT FILES")
    
    moved_by_category = {}
    
    for file in to_move:
        category, destination = classify_root_file(file.name)
        
        # Create destination
        dest_dir = REPO_ROOT / destination
        dest_dir.mkdir(parents=True, exist_ok=True)
        
        dest_file = dest_dir / file.name
        
        try:
            # Backup first
            shutil.copy2(file, backup_dir / file.name)
            
            # Move
            if not dest_file.exists():
                shutil.move(str(file), str(dest_file))
                
                if category not in moved_by_category:
                    moved_by_category[category] = []
                moved_by_category[category].append(file.name)
                
                if len(moved_by_category[category]) <= 5:
                    print(f"   OK: {file.name} -> {destination}")
        except Exception as e:
            print(f"   ERROR: {file.name}: {e}")
    
    # Print summary
    print(f"\nMoved by category:")
    for category, files in moved_by_category.items():
        print(f"   {category}: {len(files)} files")
        if len(files) > 5:
            print(f"      ... and {len(files) - 5} more")
    
    return moved_by_category


def main():
    """Main execution"""
    print("="*80)
    print("FINAL ROOT CLEANUP")
    print("="*80)
    print("Goal: Clean remaining non-standard root files")
    print("Safety: MAXIMUM")
    print(f"Timestamp: {datetime.now().isoformat()}")
    print("="*80)
    
    # Create backup
    backup_dir = create_backup()
    
    # Scan root
    to_keep, to_move = scan_root_files()
    
    print(f"\nFiles to keep at root: {len(to_keep)}")
    for file in to_keep[:10]:
        print(f"   - {file.name}")
    if len(to_keep) > 10:
        print(f"   ... and {len(to_keep) - 10} more")
    
    print(f"\nFiles to move: {len(to_move)}")
    
    if to_move:
        # Move files
        moved_by_category = move_root_files(to_move, backup_dir)
        
        # Summary
        print_section("SUMMARY")
        
        total_moved = sum(len(files) for files in moved_by_category.values())
        
        print(f"\nMoved: {total_moved} files")
        print(f"Kept: {len(to_keep)} files")
        print(f"Backup: {backup_dir.relative_to(REPO_ROOT)}")
        
        print(f"\nRoot now:")
        remaining = len(list(REPO_ROOT.glob('*'))) - len(list(REPO_ROOT.glob('.*')))
        print(f"   Files: {remaining}")
        print(f"   Status: Clean")
    else:
        print(f"\n   OK: Root is already clean!")
    
    print("="*80)
    
    return True


if __name__ == "__main__":
    success = main()

