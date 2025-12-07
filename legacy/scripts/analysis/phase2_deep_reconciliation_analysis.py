#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Phase 2: Deep Reconciliation Analysis
======================================

Deep analysis for 3 HIGH priority issues:
1. 183 Duplicate path+method (same service)
2. 3,234 Trace ops not in catalog
3. 1,099 Trace screens not in catalog

Goal: Understand each issue deeply before attempting fixes.
"""

import pandas as pd
import json
import sys
from datetime import datetime
from collections import defaultdict, Counter

if sys.stdout.encoding != 'utf-8':
    sys.stdout.reconfigure(encoding='utf-8')

print("=" * 80)
print("🔍 PHASE 2: DEEP RECONCILIATION ANALYSIS")
print("=" * 80)
print(f"⏰ Started at: {datetime.now().isoformat()}")
print()

# Load data
ops_df = pd.read_csv('registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv', encoding='utf-8-sig')
screens_df = pd.read_csv('registry/master-ops/Master_SCREENS_CATALOG.csv', encoding='utf-8-sig')
trace_df = pd.read_csv('registry/master-ops/Master_TRACEABILITY.csv', encoding='utf-8-sig')

results = {
    'timestamp': datetime.now().isoformat(),
    'issues': {},
}

# ============================================================================
# ISSUE 1: Duplicate path+method (same service)
# ============================================================================

print("🔍 [ISSUE 1/3] Analyzing Duplicate path+method (same service)...")
print("-" * 80)

# Find duplicates
ops_with_both = ops_df[ops_df['http_method'].notna() & ops_df['path_or_route'].notna()].copy()
ops_with_both['path_method_key'] = (
    ops_with_both['http_method'].astype(str) + ':::' +
    ops_with_both['path_or_route'].astype(str)
)

# Group by path+method
path_method_groups = ops_with_both.groupby('path_method_key').agg({
    'op_uid': list,
    'service_code': list,
    'surface_id': list,
}).reset_index()

# Filter to duplicates
duplicates = path_method_groups[path_method_groups['op_uid'].apply(len) > 1].copy()

print(f"  • Total unique path+method: {len(path_method_groups)}")
print(f"  • Duplicates found: {len(duplicates)}")
print()

# Analyze by type
same_service_dups = []
multi_service_dups = []

for idx, row in duplicates.iterrows():
    op_uids = row['op_uid']
    services = set(row['service_code'])
    surfaces = set([s for s in row['surface_id'] if pd.notna(s)])
    
    if len(services) == 1:
        # Same service - real duplicate!
        same_service_dups.append({
            'path_method': row['path_method_key'],
            'op_uids': op_uids,
            'service': list(services)[0],
            'surfaces': list(surfaces),
            'count': len(op_uids),
        })
    else:
        # Multi-service - may be intentional
        multi_service_dups.append({
            'path_method': row['path_method_key'],
            'op_uids': op_uids,
            'services': list(services),
            'count': len(op_uids),
        })

print(f"  Analysis:")
print(f"    • Same service (real duplicates): {len(same_service_dups)}")
print(f"    • Multi-service (intentional): {len(multi_service_dups)}")
print()

# Show samples
print(f"  Sample same-service duplicates (first 10):")
for i, dup in enumerate(same_service_dups[:10], 1):
    method, path = dup['path_method'].split(':::', 1)
    print(f"    {i}. {method:<6} {path[:60]}")
    print(f"       Service: {dup['service']} | Keys: {dup['count']} | Surfaces: {dup['surfaces'][:3]}")
    print(f"       op_uids: {dup['op_uids'][:2]}")

print()

results['issues']['duplicate_path_method'] = {
    'total_duplicates': len(duplicates),
    'same_service': len(same_service_dups),
    'multi_service': len(multi_service_dups),
    'sample_same_service': same_service_dups[:20],
    'severity': 'HIGH',
    'fix_strategy': 'Manual review + keep one, remove others',
}

# ============================================================================
# ISSUE 2: Trace ops not in catalog
# ============================================================================

print("🔍 [ISSUE 2/3] Analyzing Trace ops not in catalog...")
print("-" * 80)

trace_ops = set(trace_df['OperationId'].dropna().astype(str))
catalog_ops = set(ops_df['op_uid'].astype(str))

orphan_trace_ops = trace_ops - catalog_ops

print(f"  • Operations in traces: {len(trace_ops)}")
print(f"  • Operations in catalog: {len(catalog_ops)}")
print(f"  • Orphan (in traces, not in catalog): {len(orphan_trace_ops)}")
print()

# Categorize orphan ops
categories = {
    'legacy': [],  # Old naming conventions
    'inferred': [],  # inferred_from_*
    'todo': [],  # TODO_*
    'camelCase': [],  # camelCase naming
    'snake_case': [],  # snake_case naming
    'other': [],
}

for op in list(orphan_trace_ops)[:1000]:  # Sample
    if 'inferred_from_' in op.lower():
        categories['inferred'].append(op)
    elif 'TODO' in op or 'todo' in op:
        categories['todo'].append(op)
    elif any(c.isupper() and i > 0 for i, c in enumerate(op)):
        categories['camelCase'].append(op)
    elif '_' in op and op.islower():
        categories['snake_case'].append(op)
    else:
        categories['other'].append(op)

print(f"  Categorization (sample):")
for cat, ops in categories.items():
    if len(ops) > 0:
        print(f"    • {cat}: {len(ops)} ops")
        print(f"      Sample: {ops[:3]}")

print()

results['issues']['trace_ops_not_in_catalog'] = {
    'total': len(orphan_trace_ops),
    'categories': {k: len(v) for k, v in categories.items()},
    'sample_by_category': {k: v[:10] for k, v in categories.items() if len(v) > 0},
    'severity': 'HIGH',
    'fix_strategy': 'Remove legacy/placeholder, add valid missing ops',
}

# ============================================================================
# ISSUE 3: Trace screens not in catalog
# ============================================================================

print("🔍 [ISSUE 3/3] Analyzing Trace screens not in catalog...")
print("-" * 80)

trace_screens = set(trace_df['ScreenId'].dropna().astype(str))
catalog_screens = set(screens_df['ScreenId'].astype(str))

orphan_trace_screens = trace_screens - catalog_screens

print(f"  • Screens in traces: {len(trace_screens)}")
print(f"  • Screens in catalog: {len(catalog_screens)}")
print(f"  • Orphan (in traces, not in catalog): {len(orphan_trace_screens)}")
print()

# Categorize orphan screens
screen_categories = {
    'CAPS_UNDERSCORE': [],  # AMN_TRIP_CREATE
    'DASH_PREFIX': [],  # DASH_FLEET_*
    'COLON_FORMAT': [],  # APP-USER:CAPTAIN/PROFILE
    'snake_case': [],  # partner_profile
    'other': [],
}

for screen in list(orphan_trace_screens)[:1000]:
    if screen.isupper() and '_' in screen:
        screen_categories['CAPS_UNDERSCORE'].append(screen)
    elif screen.startswith('DASH_'):
        screen_categories['DASH_PREFIX'].append(screen)
    elif ':' in screen or '/' in screen:
        screen_categories['COLON_FORMAT'].append(screen)
    elif '_' in screen and screen.islower():
        screen_categories['snake_case'].append(screen)
    else:
        screen_categories['other'].append(screen)

print(f"  Categorization (sample):")
for cat, screens in screen_categories.items():
    if len(screens) > 0:
        print(f"    • {cat}: {len(screens)} screens")
        print(f"      Sample: {screens[:3]}")

print()

results['issues']['trace_screens_not_in_catalog'] = {
    'total': len(orphan_trace_screens),
    'categories': {k: len(v) for k, v in screen_categories.items()},
    'sample_by_category': {k: v[:10] for k, v in screen_categories.items() if len(v) > 0},
    'severity': 'HIGH',
    'fix_strategy': 'Remove legacy, add valid missing screens',
}

# ============================================================================
# SUMMARY & RECOMMENDATIONS
# ============================================================================

print("=" * 80)
print("📊 ANALYSIS SUMMARY & RECOMMENDATIONS")
print("=" * 80)
print()

print("🎯 Issue 1: Duplicate path+method (same service)")
print(f"  • Count: {len(same_service_dups)} duplicates")
print(f"  • Strategy: Manual review required")
print(f"  • Risk: 🔴 HIGH (may delete valid operations)")
print(f"  • Time: 3-5 hours")
print(f"  • Recommendation: Start with top 10, validate pattern, then batch")
print()

print("🎯 Issue 2: Trace ops not in catalog")
print(f"  • Count: {len(orphan_trace_ops)} orphan ops")
print(f"  • Strategy: Remove placeholders, evaluate others")
print(f"  • Risk: 🟡 MEDIUM (cleanup mostly)")
print(f"  • Time: 2-4 hours")
print(f"  • Recommendation: Remove TODO/inferred first, review rest")
print()

print("🎯 Issue 3: Trace screens not in catalog")
print(f"  • Count: {len(orphan_trace_screens)} orphan screens")
print(f"  • Strategy: Remove legacy formats, add valid ones")
print(f"  • Risk: 🟡 MEDIUM")
print(f"  • Time: 2-4 hours")
print(f"  • Recommendation: Remove old formats, map to new")
print()

print("📋 Suggested Execution Order:")
print("  1️⃣  Issue 2: Trace ops (easier, lower risk)")
print("  2️⃣  Issue 3: Trace screens (medium risk)")
print("  3️⃣  Issue 1: Duplicate path+method (highest risk, needs manual review)")
print()

# Save results
output_file = 'reports/phase2_reconciliation_deep_analysis.json'
with open(output_file, 'w', encoding='utf-8') as f:
    json.dump(results, f, ensure_ascii=False, indent=2)

print(f"💾 Full results saved: {output_file}")
print()

print("=" * 80)
print(f"✅ Deep Analysis Complete!")
print(f"⏰ Finished at: {datetime.now().isoformat()}")
print("=" * 80)

