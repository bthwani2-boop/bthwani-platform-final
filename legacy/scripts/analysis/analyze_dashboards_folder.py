#!/usr/bin/env python3
"""
Analyze dashboards/ Folder - Urgent Cleanup Needed
===================================================
Goal: Analyze dashboards/ folder structure and classify files

Safety: READ-ONLY analysis first
"""

import os
from pathlib import Path
from datetime import datetime
import json

REPO_ROOT = Path(__file__).resolve().parents[2]


def print_section(title):
    print("\n" + "="*80)
    print(title)
    print("="*80)


def analyze_dashboards_folder():
    """Analyze dashboards/ folder"""
    print_section("ANALYZING DASHBOARDS/ FOLDER")
    
    dash_path = REPO_ROOT / "dashboards"
    
    if not dash_path.exists():
        print("   dashboards/ not found")
        return None
    
    # Categorize files
    categories = {
        'config': [],           # Configuration files (keep)
        'hub_data': [],        # HUB_* data files (evaluate)
        'scripts': [],         # Python scripts (move)
        'large_json': [],      # Large JSON files (move/archive)
        'yaml': [],            # YAML files (evaluate)
        'csv': [],             # CSV files (evaluate)
        'reports': [],         # Report files (move)
        'subdirs': []          # Subdirectories
    }
    
    file_sizes = {}
    
    for item in dash_path.iterdir():
        rel_path = item.relative_to(dash_path)
        
        if item.is_dir():
            categories['subdirs'].append(str(rel_path))
            continue
        
        # Get size
        size = item.stat().st_size
        file_sizes[str(rel_path)] = size
        
        filename = item.name.lower()
        
        # Categorize
        if filename in ['readme.md', 'dashboards_ia_map.json', 'operations_summary.md']:
            categories['config'].append(str(rel_path))
        elif filename.startswith('hub_'):
            categories['hub_data'].append(str(rel_path))
        elif filename.endswith('.py'):
            categories['scripts'].append(str(rel_path))
        elif filename.startswith('all_') and filename.endswith('.json'):
            categories['large_json'].append(str(rel_path))
        elif filename.endswith('.yaml'):
            categories['yaml'].append(str(rel_path))
        elif filename.endswith('.csv'):
            categories['csv'].append(str(rel_path))
        elif filename.endswith('.md') and filename not in ['readme.md', 'operations_summary.md']:
            categories['reports'].append(str(rel_path))
        elif filename.endswith('.json') and not filename.startswith('all_'):
            categories['reports'].append(str(rel_path))
    
    # Print analysis
    print(f"\nTotal items: {len(list(dash_path.iterdir()))}")
    
    for category, files in categories.items():
        if files:
            total_size = sum(file_sizes.get(f, 0) for f in files)
            size_mb = total_size / (1024 * 1024)
            print(f"\n{category.upper()}: {len(files)} files ({size_mb:.1f} MB)")
            for f in files[:5]:
                print(f"   - {f}")
            if len(files) > 5:
                print(f"   ... and {len(files) - 5} more")
    
    return categories, file_sizes


def generate_cleanup_plan(categories, file_sizes):
    """Generate cleanup plan"""
    print_section("CLEANUP PLAN")
    
    plan = []
    
    # Config files - KEEP
    print("\n1. CONFIGURATION FILES (KEEP)")
    print("   Action: Keep in dashboards/")
    print("   Files:")
    for f in categories['config']:
        print(f"      - {f}")
    
    plan.append({
        'category': 'config',
        'action': 'KEEP',
        'destination': 'dashboards/',
        'files': categories['config'],
        'reason': 'Essential dashboard configuration'
    })
    
    # Hub data files - EVALUATE
    print("\n2. HUB DATA FILES (EVALUATE)")
    hub_size = sum(file_sizes.get(f, 0) for f in categories['hub_data']) / (1024 * 1024)
    print(f"   Files: {len(categories['hub_data'])} ({hub_size:.1f} MB)")
    print("   Issue: These look like duplicates of Master tables!")
    print("   Action: MOVE to artifacts/derived/dashboards/")
    print("   Reason: Can be regenerated from Master tables")
    
    plan.append({
        'category': 'hub_data',
        'action': 'MOVE',
        'destination': 'artifacts/derived/dashboards/',
        'files': categories['hub_data'],
        'reason': 'Derived from Master tables'
    })
    
    # Scripts - MOVE
    print("\n3. PYTHON SCRIPTS (MOVE)")
    print(f"   Files: {len(categories['scripts'])}")
    print("   Action: MOVE to scripts/analysis/dashboards/")
    print("   Reason: Analysis scripts belong in scripts/")
    
    plan.append({
        'category': 'scripts',
        'action': 'MOVE',
        'destination': 'scripts/analysis/dashboards/',
        'files': categories['scripts'],
        'reason': 'Analysis scripts'
    })
    
    # Large JSON files - ARCHIVE
    print("\n4. LARGE JSON FILES (ARCHIVE)")
    large_size = sum(file_sizes.get(f, 0) for f in categories['large_json']) / (1024 * 1024)
    print(f"   Files: {len(categories['large_json'])} ({large_size:.1f} MB)")
    print("   Issue: Very large temporary data files!")
    print("   Action: MOVE to reports/archive/dashboards/")
    print("   Reason: Temporary analysis data")
    
    plan.append({
        'category': 'large_json',
        'action': 'MOVE',
        'destination': 'reports/archive/dashboards/',
        'files': categories['large_json'],
        'reason': 'Temporary analysis data'
    })
    
    # YAML files - EVALUATE
    print("\n5. YAML FILES (EVALUATE)")
    yaml_size = sum(file_sizes.get(f, 0) for f in categories['yaml']) / (1024 * 1024)
    print(f"   Files: {len(categories['yaml'])} ({yaml_size:.1f} MB)")
    print("   Action: MOVE to artifacts/derived/dashboards/")
    print("   Reason: Derived OpenAPI files")
    
    plan.append({
        'category': 'yaml',
        'action': 'MOVE',
        'destination': 'artifacts/derived/dashboards/',
        'files': categories['yaml'],
        'reason': 'Derived OpenAPI files'
    })
    
    # CSV files - MOVE
    print("\n6. CSV FILES (MOVE)")
    csv_size = sum(file_sizes.get(f, 0) for f in categories['csv']) / (1024 * 1024)
    print(f"   Files: {len(categories['csv'])} ({csv_size:.1f} MB)")
    print("   Action: MOVE to artifacts/derived/dashboards/")
    print("   Reason: Derived catalog files")
    
    plan.append({
        'category': 'csv',
        'action': 'MOVE',
        'destination': 'artifacts/derived/dashboards/',
        'files': categories['csv'],
        'reason': 'Derived catalog files'
    })
    
    # Reports - MOVE
    print("\n7. REPORT FILES (MOVE)")
    print(f"   Files: {len(categories['reports'])}")
    print("   Action: MOVE to reports/dashboards/")
    print("   Reason: Analysis reports")
    
    plan.append({
        'category': 'reports',
        'action': 'MOVE',
        'destination': 'reports/dashboards/',
        'files': categories['reports'],
        'reason': 'Analysis reports'
    })
    
    # Subdirectories - EVALUATE
    print("\n8. SUBDIRECTORIES (EVALUATE)")
    print(f"   Dirs: {len(categories['subdirs'])}")
    for d in categories['subdirs']:
        print(f"      - {d}")
    print("   Action: Evaluate each separately")
    
    return plan


