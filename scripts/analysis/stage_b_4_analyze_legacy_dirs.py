#!/usr/bin/env python3
"""
Stage B.4 - Analyze Legacy Directories
=======================================
Goal: Deep analysis of 5 legacy directories

Directories:
1. contracts/
2. designsystem/
3. TRACEABILITY/
4. immutable/
5. legacy/

Analysis:
- Size and file count
- Content type
- Import usage in codebase
- Git history (last modified)
- Classification: USED / DERIVED / SUPERSEDED / HISTORICAL
"""

import os
import subprocess
from pathlib import Path
from datetime import datetime
import json

REPO_ROOT = Path(__file__).resolve().parents[2]


def print_section(title):
    print("\n" + "="*80)
    print(title)
    print("="*80)


def get_directory_size(path):
    """Calculate directory size and file count"""
    total_size = 0
    file_count = 0
    
    try:
        for dirpath, dirnames, filenames in os.walk(path):
            for filename in filenames:
                filepath = os.path.join(dirpath, filename)
                try:
                    total_size += os.path.getsize(filepath)
                    file_count += 1
                except:
                    pass
    except Exception as e:
        return 0, 0
    
    return total_size, file_count


def format_size(size_bytes):
    """Format size in human-readable format"""
    for unit in ['B', 'KB', 'MB', 'GB']:
        if size_bytes < 1024.0:
            return f"{size_bytes:.1f} {unit}"
        size_bytes /= 1024.0
    return f"{size_bytes:.1f} TB"


def check_imports(dirname):
    """Check if directory is imported in codebase"""
    print(f"   Checking imports for '{dirname}'...")
    
    # Search patterns
    patterns = [
        f'from.*{dirname}',
        f'import.*{dirname}',
        f'require.*{dirname}',
        f'@/{dirname}',
        f'../{dirname}',
    ]
    
    # Directories to search
    search_dirs = ['apps', 'services', 'web', 'libs']
    
    found_imports = []
    
    for search_dir in search_dirs:
        search_path = REPO_ROOT / search_dir
        if not search_path.exists():
            continue
        
        for pattern in patterns:
            try:
                # Use grep to search
                result = subprocess.run(
                    ['grep', '-r', '-n', '-i', pattern, str(search_path)],
                    capture_output=True,
                    text=True,
                    timeout=30
                )
                
                if result.stdout:
                    lines = result.stdout.strip().split('\n')
                    for line in lines[:5]:  # Show first 5 matches
                        found_imports.append(line)
            except:
                pass
    
    return found_imports


def get_last_modified(dirpath):
    """Get last modified date from git"""
    try:
        result = subprocess.run(
            ['git', 'log', '-1', '--format=%ci', '--', str(dirpath)],
            capture_output=True,
            text=True,
            cwd=REPO_ROOT,
            timeout=10
        )
        
        if result.stdout.strip():
            return result.stdout.strip().split()[0]
    except:
        pass
    
    return "Unknown"


def analyze_directory(dirname, dirpath):
    """Perform deep analysis on a directory"""
    print_section(f"ANALYZING: {dirname}")
    
    if not dirpath.exists():
        print(f"   ❌ Directory not found: {dirpath}")
        return None
    
    # Basic info
    size, file_count = get_directory_size(dirpath)
    last_modified = get_last_modified(dirpath)
    
    print(f"\nBasic Info:")
    print(f"   Path: {dirpath.relative_to(REPO_ROOT)}")
    print(f"   Size: {format_size(size)}")
    print(f"   Files: {file_count}")
    print(f"   Last Modified: {last_modified}")
    
    # Check imports
    print(f"\nChecking imports in codebase...")
    imports = check_imports(dirname)
    
    if imports:
        print(f"   WARNING: FOUND {len(imports)} import(s):")
        for imp in imports[:5]:
            print(f"      {imp[:80]}...")
    else:
        print(f"   OK: No imports found")
    
    # Sample content
    print(f"\nSample Content (first 10 items):")
    try:
        items = list(dirpath.iterdir())[:10]
        for item in items:
            item_type = "[D]" if item.is_dir() else "[F]"
            print(f"   {item_type} {item.name}")
    except:
        print(f"   WARNING: Could not list contents")
    
    # Classification
    classification = classify_directory(dirname, size, file_count, len(imports), last_modified)
    
    print(f"\nClassification:")
    print(f"   Type: {classification['type']}")
    print(f"   Confidence: {classification['confidence']}")
    print(f"   Reason: {classification['reason']}")
    print(f"   Recommendation: {classification['recommendation']}")
    
    return {
        'dirname': dirname,
        'path': str(dirpath.relative_to(REPO_ROOT)),
        'size': size,
        'size_formatted': format_size(size),
        'file_count': file_count,
        'last_modified': last_modified,
        'imports_found': len(imports),
        'has_imports': len(imports) > 0,
        'classification': classification
    }


