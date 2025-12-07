#!/usr/bin/env python3
"""
Comprehensive Repository Audit - 100% Deep Analysis
====================================================
Goal: Deep scan of entire repository to find:
1. Duplicate files (same content)
2. Redundant files (no longer needed)
3. Temporary files (safe to delete)
4. Old backup files (can archive)
5. Large files (should be optimized)

Safety: READ-ONLY analysis, no modifications
"""

import os
import hashlib
from pathlib import Path
from datetime import datetime
import json
from collections import defaultdict

REPO_ROOT = Path(__file__).resolve().parents[2]

# Directories to scan
SCAN_DIRS = [
    'reports',
    'artifacts', 
    'backups',
    'scripts',
    'registry',
    'dashboards',
    'docs',
    'config',
    'tools',
    'runtime',
    'traces',
    'oas'
]

# File patterns to check for duplicates/redundancy
CHECK_PATTERNS = [
    '*.md',
    '*.json',
    '*.csv',
    '*.yaml',
    '*.yml',
    '*.py',
    '*.txt',
    '*.backup*',
    '*_backup_*',
    'temp_*',
    '*_old*',
    '*_copy*'
]

# Excluded directories (live code - don't scan)
EXCLUDE_DIRS = [
    'node_modules',
    '.git',
    '.next',
    'dist',
    'build',
    '.venv',
    'venv',
    '__pycache__',
    '.cache'
]


def print_section(title):
    print("\n" + "="*80)
    print(title)
    print("="*80)


def should_exclude(path):
    """Check if path should be excluded"""
    parts = path.parts
    return any(excl in parts for excl in EXCLUDE_DIRS)


def get_file_hash(filepath):
    """Calculate file hash"""
    try:
        with open(filepath, 'rb') as f:
            return hashlib.md5(f.read()).hexdigest()
    except:
        return None


def scan_directory(dirpath):
    """Scan a directory for all files"""
    files = []
    
    if not dirpath.exists():
        return files
    
    try:
        for root, dirs, filenames in os.walk(dirpath):
            root_path = Path(root)
            
            # Exclude certain directories
            if should_exclude(root_path.relative_to(REPO_ROOT)):
                continue
            
            for filename in filenames:
                filepath = root_path / filename
                rel_path = filepath.relative_to(REPO_ROOT)
                
                try:
                    stat = filepath.stat()
                    
                    files.append({
                        'path': str(rel_path),
                        'name': filename,
                        'size': stat.st_size,
                        'modified': datetime.fromtimestamp(stat.st_mtime).isoformat(),
                        'extension': filepath.suffix.lower(),
                        'directory': str(rel_path.parent)
                    })
                except:
                    pass
    except Exception as e:
        print(f"   ERROR scanning {dirpath}: {e}")
    
    return files


def find_duplicates(files):
    """Find duplicate files by content"""
    print_section("FINDING DUPLICATE FILES")
    
    print("\nCalculating file hashes...")
    
    # Calculate hashes
    file_hashes = {}
    hash_to_files = defaultdict(list)
    
    for i, file in enumerate(files):
        if i % 500 == 0:
            print(f"   Processing: {i}/{len(files)}...")
        
        filepath = REPO_ROOT / file['path']
        file_hash = get_file_hash(filepath)
        
        if file_hash:
            file_hashes[file['path']] = file_hash
            hash_to_files[file_hash].append(file)
    
    # Find duplicates
    duplicates = []
    for file_hash, file_list in hash_to_files.items():
        if len(file_list) > 1:
            # Sort by path length (keep shortest)
            file_list.sort(key=lambda x: len(x['path']))
            duplicates.append({
                'hash': file_hash,
                'count': len(file_list),
                'keep': file_list[0]['path'],
                'delete': [f['path'] for f in file_list[1:]],
                'size_per_file': file_list[0]['size'],
                'total_waste': sum(f['size'] for f in file_list[1:])
            })
    
    # Sort by waste
    duplicates.sort(key=lambda x: x['total_waste'], reverse=True)
    
    print(f"\nFound {len(duplicates)} sets of duplicate files")
    
    total_waste = sum(d['total_waste'] for d in duplicates)
    print(f"Total waste: {total_waste / (1024*1024):.1f} MB")
    
    # Show top duplicates
    print("\nTop 10 Duplicates (by wasted space):")
    for i, dup in enumerate(duplicates[:10], 1):
        print(f"\n   {i}. {dup['count']} copies ({dup['total_waste'] / 1024:.1f} KB waste)")
        print(f"      Keep: {dup['keep']}")
        for path in dup['delete'][:3]:
            print(f"      Delete: {path}")
        if len(dup['delete']) > 3:
            print(f"      ... and {len(dup['delete']) - 3} more")
    
    return duplicates


