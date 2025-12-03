#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Phase 2 - Task 2: Clean Trace Screens (Issue 3)
================================================

Remove orphan screens from traces that don't exist in catalog:
- Legacy formats (CAPS_UNDERSCORE, snake_case)
- Old colon formats (system:*, app-user:*)

Strategy: Remove clear legacy formats.
"""

import pandas as pd
import json
import sys
from datetime import datetime

if sys.stdout.encoding != 'utf-8':
    sys.stdout.reconfigure(encoding='utf-8')

print("=" * 80)
print("🧹 PHASE 2 - TASK 2: Clean Trace Screens (Issue 3)")
print("=" * 80)
print(f"⏰ Started at: {datetime.now().isoformat()}")
print()

# Load data
trace_df = pd.read_csv('registry/master-ops/Master_TRACEABILITY.csv', encoding='utf-8-sig')
screens_df = pd.read_csv('registry/master-ops/Master_SCREENS_CATALOG.csv', encoding='utf-8-sig')

print(f"📊 Initial State:")
print(f"  • Total traces: {len(trace_df)}")
print()

# Get orphan screens
trace_screens = set(trace_df['ScreenId'].dropna().astype(str))
catalog_screens = set(screens_df['ScreenId'].astype(str))
orphan_screens = trace_screens - catalog_screens

print(f"  • Orphan screens (not in catalog): {len(orphan_screens)}")
print()

# ============================================================================
# STEP 1: Remove legacy CAPS_UNDERSCORE formats
# ============================================================================

print("🧹 [STEP 1/4] Removing legacy CAPS_UNDERSCORE formats...")
print("-" * 80)

caps_underscore = [s for s in orphan_screens if s.isupper() and '_' in s and s.startswith('DASH_')]
print(f"  • DASH_* uppercase screens found: {len(caps_underscore)}")
print(f"  Sample: {caps_underscore[:5]}")
print()

# Remove
before_count = len(trace_df)
trace_df = trace_df[~trace_df['ScreenId'].isin(caps_underscore)]
after_count = len(trace_df)
removed_caps = before_count - after_count

print(f"  ✅ Removed {removed_caps} DASH_* trace entries")
print()

# ============================================================================
# STEP 2: Remove colon/slash formats (system:*, APP-USER:*, etc.)
# ============================================================================

print("🧹 [STEP 2/4] Removing colon/slash legacy formats...")
print("-" * 80)

colon_formats = [s for s in orphan_screens if ':' in s or ('/' in s and not s.startswith('/'))]
print(f"  • Colon/slash formats found: {len(colon_formats)}")
print(f"  Sample: {colon_formats[:5]}")
print()

# Remove
before_count = len(trace_df)
trace_df = trace_df[~trace_df['ScreenId'].isin(colon_formats)]
after_count = len(trace_df)
removed_colon = before_count - after_count

print(f"  ✅ Removed {removed_colon} colon/slash format trace entries")
print()

# ============================================================================
# STEP 3: Remove clear legacy snake_case that don't exist
# ============================================================================

print("🧹 [STEP 3/4] Removing clear legacy snake_case formats...")
print("-" * 80)

# Get snake_case orphans
snake_case_screens = [s for s in orphan_screens 
                     if '_' in s 
                     and s.islower() 
                     and s not in caps_underscore 
                     and s not in colon_formats]

print(f"  • snake_case screens found: {len(snake_case_screens)}")
print(f"  Sample: {snake_case_screens[:10]}")
print()

# Conservative: Only remove if they clearly look like old operation IDs (not screen IDs)
# Operation-like: starts with service_ or has _get, _list, _create, etc.
operation_like = [s for s in snake_case_screens if any(x in s for x in ['_get', '_list', '_create', '_update', '_delete', '_patch', '_post', '_put'])]

print(f"  • Operation-like (safe to remove): {len(operation_like)}")
print(f"  Sample: {operation_like[:5]}")
print()

# Remove only operation-like
before_count = len(trace_df)
trace_df = trace_df[~trace_df['ScreenId'].isin(operation_like)]
after_count = len(trace_df)
removed_snake = before_count - after_count

print(f"  ✅ Removed {removed_snake} operation-like screen trace entries")
print()

# ============================================================================
# STEP 4: Remove camelCase legacy formats
# ============================================================================

print("🧹 [STEP 4/4] Removing camelCase legacy formats...")
print("-" * 80)

camel_case_screens = [s for s in orphan_screens 
                     if any(c.isupper() and i > 0 for i, c in enumerate(s))
                     and s not in caps_underscore]

print(f"  • camelCase screens found: {len(camel_case_screens)}")
print(f"  Sample: {camel_case_screens[:5]}")
print()

# Remove
before_count = len(trace_df)
trace_df = trace_df[~trace_df['ScreenId'].isin(camel_case_screens)]
after_count = len(trace_df)
removed_camel = before_count - after_count

print(f"  ✅ Removed {removed_camel} camelCase trace entries")
print()

# ============================================================================
# Analysis & Save
# ============================================================================

print("📊 Analyzing remaining orphans...")
print("-" * 80)

# Recalculate orphans
trace_screens_now = set(trace_df['ScreenId'].dropna().astype(str))
remaining_orphans = trace_screens_now - catalog_screens

print(f"  • Remaining orphan screens: {len(remaining_orphans)}")
if len(remaining_orphans) > 0:
    print(f"  Sample: {list(remaining_orphans)[:10]}")
print()

# Save
trace_df.to_csv('registry/master-ops/Master_TRACEABILITY.csv', index=False, encoding='utf-8-sig')

total_removed = removed_caps + removed_colon + removed_snake + removed_camel

print("=" * 80)
print("📊 TASK 2 SUMMARY")
print("=" * 80)
print()
print(f"✅ Removed {total_removed} legacy screen trace entries:")
print(f"  • DASH_* uppercase: {removed_caps}")
print(f"  • Colon/slash formats: {removed_colon}")
print(f"  • Operation-like snake_case: {removed_snake}")
print(f"  • camelCase: {removed_camel}")
print()
print(f"📊 Current State:")
print(f"  • Total traces: {len(trace_df)}")
print(f"  • Orphan screens remaining: {len(remaining_orphans)}")
print(f"  • Reduction: {len(orphan_screens)} → {len(remaining_orphans)} (-{len(orphan_screens) - len(remaining_orphans)})")
print()

results = {
    'timestamp': datetime.now().isoformat(),
    'task': 'Clean Trace Screens (Issue 3)',
    'removed': {
        'caps_underscore': removed_caps,
        'colon_formats': removed_colon,
        'snake_case': removed_snake,
        'camelCase': removed_camel,
        'total': total_removed,
    },
    'remaining': {
        'orphans': len(remaining_orphans),
        'sample': list(remaining_orphans)[:20] if len(remaining_orphans) > 0 else [],
    },
    'status': 'COMPLETE',
}

with open('reports/phase2_task2_clean_trace_screens_results.json', 'w', encoding='utf-8') as f:
    json.dump(results, f, ensure_ascii=False, indent=2)

print(f"💾 Results saved: reports/phase2_task2_clean_trace_screens_results.json")
print()

print("=" * 80)
print(f"✅ Task 2 Complete!")
print(f"⏰ Finished at: {datetime.now().isoformat()}")
print("=" * 80)

