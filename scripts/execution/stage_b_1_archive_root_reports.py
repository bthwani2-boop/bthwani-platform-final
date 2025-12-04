#!/usr/bin/env python3
"""
Stage B.1 - Archive Root Reports
=================================
Goal: Move 100+ markdown reports from root to organized archive

Strategy:
1. Classify reports by emoji/pattern
2. Move to reports/archive/{category}/
3. Keep only 3-5 latest at root
4. Create index files

Categories:
- 🎊 → milestone-reports/
- 🏆 → achievement-reports/
- 📊 → analysis-reports/
- ✅ → execution-reports/
- 🔴 🚨 → critical-reports/
- Others → legacy-reports/
"""

import os
import shutil
from pathlib import Path
from datetime import datetime

REPO_ROOT = Path(__file__).resolve().parents[2]


def print_section(title):
    print("\n" + "="*80)
    print(title)
    print("="*80)


def classify_report(filename):
    """Classify report by emoji/pattern"""
    if filename.startswith('🎊'):
        return 'milestone-reports'
    elif filename.startswith('🏆'):
        return 'achievement-reports'
    elif filename.startswith('📊') or filename.startswith('📋'):
        return 'analysis-reports'
    elif filename.startswith('✅') or filename.startswith('🎉'):
        return 'execution-reports'
    elif filename.startswith('🔴') or filename.startswith('🚨'):
        return 'critical-reports'
    elif filename.startswith('🌟'):
        return 'milestone-reports'
    elif filename.startswith('🎯'):
        return 'analysis-reports'
    elif filename.startswith('🏢'):
        return 'service-reports'
    elif filename.startswith('🎖️'):
        return 'certificate-reports'
    else:
        return 'legacy-reports'


def should_keep_at_root(filename):
    """Determine if file should stay at root"""
    # Keep only latest final reports
    keep_files = [
        'README.md',
        '🎯_ULTIMATE_FINAL_ACTION_PLAN_20251204.md',
        '✅_MASTER_PLAN_EXECUTION_VERIFICATION_20251204.md',
        'SESSION_COMPLETE_SUMMARY_20251204.md',
        '📋_FINAL_100_PERCENT_CLOSURE_ACTION_PLAN.md'
    ]
    
    return filename in keep_files


def archive_root_reports():
    """Archive markdown reports from root"""
    print_section("ARCHIVING ROOT REPORTS")
    
    # Create archive structure
    archive_base = REPO_ROOT / "reports/archive"
    categories = [
        'milestone-reports',
        'achievement-reports',
        'analysis-reports',
        'execution-reports',
        'critical-reports',
        'service-reports',
        'certificate-reports',
        'legacy-reports'
    ]
    
    for category in categories:
        category_path = archive_base / category
        category_path.mkdir(parents=True, exist_ok=True)
    
    print(f"✅ Created archive structure")
    
    # Find all markdown files at root
    md_files = list(REPO_ROOT.glob('*.md'))
    md_files = [f for f in md_files if f.is_file()]
    
    print(f"\n📊 Found {len(md_files)} markdown files at root")
    
    # Classify and move
    moved = {cat: [] for cat in categories}
    kept = []
    
    for md_file in md_files:
        filename = md_file.name
        
        # Skip if should keep at root
        if should_keep_at_root(filename):
            kept.append(filename)
            continue
        
        # Classify
        category = classify_report(filename)
        target_dir = archive_base / category
        target_file = target_dir / filename
        
        # Move
        try:
            shutil.move(str(md_file), str(target_file))
            moved[category].append(filename)
        except Exception as e:
            print(f"⚠️  Error moving {filename}: {e}")
    
    # Report
    print_section("ARCHIVING RESULTS")
    
    total_moved = sum(len(files) for files in moved.values())
    
    print(f"\n📊 Archiving Summary:")
    print(f"   Files Moved: {total_moved}")
    print(f"   Files Kept at Root: {len(kept)}")
    
    print(f"\n📋 By Category:")
    for category, files in moved.items():
        if files:
            print(f"   {category}: {len(files)}")
    
    # Create index files
    print(f"\n📝 Creating index files...")
    
    for category, files in moved.items():
        if files:
            index_file = archive_base / category / "INDEX.md"
            with open(index_file, 'w', encoding='utf-8') as f:
                f.write(f"# {category.replace('-', ' ').title()}\n\n")
                f.write(f"**Archived:** {datetime.now().strftime('%Y-%m-%d')}\n\n")
                f.write(f"**Total Files:** {len(files)}\n\n")
                f.write(f"## Files\n\n")
                for file in sorted(files):
                    f.write(f"- {file}\n")
    
    print(f"✅ Created {sum(1 for files in moved.values() if files)} index files")
    
    # Create main archive index
    main_index = archive_base / "README.md"
    with open(main_index, 'w', encoding='utf-8') as f:
        f.write(f"# Reports Archive\n\n")
        f.write(f"**Last Updated:** {datetime.now().strftime('%Y-%m-%d')}\n\n")
        f.write(f"**Total Archived:** {total_moved} reports\n\n")
        f.write(f"## Categories\n\n")
        for category, files in moved.items():
            if files:
                f.write(f"- **{category}**: {len(files)} files\n")
    
    print(f"✅ Created main archive index")
    
    return {
        'total_moved': total_moved,
        'kept_at_root': len(kept),
        'by_category': {cat: len(files) for cat, files in moved.items() if files}
    }


def main():
    """Main execution"""
    print("="*80)
    print("STAGE B.1 - ARCHIVE ROOT REPORTS")
    print("="*80)
    print("🎯 Goal: Clean root directory of 100+ reports")
    print(f"Timestamp: {datetime.now().isoformat()}")
    print("="*80)
    
    results = archive_root_reports()
    
    # Summary
    print_section("STAGE B.1 SUMMARY")
    
    print(f"\n🎊 SUCCESS!")
    print(f"   Reports Archived: {results['total_moved']}")
    print(f"   Files at Root: {results['kept_at_root']} (clean!)")
    
    print(f"\n✅ Root is now clean and professional!")
    print(f"✅ All reports organized in reports/archive/")
    
    print("="*80)


if __name__ == "__main__":
    main()

