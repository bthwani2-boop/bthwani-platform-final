#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Phase 2B: Deep Analysis of Remaining Orphans
=============================================

Analyze the remaining:
- 2,979 orphan trace ops (camelCase, snake_case)
- 321 orphan trace screens

Goal: Understand if they can be safely removed or need mapping.
"""

import pandas as pd
import json
import sys
from datetime import datetime
from collections import defaultdict, Counter

if sys.stdout.encoding != 'utf-8':
    sys.stdout.reconfigure(encoding='utf-8')

print("=" * 80)
print("🔍 PHASE 2B: DEEP ANALYSIS OF REMAINING ORPHANS")
print("=" * 80)
print(f"⏰ Started at: {datetime.now().isoformat()}")
print()

# Load data
ops_df = pd.read_csv('registry/master-ops/Master_OPERATIONS_UNIVERSE_normalized.csv', encoding='utf-8-sig')
screens_df = pd.read_csv('registry/master-ops/Master_SCREENS_CATALOG.csv', encoding='utf-8-sig')
trace_df = pd.read_csv('registry/master-ops/Master_TRACEABILITY.csv', encoding='utf-8-sig')

# Get orphans
trace_ops = set(trace_df['OperationId'].dropna().astype(str))
catalog_ops = set(ops_df['op_uid'].astype(str))
orphan_ops = trace_ops - catalog_ops

trace_screens = set(trace_df['ScreenId'].dropna().astype(str))
catalog_screens = set(screens_df['ScreenId'].astype(str))
orphan_screens = trace_screens - catalog_screens

print(f"📊 Current State:")
print(f"  • Orphan ops: {len(orphan_ops)}")
print(f"  • Orphan screens: {len(orphan_screens)}")
print()

results = {}

# ============================================================================
# ANALYSIS 1: Orphan Ops - Usage Frequency
# ============================================================================

print("🔍 [ANALYSIS 1/4] Orphan Ops - Usage Frequency...")
print("-" * 80)

# Count how many traces reference each orphan op
orphan_op_usage = {}
for op in orphan_ops:
    count = len(trace_df[trace_df['OperationId'] == op])
    orphan_op_usage[op] = count

# Sort by usage
sorted_usage = sorted(orphan_op_usage.items(), key=lambda x: x[1], reverse=True)

print(f"  Top 20 most-used orphan ops:")
for i, (op, count) in enumerate(sorted_usage[:20], 1):
    print(f"    {i:2d}. {op[:60]:<60} → {count} traces")
print()

# Statistics
usage_counts = list(orphan_op_usage.values())
print(f"  Statistics:")
print(f"    • Min usage: {min(usage_counts)}")
print(f"    • Max usage: {max(usage_counts)}")
print(f"    • Avg usage: {sum(usage_counts)/len(usage_counts):.1f}")
print(f"    • Single-use ops: {sum(1 for c in usage_counts if c == 1)}")
print()

results['orphan_ops'] = {
    'total': len(orphan_ops),
    'top_20_usage': [{'op': op, 'count': count} for op, count in sorted_usage[:20]],
    'single_use': sum(1 for c in usage_counts if c == 1),
    'stats': {
        'min': int(min(usage_counts)),
        'max': int(max(usage_counts)),
        'avg': float(sum(usage_counts)/len(usage_counts)),
    }
}

# ============================================================================
# ANALYSIS 2: Orphan Screens - Usage Frequency
# ============================================================================

print("🔍 [ANALYSIS 2/4] Orphan Screens - Usage Frequency...")
print("-" * 80)

# Count how many traces reference each orphan screen
orphan_screen_usage = {}
for screen in orphan_screens:
    count = len(trace_df[trace_df['ScreenId'] == screen])
    orphan_screen_usage[screen] = count

# Sort by usage
sorted_screen_usage = sorted(orphan_screen_usage.items(), key=lambda x: x[1], reverse=True)

print(f"  Top 20 most-used orphan screens:")
for i, (screen, count) in enumerate(sorted_screen_usage[:20], 1):
    print(f"    {i:2d}. {screen[:60]:<60} → {count} traces")
print()

# Statistics
screen_usage_counts = list(orphan_screen_usage.values())
print(f"  Statistics:")
print(f"    • Min usage: {min(screen_usage_counts)}")
print(f"    • Max usage: {max(screen_usage_counts)}")
print(f"    • Avg usage: {sum(screen_usage_counts)/len(screen_usage_counts):.1f}")
print(f"    • Single-use screens: {sum(1 for c in screen_usage_counts if c == 1)}")
print()

results['orphan_screens'] = {
    'total': len(orphan_screens),
    'top_20_usage': [{'screen': screen, 'count': count} for screen, count in sorted_screen_usage[:20]],
    'single_use': sum(1 for c in screen_usage_counts if c == 1),
    'stats': {
        'min': int(min(screen_usage_counts)),
        'max': int(max(screen_usage_counts)),
        'avg': float(sum(screen_usage_counts)/len(screen_usage_counts)),
    }
}

# ============================================================================
# ANALYSIS 3: Pattern Analysis
# ============================================================================

print("🔍 [ANALYSIS 3/4] Pattern Analysis...")
print("-" * 80)

# Analyze op patterns
op_patterns = defaultdict(list)
for op in orphan_ops:
    if any(c.isupper() and i > 0 for i, c in enumerate(op)):
        op_patterns['camelCase'].append(op)
    elif '_' in op and not op.isupper():
        op_patterns['snake_case'].append(op)
    else:
        op_patterns['other'].append(op)

print(f"  Orphan op patterns:")
for pattern, ops in op_patterns.items():
    print(f"    • {pattern}: {len(ops)} ops")
    print(f"      Sample: {ops[:3]}")
print()

# Analyze screen patterns
screen_patterns = defaultdict(list)
for screen in orphan_screens:
    if '_' in screen and screen.islower():
        screen_patterns['snake_case'].append(screen)
    elif any(c.isupper() and i > 0 for i, c in enumerate(screen)):
        screen_patterns['camelCase'].append(screen)
    else:
        screen_patterns['other'].append(screen)

print(f"  Orphan screen patterns:")
for pattern, screens in screen_patterns.items():
    print(f"    • {pattern}: {len(screens)} screens")
    print(f"      Sample: {screens[:3]}")
print()

results['patterns'] = {
    'ops': {k: len(v) for k, v in op_patterns.items()},
    'screens': {k: len(v) for k, v in screen_patterns.items()},
}

# ============================================================================
# ANALYSIS 4: Recommendation
# ============================================================================

print("🔍 [ANALYSIS 4/4] Generating Recommendations...")
print("-" * 80)

# Calculate impact of removal
total_traces_now = len(trace_df)
traces_with_orphan_ops = len(trace_df[trace_df['OperationId'].isin(orphan_ops)])
traces_with_orphan_screens = len(trace_df[trace_df['ScreenId'].isin(orphan_screens)])

print(f"  Impact analysis:")
print(f"    • Total traces: {total_traces_now}")
print(f"    • Traces with orphan ops: {traces_with_orphan_ops} ({traces_with_orphan_ops/total_traces_now*100:.1f}%)")
print(f"    • Traces with orphan screens: {traces_with_orphan_screens} ({traces_with_orphan_screens/total_traces_now*100:.1f}%)")
print()

# Recommendation
print(f"  💡 Recommendations:")
print()

if traces_with_orphan_ops / total_traces_now > 0.5:
    print(f"  🔴 HIGH IMPACT: {traces_with_orphan_ops/total_traces_now*100:.1f}% of traces use orphan ops")
    print(f"     → Removing would delete >50% of traces!")
    print(f"     → Recommendation: KEEP as historical data OR map to current ops")
else:
    print(f"  🟢 LOW IMPACT: Only {traces_with_orphan_ops/total_traces_now*100:.1f}% of traces use orphan ops")
    print(f"     → Safe to remove if they're clearly legacy")

print()

if traces_with_orphan_screens / total_traces_now > 0.5:
    print(f"  🔴 HIGH IMPACT: {traces_with_orphan_screens/total_traces_now*100:.1f}% of traces use orphan screens")
    print(f"     → Removing would delete >50% of traces!")
    print(f"     → Recommendation: KEEP as historical data OR map to current screens")
else:
    print(f"  🟢 LOW IMPACT: Only {traces_with_orphan_screens/total_traces_now*100:.1f}% of traces use orphan screens")
    print(f"     → Safe to remove if they're clearly legacy")

print()

results['impact'] = {
    'total_traces': int(total_traces_now),
    'traces_with_orphan_ops': int(traces_with_orphan_ops),
    'traces_with_orphan_screens': int(traces_with_orphan_screens),
    'orphan_ops_percentage': float(traces_with_orphan_ops/total_traces_now*100),
    'orphan_screens_percentage': float(traces_with_orphan_screens/total_traces_now*100),
}

# ============================================================================
# FINAL RECOMMENDATION
# ============================================================================

print("=" * 80)
print("📊 FINAL RECOMMENDATION")
print("=" * 80)
print()

print("🎯 Option 1: Conservative Approach (RECOMMENDED)")
print("  • KEEP all orphan ops/screens as 'historical' data")
print("  • Mark them in a separate 'legacy_traces' table")
print("  • Benefit: Preserve data lineage and history")
print("  • Risk: 🟢 ZERO - no data loss")
print()

print("🎯 Option 2: Aggressive Cleanup")
print(f"  • REMOVE all {len(orphan_ops)} orphan ops")
print(f"  • REMOVE all {len(orphan_screens)} orphan screens")
print(f"  • Will delete {traces_with_orphan_ops + traces_with_orphan_screens} traces")
print(f"  • Risk: 🔴 HIGH - potential data loss")
print()

print("🎯 Option 3: Hybrid Approach")
print("  • REMOVE single-use orphans (likely mistakes)")
print(f"  • KEEP multi-use orphans (likely intentional)")
print(f"  • Single-use ops: {results['orphan_ops']['single_use']}")
print(f"  • Single-use screens: {results['orphan_screens']['single_use']}")
print("  • Risk: 🟡 MEDIUM")
print()

# Save results
output_file = 'reports/phase2b_remaining_deep_analysis.json'
results['timestamp'] = datetime.now().isoformat()
results['recommendation'] = 'Conservative approach - Keep as historical'

with open(output_file, 'w', encoding='utf-8') as f:
    json.dump(results, f, ensure_ascii=False, indent=2)

print(f"💾 Full results saved: {output_file}")
print()

print("=" * 80)
print(f"✅ Deep Analysis Complete!")
print(f"⏰ Finished at: {datetime.now().isoformat()}")
print("=" * 80)