def classify_directory(dirname, size, file_count, imports_count, last_modified):
    """Classify directory based on analysis"""
    
    # If actively imported, it's USED
    if imports_count > 0:
        return {
            'type': 'USED',
            'confidence': 'HIGH',
            'reason': f'Found {imports_count} imports in codebase',
            'recommendation': 'KEEP - actively used'
        }
    
    # Directory-specific logic
    if dirname == 'contracts':
        return {
            'type': 'SUPERSEDED',
            'confidence': 'HIGH',
            'reason': 'Old contract format, replaced by registry/master-ops/',
            'recommendation': 'ARCHIVE to legacy/superseded/contracts/'
        }
    
    elif dirname == 'designsystem':
        return {
            'type': 'SUPERSEDED',
            'confidence': 'MEDIUM',
            'reason': 'Likely superseded by libs/design-system/',
            'recommendation': 'VERIFY vs libs/, then archive or delete'
        }
    
    elif dirname == 'TRACEABILITY':
        return {
            'type': 'DERIVED',
            'confidence': 'HIGH',
            'reason': 'Derived from Master_TRACEABILITY.csv',
            'recommendation': 'MOVE to artifacts/derived/'
        }
    
    elif dirname == 'immutable':
        return {
            'type': 'HISTORICAL',
            'confidence': 'MEDIUM',
            'reason': 'Historical snapshots/data',
            'recommendation': 'MOVE to legacy/snapshots/ or artifacts/historical/'
        }
    
    elif dirname == 'legacy':
        return {
            'type': 'LEGACY',
            'confidence': 'HIGH',
            'reason': 'Already marked as legacy',
            'recommendation': 'ORGANIZE internally by date/type'
        }
    
    # Default
    return {
        'type': 'UNKNOWN',
        'confidence': 'LOW',
        'reason': 'Needs manual inspection',
        'recommendation': 'MANUAL REVIEW required'
    }


def generate_action_plan(analysis_results):
    """Generate action plan based on analysis"""
    print_section("ACTION PLAN")
    
    actions = []
    
    for result in analysis_results:
        if not result:
            continue
        
        dirname = result['dirname']
        classification = result['classification']
        
        if classification['type'] == 'USED':
            actions.append({
                'priority': 'CRITICAL',
                'action': 'KEEP',
                'source': result['path'],
                'destination': None,
                'reason': 'Actively used in codebase',
                'risk': 'NONE'
            })
        
        elif classification['type'] == 'SUPERSEDED':
            actions.append({
                'priority': 'MEDIUM',
                'action': 'ARCHIVE',
                'source': result['path'],
                'destination': f'legacy/superseded/{dirname}/',
                'reason': 'Superseded by newer version',
                'risk': 'LOW'
            })
        
        elif classification['type'] == 'DERIVED':
            actions.append({
                'priority': 'LOW',
                'action': 'MOVE',
                'source': result['path'],
                'destination': f'artifacts/derived/{dirname}/',
                'reason': 'Can be regenerated',
                'risk': 'LOW'
            })
        
        elif classification['type'] == 'HISTORICAL':
            actions.append({
                'priority': 'LOW',
                'action': 'ARCHIVE',
                'source': result['path'],
                'destination': f'legacy/historical/{dirname}/',
                'reason': 'Historical value only',
                'risk': 'LOW'
            })
        
        elif classification['type'] == 'LEGACY':
            actions.append({
                'priority': 'LOW',
                'action': 'ORGANIZE',
                'source': result['path'],
                'destination': f'legacy/ (organize internally)',
                'reason': 'Already legacy, needs organization',
                'risk': 'LOW'
            })
        
        else:
            actions.append({
                'priority': 'HIGH',
                'action': 'REVIEW',
                'source': result['path'],
                'destination': None,
                'reason': 'Needs manual inspection',
                'risk': 'UNKNOWN'
            })
    
    # Sort by priority
    priority_order = {'CRITICAL': 0, 'HIGH': 1, 'MEDIUM': 2, 'LOW': 3}
    actions.sort(key=lambda x: priority_order.get(x['priority'], 99))
    
    print(f"\nGenerated {len(actions)} actions:")
    for i, action in enumerate(actions, 1):
        print(f"\n   {i}. [{action['priority']}] {action['action']}: {action['source']}")
        if action['destination']:
            print(f"      -> {action['destination']}")
        print(f"      Reason: {action['reason']}")
        print(f"      Risk: {action['risk']}")
    
    return actions


