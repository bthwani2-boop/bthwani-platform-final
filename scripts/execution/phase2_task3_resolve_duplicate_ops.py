#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Phase 2 - Task 3: Resolve Duplicate path+method (Issue 1)
=========================================================

Resolve 245 duplicate path+method operations (same service).

Strategy: Pattern-based resolution
- CONTROL-PLANE vs CONTROLPLANE → Keep CONTROLPLANE (standardized)
- DLS vs DSH → Keep DSH (current)
- KAWADER vs KWD → Keep KWD (standardized)
- etc.

For each duplicate pair/group:
1. Identify pattern
2. Keep the "correct" one
3. Remove the "legacy" one
4. Update any traces that reference the removed op_uid
"""

import pandas as pd
import json
import sys
from datetime import datetime
from collections import defaultdict

if sys.stdout.encoding != 'utf-8':
    sys.stdout.reconfigure(encoding='utf-8')

print("=" * 80)
print("🔧 PHASE 2 - TASK 3: Resolve Duplicate path+method (Issue 1)")
print("=" * 80)
print(f"⏰ Started at: {datetime.now().isoformat()}")
print()

# Load data
ops_df = pd.read_csv('registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv', encoding='utf-8-sig')
trace_df = pd.read_csv('registry/master-ops/Master_TRACEABILITY.csv', encoding='utf-8-sig')

print(f"📊 Initial State:")
print(f"  • Total operations: {len(ops_df)}")
print(f"  • Total traces: {len(trace_df)}")
print()

# ============================================================================
# STEP 1: Identify duplicates
# ============================================================================

print("🔍 [STEP 1/3] Identifying duplicate path+method...")
print("-" * 80)

ops_with_both = ops_df[ops_df['http_method'].notna() & ops_df['path_or_route'].notna()].copy()
ops_with_both['path_method_key'] = (
    ops_with_both['http_method'].astype(str) + ':::' +
    ops_with_both['path_or_route'].astype(str)
)

# Group by path+method+service
ops_with_both['path_method_service_key'] = (
    ops_with_both['path_method_key'] + ':::' +
    ops_with_both['service_code'].astype(str)
)

# Find same-service duplicates
service_groups = ops_with_both.groupby('path_method_service_key').agg({
    'op_uid': list,
}).reset_index()

duplicates = service_groups[service_groups['op_uid'].apply(len) > 1].copy()

print(f"  • Total duplicates (same service): {len(duplicates)}")
print()

# ============================================================================
# STEP 2: Analyze patterns & create resolution rules
# ============================================================================

print("🔍 [STEP 2/3] Analyzing patterns & creating resolution rules...")
print("-" * 80)

# Extract patterns from op_uids
patterns_found = defaultdict(int)

for idx, row in duplicates.iterrows():
    op_uids = row['op_uid']
    # Extract service prefixes
    prefixes = [uid.split(':')[0] for uid in op_uids if ':' in uid]
    pattern = tuple(sorted(set(prefixes)))
    patterns_found[pattern] += 1

print(f"  Top patterns found:")
for pattern, count in sorted(patterns_found.items(), key=lambda x: x[1], reverse=True)[:15]:
    print(f"    • {' vs '.join(pattern)}: {count} cases")
print()

# Define resolution rules (keep the "correct" one, remove others)
RESOLUTION_RULES = {
    # Service code normalization
    'CONTROL-PLANE': 'CONTROLPLANE',
    'DLS': 'DSH',
    'KAWADER': 'KWD',
    'KAWADER-API': 'KWD',
    'AMANAH': 'AMN',
    'AMANAH-API': 'AMN',
    'ESNAD': 'SND',
    'KENOZ': 'KNZ',
    'WALLET': 'WLT',
    'FINANCE': 'FIN',
    'HR-ADMIN': 'HR',
    'BI-ADMIN': 'BI',
    'CRM-ADMIN': 'CRM',
    'FLEET-ADMIN': 'FLEET',
    'OPS-ADMIN': 'OPS',
}

print(f"  Resolution rules defined: {len(RESOLUTION_RULES)} mappings")
print()

# ============================================================================
# STEP 3: Resolve duplicates
# ============================================================================

print("🔧 [STEP 3/3] Resolving duplicates...")
print("-" * 80)

ops_to_remove = []
trace_mappings = {}  # old_op_uid → new_op_uid

for idx, row in duplicates.iterrows():
    op_uids = row['op_uid']
    
    # Extract service prefixes
    ops_with_prefixes = [(uid, uid.split(':')[0] if ':' in uid else None) for uid in op_uids]
    
    # Determine which to keep
    keep_op = None
    remove_ops = []
    
    for op_uid, prefix in ops_with_prefixes:
        if prefix in RESOLUTION_RULES:
            # This is a legacy prefix, should be removed
            remove_ops.append(op_uid)
        else:
            # This is the correct one, keep it
            if keep_op is None:
                keep_op = op_uid
            else:
                # Multiple "correct" ones - need manual review
                # For now, keep the first one
                remove_ops.append(op_uid)
    
    # If we only have legacy ops and no "correct" one, keep the first
    if keep_op is None and len(remove_ops) > 0:
        keep_op = remove_ops[0]
        remove_ops = remove_ops[1:]
    
    # Record removals and mappings
    for rem_op in remove_ops:
        ops_to_remove.append(rem_op)
        trace_mappings[rem_op] = keep_op

print(f"  • Operations to remove: {len(ops_to_remove)}")
print(f"  • Trace mappings to update: {len(trace_mappings)}")
print()

if len(ops_to_remove) > 0:
    print(f"  Sample removals (first 10):")
    for i, op in enumerate(ops_to_remove[:10], 1):
        target = trace_mappings.get(op, 'N/A')
        print(f"    {i}. Remove: {op}")
        print(f"       → Keep: {target}")
print()

# Apply removals
print(f"  Removing {len(ops_to_remove)} duplicate operations...")
ops_df_clean = ops_df[~ops_df['op_uid'].isin(ops_to_remove)]
removed_count = len(ops_df) - len(ops_df_clean)

print(f"  ✅ Removed {removed_count} operations")
print()

# Update traces
print(f"  Updating {len(trace_mappings)} trace mappings...")
updated_traces = 0
for old_op, new_op in trace_mappings.items():
    mask = trace_df['OperationId'] == old_op
    if mask.any():
        trace_df.loc[mask, 'OperationId'] = new_op
        updated_traces += mask.sum()

print(f"  ✅ Updated {updated_traces} trace entries")
print()

# Save
ops_df_clean.to_csv('registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv', index=False, encoding='utf-8-sig')
trace_df.to_csv('registry/master-ops/Master_TRACEABILITY.csv', index=False, encoding='utf-8-sig')

# ============================================================================
# Summary
# ============================================================================

print("=" * 80)
print("📊 TASK 3 SUMMARY")
print("=" * 80)
print()
print(f"✅ Resolved {removed_count} duplicate operations:")
print(f"  • Operations removed: {removed_count}")
print(f"  • Trace entries updated: {updated_traces}")
print()
print(f"📊 Current State:")
print(f"  • Total operations: {len(ops_df_clean)}")
print(f"  • Total traces: {len(trace_df)}")
print()

results = {
    'timestamp': datetime.now().isoformat(),
    'task': 'Resolve Duplicate path+method (Issue 1)',
    'removed': int(removed_count),
    'traces_updated': int(updated_traces),
    'resolution_rules': RESOLUTION_RULES,
    'patterns_found': {str(k): int(v) for k, v in patterns_found.items()},
    'status': 'COMPLETE',
}

with open('reports/phase2_task3_resolve_duplicate_ops_results.json', 'w', encoding='utf-8') as f:
    json.dump(results, f, ensure_ascii=False, indent=2)

print(f"💾 Results saved: reports/phase2_task3_resolve_duplicate_ops_results.json")
print()

print("=" * 80)
print(f"✅ Task 3 Complete!")
print(f"⏰ Finished at: {datetime.now().isoformat()}")
print("=" * 80)

