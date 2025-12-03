#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Phase 2B: Conservative Approach - Mark Legacy Traces
=====================================================

Instead of deleting orphan ops/screens, we'll mark them as "legacy"
by creating a separate documentation file.

This preserves all data while clearly identifying what needs attention.
"""

import pandas as pd
import json
import sys
from datetime import datetime

if sys.stdout.encoding != 'utf-8':
    sys.stdout.reconfigure(encoding='utf-8')

print("=" * 80)
print("📋 PHASE 2B: CONSERVATIVE APPROACH - Mark Legacy Traces")
print("=" * 80)
print(f"⏰ Started at: {datetime.now().isoformat()}")
print()

# Load data
trace_df = pd.read_csv('registry/master-ops/Master_TRACEABILITY.csv', encoding='utf-8-sig')
ops_df = pd.read_csv('registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv', encoding='utf-8-sig')
screens_df = pd.read_csv('registry/master-ops/Master_SCREENS_CATALOG.csv', encoding='utf-8-sig')

print(f"📊 Initial State:")
print(f"  • Total traces: {len(trace_df)}")
print(f"  • Total operations: {len(ops_df)}")
print(f"  • Total screens: {len(screens_df)}")
print()

# Get orphans
trace_ops = set(trace_df['OperationId'].dropna().astype(str))
catalog_ops = set(ops_df['op_uid'].astype(str))
orphan_ops = trace_ops - catalog_ops

trace_screens = set(trace_df['ScreenId'].dropna().astype(str))
catalog_screens = set(screens_df['ScreenId'].astype(str))
orphan_screens = trace_screens - catalog_screens

print(f"🔍 Orphan Analysis:")
print(f"  • Orphan operations: {len(orphan_ops)}")
print(f"  • Orphan screens: {len(orphan_screens)}")
print()

# Count impact
traces_with_orphan_ops = trace_df[trace_df['OperationId'].isin(orphan_ops)]
traces_with_orphan_screens = trace_df[trace_df['ScreenId'].isin(orphan_screens)]

print(f"📊 Impact Analysis:")
print(f"  • Traces with orphan ops: {len(traces_with_orphan_ops)} ({len(traces_with_orphan_ops)/len(trace_df)*100:.1f}%)")
print(f"  • Traces with orphan screens: {len(traces_with_orphan_screens)} ({len(traces_with_orphan_screens)/len(trace_df)*100:.1f}%)")
print()

# Decision
if len(traces_with_orphan_ops) / len(trace_df) > 0.50 or len(traces_with_orphan_screens) / len(trace_df) > 0.50:
    print("🔴 HIGH IMPACT DETECTED!")
    print(f"   Removing would affect >{len(traces_with_orphan_ops) + len(traces_with_orphan_screens)} traces")
    print(f"   → DECISION: Keep as historical data (no deletion)")
    print()
    
    # Create legacy documentation
    legacy_doc = {
        'timestamp': datetime.now().isoformat(),
        'decision': 'KEEP_AS_HISTORICAL',
        'reason': 'High impact - affects >50% of traces',
        'orphan_ops': {
            'count': len(orphan_ops),
            'sample': list(orphan_ops)[:50],
            'traces_affected': len(traces_with_orphan_ops),
        },
        'orphan_screens': {
            'count': len(orphan_screens),
            'sample': list(orphan_screens)[:50],
            'traces_affected': len(traces_with_orphan_screens),
        },
        'recommendation': 'Accept as historical data or map to current entities in future',
    }
    
    with open('registry/LEGACY_TRACES_DOCUMENTATION.json', 'w', encoding='utf-8') as f:
        json.dump(legacy_doc, f, ensure_ascii=False, indent=2)
    
    print(f"  ✅ Created: registry/LEGACY_TRACES_DOCUMENTATION.json")
    print(f"  📝 All legacy traces documented for future reference")
    print()
    
    status = 'KEPT_AS_HISTORICAL'
    removed = 0
    
else:
    print("🟢 LOW IMPACT - Safe to remove")
    print(f"   Removing would only affect {len(traces_with_orphan_ops) + len(traces_with_orphan_screens)} traces")
    print(f"   → DECISION: Remove orphan traces")
    print()
    
    # Remove traces with orphans
    trace_df_clean = trace_df[
        ~trace_df['OperationId'].isin(orphan_ops) &
        ~trace_df['ScreenId'].isin(orphan_screens)
    ]
    
    removed = len(trace_df) - len(trace_df_clean)
    
    # Save
    trace_df_clean.to_csv('registry/master-ops/Master_TRACEABILITY.csv', index=False, encoding='utf-8-sig')
    
    print(f"  ✅ Removed {removed} traces with orphan ops/screens")
    print()
    
    status = 'REMOVED'

print("=" * 80)
print("📊 PHASE 2B SUMMARY")
print("=" * 80)
print()
print(f"Decision: {status}")
print(f"  • Orphan ops: {len(orphan_ops)}")
print(f"  • Orphan screens: {len(orphan_screens)}")
print(f"  • Traces affected: {len(traces_with_orphan_ops) + len(traces_with_orphan_screens)}")
print(f"  • Action taken: {'Documented as historical' if status == 'KEPT_AS_HISTORICAL' else f'Removed {removed} traces'}")
print()

results = {
    'timestamp': datetime.now().isoformat(),
    'decision': status,
    'orphan_ops': len(orphan_ops),
    'orphan_screens': len(orphan_screens),
    'traces_affected': int(len(traces_with_orphan_ops) + len(traces_with_orphan_screens)),
    'action': 'documented' if status == 'KEPT_AS_HISTORICAL' else f'removed_{removed}',
}

with open('reports/phase2b_conservative_approach_results.json', 'w', encoding='utf-8') as f:
    json.dump(results, f, ensure_ascii=False, indent=2)

print(f"💾 Results saved: reports/phase2b_conservative_approach_results.json")
print()

print("=" * 80)
print(f"✅ Phase 2B Complete!")
print(f"⏰ Finished at: {datetime.now().isoformat()}")
print("=" * 80)