def find_backup_files(files):
    """Find backup files"""
    print_section("FINDING BACKUP FILES")
    
    backup_patterns = [
        '.backup',
        '_backup_',
        '.bak',
        '_old',
        '_copy',
        '~',
    ]
    
    backups = []
    for file in files:
        name_lower = file['name'].lower()
        path_lower = file['path'].lower()
        
        if any(pattern in name_lower or pattern in path_lower for pattern in backup_patterns):
            backups.append(file)
    
    print(f"\nFound {len(backups)} backup files")
    
    total_size = sum(f['size'] for f in backups)
    print(f"Total size: {total_size / (1024*1024):.1f} MB")
    
    # Show largest backups
    backups.sort(key=lambda x: x['size'], reverse=True)
    print("\nTop 10 Largest Backups:")
    for i, backup in enumerate(backups[:10], 1):
        print(f"   {i}. {backup['path']} ({backup['size'] / 1024:.1f} KB)")
    
    return backups


def find_large_files(files, threshold_mb=1):
    """Find files larger than threshold"""
    print_section(f"FINDING LARGE FILES (>{threshold_mb} MB)")
    
    threshold_bytes = threshold_mb * 1024 * 1024
    large_files = [f for f in files if f['size'] > threshold_bytes]
    
    large_files.sort(key=lambda x: x['size'], reverse=True)
    
    print(f"\nFound {len(large_files)} files > {threshold_mb} MB")
    
    total_size = sum(f['size'] for f in large_files)
    print(f"Total size: {total_size / (1024*1024):.1f} MB")
    
    print("\nTop 20 Largest Files:")
    for i, file in enumerate(large_files[:20], 1):
        print(f"   {i}. {file['path']}")
        print(f"      Size: {file['size'] / (1024*1024):.2f} MB")
        print(f"      Modified: {file['modified'][:10]}")
    
    return large_files


def find_temp_files(files):
    """Find temporary files"""
    print_section("FINDING TEMPORARY FILES")
    
    temp_patterns = [
        'temp_',
        '_temp',
        '.tmp',
        'scratch_',
        'test_output',
        'debug_',
    ]
    
    temp_files = []
    for file in files:
        name_lower = file['name'].lower()
        
        if any(pattern in name_lower for pattern in temp_patterns):
            temp_files.append(file)
    
    print(f"\nFound {len(temp_files)} temporary files")
    
    total_size = sum(f['size'] for f in temp_files)
    print(f"Total size: {total_size / 1024:.1f} KB")
    
    if temp_files:
        print("\nTemp Files:")
        for temp in temp_files[:20]:
            print(f"   - {temp['path']} ({temp['size'] / 1024:.1f} KB)")
    
    return temp_files


def find_old_reports(files):
    """Find old report files in wrong locations"""
    print_section("FINDING MISPLACED REPORTS")
    
    # Reports should be in reports/ or reports/archive/
    misplaced_reports = []
    
    for file in files:
        # Check if it's a report-like file
        is_report = (
            '_REPORT' in file['name'].upper() or
            '_ANALYSIS' in file['name'].upper() or
            '_SUMMARY' in file['name'].upper() or
            'COMPLETE' in file['name'].upper() or
            (file['name'].startswith('🎊') or file['name'].startswith('🏆'))
        )
        
        # Check if it's NOT in reports/ directory
        in_reports = file['directory'].startswith('reports')
        
        if is_report and not in_reports:
            misplaced_reports.append(file)
    
    print(f"\nFound {len(misplaced_reports)} misplaced reports")
    
    if misplaced_reports:
        print("\nMisplaced Reports:")
        for report in misplaced_reports[:20]:
            print(f"   - {report['path']}")
    
    return misplaced_reports


def analyze_by_extension(files):
    """Analyze files by extension"""
    print_section("ANALYSIS BY FILE TYPE")
    
    by_ext = defaultdict(lambda: {'count': 0, 'size': 0, 'files': []})
    
    for file in files:
        ext = file['extension'] or 'no_extension'
        by_ext[ext]['count'] += 1
        by_ext[ext]['size'] += file['size']
        by_ext[ext]['files'].append(file['path'])
    
    # Sort by size
    ext_list = [
        {
            'extension': ext,
            'count': data['count'],
            'size_mb': data['size'] / (1024*1024),
            'avg_size_kb': data['size'] / data['count'] / 1024
        }
        for ext, data in by_ext.items()
    ]
    ext_list.sort(key=lambda x: x['size_mb'], reverse=True)
    
    print(f"\nFile Types Summary:")
    print(f"{'Extension':<15} {'Count':<8} {'Total Size':<15} {'Avg Size':<15}")
    print("-" * 60)
    
    for ext_info in ext_list[:20]:
        print(f"{ext_info['extension']:<15} {ext_info['count']:<8} {ext_info['size_mb']:>10.2f} MB   {ext_info['avg_size_kb']:>10.1f} KB")
    
    return by_ext


