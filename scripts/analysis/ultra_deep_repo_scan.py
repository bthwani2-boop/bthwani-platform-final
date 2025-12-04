#!/usr/bin/env python3
"""
Ultra Deep Repository Scan - Final Comprehensive Analysis
==========================================================
Goal: Exhaustive scan of ALL remaining folders with focus on:
- docs/ (many report files)
- traces/ (old TRACE_TABLE backups)
- parity/ (old WAVE reports)
- ops/ (old inventory)
- web/ (old BUILD reports)
- scripts/ (old phase scripts)
- src/, shared/, test/, tests/ (verify structure)
- ops/, parity/, patches/, snapshots/, governance/, guards/

Classification:
1. ESSENTIAL: Keep in place (configs, active docs, critical)
2. OLD_BACKUP: Old backup files (move to legacy/)
3. OLD_REPORT: Old report/analysis files (move to reports/archive/)
4. OLD_SCRIPT: Old/unused scripts (move to scripts/archive/)
5. DUPLICATE: Duplicate content (keep latest, archive old)
6. UNCLEAR: Needs manual review

Safety: MAXIMUM - read-only, no modifications
"""

import os
from pathlib import Path
from datetime import datetime
import json
from collections import defaultdict

REPO_ROOT = Path(__file__).resolve().parents[2]


def print_section(title):
    print("\n" + "="*80)
    print(title)
    print("="*80)


def scan_folder_deep(folder_name, folder_path):
    """Deep scan of a specific folder"""
    if not folder_path.exists():
        return None
    
    files = []
    total_size = 0
    
    for root, dirs, filenames in os.walk(folder_path):
        root_path = Path(root)
        
        # Skip excluded
        if any(excl in root_path.parts for excl in ['.git', 'node_modules', '.next', 'dist', '__pycache__']):
            continue
        
        for filename in filenames:
            filepath = root_path / filename
            try:
                size = filepath.stat().st_size
                files.append({
                    'path': str(filepath.relative_to(REPO_ROOT)).replace('\\', '/'),
                    'name': filename,
                    'size': size,
                    'extension': filepath.suffix.lower()
                })
                total_size += size
            except:
                pass
    
    return {
        'folder': folder_name,
        'file_count': len(files),
        'total_size_mb': total_size / (1024*1024),
        'files': files
    }


def classify_docs_files(files):
    """Classify files in docs/"""
    classification = {
        'ESSENTIAL': [],
        'OLD_REPORT': [],
        'UNCLEAR': []
    }
    
    for file in files:
        name_upper = file['name'].upper()
        path = file['path']
        
        # Essential documentation
        if any(x in path for x in [
            'docs/architecture/',
            'docs/roadmap/',
            'docs/templates/',
            'docs/STANDARDS/',
            'docs/process_guides/',
            'docs/security/'
        ]):
            classification['ESSENTIAL'].append(file)
        
        # SSoT certificates and summaries
        elif any(x in name_upper for x in [
            'SSOT_100_PERCENT_CLOSURE',
            'SSOT_CLOSURE_SUMMARY'
        ]):
            classification['ESSENTIAL'].append(file)
        
        # Old reports and analyses
        elif any(x in name_upper for x in [
            'WAVE_', 'PHASE_', 'BUILD_REPORT', 'FINAL_REPORT',
            'COMPLETE_REPORT', 'IMPLEMENTATION_COMPLETE',
            'EXECUTION_REPORT', 'BATCH_', 'TBD_', 'TODO_',
            'PARTNER_PORTAL_', 'APP_FIELD_', 'AUDIT_SUMMARY'
        ]):
            classification['OLD_REPORT'].append(file)
        
        else:
            classification['UNCLEAR'].append(file)
    
    return classification


