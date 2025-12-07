#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
COMPREHENSIVE FINAL SCAN v5.0
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Date: 4 December 2025
Purpose: 100% accurate digital audit - identify all gaps
Output: JSON report with precise metrics

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
"""

import os
import json
import hashlib
from pathlib import Path
from datetime import datetime
from collections import defaultdict

# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# CONFIGURATION
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

REPO_ROOT = Path.cwd()
EXCLUDE_DIRS = {
    'node_modules', '.git', '.nx', 'dist', '.venv', 
    '.cache', '.turbo', 'coverage', '.expo'
}

# SSoT Critical Files
CRITICAL_SSOT_FILES = [
    "oas/Master_OpenAPI.yaml",
    "registry/SSOT_INDEX.json",
    "traces/TRACE_TABLE.csv",
    "traces/TRACE_EXCEPTIONS.yaml",
    "runtime/RUNTIME_VARS_CATALOG.csv",
    "config/STRUCT_REPO_TREE_TARGET.json"
]

# Expected Master Files in registry/master/
EXPECTED_MASTER_FILES = [
    "registry/master/Master_ALL_OPERATIONS.json",
    "registry/master/Master_ALL_SCREENS.json",
    "registry/master/Master_ALL_TRACES.json",
    "registry/master/Master_ALL_VARS.json",
    "registry/master/Master_DASHBOARDS.json",
    "registry/master/Master_IA_MAP.json",
    "registry/master/Master_SERVICES.json",
    "registry/master/Master_OPERATIONS_CATALOG.csv",
    "registry/master/Master_SCREENS_CATALOG.csv"
]

# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# SCAN FUNCTIONS
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

def scan_full_repository():
    """Scan entire repository structure"""
    print("═══════════════════════════════════════════════════")
    print("STEP 1: SCANNING FULL REPOSITORY")
    print("═══════════════════════════════════════════════════\n")
    
    stats = {
        'total_files': 0,
        'total_dirs': 0,
        'total_size': 0,
        'by_extension': defaultdict(int),
        'by_directory': defaultdict(lambda: {'files': 0, 'size': 0}),
        'empty_files': [],
        'large_files': []
    }
    
    for root, dirs, files in os.walk(REPO_ROOT):
        # Skip excluded directories
        dirs[:] = [d for d in dirs if d not in EXCLUDE_DIRS]
        
        rel_root = os.path.relpath(root, REPO_ROOT)
        if rel_root == '.':
            rel_root = 'root'
        
        stats['total_dirs'] += len(dirs)
        
        for file in files:
            file_path = os.path.join(root, file)
            rel_path = os.path.relpath(file_path, REPO_ROOT)
            
            try:
                size = os.path.getsize(file_path)
                stats['total_files'] += 1
                stats['total_size'] += size
                
                # By extension
                ext = os.path.splitext(file)[1] or 'no_extension'
                stats['by_extension'][ext] += 1
                
                # By directory
                first_dir = rel_path.split(os.sep)[0] if os.sep in rel_path else 'root'
                stats['by_directory'][first_dir]['files'] += 1
                stats['by_directory'][first_dir]['size'] += size
                
                # Empty files
                if size == 0:
                    stats['empty_files'].append(rel_path)
                
                # Large files (>10 MB)
                if size > 10 * 1024 * 1024:
                    stats['large_files'].append({
                        'path': rel_path,
                        'size_mb': round(size / (1024 * 1024), 2)
                    })
            except Exception as e:
                print(f"  [ERROR] {rel_path}: {e}")
    
    return stats

def verify_critical_files():
    """Verify all critical SSoT files"""
    print("\n═══════════════════════════════════════════════════")
    print("STEP 2: VERIFYING CRITICAL SSoT FILES")
    print("═══════════════════════════════════════════════════\n")
    
    results = {}
    all_ok = True
    
    for file_path in CRITICAL_SSOT_FILES:
        full_path = REPO_ROOT / file_path
        if full_path.exists():
            size = os.path.getsize(full_path)
            results[file_path] = {
                'status': 'OK',
                'size_kb': round(size / 1024, 2),
                'exists': True
            }
            print(f"  [OK] {file_path} ({results[file_path]['size_kb']} KB)")
        else:
            results[file_path] = {
                'status': 'MISSING',
                'size_kb': 0,
                'exists': False
            }
            print(f"  [MISSING] {file_path}")
            all_ok = False
    
    return results, all_ok

def verify_master_files():
    """Verify registry/master/ files"""
    print("\n═══════════════════════════════════════════════════")
    print("STEP 3: VERIFYING MASTER REGISTRY FILES")
    print("═══════════════════════════════════════════════════\n")
    
    results = {}
    missing = []
    
    for file_path in EXPECTED_MASTER_FILES:
        full_path = REPO_ROOT / file_path
        if full_path.exists():
            size = os.path.getsize(full_path)
            results[file_path] = {
                'status': 'OK',
                'size_kb': round(size / 1024, 2),
                'exists': True
            }
            print(f"  [OK] {file_path} ({results[file_path]['size_kb']} KB)")
        else:
            results[file_path] = {
                'status': 'MISSING',
                'size_kb': 0,
                'exists': False
            }
            missing.append(file_path)
            print(f"  [MISSING] {file_path}")
    
    return results, missing

def analyze_structure_compliance():
    """Analyze compliance with canonical structure"""
    print("\n═══════════════════════════════════════════════════")
    print("STEP 4: ANALYZING STRUCTURE COMPLIANCE")
    print("═══════════════════════════════════════════════════\n")
    
    # Load canonical structure
    canonical_path = REPO_ROOT / "config/STRUCT_REPO_TREE_TARGET.json"
    if not canonical_path.exists():
        print("  [ERROR] Canonical structure file not found!")
        return {}
    
    with open(canonical_path, 'r', encoding='utf-8-sig') as f:
        canonical = json.load(f)
    
    # Check each expected directory
    compliance = {}
    expected_dirs = canonical.get('folders', {})
    
    for dir_name, dir_config in expected_dirs.items():
        dir_path = REPO_ROOT / dir_name
        exists = dir_path.exists() and dir_path.is_dir()
        
        compliance[dir_name] = {
            'exists': exists,
            'purpose': dir_config.get('purpose', ''),
            'status': 'OK' if exists else 'MISSING'
        }
        
        status = "OK" if exists else "MISSING"
        print(f"  [{status}] {dir_name}")
    
    return compliance

def find_duplicate_files():
    """Find potential duplicate files by name"""
    print("\n═══════════════════════════════════════════════════")
    print("STEP 5: DETECTING DUPLICATE FILE NAMES")
    print("═══════════════════════════════════════════════════\n")
    
    files_by_name = defaultdict(list)
    
    for root, dirs, files in os.walk(REPO_ROOT):
        dirs[:] = [d for d in dirs if d not in EXCLUDE_DIRS]
        
        for file in files:
            file_path = os.path.join(root, file)
            rel_path = os.path.relpath(file_path, REPO_ROOT)
            files_by_name[file].append(rel_path)
    
    duplicates = {
        name: paths 
        for name, paths in files_by_name.items() 
        if len(paths) > 1
    }
    
    print(f"  Found {len(duplicates)} duplicate file names")
    
    # Show top 10 most duplicated
    sorted_dups = sorted(duplicates.items(), key=lambda x: len(x[1]), reverse=True)
    for name, paths in sorted_dups[:10]:
        print(f"    {name}: {len(paths)} copies")
    
    return duplicates

def analyze_gaps():
    """Analyze specific gaps in the repository"""
    print("\n═══════════════════════════════════════════════════")
    print("STEP 6: ANALYZING SPECIFIC GAPS")
    print("═══════════════════════════════════════════════════\n")
    
    gaps = {
        'missing_readmes': [],
        'incomplete_services': [],
        'missing_tests': [],
        'outdated_reports': []
    }
    
    # Check README files in main directories
    main_dirs = ['apps', 'services', 'libs', 'web', 'dashboards', 
                 'docs', 'scripts', 'guards', 'infra']
    
    for dir_name in main_dirs:
        dir_path = REPO_ROOT / dir_name
        if dir_path.exists():
            readme = dir_path / 'README.md'
            if not readme.exists():
                gaps['missing_readmes'].append(dir_name)
                print(f"  [GAP] Missing README: {dir_name}")
    
    # Check services completeness
    services_dir = REPO_ROOT / 'services'
    if services_dir.exists():
        expected_structure = ['src', 'package.json', 'project.json', 'tsconfig.json']
        for service_dir in services_dir.iterdir():
            if service_dir.is_dir() and service_dir.name.startswith('srv-'):
                missing = []
                for item in expected_structure:
                    if not (service_dir / item).exists():
                        missing.append(item)
                if missing:
                    gaps['incomplete_services'].append({
                        'service': service_dir.name,
                        'missing': missing
                    })
                    print(f"  [GAP] Incomplete service: {service_dir.name} (missing: {', '.join(missing)})")
    
    # Check for old reports (with timestamps in name)
    reports_dir = REPO_ROOT / 'reports'
    if reports_dir.exists():
        for file in reports_dir.iterdir():
            if file.is_file() and any(month in file.name for month in ['2025']):
                gaps['outdated_reports'].append(file.name)
    
    if gaps['outdated_reports']:
        print(f"  [GAP] Found {len(gaps['outdated_reports'])} outdated reports in reports/")
    
    return gaps

def generate_final_metrics():
    """Generate final comprehensive metrics"""
    print("\n═══════════════════════════════════════════════════")
    print("STEP 7: GENERATING FINAL METRICS")
    print("═══════════════════════════════════════════════════\n")
    
    metrics = {}
    
    # Count key directories
    key_dirs = ['apps', 'services', 'libs', 'web', 'dashboards', 'docs', 
                'oas', 'traces', 'registry', 'guards', 'legacy']
    
    for dir_name in key_dirs:
        dir_path = REPO_ROOT / dir_name
        if dir_path.exists():
            file_count = sum(1 for _ in dir_path.rglob('*') if _.is_file())
            dir_size = sum(
                _.stat().st_size 
                for _ in dir_path.rglob('*') 
                if _.is_file()
            )
            metrics[dir_name] = {
                'files': file_count,
                'size_mb': round(dir_size / (1024 * 1024), 2)
            }
            print(f"  {dir_name}: {file_count} files, {metrics[dir_name]['size_mb']} MB")
    
    return metrics

def main():
    print("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
    print("  COMPREHENSIVE FINAL SCAN v5.0")
    print("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n")
    
    # Run all scans
    repo_stats = scan_full_repository()
    ssot_results, ssot_ok = verify_critical_files()
    master_results, master_missing = verify_master_files()
    structure_compliance = analyze_structure_compliance()
    duplicates = find_duplicate_files()
    gaps = analyze_gaps()
    final_metrics = generate_final_metrics()
    
    # Compile final report
    report = {
        'scan_timestamp': datetime.now().isoformat(),
        'repository_statistics': {
            'total_files': repo_stats['total_files'],
            'total_directories': repo_stats['total_dirs'],
            'total_size_mb': round(repo_stats['total_size'] / (1024 * 1024), 2),
            'by_extension': dict(sorted(
                repo_stats['by_extension'].items(), 
                key=lambda x: x[1], 
                reverse=True
            )[:20]),
            'by_directory': {
                k: {
                    'files': v['files'],
                    'size_mb': round(v['size'] / (1024 * 1024), 2)
                }
                for k, v in sorted(
                    repo_stats['by_directory'].items(),
                    key=lambda x: x[1]['size'],
                    reverse=True
                )[:20]
            }
        },
        'ssot_verification': {
            'all_files_ok': ssot_ok,
            'files': ssot_results
        },
        'master_registry_verification': {
            'total_expected': len(EXPECTED_MASTER_FILES),
            'missing_count': len(master_missing),
            'missing_files': master_missing,
            'files': master_results
        },
        'structure_compliance': structure_compliance,
        'duplicates_summary': {
            'total_duplicate_names': len(duplicates),
            'top_10_duplicates': [
                {'name': name, 'count': len(paths)} 
                for name, paths in sorted(
                    duplicates.items(), 
                    key=lambda x: len(x[1]), 
                    reverse=True
                )[:10]
            ]
        },
        'gaps_analysis': gaps,
        'directory_metrics': final_metrics,
        'cleanup_opportunities': {
            'empty_files': len(repo_stats['empty_files']),
            'empty_files_list': repo_stats['empty_files'][:50],  # First 50 only
            'large_files': repo_stats['large_files']
        }
    }
    
    # Save report
    output_path = REPO_ROOT / "reports/comprehensive_final_scan.json"
    with open(output_path, 'w', encoding='utf-8') as f:
        json.dump(report, f, ensure_ascii=False, indent=2)
    
    # Print summary
    print("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
    print("FINAL SUMMARY")
    print("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n")
    
    print(f"Total Files: {report['repository_statistics']['total_files']:,}")
    print(f"Total Directories: {report['repository_statistics']['total_directories']:,}")
    print(f"Total Size: {report['repository_statistics']['total_size_mb']:,.2f} MB")
    print(f"\nSSoT Files: {'ALL OK ✓' if ssot_ok else 'ISSUES FOUND ✗'}")
    print(f"Master Files Missing: {len(master_missing)}")
    print(f"Empty Files: {len(repo_stats['empty_files'])}")
    print(f"Duplicate Names: {len(duplicates)}")
    
    print(f"\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
    print(f"Report saved: {output_path}")
    print(f"━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n")
    
    return report

if __name__ == "__main__":
    try:
        report = main()
    except Exception as e:
        print(f"\n[ERROR] {e}")
        import traceback
        traceback.print_exc()