def main():
    """Main execution"""
    print("="*80)
    print("STAGE B.4 - ANALYZE LEGACY DIRECTORIES")
    print("="*80)
    print("Goal: Analyze 5 legacy directories")
    print(f"Timestamp: {datetime.now().isoformat()}")
    print("="*80)
    
    # Directories to analyze
    legacy_dirs = [
        ('contracts', REPO_ROOT / 'contracts'),
        ('designsystem', REPO_ROOT / 'designsystem'),
        ('TRACEABILITY', REPO_ROOT / 'TRACEABILITY'),
        ('immutable', REPO_ROOT / 'immutable'),
        ('legacy', REPO_ROOT / 'legacy'),
    ]
    
    # Analyze each
    analysis_results = []
    for dirname, dirpath in legacy_dirs:
        result = analyze_directory(dirname, dirpath)
        if result:
            analysis_results.append(result)
    
    # Generate action plan
    actions = generate_action_plan(analysis_results)
    
    # Save results
    output_dir = REPO_ROOT / "reports"
    output_dir.mkdir(exist_ok=True)
    
    # Save analysis
    analysis_file = output_dir / "stage_b_4_legacy_analysis.json"
    with open(analysis_file, 'w', encoding='utf-8') as f:
        json.dump({
            'timestamp': datetime.now().isoformat(),
            'analysis_results': analysis_results,
            'actions': actions
        }, f, indent=2, ensure_ascii=False)
    
    print(f"\nOK: Saved analysis: {analysis_file.relative_to(REPO_ROOT)}")
    
    # Summary
    print_section("STAGE B.4 SUMMARY")
    
    used = sum(1 for r in analysis_results if r['classification']['type'] == 'USED')
    can_archive = sum(1 for r in analysis_results if r['classification']['type'] in ['SUPERSEDED', 'DERIVED', 'HISTORICAL'])
    need_review = sum(1 for r in analysis_results if r['classification']['type'] == 'UNKNOWN')
    
    print(f"\nResults:")
    print(f"   Total Directories: {len(analysis_results)}")
    print(f"   USED (keep): {used}")
    print(f"   Can Archive/Move: {can_archive}")
    print(f"   Need Review: {need_review}")
    
    print(f"\nNext Steps:")
    if used > 0:
        print(f"   WARNING: {used} directories are actively used - DO NOT MOVE!")
    if can_archive > 0:
        print(f"   OK: {can_archive} directories can be safely archived")
    if need_review > 0:
        print(f"   REVIEW: {need_review} directories need manual review")
    
    print(f"\nOK: Analysis complete")
    print(f"   Next: Review reports/stage_b_4_legacy_analysis.json")
    print(f"   Then: Run stage_b_4_execute_moves.py (if approved)")
    
    print("="*80)
    
    return analysis_results, actions


if __name__ == "__main__":
    analysis_results, actions = main()