def classify_traces_files(files):
    """Classify files in traces/"""
    classification = {
        'ESSENTIAL': [],
        'OLD_BACKUP': [],
        'OLD_REPORT': []
    }
    
    for file in files:
        name = file['name']
        
        # Current files
        if name in ['TRACE_TABLE.csv', 'TRACE_EXCEPTIONS.yaml']:
            classification['ESSENTIAL'].append(file)
        
        # Old TRACE_TABLE backups
        elif 'TRACE_TABLE_' in name and ('backup' in name.lower() or 'from_' in name or 'final' in name or 'comprehensive' in name):
            classification['OLD_BACKUP'].append(file)
        
        # Old reports
        elif name.endswith('.md') or name.endswith('.txt'):
            classification['OLD_REPORT'].append(file)
        
        else:
            classification['ESSENTIAL'].append(file)
    
    return classification


def classify_parity_files(files):
    """Classify files in parity/"""
    classification = {
        'ESSENTIAL': [],
        'OLD_REPORT': []
    }
    
    for file in files:
        name_upper = file['name'].upper()
        
        # All are old reports from wave system
        if 'WAVE_' in name_upper or 'PARITY_' in name_upper or 'OAS_PARITY' in name_upper:
            classification['OLD_REPORT'].append(file)
        else:
            classification['OLD_REPORT'].append(file)
    
    return classification


def classify_web_files(files):
    """Classify files in web/ (root level only)"""
    classification = {
        'ESSENTIAL': [],
        'OLD_REPORT': []
    }
    
    for file in files:
        # Only root-level files in web/
        if file['path'].count('/') == 1:  # web/filename.md
            name_upper = file['name'].upper()
            
            if name_upper == 'README.MD':
                classification['ESSENTIAL'].append(file)
            elif any(x in name_upper for x in ['BUILD_', 'FINAL_', 'COMPLETE_', 'IMPLEMENTATION_', 'DEVELOPMENT_']):
                classification['OLD_REPORT'].append(file)
            else:
                classification['ESSENTIAL'].append(file)
    
    return classification


def classify_scripts_files(files):
    """Classify files in scripts/ (root level only)"""
    classification = {
        'ESSENTIAL': [],
        'OLD_SCRIPT': []
    }
    
    for file in files:
        # Only root-level scripts
        if file['path'].count('/') == 1:  # scripts/filename.py
            name = file['name']
            
            # Old phase/wave scripts
            if any(x in name for x in ['phase', 'wave_', 'vv01-', 'run-ops-', 'ssot-', 'validate-', 'verify_', 'update_', 'sync-', 'scan-', 'rebuild-', 'resolve_', 'register_', 'review_', 'prepare_', 'recalculate_']):
                classification['OLD_SCRIPT'].append(file)
            
            # Fix scripts (old)
            elif name.startswith('fix_'):
                classification['OLD_SCRIPT'].append(file)
            
            # Task scripts (old)
            elif 'task' in name.lower() or 'remaining_' in name:
                classification['OLD_SCRIPT'].append(file)
            
            # Enrich scripts (old)
            elif 'enrich' in name.lower() or 'analyze_dashboards' in name:
                classification['OLD_SCRIPT'].append(file)
            
            else:
                classification['ESSENTIAL'].append(file)
    
    return classification


