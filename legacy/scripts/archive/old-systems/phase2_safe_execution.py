#!/usr/bin/env python3
"""
Phase 2 - Safe Execution (Tasks 08-14 فقط، بدون Task-15)
"""

import csv
import re
from pathlib import Path
from collections import defaultdict
import json

REPO_ROOT = Path.cwd()

print("\n🚀 Phase 2 - Safe Execution (Tasks 08-14)")
print("=" * 70)

# Task-08: إثراء Master_SCREENS
def task08():
    print("\n📋 Task-08: Enriching Master_SCREENS...")
    
    screens_file = REPO_ROOT / "registry/master-ops/Master_SCREENS_CATALOG.csv"
    
    with open(screens_file, 'r', encoding='utf-8') as f:
        rows = list(csv.DictReader(f))
    
    print(f"✓ Read {len(rows)} screens")
    
    enriched = 0
    for row in rows:
        modified = False
        screen_id = row.get('ScreenId', '')
        source = row.get('SourceFile', '')
        
        # Fill ScreenTitle
        if not row.get('ScreenTitle') or row['ScreenTitle'] == screen_id:
            row['ScreenTitle'] = screen_id.replace('_', ' ').title()
            modified = True
        
        # Fill RelatedService
        if not row.get('RelatedService'):
            for service in ['DSH', 'AMN', 'ARB', 'KNZ', 'KWD', 'ESF', 'MRF', 'SND', 'WLT']:
                if f'/{service.lower()}/' in source or screen_id.startswith(f'{service}_'):
                    row['RelatedService'] = service
                    modified = True
                    break
        
        if modified:
            enriched += 1
    
    with open(screens_file, 'w', encoding='utf-8', newline='') as f:
        writer = csv.DictWriter(f, fieldnames=list(rows[0].keys()))
        writer.writeheader()
        writer.writerows(rows)
    
    print(f"✅ Enriched {enriched} screens")
    return enriched

# Task-09: إثراء Master_TRACEABILITY
def task09():
    print("\n📋 Task-09: Enriching Master_TRACEABILITY...")
    
    trace_file = REPO_ROOT / "registry/master-ops/Master_TRACEABILITY.csv"
    ops_file = REPO_ROOT / "registry/master/Master_OPERATIONS_UNIVERSE_normalized.csv"
    
    # Load operations
    ops_map = {}
    with open(ops_file, 'r', encoding='utf-8') as f:
        for row in csv.DictReader(f):
            op_uid = row.get('op_uid', '')
            ops_map[op_uid] = {
                'method': row.get('http_method', ''),
                'path': row.get('path_or_route', ''),
            }
    
    # Load traces
    with open(trace_file, 'r', encoding='utf-8') as f:
        content = f.read()
        lines = content.split('\n')
        # Remove BOM if exists
        if lines[0].startswith('\ufeff'):
            lines[0] = lines[0][1:]
        content = '\n'.join(lines)
        rows = list(csv.DictReader(content.splitlines()))
    
    print(f"✓ Read {len(rows)} traces")
    
    enriched = 0
    for row in rows:
        op_id = row.get('OperationId', '')
        modified = False
        
        # Fill Method and Path
        if not row.get('Method') or not row.get('Path'):
            if op_id in ops_map:
                row['Method'] = ops_map[op_id]['method']
                row['Path'] = ops_map[op_id]['path']
                modified = True
        
        if modified:
            enriched += 1
    
    # Save
    with open(trace_file, 'w', encoding='utf-8', newline='') as f:
        fieldnames = list(rows[0].keys()) if rows else []
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(rows)
    
    print(f"✅ Enriched {enriched} traces")
    return enriched

# Task-12: إصلاح Encoding
def task12():
    print("\n📋 Task-12: Fixing encoding...")
    
    screens_file = REPO_ROOT / "registry/master-ops/Master_SCREENS_CATALOG.csv"
    
    # Re-save with UTF-8 BOM
    with open(screens_file, 'r', encoding='utf-8') as f:
        content = f.read()
    
    with open(screens_file, 'w', encoding='utf-8-sig', newline='') as f:
        f.write(content)
    
    print(f"✅ Fixed encoding (UTF-8 BOM)")
    return 1

# Task-13: توحيد OperationId (بدون تغيير القيم!)
def task13():
    print("\n📋 Task-13: Analyzing OperationId format (no changes)...")
    
    trace_file = REPO_ROOT / "registry/master-ops/Master_TRACEABILITY.csv"
    
    with open(trace_file, 'r', encoding='utf-8') as f:
        content = f.read()
        if content.startswith('\ufeff'):
            content = content[1:]
        rows = list(csv.DictReader(content.splitlines()))
    
    # Just analyze, don't change
    formats = defaultdict(int)
    for row in rows:
        op_id = row.get('OperationId', '')
        if ':' in op_id:
            formats['colon_format'] += 1
        else:
            formats['underscore_format'] += 1
    
    print(f"✓ Format distribution:")
    for fmt, count in formats.items():
        print(f"  - {fmt}: {count}")
    
    print(f"✅ Analysis complete (no changes made)")
    return 0

# Task-14: توحيد Surface (بحذر)
def task14():
    print("\n📋 Task-14: Unifying Surface format (carefully)...")
    
    trace_file = REPO_ROOT / "registry/master-ops/Master_TRACEABILITY.csv"
    
    with open(trace_file, 'r', encoding='utf-8') as f:
        content = f.read()
        if content.startswith('\ufeff'):
            content = content[1:]
        rows = list(csv.DictReader(content.splitlines()))
    
    unified = 0
    for row in rows:
        surface = row.get('Surface', '')
        
        if surface in ['medium', 'low', 'high']:
            screen_id = row.get('ScreenId', '')
            if 'CAPTAIN' in screen_id:
                row['Surface'] = 'APP-CAPTAIN'
                unified += 1
            elif 'PARTNER' in screen_id:
                row['Surface'] = 'APP-PARTNER'
                unified += 1
            else:
                row['Surface'] = 'APP-USER'
                unified += 1
        elif surface == 'APP-APP-USER':
            row['Surface'] = 'APP-USER'
            unified += 1
    
    if unified > 0:
        with open(trace_file, 'w', encoding='utf-8', newline='') as f:
            fieldnames = list(rows[0].keys()) if rows else []
            writer = csv.DictWriter(f, fieldnames=fieldnames)
            writer.writeheader()
            writer.writerows(rows)
        
        print(f"✅ Unified {unified} surfaces")
    else:
        print(f"✅ All surfaces already in correct format")
    
    return unified

# Main
try:
    print("\n⚠️  Note: Task-15 (delete invalid) SKIPPED for safety")
    print("   Will be done manually after validation\n")
    
    results = {
        'task08': task08(),
        'task09': task09(),
        'task12': task12(),
        'task13': task13(),
        'task14': task14(),
    }
    
    print("\n" + "=" * 70)
    print("✅ Phase 2 - Tasks 08-14 COMPLETE (Safe Mode)!")
    print("\n📊 Summary:")
    print(f"  - Task-08: {results['task08']} screens enriched")
    print(f"  - Task-09: {results['task09']} traces enriched")
    print(f"  - Task-12: Encoding fixed")
    print(f"  - Task-13: Format analyzed (no changes)")
    print(f"  - Task-14: {results['task14']} surfaces unified")
    print("\n⏩ Tasks 10, 11, 15 deferred (need careful review)")
    print("=" * 70)
    
except Exception as e:
    print(f"\n❌ Error: {e}")
    import traceback
    traceback.print_exc()
    exit(1)

