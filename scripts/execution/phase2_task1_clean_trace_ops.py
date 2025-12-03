#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Phase 2 - Task 1: Clean Trace Ops (Issue 2)
============================================

Remove orphan operations from traces that don't exist in catalog:
- TODO_* placeholders (67)
- inferred_from_* (10)
- Legacy camelCase/snake_case that are clearly old (review)

Strategy: Conservative cleanup - remove only obvious placeholders.
"""

import pandas as pd
import json
import sys
from datetime import datetime

if sys.stdout.encoding != 'utf-8':
    sys.stdout.reconfigure(encoding='utf-8')

print("=" * 80)
print("🧹 PHASE 2 - TASK 1: Clean Trace Ops (Issue 2)")
print("=" * 80)
print(f"⏰ Started at: {datetime.now().isoformat()}")
print()

# Load data
trace_df = pd.read_csv('registry/master-ops/Master_TRACEABILITY.csv', encoding='utf-8-sig')
ops_df = pd.read_csv('registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv', encoding='utf-8-sig')

print(f"📊 Initial State:")
print(f"  • Total traces: {len(trace_df)}")
print()

# Get orphan ops
trace_ops = set(trace_df['OperationId'].dropna().astype(str))
catalog_ops = set(ops_df['op_uid'].astype(str))
orphan_ops = trace_ops - catalog_ops

print(f"  • Orphan ops (not in catalog): {len(orphan_ops)}")
print()

# ============================================================================
# STEP 1: Remove TODO placeholders
# ============================================================================

print("🧹 [STEP 1/3] Removing TODO placeholders...")
print("-" * 80)

todo_ops = [op for op in orphan_ops if 'TODO' in op or 'todo' in op]
print(f"  • TODO ops found: {len(todo_ops)}")
print(f"  Sample: {todo_ops[:5]}")
print()

# Remove from trace_df
before_count = len(trace_df)
trace_df = trace_df[~trace_df['OperationId'].isin(todo_ops)]
after_count = len(trace_df)
removed_todo = before_count - after_count

print(f"  ✅ Removed {removed_todo} TODO trace entries")
print()

# ============================================================================
# STEP 2: Remove inferred_from_ placeholders
# ============================================================================

print("🧹 [STEP 2/3] Removing inferred_from_ placeholders...")
print("-" * 80)

inferred_ops = [op for op in orphan_ops if 'inferred_from_' in op.lower()]
print(f"  • inferred_from_ ops found: {len(inferred_ops)}")
print(f"  Sample: {inferred_ops[:5]}")
print()

# Remove from trace_df
before_count = len(trace_df)
trace_df = trace_df[~trace_df['OperationId'].str.contains('inferred_from_', case=False, na=False)]
after_count = len(trace_df)
removed_inferred = before_count - after_count

print(f"  ✅ Removed {removed_inferred} inferred trace entries")
print()

# ============================================================================
# STEP 3: Analysis of remaining orphans
# ============================================================================

print("📊 [STEP 3/3] Analyzing remaining orphans...")
print("-" * 80)

# Recalculate orphans
trace_ops_now = set(trace_df['OperationId'].dropna().astype(str))
remaining_orphans = trace_ops_now - catalog_ops

print(f"  • Remaining orphan ops: {len(remaining_orphans)}")
print()

# Categorize
categories = {
    'camelCase': [],
    'snake_case': [],
    'other': []
}

for op in list(remaining_orphans)[:1000]:
    if any(c.isupper() and i > 0 for i, c in enumerate(op)):
        categories['camelCase'].append(op)
    elif '_' in op and not op.isupper():
        categories['snake_case'].append(op)
    else:
        categories['other'].append(op)

print(f"  Remaining categories:")
for cat, ops in categories.items():
    if len(ops) > 0:
        print(f"    • {cat}: {len(ops)} ops")
        print(f"      Sample: {ops[:3]}")
print()

print(f"  💡 Recommendation:")
print(f"     These require deeper analysis:")
print(f"     - camelCase: May be legacy but could be valid")
print(f"     - snake_case: Need to check if they map to current ops")
print(f"     → Defer to manual review or Phase 2B")
print()

# ============================================================================
# Save & Summary
# ============================================================================

# Save cleaned traces
trace_df.to_csv('registry/master-ops/Master_TRACEABILITY.csv', index=False, encoding='utf-8-sig')

total_removed = removed_todo + removed_inferred

print("=" * 80)
print("📊 TASK 1 SUMMARY")
print("=" * 80)
print()
print(f"✅ Removed {total_removed} placeholder trace entries:")
print(f"  • TODO placeholders: {removed_todo}")
print(f"  • inferred_from: {removed_inferred}")
print()
print(f"📊 Current State:")
print(f"  • Total traces: {len(trace_df)}")
print(f"  • Orphan ops remaining: {len(remaining_orphans)}")
print(f"  • Reduction: {len(orphan_ops)} → {len(remaining_orphans)} (-{len(orphan_ops) - len(remaining_orphans)})")
print()

results = {
    'timestamp': datetime.now().isoformat(),
    'task': 'Clean Trace Ops (Issue 2 - Phase 1)',
    'removed': {
        'todo': removed_todo,
        'inferred': removed_inferred,
        'total': total_removed,
    },
    'remaining': {
        'orphans': len(remaining_orphans),
        'categories': {k: len(v) for k, v in categories.items()},
    },
    'status': 'PARTIAL_COMPLETE',
}

with open('reports/phase2_task1_clean_trace_ops_results.json', 'w', encoding='utf-8') as f:
    json.dump(results, f, ensure_ascii=False, indent=2)

print(f"💾 Results saved: reports/phase2_task1_clean_trace_ops_results.json")
print()

print("=" * 80)
print(f"✅ Task 1 Complete!")
print(f"⏰ Finished at: {datetime.now().isoformat()}")
print("=" * 80)