def main():
    """Main execution"""
    print("="*80)
    print("ULTRA DEEP REPOSITORY SCAN")
    print("="*80)
    print("Goal: Comprehensive scan of remaining folders")
    print("Safety: READ-ONLY analysis")
    print(f"Timestamp: {datetime.now().isoformat()}")
    print("="*80)
    
    # Folders to scan in detail
    folders_to_scan = [
        ('docs', REPO_ROOT / 'docs'),
        ('traces', REPO_ROOT / 'traces'),
        ('parity', REPO_ROOT / 'parity'),
        ('ops', REPO_ROOT / 'ops'),
        ('web', REPO_ROOT / 'web'),
        ('scripts', REPO_ROOT / 'scripts'),
    ]
    
    all_results = {}
    
    # Scan each folder
    print_section("SCANNING FOLDERS")
    
    for folder_name, folder_path in folders_to_scan:
        print(f"\nScanning {folder_name}/...")
        result = scan_folder_deep(folder_name, folder_path)
        if result:
            all_results[folder_name] = result
            print(f"   Files: {result['file_count']}, Size: {result['total_size_mb']:.1f} MB")
    
    # Classify each folder
    print_section("CLASSIFICATION")
    
    classifications = {}
    
    # docs/
    if 'docs' in all_results:
        print(f"\ndocs/ ({all_results['docs']['file_count']} files):")
        classifications['docs'] = classify_docs_files(all_results['docs']['files'])
        for category, files in classifications['docs'].items():
            if files:
                size = sum(f['size'] for f in files) / (1024*1024)
                print(f"   {category}: {len(files)} files ({size:.1f} MB)")
    
    # traces/
    if 'traces' in all_results:
        print(f"\ntraces/ ({all_results['traces']['file_count']} files):")
        classifications['traces'] = classify_traces_files(all_results['traces']['files'])
        for category, files in classifications['traces'].items():
            if files:
                size = sum(f['size'] for f in files) / (1024*1024)
                print(f"   {category}: {len(files)} files ({size:.1f} MB)")
    
    # parity/
    if 'parity' in all_results:
        print(f"\nparity/ ({all_results['parity']['file_count']} files):")
        classifications['parity'] = classify_parity_files(all_results['parity']['files'])
        for category, files in classifications['parity'].items():
            if files:
                size = sum(f['size'] for f in files) / (1024*1024)
                print(f"   {category}: {len(files)} files ({size:.1f} MB)")
    
    # web/
    if 'web' in all_results:
        print(f"\nweb/ root files:")
        classifications['web'] = classify_web_files(all_results['web']['files'])
        for category, files in classifications['web'].items():
            if files:
                size = sum(f['size'] for f in files) / (1024*1024)
                print(f"   {category}: {len(files)} files ({size:.1f} MB)")
    
    # scripts/
    if 'scripts' in all_results:
        print(f"\nscripts/ root files:")
        classifications['scripts'] = classify_scripts_files(all_results['scripts']['files'])
        for category, files in classifications['scripts'].items():
            if files:
                size = sum(f['size'] for f in files) / (1024*1024)
                print(f"   {category}: {len(files)} files ({size:.1f} MB)")
    
    # Summary
    print_section("SUMMARY")
    
    total_old_reports = 0
    total_old_backups = 0
    total_old_scripts = 0
    
    for folder, folder_class in classifications.items():
        total_old_reports += len(folder_class.get('OLD_REPORT', []))
        total_old_backups += len(folder_class.get('OLD_BACKUP', []))
        total_old_scripts += len(folder_class.get('OLD_SCRIPT', []))
    
    print(f"\nCan Move:")
    print(f"   OLD_REPORT: {total_old_reports} files")
    print(f"   OLD_BACKUP: {total_old_backups} files")
    print(f"   OLD_SCRIPT: {total_old_scripts} files")
    print(f"   Total: {total_old_reports + total_old_backups + total_old_scripts} files")
    
    # Save
    output = {
        'timestamp': datetime.now().isoformat(),
        'folders_scanned': list(all_results.keys()),
        'total_files': sum(r['file_count'] for r in all_results.values()),
        'total_size_mb': sum(r['total_size_mb'] for r in all_results.values()),
        'classifications': {
            folder: {
                category: [f['path'] for f in files]
                for category, files in folder_class.items()
            }
            for folder, folder_class in classifications.items()
        },
        'summary': {
            'old_reports': total_old_reports,
            'old_backups': total_old_backups,
            'old_scripts': total_old_scripts,
            'total_movable': total_old_reports + total_old_backups + total_old_scripts
        }
    }
    
    output_file = REPO_ROOT / "reports/ultra_deep_scan_results.json"
    with open(output_file, 'w', encoding='utf-8') as f:
        json.dump(output, f, indent=2, ensure_ascii=False)
    
    print(f"\n   Saved: {output_file.name}")
    
    print(f"\nNext: Review results and create relocation plan")
    
    print("="*80)
    
    return output


if __name__ == "__main__":
    output = main()