def main():
    """Main execution"""
    print("="*80)
    print("COMPREHENSIVE REPOSITORY AUDIT - 100% DEEP ANALYSIS")
    print("="*80)
    print("Goal: Find duplicates, redundant, temp files")
    print("Safety: READ-ONLY (no modifications)")
    print(f"Timestamp: {datetime.now().isoformat()}")
    print("="*80)
    
    all_files = []
    
    # Scan all directories
    print_section("SCANNING REPOSITORY")
    
    for dirname in SCAN_DIRS:
        dirpath = REPO_ROOT / dirname
        print(f"\nScanning: {dirname}/")
        
        files = scan_directory(dirpath)
        all_files.extend(files)
        print(f"   Found: {len(files)} files")
    
    print(f"\nTotal files scanned: {len(all_files)}")
    total_size = sum(f['size'] for f in all_files)
    print(f"Total size: {total_size / (1024*1024):.1f} MB")
    
    # Run analyses
    duplicates = find_duplicates(all_files)
    backups = find_backup_files(all_files)
    large_files = find_large_files(all_files, threshold_mb=0.5)
    temp_files = find_temp_files(all_files)
    misplaced_reports = find_old_reports(all_files)
    by_extension = analyze_by_extension(all_files)
    
    # Generate report
    print_section("GENERATING COMPREHENSIVE REPORT")
    
    report = {
        'timestamp': datetime.now().isoformat(),
        'total_files': len(all_files),
        'total_size_mb': total_size / (1024*1024),
        'duplicates': {
            'count': len(duplicates),
            'total_waste_mb': sum(d['total_waste'] for d in duplicates) / (1024*1024),
            'details': duplicates
        },
        'backups': {
            'count': len(backups),
            'total_size_mb': sum(f['size'] for f in backups) / (1024*1024),
            'details': [f['path'] for f in backups]
        },
        'large_files': {
            'count': len(large_files),
            'total_size_mb': sum(f['size'] for f in large_files) / (1024*1024),
            'details': [{'path': f['path'], 'size_mb': f['size']/(1024*1024)} for f in large_files]
        },
        'temp_files': {
            'count': len(temp_files),
            'total_size_mb': sum(f['size'] for f in temp_files) / (1024*1024),
            'details': [f['path'] for f in temp_files]
        },
        'misplaced_reports': {
            'count': len(misplaced_reports),
            'details': [f['path'] for f in misplaced_reports]
        }
    }
    
    # Save report
    output_file = REPO_ROOT / "reports/comprehensive_repo_audit.json"
    with open(output_file, 'w', encoding='utf-8') as f:
        json.dump(report, f, indent=2, ensure_ascii=False)
    
    print(f"\nOK: Saved comprehensive report")
    print(f"   File: {output_file.relative_to(REPO_ROOT)}")
    
    # Summary
    print_section("AUDIT SUMMARY")
    
    print(f"\nScanned:")
    print(f"   Directories: {len(SCAN_DIRS)}")
    print(f"   Files: {len(all_files):,}")
    print(f"   Size: {total_size / (1024*1024):.1f} MB")
    
    print(f"\nFindings:")
    print(f"   Duplicate sets: {len(duplicates)}")
    print(f"   Duplicate waste: {sum(d['total_waste'] for d in duplicates) / (1024*1024):.1f} MB")
    print(f"   Backup files: {len(backups)} ({sum(f['size'] for f in backups) / (1024*1024):.1f} MB)")
    print(f"   Large files (>0.5 MB): {len(large_files)} ({sum(f['size'] for f in large_files) / (1024*1024):.1f} MB)")
    print(f"   Temp files: {len(temp_files)} ({sum(f['size'] for f in temp_files) / 1024:.1f} KB)")
    print(f"   Misplaced reports: {len(misplaced_reports)}")
    
    print(f"\nPotential Cleanup:")
    potential_cleanup = (
        sum(d['total_waste'] for d in duplicates) +
        sum(f['size'] for f in backups) +
        sum(f['size'] for f in temp_files)
    )
    print(f"   Total: {potential_cleanup / (1024*1024):.1f} MB can be cleaned")
    
    print(f"\nNext Steps:")
    print(f"   1. Review: reports/comprehensive_repo_audit.json")
    print(f"   2. Verify: Each deletion candidate")
    print(f"   3. Execute: Safe deletion script (if approved)")
    
    print("="*80)
    
    return report


if __name__ == "__main__":
    report = main()