def calculate_impact(categories, file_sizes):
    """Calculate cleanup impact"""
    print_section("CLEANUP IMPACT")
    
    # Files to move
    to_move = (
        len(categories['hub_data']) +
        len(categories['scripts']) +
        len(categories['large_json']) +
        len(categories['yaml']) +
        len(categories['csv']) +
        len(categories['reports'])
    )
    
    # Size to move
    move_size = sum(
        file_sizes.get(f, 0) 
        for category in ['hub_data', 'scripts', 'large_json', 'yaml', 'csv', 'reports']
        for f in categories[category]
    ) / (1024 * 1024)
    
    # Files to keep
    to_keep = len(categories['config'])
    keep_size = sum(file_sizes.get(f, 0) for f in categories['config']) / (1024 * 1024)
    
    print(f"\nBefore Cleanup:")
    print(f"   Files in dashboards/: {to_move + to_keep}")
    print(f"   Size: {move_size + keep_size:.1f} MB")
    
    print(f"\nAfter Cleanup:")
    print(f"   Files in dashboards/: {to_keep} (essential config)")
    print(f"   Size: {keep_size:.1f} MB")
    print(f"   Reduction: {to_move} files, {move_size:.1f} MB")
    
    print(f"\nReduction: {(to_move/(to_move+to_keep)*100):.1f}%")
    
    return {
        'before': {'files': to_move + to_keep, 'size_mb': move_size + keep_size},
        'after': {'files': to_keep, 'size_mb': keep_size},
        'reduction': {'files': to_move, 'size_mb': move_size}
    }


def main():
    """Main execution"""
    print("="*80)
    print("DASHBOARDS/ FOLDER ANALYSIS")
    print("="*80)
    print("Goal: Analyze and plan cleanup")
    print("Safety: READ-ONLY (no modifications)")
    print(f"Timestamp: {datetime.now().isoformat()}")
    print("="*80)
    
    # Analyze
    result = analyze_dashboards_folder()
    
    if not result:
        print("\nERROR: dashboards/ not found")
        return False
    
    categories, file_sizes = result
    
    # Generate plan
    plan = generate_cleanup_plan(categories, file_sizes)
    
    # Calculate impact
    impact = calculate_impact(categories, file_sizes)
    
    # Save analysis
    output_file = REPO_ROOT / "reports/dashboards_folder_analysis.json"
    with open(output_file, 'w', encoding='utf-8') as f:
        json.dump({
            'timestamp': datetime.now().isoformat(),
            'categories': categories,
            'plan': plan,
            'impact': impact
        }, f, indent=2, ensure_ascii=False)
    
    print(f"\nOK: Saved analysis to {output_file.name}")
    
    # Summary
    print_section("SUMMARY")
    
    print("\nFINDINGS:")
    print("   dashboards/ folder is CLUTTERED!")
    print(f"   - {impact['reduction']['files']} files need to be moved")
    print(f"   - {impact['reduction']['size_mb']:.1f} MB to relocate")
    print(f"   - Only {impact['after']['files']} essential config files should stay")
    
    print("\nRECOMMENDATION:")
    print("   URGENT CLEANUP NEEDED!")
    print("   - Was NOT in original cleanup plan (missed!)")
    print("   - Contains temporary/derived files")
    print("   - Should only contain essential config")
    
    print("\nNEXT STEPS:")
    print("   1. Review: reports/dashboards_folder_analysis.json")
    print("   2. Execute: Run cleanup script (if approved)")
    print("   3. Result: Clean dashboards/ folder")
    
    print("="*80)
    
    return True


if __name__ == "__main__":
    success = main()

